// ============================================================
//  main.js - ISOLATE : GMP Cleanroom Audit Simulator
// ============================================================
import * as THREE from "../vendor/three.module.js";
import { buildWorld, ROOMS, ROOM_BY_ID, DOORS } from "./world.js";
import { buildDoors, buildGauges, buildProps } from "./props.js";
import { Sim, ANNEX1, BASE_PARTICLES } from "./sim.js";
import { Player } from "./player.js";
import { Sound } from "./audio.js";
import { UI } from "./ui.js";
import { MISSIONS } from "./missions.js";
import { FINDINGS, SECTIONS } from "./findings.js";
import { downloadReport } from "./report.js";

const $ = function (id) { return document.getElementById(id); };

// ------------------------------------------------------------------
//  renderer / scene
// ------------------------------------------------------------------
const canvas = $("game-canvas");
const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isTouch, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x121a26);
scene.fog = new THREE.Fog(0x9fb0c2, 45, 150);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 260);
camera.rotation.order = "YXZ";

scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb0c2, 1.9));
const sun = new THREE.DirectionalLight(0xffffff, 0.85);
sun.position.set(30, 40, 20);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xe6f0fa, 0.5);
fill.position.set(-40, 22, -30);
scene.add(fill);

// two travelling lights light the room you are standing in, so the scene stays
// cheap enough for a phone (no dozen of per-room point lights)
const roomLight = new THREE.PointLight(0xf6fbff, 3.4, 52, 2);
scene.add(roomLight);
const aheadLight = new THREE.PointLight(0xeaf4ff, 1.3, 26, 2);
scene.add(aheadLight);

const world = buildWorld(scene);
const interactables = [];
const doors = buildDoors(scene, interactables);
const gauges = buildGauges(scene, interactables);
buildProps(scene, interactables, doors);

// static colliders derived from the equipment meshes
function computeColliders() {
  const out = [];
  scene.updateMatrixWorld(true);
  scene.traverse(function (obj) {
    if (!obj.isMesh || !obj.geometry) return;
    const g = obj.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox.clone();
    bb.applyMatrix4(obj.matrixWorld);
    const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
    if (sx > 0.45 && sy > 0.8 && sz > 0.4) out.push({ x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z });
  });
  return out;
}
const staticColliders = computeColliders();

const sim = new Sim(doors);
const player = new Player(camera, canvas, scene);
player.attachToScene(scene);
const sound = new Sound();
const ui = new UI();

// ------------------------------------------------------------------
//  game state
// ------------------------------------------------------------------
const state = {
  score: 0, maxScore: 0, rank: "Unrated",
  closed: new Set(), open: new Set(), done: {},
  missionIdx: 0, stepIdx: 0, quizIdx: 0, eventStage: 0,
  missionsDone: [], started: false, paused: false,
  penalties: {}, eventTimer: null, lastEventT: 0
};

let maxScore = 0;
MISSIONS.forEach(function (m) {
  m.steps.forEach(function (s) {
    if (s.type === "quiz") maxScore += s.questions.length * 25;
    if (s.type === "event") maxScore += 3 * 40;
  });
});
maxScore += MISSIONS.length * 75;
state.maxScore = maxScore;

const meta = { site: "Sterile Fill Site 04", auditor: "Lead GMP Auditor", ref: "AUD-2026-014", client: "Customer Pharma Ltd." };
const EVENT_TIME = 26;

