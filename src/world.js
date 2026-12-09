// ============================================================
//  world.js - facility layout, seamless cleanroom flooring, walls, doors
// ============================================================
import * as THREE from "../vendor/three.module.js";
import { wallTexture, hepaTexture, makeSign, softMat, GRADE_COLOR } from "./gfx.js";

export const WALL_H = 3.2;

// --- rooms ------------------------------------------------------
export const ROOMS = [
  { id: "warehouse",  name: "Materials Warehouse",       grade: "D", pa: 5,   ref: "unclassified", h: 3.4, x0: 0,  z0: -12, x1: 16, z1: 0 },
  { id: "garage",     name: "Gowning & Entry",           grade: "D", pa: 15,  ref: "warehouse",    h: 3.2, x0: 0,  z0: 0,   x1: 14, z1: 11 },
  { id: "alc_dc",     name: "Airlock D to C",            grade: "D", pa: 12,  ref: "garage",       h: 3.0, x0: 14, z0: 4,   x1: 21, z1: 9,  airlock: true },
  { id: "corridor",   name: "Grade C Corridor",          grade: "C", pa: 10,  ref: "unclassified", h: 3.2, x0: 21, z0: 4,   x1: 60, z1: 9 },
  { id: "alc_cb",     name: "Airlock C to B",            grade: "B", pa: 12,  ref: "corridor",     h: 3.0, x0: 60, z0: 4,   x1: 67, z1: 9,  airlock: true },
  { id: "prod_b",     name: "Grade B Aseptic Production",grade: "B", pa: 20,  ref: "corridor",     h: 3.2, x0: 67, z0: 4,   x1: 97, z1: 20 },
  { id: "grade_a",    name: "Grade A Aseptic Suite",     grade: "A", pa: 30,  ref: "prod_b",       h: 2.9, x0: 73, z0: 12,  x1: 93, z1: 19 },
  { id: "qc",         name: "QC Laboratory",             grade: "C", pa: 10,  ref: "unclassified", h: 3.0, x0: 21, z0: -12, x1: 39, z1: 4 },
  { id: "micro_an",   name: "Micro Anteroom",            grade: "D", pa: -5,  ref: "corridor",     h: 2.9, x0: 43, z0: -12, x1: 49, z1: 4 },
  { id: "micro_lab",  name: "Microbiology Laboratory",   grade: "B", pa: 5,   ref: "micro_an",     h: 2.9, x0: 49, z0: -12, x1: 56, z1: 4 },
  { id: "utility",    name: "Utility Plant (HVAC/WFI)",  grade: "U", pa: -5,  ref: "corridor",     h: 3.4, x0: 57, z0: -12, x1: 79, z1: 4 }
];

export const ROOM_BY_ID = {};
ROOMS.forEach(function (r) { ROOM_BY_ID[r.id] = r; });

export const DOORS = [
  { id: "D1",  axis: "z", coord: 0,  center: 5.7,  w: 1.5, a: "garage",     b: "warehouse",  label: "Materials Pass-Through Hatch", kind: "hatch" },
  { id: "D2",  axis: "x", coord: 14, center: 6.0,  w: 1.5, a: "garage",     b: "alc_dc",     label: "Airlock D/C - Inner", kind: "slide", lock: "L1" },
  { id: "D3",  axis: "x", coord: 21, center: 6.0,  w: 1.5, a: "alc_dc",     b: "corridor",   label: "Airlock D/C - Outer", kind: "slide", lock: "L1" },
  { id: "D4",  axis: "x", coord: 60, center: 6.0,  w: 1.5, a: "corridor",   b: "alc_cb",     label: "Airlock C/B - Inner", kind: "slide", lock: "L2" },
  { id: "D5",  axis: "x", coord: 67, center: 6.0,  w: 1.5, a: "alc_cb",     b: "prod_b",     label: "Airlock C/B - Outer", kind: "slide", lock: "L2" },
  { id: "D6",  axis: "z", coord: 12, center: 81.7, w: 1.5, a: "prod_b",     b: "grade_a",    label: "Grade A Suite - Grade A Air Shower", kind: "slide" },
  { id: "D7",  axis: "z", coord: 4,  center: 27.7, w: 1.5, a: "corridor",   b: "qc",         label: "QC Laboratory Door", kind: "slide" },
  { id: "D8",  axis: "z", coord: 4,  center: 45.7, w: 1.5, a: "corridor",   b: "micro_an",   label: "Micro Wing Containment Door", kind: "slide" },
  { id: "D9",  axis: "x", coord: 49, center: -4.0, w: 1.5, a: "micro_an",   b: "micro_lab",  label: "Micro Lab - Gowning Airlock", kind: "slide" },
  { id: "D10", axis: "z", coord: 4,  center: 57.7, w: 1.5, a: "corridor",   b: "utility",    label: "Utility Plant Door", kind: "slide" }
];

