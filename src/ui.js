// ============================================================
//  ui.js - HUD, mission panel, quizzes, findings log, modals
// ============================================================
import { SECTIONS, FINDINGS } from "./findings.js";
import { ANNEX1 } from "./sim.js";

export class UI {
  constructor() {
    this.hud = document.getElementById("hud");
    this.toastWrap = document.getElementById("toast-wrap");
    this.prompt = document.getElementById("hud-prompt");
    this.promptText = document.getElementById("prompt-text");
    this.alarm = document.getElementById("alarm-banner");
    this.modal = document.getElementById("modal-wrap");
    this.modalTitle = document.getElementById("modal-title");
    this.modalBody = document.getElementById("modal-body");
    this.gaugePop = document.getElementById("gauge-pop");
    this.gpTitle = document.getElementById("gp-title");
    this.gpBody = document.getElementById("gp-body");
    this.mp = document.getElementById("hud-mission");
    this.mpTitle = document.getElementById("mp-title");
    this.mpDesc = document.getElementById("mp-desc");
    this.mpSteps = document.getElementById("mp-steps");
    this.mpFeedback = document.getElementById("mp-feedback");
    this.mpClose = document.getElementById("mp-close");
  }

  // ---- toasts ---------------------------------------------------
  toast(text, kind) {
    const d = document.createElement("div");
    d.className = "toast" + (kind ? " " + kind : "");
    d.innerHTML = text;
    this.toastWrap.appendChild(d);
    setTimeout(function () {
      d.style.transition = "opacity .4s, transform .4s";
      d.style.opacity = "0"; d.style.transform = "translateX(20px)";
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 420);
    }, 4200);
    while (this.toastWrap.children.length > 5) this.toastWrap.removeChild(this.toastWrap.firstChild);
  }

  // ---- hud ------------------------------------------------------
  setRoom(room, sim) {
    document.getElementById("hud-room").innerHTML = room.name;
    document.getElementById("hud-sub").innerHTML = "Grade " + room.grade + " &middot; ref: " + room.ref.replace("unclassified", "unclassified area");
    const g = document.getElementById("hud-grade");
    g.className = "grade g" + room.grade;
    g.innerHTML = room.grade === "U" ? "-" : room.grade;
  }

  setPressure(pa, compliant, alarm) {
    document.getElementById("hud-dp-val").innerHTML = (pa >= 0 ? "+" : "") + pa.toFixed(1);
    const st = document.getElementById("hud-dp-state");
    if (!compliant) { st.className = "bad"; st.innerHTML = "ALARM"; }
    else if (Math.abs(pa - alarm) > 0.9) { st.className = "warn"; st.innerHTML = "DRIFT"; }
    else { st.className = "ok"; st.innerHTML = "HOLD"; }
  }

  setParticles(v, limit) {
    const e = document.getElementById("hud-pc-val");
    e.innerHTML = Math.round(v).toLocaleString();
    e.className = v > limit ? "bad" : v > limit * 0.5 ? "warn" : "";
  }

  setScore(score, max, rank) {
    document.getElementById("hud-score").innerHTML = Math.round(score);
    document.getElementById("hud-grade-rank").innerHTML = rank;
    const arc = document.getElementById("score-arc");
    const pct = max ? Math.max(0, Math.min(1, score / max)) : 0;
    arc.style.strokeDashoffset = String(100.5 * (1 - pct));
    arc.style.stroke = pct > 0.8 ? "#2fd98a" : pct > 0.5 ? "#22e0ff" : "#ff5d6c";
  }

  setFindings(closed, total) {
    document.getElementById("hud-findings").innerHTML = closed + "/" + total;
  }

  setPrompt(text, key) {
    if (!text) { this.prompt.classList.add("hidden"); return; }
    this.prompt.classList.remove("hidden");
    this.promptText.innerHTML = text;
    const k = this.prompt.querySelector("kbd");
    if (k) k.innerHTML = key || "E";
  }

  setAlarm(text) {
    if (!text) { this.alarm.classList.add("hidden"); return; }
    this.alarm.classList.remove("hidden");
    this.alarm.innerHTML = text;
  }

  // ---- mission panel --------------------------------------------
  openMission(mission, state) {
    this.mp.classList.remove("hidden");
    this.mpTitle.innerHTML = mission.title;
    this.mpDesc.innerHTML = mission.desc;
    this.renderSteps(mission, state);
  }
  closeMission() { this.mp.classList.add("hidden"); }

  renderSteps(mission, state) {
    const idx = state.stepIndex;
    let h = "";
    mission.steps.forEach(function (s, i) {
      const done = state.done[s.id];
      const active = i === idx;
      h += '<li class="' + (done ? "done" : active ? "active" : "") + '">' + s.label + "</li>";
    });
    this.mpSteps.innerHTML = h;
  }

  feedback(kind, html) {
    if (!kind) { this.mpFeedback.className = "feedback"; this.mpFeedback.innerHTML = ""; return; }
    this.mpFeedback.className = "feedback " + kind;
    this.mpFeedback.innerHTML = html;
  }

  // ---- quiz widget ----------------------------------------------
  renderQuiz(step, questionIndex, onAnswer) {
    const q = step.questions[questionIndex];
    let h = '<div style="font-size:13px;line-height:1.55;margin:8px 0 10px"><b style="color:#22e0ff">Question ' +
      (questionIndex + 1) + " of " + step.questions.length + '</b><br>' + q.q + "</div>";
    q.o.forEach(function (o, i) {
      h += '<button class="btn quiz-opt" data-i="' + i + '" style="display:block;width:100%;text-align:left;margin:6px 0;font-size:12.5px;padding:9px 11px;line-height:1.45">' + o.t + "</button>";
    });
    this.mpFeedback.className = "feedback info";
    this.mpFeedback.innerHTML = h;
    const btns = this.mpFeedback.querySelectorAll(".quiz-opt");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        const i = Number(b.getAttribute("data-i"));
        btns.forEach(function (x) { x.disabled = true; x.style.opacity = ".45"; });
        b.style.opacity = "1";
        b.style.borderColor = q.o[i].ok ? "#2fd98a" : "#ff5d6c";
        b.style.background = q.o[i].ok ? "rgba(47,217,138,.14)" : "rgba(255,93,108,.14)";
        onAnswer(i);
      });
    });
  }

  renderEvent(step, promptText, choices, onChoice, timeLeft, timeMax) {
    let h = '<div style="font-size:13px;line-height:1.55;margin:8px 0 6px">' + promptText + "</div>";
    h += '<div class="timer"><i style="width:' + Math.max(0, (timeLeft / timeMax) * 100) + '%"></i></div>';
    choices.forEach(function (c, i) {
      h += '<button class="btn ev-opt" data-i="' + i + '" style="display:block;width:100%;text-align:left;margin:6px 0;font-size:12.5px;padding:9px 11px;line-height:1.45">' + c.t + "</button>";
    });
    this.mpFeedback.className = "feedback info";
    this.mpFeedback.innerHTML = h;
    this.mpFeedback.querySelectorAll(".ev-opt").forEach(function (b) {
      b.addEventListener("click", function () {
        const i = Number(b.getAttribute("data-i"));
        onChoice(i);
      });
    });
  }

  updateEventTimer(timeLeft, timeMax) {
    const bar = this.mpFeedback.querySelector(".timer i");
    if (bar) bar.style.width = Math.max(0, (timeLeft / timeMax) * 100) + "%";
  }

  // ---- modal -----------------------------------------------------
  openModal(title, html) {
    this.modalTitle.innerHTML = title;
    this.modalBody.innerHTML = html;
    this.modal.classList.remove("hidden");
  }
  closeModal() { this.modal.classList.add("hidden"); }

  findingsLog(state) {
    let h = '<p class="modal-note">Every finding raised by the inspection list. Status updates as you complete the missions. <b>' +
      state.closed.size + " of " + FINDINGS.length + "</b> findings closed.</p>";
    SECTIONS.forEach(function (s) {
      const rows = FINDINGS.filter(function (f) { return f.sec === s.key; });
      if (!rows.length) return;
      h += "<h4 style='margin:16px 0 6px;color:#22e0ff;font-size:12px;letter-spacing:.14em;text-transform:uppercase'>" + s.ref + " &middot; " + s.title + "</h4>";
      h += "<table class='data'><tr><th style='width:62px'>ID</th><th style='width:86px'>Severity</th><th>Finding</th><th style='width:92px'>Status</th></tr>";
      rows.forEach(function (f) {
        const closed = state.closed.has(f.id);
        const stCls = closed ? "closed" : state.open.has(f.id) ? "progress" : "open";
        const stTxt = closed ? "CLOSED" : state.open.has(f.id) ? "IN PROGRESS" : "OPEN";
        h += "<tr><td style='font-family:monospace;font-size:11px'>" + f.id + "</td>" +
          "<td><span class='sev " + f.sev + "'>" + f.sev.toUpperCase() + "</span></td>" +
          "<td><b>" + f.title + "</b><div style='color:#8aa0bd;margin-top:2px'>" + f.text + "</div>" +
          (f.evidence && f.evidence.length ? "<div style='color:#2fd98a;margin-top:3px;font-size:11.5px'>Evidence: " + f.evidence[f.evidence.length - 1] + "</div>" : "") +
          (closed && f.capa ? "<div style='color:#ffd479;margin-top:3px;font-size:11.5px'>CAPA: " + f.capa + "</div>" : "") +
          "</td><td><span class='st " + stCls + "'>" + stTxt + "</span></td></tr>";
      });
      h += "</table>";
    });
    return h;
  }

  // ---- gauge popup ----------------------------------------------
  showGauge(gauge, room, sim) {
    this.gaugePop.classList.remove("hidden");
    this.gpTitle.innerHTML = "Differential Pressure Gauge - " + gauge.label;
    const s = sim.rooms[room.id];
    const req = room.pa > 0 ? "&ge; " + 5 : "&le; -" + 3;
    let h = "<div class='gauge-row'><span>Reading</span><b style='color:" + (s.compliant ? "#2fd98a" : "#ff5d6c") + "'>" +
      (s.pa >= 0 ? "+" : "") + s.pa.toFixed(1) + " Pa</b><em>" + req + " required vs " + room.ref + "</em></div>";
    h += "<div class='gauge-row'><span>Target</span><b>" + (room.pa > 0 ? "+" : "") + room.pa + " Pa</b><em>set point</em></div>";
    h += "<div class='gauge-row'><span>Grade</span><b>" + room.grade + "</b><em>Annex 1 §4.3 cascade</em></div>";
    h += "<div class='gauge-row'><span>Particles</span><b>" + Math.round(s.particles).toLocaleString() + "</b><em>/m&sup3; &ge;0.5&micro;m, limit " + ANNEX1[room.grade].part05.toLocaleString() + "</em></div>";
    h += "<div class='gauge-row'><span>Viable</span><b>" + s.viable.toFixed(1) + "</b><em>CFU/m&sup3;, limit " + ANNEX1[room.grade].viable + "</em></div>";
    h += "<div style='margin-top:8px;font-size:11px;color:#8aa0bd'>15-minute trend</div>";
    h += "<div style='height:42px;margin-top:4px;background:rgba(255,255,255,.04);border:1px solid rgba(120,190,255,.18);border-radius:7px;position:relative'>" +
      "<svg viewBox='0 0 160 42' preserveAspectRatio='none' style='width:100%;height:100%'>" + this._spark(s.hist) + "</svg></div>";
    if (!s.compliant) h += "<div style='margin-top:8px;color:#ff9aa6;font-size:12px'>CASCADE BREACH - raise a deviation and investigate the HVAC.</div>";
    this.gpBody.innerHTML = h;
  }

  _spark(hist) {
    if (!hist || hist.length < 2) return "";
    const min = Math.min.apply(null, hist), max = Math.max.apply(null, hist);
    const lo = min - 1, hi = max + 1;
    const pts = hist.map(function (v, i) {
      const x = (i / (hist.length - 1)) * 160;
      const y = 42 - ((v - lo) / (hi - lo)) * 38 - 2;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    return '<polyline points="' + pts + '" fill="none" stroke="#22e0ff" stroke-width="1.6"/>';
  }
  hideGauge() { this.gaugePop.classList.add("hidden"); }
}
