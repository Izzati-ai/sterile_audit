// ============================================================
//  sim.js - live pressure cascade, particle transport, alarms
// ============================================================
import { ROOMS, ROOM_BY_ID, DOORS } from "./world.js";

export const ANNEX1 = {
  A: { part05: 0,      part5: 0,      viable: 20,  label: "Grade A" },
  B: { part05: 3520,   part5: 29,     viable: 10,  label: "Grade B" },
  C: { part05: 352000, part5: 2930,   viable: 100, label: "Grade C" },
  D: { part05: 3520000,part5: 29300,  viable: 200, label: "Grade D" },
  U: { part05: 3520000,part5: 29300,  viable: 200, label: "Unclassified" }
};

export const BASE_PARTICLES = { A: 0, B: 620, C: 3600, D: 11000, U: 9000 };
export const VIE = { A: 0, B: 1, C: 4, D: 8, U: 8 };

const REQ = {
  warehouse: { dir: 1, min: 5 },  garage: { dir: 1, min: 10 }, alc_dc: { dir: 1, min: 5 },
  corridor: { dir: 1, min: 5 },   alc_cb: { dir: 1, min: 5 },   prod_b: { dir: 1, min: 10 },
  grade_a: { dir: 1, min: 10 },  qc: { dir: 1, min: 5 },      micro_an: { dir: -1, min: 3 },
  micro_lab: { dir: 1, min: 5 },  utility: { dir: -1, min: 3 }
};

export class Sim {
  constructor(doors, opts) {
    this.opts = opts || {};
    this.doors = doors;
    this.time = 0;
    this.rooms = {};
    ROOMS.forEach(function (r) {
      this.rooms[r.id] = {
        id: r.id, grade: r.grade, pa: r.pa, paTarget: r.pa, ref: r.ref,
        particles: BASE_PARTICLES[r.grade], viable: VIE[r.grade],
        hist: [], peak: 0, excursion: false, excursionSince: 0, doorOpen: false
      };
    }, this);
    // the site arrives with real, live problems: a loaded AHU filter (cascade breach)
    // and an obstruction in the Grade A unidirectional airflow zone
    this.faults = { ahuFilter: true, airflowBlocked: true, gloveFail: true, vhpUnvalidated: true, wfiTemp: false, diShared: true };
    this.alarms = [];
    this.deviations = [];
    this.events = [];
    this.playerRoom = "garage";
    this.excursionLog = [];
    this.lastExcursion = {};
    this.recomputeTargets();
    // the site is found in this state: start each room at its (faulted) set point
    ROOMS.forEach(function (r) { this.rooms[r.id].pa = this.rooms[r.id].paTarget; }, this);
  }

  emit(type, payload) { this.events.push({ type: type, payload: payload }); }

  // --- doors ----------------------------------------------------
  canOpen(door) {
    if (!door.def.lock) return true;
    const partner = this.doors.filter(function (d) { return d.def.lock === door.def.lock && d !== door; })[0];
    if (partner && partner.open > 0.55) {
      this.emit("alarm", { code: "INTERLOCK", text: "INTERLOCK VIOLATION - " + door.def.label + " cannot open while " + partner.def.label + " is open" });
      return false;
    }
    return true;
  }

  toggleDoor(door) {
    if (door.target > 0.5) { door.target = 0; this.emit("doorClose", { door: door }); return; }
    if (!this.canOpen(door)) return false;
    door.target = 1;
    this.emit("doorOpen", { door: door });
    return true;
  }

  // --- faults ---------------------------------------------------
  setFault(name, on) { this.faults[name] = on; this.recomputeTargets(); }
  recomputeTargets() {
    ROOMS.forEach(function (r) {
      const s = this.rooms[r.id];
      let t = r.pa;
      if (r.id === "prod_b" && this.faults.ahuFilter) t = 8;
      if (r.id === "grade_a" && this.faults.airflowBlocked) t = 26;
      s.paTarget = t;
    }, this);
  }

