// ============================================================
//  gfx.js - procedural textures, materials and signage helpers
//  (no external image assets: everything is generated on canvas)
// ============================================================
import * as THREE from "../vendor/three.module.js";

export const GRADE_COLOR = { A: 0xff7ad9, B: 0x2fd98a, C: 0x22e0ff, D: 0xffb648, U: 0x93a4b8 };

export function cv(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return { c: c, x: c.getContext("2d") };
}

function tex(canvas, rx, ry) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.repeat.set(rx || 1, ry || 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// epoxy floor with 0.5 m tile joints and a faint specular sheen
export function floorTexture() {
  const o = cv(256, 256), x = o.c.getContext ? null : null;
  const g = o.c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = "rgba(0,0,0," + (Math.random() * 0.035) + ")";
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  g.strokeStyle = "rgba(120,130,140,.45)"; g.lineWidth = 2;
  g.strokeRect(1, 1, 254, 254);
  g.strokeStyle = "rgba(150,160,170,.22)"; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 256); g.moveTo(256, 0); g.lineTo(0, 256); g.stroke();
  return tex(o.c, 1, 1);
}

// sandwich-panel wall: vertical seams + a horizontal joint
export function wallTexture() {
  const o = cv(256, 512), g = o.c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = "rgba(0,0,0," + (Math.random() * 0.03) + ")";
    g.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }
  g.strokeStyle = "rgba(110,120,132,.40)"; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); }
  g.strokeStyle = "rgba(110,120,132,.22)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, 168); g.lineTo(256, 168); g.stroke();
  return tex(o.c, 1, 1);
}

// HEPA diffuser grid used on A/B ceilings
export function hepaTexture() {
  const o = cv(128, 128), g = o.c.getContext("2d");
  g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#b9c3cd";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) g.fillRect(c * 32 + 4, r * 32 + 4, 24, 24);
  g.strokeStyle = "#8d99a6"; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128);
  return tex(o.c, 1, 1);
}

// ---- signage -------------------------------------------------
export function signTexture(title, sub, accent) {
  const o = cv(512, 160), g = o.c.getContext("2d");
  g.fillStyle = "#0e1a2b"; g.fillRect(0, 0, 512, 160);
  g.fillStyle = accent || "#22e0ff"; g.fillRect(0, 0, 12, 160);
  g.fillStyle = "#eaf3fb"; g.font = "bold 44px Arial"; g.textBaseline = "middle";
  g.fillText(title, 34, 62);
  if (sub) { g.fillStyle = "#93a9c2"; g.font = "24px Arial"; g.fillText(sub, 34, 112); }
  const t = new THREE.CanvasTexture(o.c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeSign(title, sub, accent, w) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w || 2.2, (w || 2.2) * 0.3125),
    new THREE.MeshBasicMaterial({ map: signTexture(title, sub, accent) })
  );
  return m;
}

// ---- HMI / control panel screen -----------------------------
export function screenTexture(lines, accent, title) {
  const o = cv(512, 320), g = o.c.getContext("2d");
  g.fillStyle = "#050c16"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = accent || "#22e0ff"; g.lineWidth = 3; g.strokeRect(4, 4, 504, 312);
  g.fillStyle = accent || "#22e0ff"; g.font = "bold 22px monospace";
  g.fillText(title || "", 18, 34);
  g.strokeStyle = "rgba(120,190,255,.35)"; g.lineWidth = 1;
  g.beginPath(); g.moveTo(12, 46); g.lineTo(500, 46); g.stroke();
  g.font = "17px monospace";
  let y = 76;
  lines.forEach(function (l) {
    if (typeof l === "string") {
      g.fillStyle = l.indexOf("!!") === 0 ? "#ff5d6c" : l.indexOf("  ") === 0 ? "#ffb648" : "#cfe2f2";
      g.fillText(l.replace(/^!!/, "! ").replace(/^  /, "  "), 18, y); y += 24;
    } else {
      g.fillStyle = l.c || "#cfe2f2"; g.fillText(l.t, 18, y); y += 24;
    }
  });
  const t = new THREE.CanvasTexture(o.c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- analog differential-pressure dial ------------------------
export function dialTexture(label, max) {
  const o = cv(256, 256), g = o.c.getContext("2d");
  g.fillStyle = "#f4f7fa"; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2b3a4d"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, n = 10;
  for (let i = 0; i <= n * 5; i++) {
    const t = i / (n * 5), a = a0 + (a1 - a0) * t, maj = i % 5 === 0;
    g.strokeStyle = maj ? "#2b3a4d" : "#7f8ea0"; g.lineWidth = maj ? 3 : 1.5;
    const r0 = maj ? 92 : 100, r1 = 108;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
    g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.stroke();
    if (maj) {
      g.fillStyle = "#2b3a4d"; g.font = "bold 16px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(String(Math.round(max * t)), 128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76);
    }
  }
  g.fillStyle = "#5b6b7d"; g.font = "bold 15px Arial"; g.textAlign = "center";
  g.fillText(label, 128, 176);
  g.fillStyle = "#8b9aab"; g.font = "11px Arial"; g.fillText("Pa", 128, 194);
  const t = new THREE.CanvasTexture(o.c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function softMat(color, rough, metal, map) {
  return new THREE.MeshStandardMaterial({
    color: color, roughness: rough === undefined ? 0.65 : rough,
    metalness: metal === undefined ? 0.15 : metal, map: map || null
  });
}

export function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BBoxGeometry ? new THREE.BoxGeometry(w, h, d) : new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = false; m.receiveShadow = false;
  return m;
}