// ------------------------------------------------------------------
//  flavour text for every station
// ------------------------------------------------------------------
const STATION_INFO = {
  ccs: "A laminated CCS board. Sixteen element boxes are empty and the last review date reads 2019.",
  train: "Training board: induction only. No aseptic technique refresh, no media fill participation listed.",
  gown: "Gowning bench with sterile gowns, masks and gloves. Three operators have no current qualification.",
  interlock_alc_dc: "Interlock panel for the D/C airlock. Both doors cannot be open at the same time.",
  interlock_alc_cb: "Interlock panel for the C/B airlock. Grade B doors are alarmed.",
  hatch: "Material pass-through hatch between the warehouse and the gowning room.",
  mediafill: "Aseptic filling line running a media fill. Nine stoppered vials on the conveyor.",
  capping: "Capping machine with crimp force verification. The background supply here is Grade C, not Grade A.",
  rabs: "RABS with a hinged front door and a decontamination status lamp.",
  lyo: "Freeze dryer chamber with a stainless steel product shelf and a vacuum gauge.",
  pupsit: "Filter integrity tester and a shelf of sterilising-grade filter cartridges.",
  ahu_prod: "AHU-02 production panel. Supply air 0.55 m/s, filter differential 340 Pa.",
  ahu: "AHU-02 filter section: the pre-filter is loaded and the differential is out of specification.",
  smoke: "A smoke generator for airflow visualisation, with video recording equipment on a trolley.",
  trolley: "A component trolley parked inside the Grade A unidirectional airflow zone.",
  isolator: "Closed system isolator with four glove ports and a VHP decontamination cycle.",
  glove: "Glove integrity tester with a pressure decay readout and a log of the last five tests.",
  counter: "Grade A continuous particle monitor with a long sample line.",
  settle: "Settle plate and contact plate stands at the critical filling position.",
  bsc: "BSC with media preparation, a laminar flow bench and a waste autoclave in the corner.",
  autoclave: "Media autoclave with a cycle printout and biological indicator results.",
  colony: "Colony counting bench, microscope and the site isolate library.",
  microboard: "Containment board: microbiology wing runs its own AHU with a negative pressure anteroom.",
  sterility: "Sterility test isolator and the sampling plan for the end of the filling run.",
  visual: "Visual inspection booth with a light table and a defect library binder.",
  di: "eLIMS terminal. Audit trail is switched off and the last EM edit was made at 02:11.",
  wfi: "WFI hot well with a sampling valve and the loop temperature chart.",
  gas: "Clean steam manifold and the nitrogen blanketing panel with no point-of-use filter.",
  chiller: "Vacuum and cooling skids; the heat exchanger on the autoclave jacket is weeping.",
  store: "Component store: stoppers, filters and gloves from three suppliers, none qualified."
};

function stationFor(id) {
  for (let i = 0; i < interactables.length; i++) if (interactables[i].id === id) return interactables[i];
  return null;
}

function currentMission() { return MISSIONS[state.missionIdx]; }
function currentStep() {
  const m = currentMission();
  return m ? m.steps[state.stepIdx] : null;
}

// ------------------------------------------------------------------
//  scoring & findings
// ------------------------------------------------------------------
function award(pts) { state.score = Math.max(0, Math.min(maxScore, state.score + pts)); updateScoreUI(); }

function updateScoreUI() {
  const closure = state.closed.size / FINDINGS.length;
  const eff = 0.6 * (state.score / maxScore) + 0.4 * closure;
  let rank;
  if (eff >= 0.95) rank = "A+ Audit ready";
  else if (eff >= 0.85) rank = "A Major compliance";
  else if (eff >= 0.70) rank = "B CAPA required";
  else if (eff >= 0.55) rank = "C Significant gaps";
  else if (eff >= 0.40) rank = "D Unsatisfactory";
  else rank = "Fail - critical";
  state.rank = rank;
  ui.setScore(state.score, maxScore, rank);
  ui.setFindings(state.closed.size, FINDINGS.length);
}

function closeFinding(id, evidence) {
  if (state.closed.has(id)) return;
  state.closed.add(id);
  const f = FINDINGS.filter(function (x) { return x.id === id; })[0];
  if (f) { f.evidence = f.evidence || []; f.evidence.push(evidence); }
  state.open.delete(id);
  updateScoreUI();
}

function markOpen(ids) {
  ids.forEach(function (id) { if (!state.closed.has(id)) state.open.add(id); });
}

// ------------------------------------------------------------------
//  actions
// ------------------------------------------------------------------
const ACTIONS = {
  resetAHU: function () {
    sim.setFault("ahuFilter", false);
    sound.servo();
    return "You strip the loaded AHU-02 pre-filter, fit a new one and reset the filter counter. The filter differential falls from 340 Pa to 140 Pa and the Grade B differential recovers to 20 Pa. The cascade alarm clears.";
  },
  pushTrolley: function () {
    const t = stationFor("st_trolley");
    if (t && t.obj) {
      const from = t.obj.position.clone();
      t.anim = { from: from, to: new THREE.Vector3(91.5, 0, 17.6), t: 0 };
    }
    sim.setFault("airflowBlocked", false);
    sound.servo();
    return "The trolley is wheeled to the wall bay outside the unidirectional airflow zone. The Grade A recovery test is scheduled; unidirectional flow protection is restored.";
  },
  smokeStudy: function () {
    const s = stationFor("st_smoke");
    if (s) puff(new THREE.Vector3(s.pos.x, s.pos.y, s.pos.z));
    sound.spray();
    return "You charge the smoke generator and walk it across the room while the study is video recorded. The pattern is unidirectional across the open room, and no recirculating flow is seen once the trolley is cleared.";
  },
  gloveTest: function () {
    sound.servo();
    return "Glove integrity test: gloves 1, 3 and 4 pass at 3.0 kPa. Glove 2 fails at 2.5 kPa - pressure decay above the 2.0 kPa limit. The glove is quarantined and the failure is logged.";
  },
  vhp: function () {
    sound.vhp();
    return "The VHP decontamination cycle runs. The cycle log captures time, temperature and humidity, but no residual VOH measurement and no BI result from the worst-case locations are recorded.";
  },
  wfiLogger: function () {
    sound.servo();
    return "A continuous loop temperature logger is fitted to the WFI loop and wired to the historian. The loop chart now shows continuous data for hot well and distribution line.";
  },
  mediaFill: function () {
    sound.setMachine(true, 146);
    return "The filling line starts. Sterile medium is pumped at 12 vials per minute and the line hum is the only sound in the room.";
  },
  pupsit: function () {
    sound.servo();
    return "The filter is installed and the pre-use integrity test is run. The test FAILS - the filter is not intact before use and must not be used for this batch.";
  },
  relocateCounter: function () {
    const s = stationFor("st_counter");
    if (s && s.obj) {
      const o = s.obj;
      if (o.parent) o.parent.remove(o);
      o.position.set(86.2, 0.7, 13.9);
      scene.add(o);
    }
    sound.servo();
    return "The particle counter is relocated to the critical filling point with a short sample line and limited bends, and the previous tubing is discarded.";
  }
};