function overlaps(a0, a1, b0, b1) { return Math.max(a0, b0) < Math.min(a1, b1); }

// Seamless poured-epoxy cleanroom texture (no tile grout lines per Annex 1 §4.5)
function seamlessEpoxyTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#eef3f8";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle non-slip micro-speckle fleck typical of pharmaceutical poured epoxy
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 1.4 + 0.4;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(150,170,190,0.22)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildWorld(scene) {
  const g = new THREE.Group();
  scene.add(g);

  const wTex = wallTexture();
  const epoxyTex = seamlessEpoxyTexture();
  const walls = [];
  const claimed = [];
  const openings = [];

  DOORS.forEach(function (d) { openings.push({ axis: d.axis, coord: d.coord, center: d.center, w: d.w }); });

  function claimSegs(axis, coord, s0, s1) {
    const out = [];
    let cur = s0;
    const cl = claimed.filter(function (c) { return c.axis === axis && Math.abs(c.coord - coord) < 0.01; })
      .map(function (c) { return [c.s0, c.s1]; })
      .sort(function (a, b) { return a[0] - b[0]; });
    cl.forEach(function (c) {
      if (c[1] <= cur) return;
      if (c[0] > cur) out.push([cur, Math.min(c[0], s1)]);
      cur = Math.max(cur, c[1]);
      if (cur >= s1) return;
    });
    if (cur < s1) out.push([cur, s1]);
    return out.filter(function (s) { return s[1] - s[0] > 0.02; });
  }

  const wallMat = softMat(0xd4dfe9, 0.55, 0.08, wTex);

  function addWallSegment(axis, coord, s0, s1, height) {
    const th = 0.18;
    let cx, cz, w, d;
    if (axis === "z") { cx = (s0 + s1) / 2; cz = coord; w = s1 - s0; d = th; }
    else { cx = coord; cz = (s0 + s1) / 2; w = th; d = s1 - s0; }
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), wallMat);
    m.position.set(cx, height / 2, cz);
    g.add(m);
    walls.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
  }

  ROOMS.forEach(function (r) {
    const sides = [
      { axis: "z", coord: r.z0, s0: r.x0, s1: r.x1 },
      { axis: "z", coord: r.z1, s0: r.x0, s1: r.x1 },
      { axis: "x", coord: r.x0, s0: r.z0, s1: r.z1 },
      { axis: "x", coord: r.x1, s0: r.z0, s1: r.z1 }
    ];
    sides.forEach(function (sd) {
      const segs = claimSegs(sd.axis, sd.coord, sd.s0, sd.s1);
      segs.forEach(function (sg) {
        const ops = openings.filter(function (o) {
          return o.axis === sd.axis && Math.abs(o.coord - sd.coord) < 0.01 &&
            overlaps(o.center - o.w / 2, o.center + o.w / 2, sg[0], sg[1]);
        }).sort(function (a, b) { return a.center - b.center; });
        let cursor = sg[0];
        ops.forEach(function (o) {
          const a = o.center - o.w / 2, b = o.center + o.w / 2;
          if (a > cursor) addWallSegment(sd.axis, sd.coord, cursor, a, r.h);
          cursor = Math.max(cursor, b);
        });
        if (cursor < sg[1]) addWallSegment(sd.axis, sd.coord, cursor, sg[1], r.h);
        claimed.push({ axis: sd.axis, coord: sd.coord, s0: sg[0], s1: sg[1] });
      });
    });
  });

  // Interior partition around Grade A suite
  const ga = ROOM_BY_ID.grade_a;
  addWallSegment("z", ga.z0, ga.x0, ga.x1, ga.h);
  addWallSegment("z", ga.z1, ga.x0, ga.x1, ga.h);
  addWallSegment("x", ga.x0, ga.z0, ga.z1, ga.h);
  addWallSegment("x", ga.x1, ga.z0, ga.z1, ga.h);
  walls.push({ x0: ga.x0 - 0.09, x1: ga.x0 + 0.09, z0: ga.z0, z1: ga.z1 });
  walls.push({ x0: ga.x1 - 0.09, x1: ga.x1 + 0.09, z0: ga.z0, z1: ga.z1 });
  walls.push({ x0: ga.x0, x1: ga.x1, z0: ga.z0 - 0.09, z1: ga.z0 + 0.09 });
  walls.push({ x0: ga.x0, x1: ga.x1, z0: ga.z1 - 0.09, z1: ga.z1 + 0.09 });

  // Seamless monolithic cleanroom epoxy flooring (smooth, impervious, unbroken)
  ROOMS.forEach(function (r) {
    const ft = epoxyTex.clone();
    ft.needsUpdate = true;
    ft.repeat.set((r.x1 - r.x0) / 3, (r.z1 - r.z0) / 3);
    const floorColor =
      r.grade === "A" ? 0xe5f0fa :
      r.grade === "B" ? 0xd9eae3 :
      r.grade === "C" ? 0xd5e2ec :
      r.grade === "D" ? 0xe2ddd2 : 0xbcc5ce;

    const m = new THREE.MeshStandardMaterial({
      map: ft,
      color: floorColor,
      roughness: r.grade === "U" ? 0.65 : 0.24, // glossy seamless epoxy in cleanrooms
      metalness: r.grade === "U" ? 0.05 : 0.12
    });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), m);
    f.rotation.x = -Math.PI / 2;
    f.position.set((r.x0 + r.x1) / 2, r.id === "grade_a" ? 0.012 : 0, (r.z0 + r.z1) / 2);
    g.add(f);
  });

  // Ceilings
  ROOMS.forEach(function (r) {
    const ht = hepaTexture();
    const clean = r.grade === "A" || r.grade === "B";
    ht.repeat.set((r.x1 - r.x0) / 3, (r.z1 - r.z0) / 3);
    const c = new THREE.Mesh(
      new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0),
      new THREE.MeshStandardMaterial({ map: clean ? ht : null, color: clean ? 0xffffff : 0xe9eff6, roughness: 0.88, metalness: 0.02 })
    );
    c.rotation.x = Math.PI / 2;
    c.position.set((r.x0 + r.x1) / 2, r.h, (r.z0 + r.z1) / 2);
    g.add(c);

    const n = Math.max(1, Math.floor((r.z1 - r.z0) / 6));
    for (let i = 0; i < n; i++) {
      const z = r.z0 + (r.z1 - r.z0) * (i + 0.5) / n;
      const lm = new THREE.Mesh(
        new THREE.BoxGeometry((r.x1 - r.x0) * 0.5, 0.04, 0.26),
        new THREE.MeshBasicMaterial({ color: clean ? 0xffffff : 0xf2f8ff })
      );
      lm.position.set((r.x0 + r.x1) / 2, r.h - 0.05, z);
      g.add(lm);
    }
  });

  // Grade-coded wall band, flush sanitary coving & room signage
  ROOMS.forEach(function (r) {
    const tint = GRADE_COLOR[r.grade] || GRADE_COLOR.U;
    const bandMat = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.85 });
    const sides = [
      { axis: "z", coord: r.z0, s0: r.x0, s1: r.x1 },
      { axis: "z", coord: r.z1, s0: r.x0, s1: r.x1 },
      { axis: "x", coord: r.x0, s0: r.z0, s1: r.z1 },
      { axis: "x", coord: r.x1, s0: r.z0, s1: r.z1 }
    ];
    const covingMat = softMat(0x9fb0c0, 0.35, 0.1);
    sides.forEach(function (sd) {
      const ops = openings.filter(function (o) {
        return o.axis === sd.axis && Math.abs(o.coord - sd.coord) < 0.01 &&
          overlaps(o.center - o.w / 2, o.center + o.w / 2, sd.s0, sd.s1);
      }).sort(function (a, b) { return a.center - b.center; });
      const segs = [];
      let cur = sd.s0;
      ops.forEach(function (o) {
        const a = o.center - o.w / 2, b = o.center + o.w / 2;
        if (a > cur) segs.push([cur, a]);
        cur = Math.max(cur, b);
      });
      if (cur < sd.s1) segs.push([cur, sd.s1]);
      const inward = sd.axis === "z" ? (Math.abs(sd.coord - r.z0) < 0.01 ? 1 : -1)
        : (Math.abs(sd.coord - r.x0) < 0.01 ? 1 : -1);
      segs.forEach(function (sg) {
        const len = sg[1] - sg[0];
        if (len < 0.6) return;
        const cx = sd.axis === "z" ? (sg[0] + sg[1]) / 2 : sd.coord + inward * 0.115;
        const cz = sd.axis === "z" ? sd.coord + inward * 0.115 : (sg[0] + sg[1]) / 2;
        const w = sd.axis === "z" ? len : 0.03, d = sd.axis === "z" ? 0.03 : len;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), bandMat);
        b.position.set(cx, 2.02, cz);
        g.add(b);
        const cv = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), covingMat);
        cv.position.set(cx, 0.06, cz);
        g.add(cv);
      });
    });

    const sgn = makeSign(r.name, "Grade " + r.grade + "  |  target " + (r.pa > 0 ? "+" : "") + r.pa + " Pa", "#" + tint.toString(16).padStart(6, "0"), 2.6);
    sgn.position.set(r.x0 + 3.4, 2.6, r.z0 + 0.14);
    g.add(sgn);
    const sgn2 = makeSign(r.name, "Grade " + r.grade + "  |  target " + (r.pa > 0 ? "+" : "") + r.pa + " Pa", "#" + tint.toString(16).padStart(6, "0"), 2.6);
    sgn2.position.set(r.x1 - 3.4, 2.6, r.z1 - 0.14);
    sgn2.rotation.y = Math.PI;
    g.add(sgn2);
  });

  return { group: g, walls: walls };
}
