// ============================================================
//  props.js - equipment, gauges, interlocked doors, stations
// ============================================================
import * as THREE from "../vendor/three.module.js";
import { softMat, makeSign, screenTexture, dialTexture, GRADE_COLOR } from "./gfx.js";
import { DOORS, ROOM_BY_ID } from "./world.js";

const STEEL = () => softMat(0xd6dee6, 0.35, 0.8);
const WHITE = () => softMat(0xf4f7fa, 0.55, 0.05);
const DARK = () => softMat(0x55636f, 0.55, 0.45);
const GLASS = () => new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.28, roughness: 0.12, metalness: 0.1 });

function mesh(geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// ---------------- doors ----------------
export function buildDoors(scene, interactables) {
  const list = [];
  DOORS.forEach(function (d) {
    const grp = new THREE.Group();
    const frameMat = STEEL();
    const half = d.w / 2;
    const across = d.axis === "z" ? "x" : "z";

    // frame posts
    if (d.axis === "z") {
      grp.add(mesh(new THREE.BoxGeometry(0.12, d.kind === "hatch" ? 1.1 : 2.15, 0.26), frameMat, -half - 0.08, (d.kind === "hatch" ? 1.1 : 2.15) / 2, 0));
      grp.add(mesh(new THREE.BoxGeometry(0.12, d.kind === "hatch" ? 1.1 : 2.15, 0.26), frameMat, half + 0.08, (d.kind === "hatch" ? 1.1 : 2.15) / 2, 0));
      grp.add(mesh(new THREE.BoxGeometry(d.w + 0.28, 0.14, 0.26), frameMat, 0, (d.kind === "hatch" ? 1.1 : 2.15) + 0.07, 0));
    } else {
      grp.add(mesh(new THREE.BoxGeometry(0.26, d.kind === "hatch" ? 1.1 : 2.15, 0.12), frameMat, 0, (d.kind === "hatch" ? 1.1 : 2.15) / 2, -half - 0.08));
      grp.add(mesh(new THREE.BoxGeometry(0.26, d.kind === "hatch" ? 1.1 : 2.15, 0.12), frameMat, 0, (d.kind === "hatch" ? 1.1 : 2.15) / 2, half + 0.08));
      grp.add(mesh(new THREE.BoxGeometry(0.26, 0.14, d.w + 0.28), frameMat, 0, (d.kind === "hatch" ? 1.1 : 2.15) + 0.07, 0));
    }

    // leaf
    let leaf, axis;
    if (d.kind === "hatch") {
      leaf = mesh(new THREE.BoxGeometry(d.axis === "z" ? d.w : 0.1, 0.9, d.axis === "z" ? 0.1 : d.w), STEEL(), 0, 0.55, 0);
      axis = d.axis === "z" ? "z" : "x";
    } else {
      leaf = mesh(new THREE.BoxGeometry(d.axis === "z" ? d.w : 0.08, 2.05, d.axis === "z" ? 0.08 : d.w),
        new THREE.MeshStandardMaterial({ color: 0xd9e2ec, roughness: 0.35, metalness: 0.55 }), 0, 1.03, 0);
      axis = d.axis === "z" ? "x" : "z";
    }
    grp.add(leaf);

    // vision panel on sliding doors
    if (d.kind === "slide") {
      const vp = mesh(new THREE.BoxGeometry(d.axis === "z" ? 0.5 : 0.03, 0.55, d.axis === "z" ? 0.03 : 0.5),
        new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.5 }), 0, 1.45, 0);
      grp.add(vp);
    }

    // interlock indicator
    const led = mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0x2fd98a }), d.axis === "z" ? half + 0.22 : 0, 2.02, d.axis === "z" ? 0 : half + 0.22);
    grp.add(led);
    const plate = mesh(new THREE.BoxGeometry(d.axis === "z" ? 0.22 : 0.06, 0.16, d.axis === "z" ? 0.06 : 0.22), DARK(),
      d.axis === "z" ? half + 0.22 : 0, 1.9, d.axis === "z" ? 0 : half + 0.22);
    grp.add(plate);

    grp.position.set(d.axis === "z" ? d.center : d.coord, 0, d.axis === "z" ? d.coord : d.center);
    scene.add(grp);

    const door = { def: d, group: grp, leaf: leaf, led: led, open: 0, target: 0, axis: axis };
    list.push(door);

    interactables.push({
      id: "door_" + d.id, kind: "door", label: d.label, door: door,
      pos: new THREE.Vector3(d.axis === "z" ? d.center : d.coord - 1.25, 1.2, d.axis === "z" ? d.coord + 0.95 : d.center),
      radius: 2.6, action: "door"
    });
  });
  return list;
}