// ------------------------------------------------------------------
//  mission engine
// ------------------------------------------------------------------
function openPointer() { player.requestLock(); }
function closePointer() { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); }

function startMissionPanel() {
  const m = currentMission();
  if (!m) return;
  ui.openMission(m, state);
  ui.renderSteps(m, state);
  const s = currentStep();
  ui.feedback("info", "<b>Objective:</b> " + (s ? s.label : "Mission complete") + "<br><span style='color:#8aa0bd'>Interact with the highlighted station - press E, or tap the E button.</span>");
}

function runStep(step) {
  if (step.type === "act") {
    const fn = ACTIONS[step.apply];
    const narr = fn ? fn() : "";
    if (step.apply === "mediaFill") { sim.setMachine(true, 146); }
    ui.feedback("info", narr + "<br><span style='color:#8aa0bd'>Record the evidence and answer the audit questions below.</span>");
    sound.click();
    setTimeout(function () { if (step.questions) startQuiz(step, 0); }, 900);
  } else if (step.type === "event") {
    startEvent(step, 0);
  } else {
    startQuiz(step, 0);
  }
}

function startQuiz(step, qi) {
  state.quizIdx = qi;
  const q = step.questions[qi];
  ui.renderQuiz(step, qi, function (i) { answerQuestion(step, qi, i); });
}

function answerQuestion(step, qi, i) {
  const q = step.questions[qi];
  const opt = q.o[i];
  const correct = !!opt.ok;
  if (correct) { award(25); sound.success(); } else { award(0); sound.fail(); }
  if (q.closes && q.closes.length) { markOpen(q.closes); q.closes.forEach(function (id) { closeFinding(id, "Verified during " + step.label.toLowerCase() + " (" + currentMission().title + ") on " + new Date().toLocaleDateString("en-GB")); }); }
  const h = '<div style="font-size:13px;line-height:1.55"><b style="color:' + (correct ? "#2fd98a" : "#ff5d6c") + '">' +
    (correct ? "Correct. " : "Not quite. ") + '</b><span style="color:#c3d4e6">' + (opt.why || "") + "</span></div>" +
    '<button id="q-continue" class="btn primary" style="margin-top:10px;width:100%">Continue</button>';
  ui.mpFeedback.className = "feedback " + (correct ? "good" : "bad");
  ui.mpFeedback.innerHTML = h;
  const b = $("q-continue");
  b.addEventListener("click", function () {
    if (qi + 1 < step.questions.length) { startQuiz(step, qi + 1); }
    else completeStep(step);
  });
}

