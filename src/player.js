// ============================================================
//  player.js - first person controller (desktop + touch)
// ============================================================
import * as THREE from "../vendor/three.module.js";

export class Player {
  constructor(camera, dom) {
    this.cam = camera;
    this.dom = dom;
    this.pos = new THREE.Vector3(6, 0, 7.5);
    this.vel = new THREE.Vector3();
    this.yaw = Math.PI;      // face +x
    this.pitch = 0;
    this.keys = {};
    this.speed = 0;
    this.room = "garage";
    this.enabled = false;
    this.mouseSens = 0.0024;
    this.touchLook = null;
    this.stickVec = { x: 0, y: 0 };
    this.locked = false;
    this.bob = 0;
    this.radius = 0.34;
    this.colliders = [];
    this.onInteract = null;
    this.onKey = null;
    this._bind();
  }

  _bind() {
    const self = this;
    this.dom.addEventListener("click", function () {
      if (!self.enabled) return;
      if (!self.locked && self.dom.requestPointerLock) self.dom.requestPointerLock();
    });
    document.addEventListener("pointerlockchange", function () {
      self.locked = document.pointerLockElement === self.dom;
      if (self.onLockChange) self.onLockChange(self.locked);
    });
    document.addEventListener("mousemove", function (e) {
      if (!self.locked) return;
      self.yaw -= e.movementX * self.mouseSens;
      self.pitch -= e.movementY * self.mouseSens;
      self.pitch = Math.max(-1.35, Math.min(1.35, self.pitch));
    });
    window.addEventListener("keydown", function (e) {
      self.keys[e.code] = true;
      if (self.onKey) self.onKey(e.code, e);
    });
    window.addEventListener("keyup", function (e) { self.keys[e.code] = false; });
  }

  // ---- touch ---------------------------------------------------
  setupTouch(stickEl, knobEl) {
    const self = this;
    let active = false, cx = 0, cy = 0, id = null;
    function start(e) {
      const t = e.changedTouches[0];
      active = true; id = t.identifier; cx = t.clientX; cy = t.clientY;
      e.preventDefault();
    }
    function move(e) {
      if (!active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier !== id) continue;
        const dx = t.clientX - cx, dy = t.clientY - cy;
        const max = 52, len = Math.sqrt(dx * dx + dy * dy);
        const cl = len > max ? max / len : 1;
        self.stickVec.x = (dx * cl) / max;
        self.stickVec.y = (dy * cl) / max;
        knobEl.style.transform = "translate(" + (dx * cl) + "px," + (dy * cl) + "px)";
        e.preventDefault();
      }
    }
    function end() { active = false; self.stickVec.x = 0; self.stickVec.y = 0; knobEl.style.transform = "translate(0,0)"; }
    stickEl.addEventListener("touchstart", start, { passive: false });
    stickEl.addEventListener("touchmove", move, { passive: false });
    stickEl.addEventListener("touchend", end);
    stickEl.addEventListener("touchcancel", end);

    // look-drag on the right half of the screen
    let lid = null, lx = 0, ly = 0;
    this.dom.addEventListener("touchstart", function (e) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.clientX > window.innerWidth * 0.38 && lid === null) {
          lid = t.identifier; lx = t.clientX; ly = t.clientY;
        }
      }
    }, { passive: true });
    this.dom.addEventListener("touchmove", function (e) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier !== lid) continue;
        self.yaw -= (t.clientX - lx) * 0.0055;
        self.pitch -= (t.clientY - ly) * 0.0055;
        self.pitch = Math.max(-1.35, Math.min(1.35, self.pitch));
        lx = t.clientX; ly = t.clientY;
      }
    }, { passive: true });
    this.dom.addEventListener("touchend", function (e) {
      for (let i = 0; i < e.choldTouches.length; i++) {
        if (e.changedTouches[i].identifier === lid) lid = null;
      }
    });
  }

  // ---- movement ------------------------------------------------
  update(dt, colliders) {
    const k = this.keys;
    let f = 0, s = 0;
    if (k.KeyW || k.ArrowUp) f += 1;
    if (k.KeyS || k.ArrowDown) f -= 1;
    if (k.KeyA || k.ArrowLeft) s -= 1;
    if (k.KeyD || k.ArrowRight) s += 1;
    if (this.stickVec.x || this.stickVec.y) {
      f += -this.stickVec.y; s += this.stickVec.x;
    }
    const run = !!(k.ShiftLeft || k.ShiftRight) || Math.abs(this.stickVec.y) > 0.92;
    const base = run ? 5.5 : 3.1;
    const len = Math.sqrt(f * f + s * s);
    let nx = 0, nz = 0;
    if (len > 0.01) { f /= len; s /= len; nx = f; nz = s; }

    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const wantX = (-s * cos + nx * sin) * base;
    const wantZ = (-s * sin - nx * cos) * base;

    this.vel.x += (wantX - this.vel.x) * Math.min(1, dt * 12);
    this.vel.z += (wantZ - this.vel.z) * Math.min(1, dt * 12);
    if (Math.abs(this.vel.x) < 0.01) this.vel.x = 0;
    if (Math.abs(this.vel.z) < 0.01) this.vel.z = 0;

    let nx2 = this.pos.x + this.vel.x * dt;
    let nz2 = this.pos.z + this.vel.z * dt;
    const res = this._resolve(nx2, nz2, colliders);
    nx2 = res.x; nz2 = res.z;
    // if blocked on an axis, kill that velocity component
    if (res.hitX) this.vel.x = 0;
    if (res.hitZ) this.vel.z = 0;

    this.pos.x = nx2; this.pos.z = nz2;
    this.speed = Math.sqrt(this.vel.x * this.vel.x + this.vel.z * this.vel.z);

    this.bob += this.speed * dt * 2.4;
    const bobY = Math.sin(this.bob) * Math.min(this.speed, 4) * 0.022;
    this.cam.position.set(this.pos.x, 1.68 + bobY, this.pos.z);
    this.cam.rotation.set(0, 0, 0);
    this.cam.rotateY(this.yaw);
    this.cam.rotateX(this.pitch);
  }

  _resolve(x, z, boxes) {
    let hitX = false, hitZ = false;
    const r = this.radius;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (x + r <= b.x0 || x - r >= b.x1 || z + r <= b.z0 || z - r >= b.z1) continue;
      const dxL = x + r - b.x0, dxR = b.x1 - (x - r);
      const dzL = z + r - b.z0, dzR = b.z1 - (z - r);
      const m = Math.min(dxL, dxR, dzL, dzR);
      if (m === dxL) { x = b.x0 - r; hitX = true; }
      else if (m === dxR) { x = b.x1 + r; hitX = true; }
      else if (m === dzL) { z = b.z0 - r; hitZ = true; }
      else { z = b.z1 + r; hitZ = true; }
    }
    return { x: x, z: z, hitX: hitX, hitZ: hitZ };
  }

  forward() {
    return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }
}