// ---------------- gauges ----------------
export function buildGauges(scene, interactables) {
  const list = [];
  const specs = [
    { room: "garage",   pos: [13.78, 1.55, 2.4],  rotY: -Math.PI / 2, label: "GOWNING vs WH", max: 30, ref: "warehouse" },
    { room: "alc_dc",   pos: [14.12, 1.55, 7.6],  rotY:  Math.PI / 2, label: "ALOCK D/C", max: 30, ref: "garage" },
    { room: "corridor", pos: [21.12, 1.55, 7.6],  rotY:  Math.PI / 2, label: "CORRIDOR C", max: 30, ref: "unclassified" },
    { room: "alc_cb",   pos: [60.12, 1.55, 7.6],  rotY:  Math.PI / 2, label: "ALOCK C/B", max: 30, ref: "corridor" },
    { room: "prod_b",   pos: [67.12, 1.55, 10.4], rotY:  Math.PI / 2, label: "GRADE B vs C", max: 40, ref: "corridor" },
    { room: "grade_a",  pos: [79.6, 1.55, 12.12], rotY: 0,            label: "GRADE A vs B", max: 50, ref: "prod_b" },
    { room: "micro_an", pos: [49.12, 1.55, 0.2],  rotY:  Math.PI / 2, label: "MICRO ANTEROOM", max: 20, ref: "corridor" },
    { room: "micro_lab",pos: [49.12, 1.55, -8.0], rotY:  Math.PI / 2, label: "MICRO LAB", max: 20, ref: "micro_an" },
    { room: "utility",  pos: [57.12, 1.55, -6.0], rotY:  Math.PI / 2, label: "UTILITY vs C", max: 20, ref: "corridor" },
    { room: "qc",       pos: [21.12, 1.55, -6.0], rotY:  Math.PI / 2, label: "QC vs UNCL", max: 30, ref: "unclassified" }
  ];
  specs.forEach(function (s) {
    const grp = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.21, 40), new THREE.MeshStandardMaterial({ map: dialTexture(s.label, s.max), roughness: 0.4 }));
    grp.add(face);
    const needlePivot = new THREE.Group();
    const needle = mesh(new THREE.BoxGeometry(0.022, 0.17, 0.008), new THREE.MeshBasicMaterial({ color: 0xff5d6c }), 0, 0.06, 0.012);
    needlePivot.add(needle);
    needlePivot.position.z = 0.016;
    grp.add(needlePivot);
    grp.add(mesh(new THREE.CircleGeometry(0.028, 12), new THREE.MeshBasicMaterial({ color: 0x1b2634 }), 0, 0, 0.018));
    const rim = mesh(new THREE.TorusGeometry(0.215, 0.018, 8, 32), STEEL(), 0, 0, -0.005);
    grp.add(rim);
    grp.position.set(s.pos[0], s.pos[1], s.pos[2]);
    grp.rotation.y = s.rotY;
    scene.add(grp);

    const g = { room: s.room, ref: s.ref, label: s.label, pivot: needlePivot, max: s.max, spec: s, value: 0 };
    list.push(g);
    interactables.push({
      id: "gauge_" + s.room, kind: "gauge", label: "Read DP gauge - " + s.label,
      pos: new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]), radius: 2.4, gauge: g, action: "gauge"
    });
  });
  return list;
}

// ---------------- stations used by missions ----------------
function panel(x, y, z, rotY, w, h, lines, title, accent) {
  const grp = new THREE.Group();
  grp.add(mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.07), DARK(), 0, 0, -0.04));
  const scr = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: screenTexture(lines, accent, title) }), 0, 0, 0.01);
  grp.add(scr);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  return grp;
}