function completeStep(step) {
  state.done[step.id] = true;
  state.eventTimer = null;
  const m = currentMission();
  const fs = FINDINGS.filter(function (f) { return f.mission === m.id; });
  fs.forEach(function (f) {
    if (!state.closed.has(f.id)) closeFinding(f.id, "Closed during mission " + m.id.toUpperCase() + " - " + m.title + " (" + new Date().toLocaleDateString("en-GB") + ")");
  });
  award(0);
  state.stepIdx++;
  state.quizIdx = 0;
  state.eventStage = 0;
  ui.renderSteps(m, state);
  if (state.stepIdx >= m.steps.length) {
    state.missionsDone.push(m.id);
    award(75);
    sound.success();
    ui.feedback("good", "<b>Mission complete.</b> " + m.title + " - all findings in this mission are closed with evidence.<br><span style='color:#8aa0bd'>Open the mission list to continue.</span>");
    ui.toast("<b>Mission complete</b><br>" + m.title, "good");
    if (state.missionIdx + 1 < MISSIONS.length) {
      state.missionIdx++;
      state.stepIdx = 0;
      setTimeout(function () {
        ui.toast("<b>New mission</b><br>" + MISSIONS[state.missionIdx].title + "<br><span style='color:#8aa0bd'>" + MISSIONS[state.missionIdx].desc.slice(0, 120) + "...</span>", "info");
        ui.renderSteps(MISSIONS[state.missionIdx], state);
      }, 1400);
    } else {
      setTimeout(function () { showCloseout(); }, 1200);
    }
} else {
    const ns = currentStep();
    ui.feedback("good", "<b>Step complete.</b><br><span style='color:#8aa0bd'>Next: " + ns.label + "</span>");
  }
  openPointer();
  updateScoreUI();
}

// ---- events ------------------------------------------------------
function startEvent(step, stage) {
  state.eventStage = stage;
  const ev = stage === 0 ? step.event : (stage === 1 ? step.followUp : step.followUp2);
  if (!ev) { completeStep(step); return; }
  state.lastEventT = performance.now();
  state.eventTimer = EVENT_TIME;
  ui.renderEvent(step, ev.prompt, ev.choices, function (i) { answerEvent(step, stage, ev, i); }, state.eventTimer, EVENT_TIME);
}

function answerEvent(step, stage, ev, i) {
  const c = ev.choices[i];
  const correct = !!c.ok;
  if (correct) {
    award(40); sound.success();
    ui.feedback("good", '<div style="font-size:13px;line-height:1.55"><b style="color:#2fd98a">Correct. </b>' + (c.why || "") + "</div>" +
      '<button id="q-continue" class="btn primary" style="margin-top:10px;width:100%">Continue</button>');
  } else {
    const key = step.id + stage;
    if (!state.penalties[key]) { state.penalties[key] = true; award(-10); }
    sound.fail();
    ui.feedback("bad", '<div style="font-size:13px;line-height:1.55"><b style="color:#ff5d6c">Incorrect. </b>' + (c.why || "") +
      "<br><span style='color:#8aa0bd'>Score -10 for a wrong decision. Try again.</span></div>" +
      '<button id="q-continue" class="btn" style="margin-top:10px;width:100%">Try again</button>');
  }
  const b = $("q-continue");
  b.addEventListener("click", function () {
    if (correct) {
      if (stage === 0 && step.followUp) startEvent(step, 1);
      else if (stage === 1 && step.followUp2) startEvent(step, 2);
      else completeStep(step);
    } else {
      startEvent(step, stage);
    }
  });
}

// ------------------------------------------------------------------
//  interaction
// ------------------------------------------------------------------
let lastInteract = null;
function nearestInteractable() {
  const p = player.pos;
  const fwd = player.forward();
  let best = null, bestScore = -Infinity;
  interactables.forEach(function (it) {
    const dx = it.pos.x - p.x, dz = it.pos.z - p.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d > it.radius) return;
    const dot = (dx * fwd.x + dz * fwd.z) / (d || 1);
    if (dot < 0.1 && d > 1.2) return;
    // prefer what is in front of you, then what is closest
    const s = (dot + 1) * 10 - d;
    if (s > bestScore) { bestScore = s; best = it; }
  });
  return best;
}

function interact() {
  const it = nearestInteractable();
  if (!it) return;
  if (it.action === "door") {
    const ok = sim.toggleDoor(it.door);
    if (ok === false) { sound.interlock(); }
    else if (it.door.target > 0.5) sound.doorOpen(); else sound.doorClose();
    return;
  }
  if (it.action === "gauge") {
    const room = ROOM_BY_ID[it.gauge.room];
    ui.showGauge(it.gauge, room, sim);
    sound.click();
    return;
  }
  if (it.action === "station") {
    const m = currentMission();
    const step = currentStep();
    if (step && step.station === it.id) {
      closePointer();
      ui.openMission(m, state);
      runStep(step);
      return;
    }
    const info = STATION_INFO[it.station] || it.label;
    ui.toast("<b>" + it.label + "</b><br><span style='color:#8aa0bd'>" + info + "</span>", "info");
    sound.click();
  }
}