  // --- main update ----------------------------------------------
  update(dt, player) {
    this.time += dt;
    const R = this.rooms;

    // door animation
    this.doors.forEach(function (d) {
      const prev = d.open;
      d.open += (d.target - d.open) * Math.min(1, dt * 3.4);
      if (Math.abs(d.open - d.target) < 0.002) d.open = d.target;
      const travel = d.def.kind === "hatch" ? 1.5 : 1.45;
      if (d.axis === "x") d.leaf.position.x = d.open * travel;
      else d.leaf.position.z = d.open * travel;
      const locked = d.def.lock && this.doors.some(function (o) {
        return o.def.lock === d.def.lock && o !== d && o.open > 0.55;
      });
      const col = locked ? 0xff5d6c : (d.open > 0.05 ? 0xffb648 : 0x2fd98a);
      d.led.material.color.setHex(col);
      if (prev < 0.05 && d.open >= 0.05) {
        const a = R[d.def.a], b = R[d.def.b];
        a.doorOpen = true; b.doorOpen = true;
      }
      if (d.open <= 0.05) { R[d.def.a].doorOpen = false; R[d.def.b].doorOpen = false; }
    }, this);

    // pressure equalisation through open doors
    this.doors.forEach(function (d) {
      if (d.open < 0.08) return;
      const a = R[d.def.a], b = R[d.def.b];
      const diff = a.pa - b.pa;
      const k = d.open * dt * 0.55 * (d.def.w / 1.5);
      const move = diff * k;
      a.pa -= move; b.pa += move;
      // contamination travels from LOW pressure to HIGH pressure
      const from = diff > 0 ? b : a, to = diff > 0 ? a : b;
      const leak = (0.6 + Math.abs(diff) * 0.12) * d.open * dt * 42;
      const moved = Math.min(from.particles * 0.35, leak);
      from.particles -= moved; to.particles += moved;
      to.viable = Math.min(to.viable + moved * 0.004, 40);
    }, this);

    // HVAC recovery pulls each room back to its set point
    ROOMS.forEach(function (r) {
      const s = R[r.id];
      const tau = r.id === "grade_a" ? 9 : r.id === "prod_b" ? 11 : 8;
      s.pa += (s.paTarget - s.pa) * Math.min(1, dt / tau);
      const decay = Math.min(1, dt / (r.id === "grade_a" ? 10 : 14));
      s.particles += (BASE_PARTICLES[r.grade] - s.particles) * decay * 0.6;
      s.viable += (VIE[r.grade] - s.viable) * decay * 0.5;
      if (s.particles > s.peak) s.peak = s.particles;
      s.hist.push(Math.round(s.pa * 10) / 10);
      if (s.hist.length > 160) s.hist.shift();
    }, this);

    // player activity
    if (player && player.room) {
      const s = R[player.room];
      const moving = player.speed > 0.4;
      const fast = player.speed > 3.9;
      const grade = ROOM_BY_ID[player.room].grade;
      const mult = grade === "A" ? 3.2 : grade === "B" ? 1.6 : 1;
      if (moving) {
        const add = (fast ? 26 : 7) * mult * dt;
        s.particles += add;
        if (fast && grade === "A") this.emit("violation", { code: "RAPID_MOVEMENT", text: "Rapid movement in Grade A - Annex 1 §7 aseptic behaviour violation" });
      }
      this.playerRoom = player.room;
    }

    // blocked unidirectional airflow keeps the Grade A count elevated
    if (this.faults.airflowBlocked) {
      R.grade_a.particles += 14 * dt;
      R.grade_a.viable += 0.02 * dt;
    }

    // excursion detection against Annex 1 limits
    ROOMS.forEach(function (r) {
      const s = R[r.id];
      const lim = ANNEX1[r.grade].part05;
      const now = s.particles > lim;
      if (now && !s.excursion) {
        s.excursion = true; s.excursionSince = this.time;
        this.lastExcursion[r.id] = Math.round(s.particles);
        const ev = { room: r.id, grade: r.grade, value: Math.round(s.particles), limit: lim, t: this.time, status: "OPEN" };
        this.excursionLog.push(ev);
        this.emit("excursion", ev);
        this.deviations.push({ type: "Environmental excursion", room: r.id, text: "Grade " + r.grade + " particle count " + Math.round(s.particles) + "/m3 exceeds Annex 1 limit of " + lim + "/m3", sev: r.grade === "A" || r.grade === "B" ? "critical" : "major" });
      }
      if (!now && s.excursion) { s.excursion = false; }
    }, this);

    // cascade compliance
    this.alarms = [];
    ROOMS.forEach(function (r) {
      const s = R[r.id], q = REQ[r.id];
      const ok = q.dir > 0 ? s.pa >= q.min : s.pa <= -q.min;
      s.compliant = ok;
      if (!ok) this.alarms.push({ room: r.id, name: r.name, pa: s.pa, need: q.min, dir: q.dir });
    }, this);
  }

  roomAt(x, z) {
    if (!this._order) {
      this._order = ROOMS.slice().sort(function (a, b) {
        return ((a.x1 - a.x0) * (a.z1 - a.z0)) - ((b.x1 - b.x0) * (b.z1 - b.z0));
      });
    }
    for (let i = 0; i < this._order.length; i++) {
      const r = this._order[i];
      if (x >= r.x0 - 0.12 && x <= r.x1 + 0.12 && z >= r.z0 - 0.12 && z <= r.z1 + 0.12) return r.id;
    }
    return null;
  }
}