// ---------------- main props ----------------
export function buildProps(scene, interactables, doors) {
  const R = ROOM_BY_ID;

  // ===== GOWNING & ENTRY (Grade D) =====
  const g = R.garage;
  for (let i = 0; i < 4; i++) {
    const lk = mesh(new THREE.BoxGeometry(0.5, 1.9, 0.55), WHITE(), 1.1 + i * 0.62, 0.95, g.z0 + 0.35);
    scene.add(lk);
    const hd = mesh(new THREE.BoxGeometry(0.54, 0.05, 0.6), STEEL(), 1.1 + i * 0.62, 1.93, g.z0 + 0.35);
    scene.add(hd);
  }
  // bench + step-over
  const bench = mesh(new THREE.BoxGeometry(3.2, 0.45, 0.55), WHITE(), 6.5, 0.22, 2.2);
  scene.add(bench);
  const step = mesh(new THREE.BoxGeometry(0.55, 0.55, 2.6), WHITE(), 13.2, 0.27, 6.4);
  scene.add(step);
  // sink
  const sink = mesh(new THREE.BoxGeometry(1.1, 0.9, 0.55), STEEL(), 4.2, 0.45, g.z0 + 0.4);
  scene.add(sink);
  scene.add(mesh(new THREE.BoxGeometry(0.9, 0.06, 0.45), new THREE.MeshStandardMaterial({ color: 0x9fb4c4, roughness: 0.2, metalness: 0.9 }), 4.2, 0.88, g.z0 + 0.4));
  // mirror
  const mir = mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ color: 0xbcd6e6 }), 9.5, 1.55, g.z1 - 0.13);
  mir.rotation.y = Math.PI;
  scene.add(mir);
  // glove / mask boxes
  scene.add(mesh(new THREE.BoxGeometry(0.42, 0.32, 0.3), WHITE(), 11.6, 1.25, g.z1 - 0.35));
  scene.add(mesh(new THREE.BoxGeometry(0.42, 0.32, 0.3), WHITE(), 12.2, 1.25, g.z1 - 0.35));

  // CCS board (mission m1)
  const ccs = panel(7.0, 1.62, g.z1 - 0.12, Math.PI, 2.0, 1.25,
    ["CCS-001  Site-wide strategy", "  16 elements : 0 / 16 complete", "  Last review : 2019 (NOT REV)", "  Deviation links : NONE", "  CAPA status : OVERDUE"], "CONTAMINATION CONTROL STRATEGY", "#ffb648");
  scene.add(ccs);
  interactables.push({ id: "st_ccs", kind: "station", label: "Review the CCS board", pos: new THREE.Vector3(7.0, 1.62, g.z1 - 0.6), radius: 2.8, action: "station", station: "ccs" });

  // gowning station (mission m6)
  const gown = mesh(new THREE.BoxGeometry(1.6, 0.9, 0.7), WHITE(), 3.4, 0.45, 6.4);
  scene.add(gown);
  interactables.push({ id: "st_gown", kind: "station", label: "Gowning qualification station", pos: new THREE.Vector3(3.4, 1.2, 6.4), radius: 2.6, action: "station", station: "gown" });
  // training record board
  const tr = panel(11.0, 1.62, g.z1 - 0.12, Math.PI, 1.5, 0.95,
    ["TRAINING RECORDS", "  Aseptic technique : EXPIRED", "  Media fill participation : NONE", "  Gowning assessment : OVERDUE"], "PERSONNEL TRAINING", "#ff7ad9");
  scene.add(tr);
  interactables.push({ id: "st_train", kind: "station", label: "Training & gowning records", pos: new THREE.Vector3(11.0, 1.62, g.z1 - 0.6), radius: 2.6, action: "station", station: "train" });

  // ===== AIRLOCKS =====
  ["alc_dc", "alc_cb"].forEach(function (id) {
    const r = R[id];
    const p = panel(r.x0 + (id === "alc_dc" ? 1.1 : r.x1 - 1.1), 1.6, r.z1 - 0.12, Math.PI, 1.1, 0.7,
      ["INTERLOCK", "  Both doors closed = OK", "  OPEN = ALARM"], "AIRLOCK INTERLOCK", "#2fd98a");
    scene.add(p);
    interactables.push({ id: "st_lock_" + id, kind: "station", label: "Airlock interlock panel - " + r.name, pos: new THREE.Vector3(r.x0 + (id === "alc_dc" ? 1.1 : r.x1 - 1.1), 1.6, r.z1 - 0.6), radius: 2.6, action: "station", station: "interlock_" + id });
    // bench in airlock
    scene.add(mesh(new THREE.BoxGeometry(1.6, 0.45, 0.5), WHITE(), (r.x0 + r.x1) / 2, 0.22, r.z0 + 0.4));
  });

  // ===== GRADE C CORRIDOR =====
  const c = R.corridor;
  for (let i = 0; i < 3; i++) {
    scene.add(mesh(new THREE.BoxGeometry(0.5, 1.9, 0.5), WHITE(), 24 + i * 11, 0.95, c.z1 - 0.35));
  }
  const sink2 = mesh(new THREE.BoxGeometry(1.1, 0.9, 0.55), STEEL(), 33, 0.45, c.z0 + 0.4);
  scene.add(sink2);
  // pass-through hatch (material)
  const hatch = mesh(new THREE.BoxGeometry(1.4, 1.1, 0.2), STEEL(), 50, 0.9, c.z0 + 0.15);
  scene.add(hatch);
  interactables.push({ id: "st_hatch", kind: "station", label: "Material pass-through hatch", pos: new THREE.Vector3(50, 1.0, c.z0 + 0.7), radius: 2.6, action: "station", station: "hatch" });

  // ===== GRADE B PRODUCTION =====
  const p = R.prod_b;
  // filling line
  const line = mesh(new THREE.BoxGeometry(14, 0.9, 1.1), STEEL(), 80, 0.95, 8.2);
  scene.add(line);
  for (let i = 0; i < 9; i++) {
    scene.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 16), GLASS(), 74 + i * 1.4, 1.75, 8.2));
    scene.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 12), STEEL(), 74 + i * 1.4, 1.35, 8.2));
  }
  scene.add(mesh(new THREE.BoxGeometry(1.6, 2.2, 1.3), WHITE(), 88, 1.1, 8.2));   // capping machine
  scene.add(mesh(new THREE.BoxGeometry(0.9, 1.9, 0.9), STEEL(), 73, 0.95, 8.2));   // filler head
  interactables.push({ id: "st_line", kind: "station", label: "Aseptic filling line (media fill)", pos: new THREE.Vector3(80, 1.4, 6.9), radius: 3.0, action: "station", station: "mediafill" });
  interactables.push({ id: "st_capping", kind: "station", label: "Capping & CCI check station", pos: new THREE.Vector3(88, 1.4, 6.9), radius: 2.8, action: "station", station: "capping" });

  // RABS
  const rabs = mesh(new THREE.BoxGeometry(4.4, 2.6, 3.4), WHITE(), 71.5, 1.3, 15.5);
  scene.add(rabs);
  const rglass = mesh(new THREE.BoxGeometry(4.0, 1.6, 0.06), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.35 }), 71.5, 1.45, 13.78);
  scene.add(rglass);
  interactables.push({ id: "st_rabs", kind: "station", label: "RABS - open door / decontamination", pos: new THREE.Vector3(71.5, 1.4, 13.2), radius: 3.0, action: "station", station: "rabs" });

  // lyophiliser
  const ly = mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.6, 24), STEEL(), 92, 1.3, 17.5);
  scene.add(ly);
  scene.add(mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.25, 24), DARK(), 92, 2.7, 17.5));
  interactables.push({ id: "st_lyo", kind: "station", label: "Freeze dryer - integrity test", pos: new THREE.Vector3(92, 1.4, 15.6), radius: 3.0, action: "station", station: "lyo" });

  // filter integrity tester + PUPSIT bench
  const fit = mesh(new THREE.BoxGeometry(1.3, 1.0, 0.8), WHITE(), 95, 0.5, 6.5);
  scene.add(fit);
  interactables.push({ id: "st_pupsit", kind: "station", label: "Filter integrity tester (PUPSIT)", pos: new THREE.Vector3(95, 1.1, 6.5), radius: 2.6, action: "station", station: "pupsit" });

  // AHU / recovery panel in production
  const ahup = panel(69.0, 1.6, p.z0 + 0.14, 0, 1.4, 0.9,
    ["AHU-02  PRODUCTION", "  Filter dP : 340 Pa (HIGH)", "  Supply 0.55 m/s  OK", "  Recovery : NOT TESTED"], "AIR HANDLING UNIT", "#ff5d6c");
  scene.add(ahup);
  interactables.push({ id: "st_ahu_prod", kind: "station", label: "AHU-02 production panel", pos: new THREE.Vector3(69.0, 1.6, p.z0 + 0.7), radius: 2.8, action: "station", station: "ahu_prod" });

  // smoke study device
  const smoke = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.35, 14), DARK(), 68.5, 0.9, 6.0);
  scene.add(smoke);
  interactables.push({ id: "st_smoke", kind: "station", label: "Smoke study generator (airflow visualisation)", pos: new THREE.Vector3(68.5, 1.0, 6.0), radius: 2.6, action: "station", station: "smoke" });

  // trolley that blocks Grade A airflow (mission m3)
  const trolley = new THREE.Group();
  trolley.add(mesh(new THREE.BoxGeometry(1.1, 0.08, 0.7), STEEL(), 0, 0.9, 0));
  trolley.add(mesh(new THREE.BoxGeometry(1.1, 0.06, 0.05), STEEL(), 0, 0.55, 0));
  for (let i = 0; i < 4; i++) {
    const w = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), DARK(), (i % 2 ? 0.45 : -0.45), 0.08, (i < 2 ? 0.28 : -0.28));
    w.rotation.z = Math.PI / 2; trolley.add(w);
  }
  trolley.position.set(85.5, 0, 14.2);
  scene.add(trolley);
  interactables.push({ id: "st_trolley", kind: "station", label: "Obstructive equipment trolley (Grade A)", pos: new THREE.Vector3(85.5, 1.0, 14.2), radius: 2.6, action: "station", station: "trolley", obj: trolley });

  // ===== GRADE A SUITE =====
  const ga = R.grade_a;
  // unidirectional airflow ceiling
  const uaf = mesh(new THREE.BoxGeometry(17, 0.14, 5.2), new THREE.MeshBasicMaterial({ color: 0xf2fbff }), 83, 2.72, 15.5);
  scene.add(uaf);
  for (let i = 0; i < 8; i++) {
    const g1 = mesh(new THREE.BoxGeometry(17, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: 0xcfe8f5 }), 83, 2.63, 13.4 + i * 0.62);
    scene.add(g1);
  }
  // isolator
  const iso = mesh(new THREE.BoxGeometry(4.6, 2.4, 3.0), WHITE(), 88.5, 1.25, 15.6);
  scene.add(iso);
  const isoGlass = mesh(new THREE.BoxGeometry(3.9, 1.5, 0.06), new THREE.MeshBasicMaterial({ color: 0xa8ecff, transparent: true, opacity: 0.4 }), 88.5, 1.4, 14.08);
  scene.add(isoGlass);
  // glove ports
  for (let i = 0; i < 4; i++) {
    const gp = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 18), STEEL(), 86.8 + i * 1.15, 1.55, 14.02);
    gp.rotation.x = Math.PI / 2; scene.add(gp);
  }
  interactables.push({ id: "st_isolator", kind: "station", label: "Isolator - glove integrity & VHP cycle", pos: new THREE.Vector3(88.5, 1.4, 13.4), radius: 3.0, action: "station", station: "isolator" });
  // glove integrity tester
  const gt = mesh(new THREE.BoxGeometry(1.0, 1.2, 0.7), WHITE(), 84.6, 0.6, 13.4);
  scene.add(gt);
  interactables.push({ id: "st_glove", kind: "station", label: "Glove leak / integrity tester", pos: new THREE.Vector3(84.6, 1.1, 13.4), radius: 2.6, action: "station", station: "glove" });
  // particle counters
  const pc = mesh(new THREE.BoxGeometry(0.6, 1.4, 0.4), WHITE(), 75.5, 0.7, 12.4);
  scene.add(pc);
  const pcs = mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ map: screenTexture(["0.5um : 0", "5um   : 0"], "#2fd98a", "PARTICLE COUNT") }), 75.5, 1.15, 12.62);
  scene.add(pcs);
  interactables.push({ id: "st_counter", kind: "station", label: "Grade A continuous particle monitor", pos: new THREE.Vector3(75.5, 1.2, 12.9), radius: 2.6, action: "station", station: "counter" });
  // settle plate stand
  const sp = mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), STEEL(), 78.5, 0.45, 13.6);
  scene.add(sp);
  interactables.push({ id: "st_settle", kind: "station", label: "Settle plate / contact plate station", pos: new THREE.Vector3(78.5, 0.9, 13.6), radius: 2.4, action: "station", station: "settle" });

  // ===== QC LABORATORY =====
  const q = R.qc;
  const hplc = mesh(new THREE.BoxGeometry(2.2, 1.9, 1.0), WHITE(), 24, 0.95, q.z0 + 1.2);
  scene.add(hplc);
  const bench2 = mesh(new THREE.BoxGeometry(8, 0.9, 0.8), STEEL(), 31, 0.45, q.z0 + 1.0);
  scene.add(bench2);
  scene.add(mesh(new THREE.BoxGeometry(8, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: 0xd7e2ec, roughness: 0.25, metalness: 0.4 }), 31, 0.92, q.z0 + 1.0));
  // sterility test isolator
  const sto = mesh(new THREE.BoxGeometry(2.4, 2.0, 1.6), WHITE(), 36, 1.0, -4);
  scene.add(sto);
  interactables.push({ id: "st_sterility", kind: "station", label: "Sterility test isolator & sample selection", pos: new THREE.Vector3(36, 1.2, -3.0), radius: 2.8, action: "station", station: "sterility" });
  // visual inspection booth
  const vib = mesh(new THREE.BoxGeometry(2.6, 2.0, 1.4), WHITE(), 27.5, 1.0, -7.5);
  scene.add(vib);
  interactables.push({ id: "st_visual", kind: "station", label: "Visual inspection booth", pos: new THREE.Vector3(27.5, 1.2, -6.3), radius: 2.6, action: "station", station: "visual" });
  // data integrity terminal
  const dit = panel(33.5, 1.55, q.z0 + 0.12, 0, 1.6, 1.0,
    ["eLIMS / MES ACCESS", "  User : QA_SHARED", "  Last EM edit : 02:11 AM", "  Audit trail : OFF", "  Backdate : ENABLED"], "DATA INTEGRITY TERMINAL", "#ff5d6c");
  scene.add(dit);
  interactables.push({ id: "st_di", kind: "station", label: "eLIMS data integrity terminal", pos: new THREE.Vector3(33.5, 1.55, q.z0 + 0.75), radius: 2.8, action: "station", station: "di" });

  // ===== MICROBIOLOGY ANTEROOM =====
  const ma = R.micro_an;
  scene.add(mesh(new THREE.BoxGeometry(1.4, 0.9, 0.6), STEEL(), 44, 0.45, ma.z0 + 0.5));
  const mb = panel(45.6, 1.55, ma.z0 + 0.12, 0, 1.2, 0.75, ["CONTAINMENT", "  Lab DP : +5 Pa", "  Anteroom : -5 Pa", "  Separate AHU : YES"], "MICRO WING", "#2fd98a");
  scene.add(mb);
  interactables.push({ id: "st_microboard", kind: "station", label: "Micro wing containment board", pos: new THREE.Vector3(45.6, 1.55, ma.z0 + 0.7), radius: 2.6, action: "station", station: "microboard" });

  // ===== MICROBIOLOGY LAB =====
  const ml = R.micro_lab;
  // incubators (glowing)
  for (let i = 0; i < 3; i++) {
    const inc = mesh(new THREE.BoxGeometry(1.1, 1.9, 0.8), WHITE(), 50.6 + i * 1.3, 0.95, ml.z0 + 1.0);
    scene.add(inc);
    const door = mesh(new THREE.BoxGeometry(0.06, 1.5, 0.6), new THREE.MeshBasicMaterial({ color: 0x3a2a18 }), 51.15 + i * 1.3, 1.0, ml.z0 + 1.0);
    scene.add(door);
    const glow = new THREE.PointLight(0xffb060, 0.35, 3.2, 2);
    glow.position.set(51.15 + i * 1.3, 1.3, ml.z0 + 1.4);
    scene.add(glow);
  }
  // BSC / laminar flow bench
  const bsc = mesh(new THREE.BoxGeometry(2.2, 1.3, 0.9), WHITE(), 52.5, 0.65, -4);
  scene.add(bsc);
  const bscglass = mesh(new THREE.BoxGeometry(2.2, 0.7, 0.05), new THREE.MeshBasicMaterial({ color: 0xbdf0ff, transparent: true, opacity: 0.4 }), 52.5, 1.35, -3.55);
  scene.add(bscglass);
  interactables.push({ id: "st_bsc", kind: "station", label: "BSC / laminar flow bench & media prep", pos: new THREE.Vector3(52.5, 1.2, -3.2), radius: 2.6, action: "station", station: "bsc" });
  // autoclave in micro lab
  const auc = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.9, 20), STEEL(), 54.5, 0.95, -10);
  scene.add(auc);
  interactables.push({ id: "st_autoclave", kind: "station", label: "Media autoclave - BI / cycle check", pos: new THREE.Vector3(54.5, 1.2, -9.0), radius: 2.6, action: "station", station: "autoclave" });
  // colony counter / microscope bench
  const cb = mesh(new THREE.BoxGeometry(3.0, 0.9, 0.8), STEEL(), 51, 0.45, -8);
  scene.add(cb);
  interactables.push({ id: "st_colony", kind: "station", label: "Colony counter & microscope - species ID", pos: new THREE.Vector3(51, 1.1, -7.4), radius: 2.6, action: "station", station: "colony" });

  // ===== UTILITY PLANT =====
  const u = R.utility;
  // AHU
  const ahu = mesh(new THREE.BoxGeometry(5.0, 3.0, 3.4), STEEL(), 61, 1.5, -9);
  scene.add(ahu);
  const filt = mesh(new THREE.BoxGeometry(0.9, 1.2, 0.3), DARK(), 63.4, 1.4, -7.35);
  scene.add(filt);
  interactables.push({ id: "st_ahu", kind: "station", label: "AHU-02 filter section", pos: new THREE.Vector3(63.4, 1.4, -6.8), radius: 2.8, action: "station", station: "ahu" });
  // WFI loop
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0xd8e6f2, roughness: 0.3, metalness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const pipe = mesh(new THREE.CylinderGeometry(0.09, 0.09, 14, 12), pipeMat, 68 + i * 0.3, 2.5, -9);
    pipe.rotation.z = Math.PI / 2; scene.add(pipe);
  }
  const wfi = panel(68, 1.6, -12.0 + 0.14, 0, 1.7, 1.05,
    ["WFI LOOP  SKU-201", "  Loop temp logger : NOT FITTED", "  TOC 0.34 ppm  OK", "  Endotoxin trend : IGNORED"], "WATER FOR INJECTION", "#22e0ff");
  scene.add(wfi);
  interactables.push({ id: "st_wfi", kind: "station", label: "WFI loop hot-well sampling point", pos: new THREE.Vector3(68, 1.6, -11.2), radius: 2.8, action: "station", station: "wfi" });
  // clean steam + N2 manifold
  const n2 = panel(74, 1.6, -12.0 + 0.14, 0, 1.5, 0.95,
    ["CLEAN STEAM / N2", "  Condensate endotoxin : NOT TESTED", "  N2 filter : ABSENT", "  Point-of-use check : NONE"], "GAS & STEAM UTILITIES", "#ffb648");
  scene.add(n2);
  interactables.push({ id: "st_gas", kind: "station", label: "Clean steam & nitrogen manifold", pos: new THREE.Vector3(74, 1.6, -11.2), radius: 2.8, action: "station", station: "gas" });
  // chiller / vacuum risk
  const ch = mesh(new THREE.BoxGeometry(2.4, 2.2, 2.0), DARK(), 77.5, 1.1, -6);
  scene.add(ch);
  interactables.push({ id: "st_chiller", kind: "station", label: "Vacuum / cooling system - heat exchanger", pos: new THREE.Vector3(77.5, 1.2, -4.8), radius: 2.6, action: "station", station: "chiller" });

  // ===== WAREHOUSE =====
  const wh = R.warehouse;
  for (let i = 0; i < 3; i++) {
    const rack = mesh(new THREE.BoxGeometry(6, 3.2, 0.7), STEEL(), 3 + i * 5, 1.6, wh.z0 + 0.5);
    scene.add(rack);
    for (let k = 0; k < 3; k++) {
      scene.add(mesh(new THREE.BoxGeometry(5.4, 0.12, 0.9), new THREE.MeshStandardMaterial({ color: 0xc9b58c, roughness: 0.9 }), 3 + i * 5, 0.8 + k * 0.95, wh.z0 + 0.5));
    }
  }
  interactables.push({ id: "st_store", kind: "station", label: "Component store - sterile parts & supplier records", pos: new THREE.Vector3(8, 1.2, wh.z0 + 1.4), radius: 2.8, action: "station", station: "store" });

  return interactables;
}