// ------------------------------------------------------------------
//  HUD loop
// ------------------------------------------------------------------
let stepDist = 0, lastStepRoom = "";
function updateHUD(dt) {
  const roomId = sim.roomAt(player.pos.x, player.pos.z) || player.room;
  player.room = roomId;
  const room = ROOM_BY_ID[roomId];
  const s = sim.rooms[roomId];
  if (!room) return;
  if (roomId !== lastStepRoom) { lastStepRoom = roomId; ui.setRoom(room, sim); }
  ui.setPressure(s.pa, s.compliant, room.pa);
  ui.setParticles(s.particles, ANNEX1[room.grade].part05);

  // prompt
  const it = nearestInteractable();
  if (it) {
    ui.setPrompt(it.label, it.action === "door" ? "E" : "E");
  } else {
    const step = currentStep();
    if (step) {
      const st = stationFor(step.station);
      if (st) {
        const dx = st.pos.x - player.pos.x, dz = st.pos.z - player.pos.z;
        const d = Math.round(Math.sqrt(dx * dx + dz * dz));
        const area = ROOM_BY_ID[sim.roomAt(st.pos.x, st.pos.z)];
        const f = player.forward();
        const dot = (dx * f.x + dz * f.z) / (d || 1);
        const cross = f.x * dz - f.z * dx;
        let dir = "ahead";
        if (dot < -0.4) dir = "behind you";
        else if (dot < 0.4) dir = cross > 0 ? "to your left" : "to your right";
        ui.setPrompt(step.label + " &middot; " + (area ? area.name : "") + " &middot; " + d + " m " + dir, "M");
      } else ui.setPrompt("Objective: " + step.label, "M");
    } else ui.setPrompt("", "E");
  }

  // alarms
  if (sim.alarms.length) {
    const a = sim.alarms[0];
    ui.setAlarm("PRESSURE CASCADE BREACH &middot; " + a.name + " reads " + (a.pa >= 0 ? "+" : "") + a.pa.toFixed(1) +
      " Pa - required " + (a.dir > 0 ? "&ge; +" : "&le; ") + a.need + " Pa");
  } else if (room.grade === "A" && s.excursion) {
    ui.setAlarm("GRADE A PARTICLE EXCURSION &middot; " + Math.round(s.particles) + " /m&sup3; - limit 0 - close the door and let the room recover");
  } else ui.setAlarm("");

  // footsteps
  if (player.speed > 0.6) {
    stepDist += player.speed * dt;
    if (stepDist > 1.6) {
      stepDist = 0;
      sound.step(room.grade, player.speed > 3.9);
    }
  }
  sound.setHum(room.grade === "A" || room.grade === "B" ? 0.4 : 0.8);
}

// ------------------------------------------------------------------
//  smoke puff effect
// ------------------------------------------------------------------
const puffs = [];
function puff(pos) {
  const n = 90;
  const g = new THREE.BufferGeometry();
  const arr = new Float32Array(n * 3);
  const vel = [];
  for (let i = 0; i < n; i++) {
    arr[i * 3] = pos.x; arr[i * 3 + 1] = pos.y; arr[i * 3 + 2] = pos.z;
    vel.push({ x: (Math.random() - 0.5) * 0.7, y: 0.12 + Math.random() * 0.28, z: (Math.random() - 0.5) * 0.7 });
  }
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const m = new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false });
  const pts = new THREE.Points(g, m);
  scene.add(pts);
  puffs.push({ pts: pts, vel: vel, life: 0, arr: arr });
}
function updatePuffs(dt) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.life += dt;
    for (let j = 0; j < p.vel.length; j++) {
      p.arr[j * 3] += p.vel[j].x * dt;
      p.arr[j * 3 + 1] += p.vel[j].y * dt;
      p.arr[j * 3 + 2] += p.vel[j].z * dt;
      p.vel[j].x *= 0.985; p.vel[j].z *= 0.985;
    }
    p.pts.geometry.attributes.position.needsUpdate = true;
    p.pts.material.opacity = Math.max(0, 0.85 - p.life * 0.3);
    p.pts.material.size = 0.11 + p.life * 0.09;
    if (p.life > 3.2) { scene.remove(p.pts); puffs.splice(i, 1); }
  }
}

// ------------------------------------------------------------------
//  event handling from the simulation
// ------------------------------------------------------------------
let violationCooldown = 0;
function drainSimEvents() {
  sim.events.forEach(function (e) {
    if (e.type === "excursion") {
      ui.toast("<b>ENVIRONMENTAL EXCURSION</b><br>" + e.payload.room + " &middot; Grade " + e.payload.grade + " &middot; " +
        e.payload.value + " /m&sup3; exceeds the Annex 1 limit of " + e.payload.limit + " /m&sup3;<br><span style='color:#8aa0bd'>Raise a deviation, investigate and identify the species.</span>", "bad");
      sound.alarm();
    } else if (e.type === "alarm") {
      ui.toast("<b>" + e.payload.code + "</b><br>" + e.payload.text, "bad");
      sound.alarm();
    } else if (e.type === "violation") {
      if (violationCooldown <= 0) {
        violationCooldown = 8;
        ui.toast("<b>ASEPTIC VIOLATION</b><br>" + e.payload.text, "warn");
      }
    }
  });
  sim.events.length = 0;
}

// ------------------------------------------------------------------
//  modals
// ------------------------------------------------------------------
function showControls() {
  ui.openModal("Controls", "<div class='kbd-list'>" +
    "<div><b>W A S D</b>Move (desktop)</div>" +
    "<div><b>Mouse</b>Look around (pointer lock)</div>" +
    "<div><b>Shift</b>Run - avoid rapid movement in Grade A</div>" +
    "<div><b>E</b>Interact: doors, gauges, stations</div>" +
    "<div><b>M</b>Mission panel</div>" +
    "<div><b>L</b>Findings log</div>" +
    "<div><b>R</b>Download PDF audit report</div>" +
    "<div><b>N</b>Mute audio</div>" +
    "<div><b>H</b>This help</div>" +
    "<div><b>Esc</b>Release the mouse / close panels</div>" +
    "<div><b>Touch</b>Left stick to move, drag the right side to look, tap E to interact</div>" +
    "<div><b>Q</b>Exit / keluar dari game</div>" +
    "</div>" +
    "<p class='modal-note' style='margin-top:14px'>Doors are interlocked: both doors of an airlock can never be open at the same time. Opening a door between grades drops the differential pressure, and contamination travels from the lower-pressure room to the higher-pressure room - so an open door into Grade A pushes particles into Grade A. Keep the cascade above 10 Pa, clear the smoke study at rest and in operation, and close the findings with evidence.</p>");
}

function showMissionList() {
  let h = "<p class='modal-note'>Ten audit missions covering the PIC/S Annex 1 sections. Select a mission to make it active - each one closes a block of findings with objective evidence.</p>";
  h += "<table class='data'><tr><th>Mission</th><th>Scope</th><th>Findings</th><th>Status</th><th></th></tr>";
  MISSIONS.forEach(function (m, i) {
    const fs = FINDINGS.filter(function (f) { return f.mission === m.id; });
    const cl = fs.filter(function (f) { return state.closed.has(f.id); }).length;
    const done = state.missionsDone.indexOf(m.id) >= 0;
    const active = i === state.missionIdx;
    const locked = i > state.missionIdx;
    h += "<tr><td><b>" + m.id.toUpperCase() + "</b> " + m.title + "</td><td>" + ((ROOM_BY_ID[m.anchor] && ROOM_BY_ID[m.anchor].name) || m.anchor) + "</td>" +
      "<td>" + cl + "/" + fs.length + "</td>" +
      "<td><span class='st " + (done ? "closed" : active ? "progress" : locked ? "open" : "open") + "'>" + (done ? "DONE" : active ? "ACTIVE" : locked ? "LOCKED" : "OPEN") + "</span></td>" +
      "<td>" + (locked ? "" : "<button class='btn' data-m='" + i + "'>Set active</button>") + "</td></tr>";
  });
  h += "</table>";
  ui.openModal("Audit missions", h);
  ui.modalBody.querySelectorAll("button[data-m]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.missionIdx = Number(b.getAttribute("data-m"));
      state.stepIdx = 0;
      ui.closeModal();
      startMissionPanel();
      ui.toast("<b>Mission set</b><br>" + MISSIONS[state.missionIdx].title, "info");
    });
  });
}

function showCloseout() {
  const open = FINDINGS.filter(function (f) { return !state.closed.has(f.id); });
  let h = "<p class='modal-note'><b>Audit close-out</b> &middot; " + state.closed.size + " of " + FINDINGS.length +
    " findings closed &middot; score " + Math.round(state.score) + "/" + maxScore + " &middot; outcome <b>" + state.rank + "</b></p>";
  h += "<p class='modal-note'>" + (open.length ? "Findings still open require a documented root cause analysis, proportionate CAPA and an effectiveness check: <b>" + open.length + " open</b>." : "All findings are closed with objective evidence. The site is audit ready for this inspection scope.") + "</p>";
  h += "<button id='btn-dl' class='btn primary' style='width:100%'>Download PDF audit report</button>";
  h += "<button id='btn-log2' class='btn' style='width:100%;margin-top:8px'>Open the findings log</button>";
  ui.openModal("Inspection close-out", h);
  $("btn-dl").addEventListener("click", function () { doDownload(); });
  $("btn-log2").addEventListener("click", function () { showFindingsLog(); });
}

function showFindingsLog() {
  ui.openModal("Findings log", ui.findingsLog(state));
}

function doDownload() {
  const ok = downloadReport(state, sim, meta);
  if (ok) ui.toast("<b>Audit report generated</b><br>The PDF has been downloaded to your device.", "good");
  else ui.toast("PDF library failed to load - check the vendor folder", "bad");
}

function confirmExit() {
  closePointer();
  player.enabled = false;
  let h = "<p class='modal-note'>Anda sedang dalam sesi audit (<b>" + state.closed.size + "/" + FINDINGS.length +
    "</b> temuan ditutup &middot; skor <b>" + Math.round(state.score) + "/" + maxScore + "</b>).</p>" +
    "<p class='modal-note'>Pilih tindakan sebelum keluar dari simulasi:</p>" +
    "<button id='btn-exit-report' class='btn primary' style='width:100%'>1. Unduh Laporan PDF &amp; Kembali ke Menu Utama</button>" +
    "<button id='btn-exit-menu' class='btn' style='width:100%;margin-top:8px'>2. Keluar ke Menu Utama (Reset Sesi)</button>" +
    "<button id='btn-exit-close' class='btn' style='width:100%;margin-top:8px;background:#7f1d1d;border-color:#ef4444;color:#fecaca'>3. Tutup Tab / Keluar Aplikasi</button>" +
    "<button id='btn-exit-cancel' class='btn' style='width:100%;margin-top:8px'>Batal (Lanjutkan Audit)</button>";
  ui.openModal("Keluar dari Simulasi Audit", h);

  $("btn-exit-report").addEventListener("click", function () {
    doDownload();
    setTimeout(function () { window.location.reload(); }, 600);
  });
  $("btn-exit-menu").addEventListener("click", function () {
    window.location.reload();
  });
  $("btn-exit-close").addEventListener("click", function () {
    window.close();
    // Jika browser memblokir window.close(), arahkan kembali ke menu utama
    setTimeout(function () { window.location.reload(); }, 250);
  });
  $("btn-exit-cancel").addEventListener("click", function () {
    ui.closeModal();
    openPointer();
  });
}

// ------------------------------------------------------------------
//  wiring
// ------------------------------------------------------------------
$("btn-start").addEventListener("click", function () {
  meta.site = $("opt-site").value || meta.site;
  meta.auditor = $("opt-auditor").value || meta.auditor;
  meta.ref = $("opt-ref").value || meta.ref;
  meta.client = $("opt-client").value || meta.client;
  $("title-screen").classList.add("hidden");
  $("hud").classList.remove("hidden");
  if (isTouch) $("touch-ui").classList.remove("hidden");
  state.started = true;
  player.enabled = true;
  sound.init(); sound.resume();
  updateScoreUI();
  startMissionPanel();
  ui.toast("<b>Welcome, auditor.</b><br>Start in the gowning room: review the CCS board. Press <b>M</b> for the mission panel and <b>H</b> for controls.", "info");
  setTimeout(function () { openPointer(); }, 300);
});

$("btn-howto").addEventListener("click", showControls);
$("btn-help").addEventListener("click", function () { closePointer(); showControls(); });
$("btn-log").addEventListener("click", function () { closePointer(); showFindingsLog(); });
$("btn-missions").addEventListener("click", function () { closePointer(); showMissionList(); });
$("btn-report").addEventListener("click", function () { closePointer(); doDownload(); });
$("modal-close").addEventListener("click", function () { ui.closeModal(); openPointer(); });
$("gp-close").addEventListener("click", function () { ui.hideGauge(); openPointer(); });
$("mp-close").addEventListener("click", function () { ui.closeMission(); openPointer(); });
$("btn-audio").addEventListener("click", function () {
  sound.setMuted(!sound.muted);
  $("btn-audio").innerHTML = sound.muted ? "&#128263;" : "&#9834;";
  $("btn-audio").style.color = sound.muted ? "#ff5d6c" : "";
$("btn-exit").addEventListener("click", function () {
  confirmExit();
});

player.onKey = function (code) {
  if (!state.started) return;
  if (code === "KeyE") { interact(); }
  else if (code === "KeyM") { closePointer(); if (ui.mp.classList.contains("hidden")) startMissionPanel(); else ui.closeMission(); }
  else if (code === "KeyL") { closePointer(); showFindingsLog(); }
  else if (code === "KeyR") { closePointer(); doDownload(); }
  else if (code === "KeyN") { $("btn-audio").click(); }
  else if (code === "KeyH") { closePointer(); showControls(); }
  else if (code === "KeyQ") { confirmExit(); }
  else if (code === "Escape") { ui.closeModal(); ui.hideGauge(); }
};

player.onLockChange = function (locked) {
  if (!locked && state.started && !ui.mp.classList.contains("hidden")) {
    // panels remain usable without the pointer lock
  }
};

// touch buttons
if (isTouch) {
  player.setupTouch($("stick"), $("stick-knob"));
  $("tb-interact").addEventListener("click", function () { interact(); });
  $("tb-mission").addEventListener("click", function () { if (ui.mp.classList.contains("hidden")) startMissionPanel(); else ui.closeMission(); });
  $("tb-menu").addEventListener("click", function () { showMissionList(); });
  $("tb-jump").addEventListener("click", function () { showControls(); });
}
canvas.addEventListener("touchstart", function () { sound.init(); sound.resume(); }, { passive: true });
canvas.addEventListener("mousedown", function () { sound.init(); sound.resume(); }, { passive: true });

window.addEventListener("resize", function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ------------------------------------------------------------------
//  main loop
// ------------------------------------------------------------------
const clock = new THREE.Clock();
let frames = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clock.getDelta());

  if (state.started) {
    // closed doors block the opening
    const dc = [];
    doors.forEach(function (d) {
      if (d.open > 0.45) return;
      if (d.def.axis === "z") dc.push({ x0: d.def.center - d.def.w / 2, x1: d.def.center + d.def.w / 2, z0: d.def.coord - 0.13, z1: d.def.coord + 0.13 });
      else dc.push({ x0: d.def.coord - 0.13, x1: d.def.coord + 0.13, z0: d.def.center - d.def.w / 2, z1: d.def.center + d.def.w / 2 });
    });
    player.update(dt, staticColliders.concat(dc));
    sim.update(dt, player);
    drainSimEvents();
    const litRoom = ROOM_BY_ID[player.room];
    if (litRoom) {
      roomLight.position.set((litRoom.x0 + litRoom.x1) / 2, litRoom.h - 0.4, (litRoom.z0 + litRoom.z1) / 2);
      roomLight.intensity = litRoom.grade === "A" || litRoom.grade === "B" ? 3.8 : 3.2;
      const f = player.forward();
      aheadLight.position.set(player.pos.x + f.x * 7, 2.5, player.pos.z + f.z * 7);
    }
    updateHUD(dt);
    updateScoreUI();
    if (violationCooldown > 0) violationCooldown -= dt;

    // trolley animation
    const tr = stationFor("st_trolley");
    if (tr && tr.anim) {
      tr.anim.t += dt * 0.7;
      if (tr.anim.t >= 1) { tr.obj.position.copy(tr.anim.to); tr.anim = null; }
      else tr.obj.position.lerpVectors(tr.anim.from, tr.anim.to, tr.anim.t);
    }

    // event countdown
    if (state.eventTimer !== null) {
      state.eventTimer -= dt;
      ui.updateEventTimer(state.eventTimer, EVENT_TIME);
      if (state.eventTimer <= 0) {
        state.eventTimer = null;
        const el = ui.mpFeedback;
        if (el && el.querySelector(".ev-opt") && !el.querySelector(".ev-warn")) {
          const warn = document.createElement("div");
          warn.className = "ev-warn";
          warn.style.cssText = "color:#ff9aa6;font-size:12px;margin:0 0 6px;line-height:1.45";
          warn.innerHTML = "<b>TIME EXPIRED</b> - no intervention was made, the aseptic session is compromised. Choose an option to continue.";
          el.insertBefore(warn, el.firstChild);
          el.querySelector(".timer").style.opacity = ".35";
        }
      }
    }
    updatePuffs(dt);
  }

  // gauges follow the live values
  gauges.forEach(function (g) {
    const s = sim.rooms[g.room];
    const val = s ? s.pa : 0;
    const t = Math.max(0, Math.min(1, val / g.max));
    const a = Math.PI * 0.75 + (Math.PI * 1.5) * t;
    g.pivot.rotation.z = a - Math.PI / 2;
  });

  renderer.render(scene, camera);
  frames++;
  if (frames === 1) { $("load-bar").style.width = "35%"; $("load-msg").innerHTML = "Building pressure cascade&hellip;"; }
  if (frames === 2) { $("load-bar").style.width = "72%"; $("load-msg").innerHTML = "Calibrating particle counters&hellip;"; }
  if (frames === 3) {
    $("loading-screen").classList.add("hidden");
    $("title-screen").classList.remove("hidden");
    $("load-bar").style.width = "100%";
    $("load-msg").innerHTML = "Facility ready - press Begin audit";
  }
}
loop();

// expose a little for debugging in the console
window.ISOLATE = { state: state, sim: sim, player: player, scene: scene, interactables: interactables, doors: doors };
