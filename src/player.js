// ============================================================
//  player.js - 3rd/1st person controller with Roblox/Lego gowned avatar
// ============================================================
import * as THREE from "../vendor/three.module.js";

export class Player {
  constructor(camera, dom, scene) {
    this.cam = camera;
    this.dom = dom;
    this.scene = scene;
    this.pos = new THREE.Vector3(6, 0, 7.5);
    this.vel = new THREE.Vector3();
    this.yaw = -Math.PI / 2; // face +x into the facility
    this.pitch = -0.12;
    this.keys = {};
    this.speed = 0;
    this.room = "garage";
    this.enabled = false;
    this.thirdPerson = true; // Roblox/Lego style 3rd-person view by default (press V to toggle)
    this.mouseSens = 0.0024;
    this.stickVec = { x: 0, y: 0 };
    this.locked = false;
    this.bob = 0;
    this.radius = 0.34;
    this.colliders = [];
    this.onInteract = null;
    this.onKey = null;
    this.onLockChange = null;

    this._buildAvatar();
    this._bind();
  }

  _buildAvatar() {
    this.avatar = new THREE.Group();

    const suitMat = new THREE.MeshStandardMaterial({ color: 0xeef5fc, roughness: 0.45, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2b7de9, roughness: 0.4, metalness: 0.1 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5c842, roughness: 0.35, metalness: 0.05 }); // classic Lego/Roblox yellow
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.15, metalness: 0.6 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0xd9e4f0, roughness: 0.5, metalness: 0.05 });

    // Torso (blocky Roblox/Lego proportions)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.28), suitMat);
    torso.position.y = 0.96;
    this.avatar.add(torso);

    // Cleanroom grade badge & zipper stripe on torso
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.29), trimMat);
    stripe.position.set(0, 0.96, 0);
    this.avatar.add(stripe);

    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), trimMat);
    badge.position.set(0.14, 1.08, -0.145);
    this.avatar.add(badge);

    // Head + Cleanroom Hood & Goggles
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 1.44;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
    this.headGroup.add(head);

    // Cleanroom hood covering back, top, and sides (leaving face opening at -Z)
    const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.10, 0.37), suitMat);
    hoodTop.position.y = 0.15;
    this.headGroup.add(hoodTop);

    const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.36, 0.24), suitMat);
    hoodBack.position.set(0, 0.01, 0.07);
    this.headGroup.add(hoodBack);

    // Sterile mask & protective goggles on front (-Z)
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.04), trimMat);
    mask.position.set(0, -0.08, -0.175);
    this.headGroup.add(mask);

    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.11, 0.04), visorMat);
    goggles.position.set(0, 0.05, -0.178);
    this.headGroup.add(goggles);

    this.avatar.add(this.headGroup);

    // Articulated Left & Right Arms (pivoted at shoulder)
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.36, 1.22, 0);
    const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.20), suitMat);
    lArmMesh.position.y = -0.24;
    const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.19), trimMat);
    lGlove.position.y = -0.48;
    this.leftArm.add(lArmMesh, lGlove);
    this.avatar.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.36, 1.22, 0);
    const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.20), suitMat);
    rArmMesh.position.y = -0.24;
    const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.19), trimMat);
    rGlove.position.y = -0.48;
    this.rightArm.add(rArmMesh, rGlove);
    this.avatar.add(this.rightArm);

    // Articulated Left & Right Legs (pivoted at hip)
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.14, 0.66, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.24), suitMat);
    lLegMesh.position.y = -0.28;
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.14, 0.28), bootMat);
    lBoot.position.set(0, -0.59, -0.02);
    this.leftLeg.add(lLegMesh, lBoot);
    this.avatar.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.14, 0.66, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.24), suitMat);
    rLegMesh.position.y = -0.28;
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.14, 0.28), bootMat);
    rBoot.position.set(0, -0.59, -0.02);
    this.rightLeg.add(rLegMesh, rBoot);
    this.avatar.add(this.rightLeg);

    if (this.scene) this.scene.add(this.avatar);
  }

  requestLock() {
    if (!this.enabled || this.locked || !this.dom.requestPointerLock) return;
    try {
      const p = this.dom.requestPointerLock();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (_) {}
  }

  _bind() {
    const self = this;
    this.dom.addEventListener("click", function () {
      self.requestLock();
    });
    document.addEventListener("pointerlockchange", function () {
      self.locked = document.pointerLockElement === self.dom;
      if (self.onLockChange) self.onLockChange(self.locked);
    });
    document.addEventListener("mousemove", function (e) {
      if (!self.locked) return;
      self.yaw -= e.movementX * self.mouseSens;
      self.pitch -= e.movementY * self.mouseSens;
      self.pitch = Math.max(-1.25, Math.min(1.15, self.pitch));
    });
    window.addEventListener("keydown", function (e) {
      self.keys[e.code] = true;
      if (e.code === "KeyV") {
        self.thirdPerson = !self.thirdPerson;
      }
      if (self.onKey) self.onKey(e.code, e);
    });
    window.addEventListener("keyup", function (e) {
      self.keys[e.code] = false;
    });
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
    function end() {
      active = false;
      self.stickVec.x = 0;
      self.stickVec.y = 0;
      knobEl.style.transform = "translate(0,0)";
    }
    stickEl.addEventListener("touchstart", start, { passive: false });
    stickEl.addEventListener("touchmove", move, { passive: false });
    stickEl.addEventListener("touchend", end);
    stickEl.addEventListener("touchcancel", end);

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
        self.pitch = Math.max(-1.25, Math.min(1.15, self.pitch));
        lx = t.clientX; ly = t.clientY;
      }
    }, { passive: true });
    this.dom.addEventListener("touchend", function (e) {
      for (let i = 0; i < e.changedTouches.length; i++) {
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
      f += -this.stickVec.y;
      s += this.stickVec.x;
    }

    const run = !!(k.ShiftLeft || k.ShiftRight) || Math.abs(this.stickVec.y) > 0.92;
    const base = run ? 5.5 : 3.1;
    const len = Math.sqrt(f * f + s * s);
    if (len > 0.01) {
      f /= len;
      s /= len;
    }

    // Correct Three.js right-handed basis vectors:
    // Forward = (-sin(yaw), 0, -cos(yaw)), Right = (cos(yaw), 0, -sin(yaw))
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const fwdX = -sin, fwdZ = -cos;
    const rightX = cos, rightZ = -sin;

    const wantX = (fwdX * f + rightX * s) * base;
    const wantZ = (fwdZ * f + rightZ * s) * base;

    this.vel.x += (wantX - this.vel.x) * Math.min(1, dt * 12);
    this.vel.z += (wantZ - this.vel.z) * Math.min(1, dt * 12);
    if (Math.abs(this.vel.x) < 0.01) this.vel.x = 0;
    if (Math.abs(this.vel.z) < 0.01) this.vel.z = 0;

    let nx2 = this.pos.x + this.vel.x * dt;
    let nz2 = this.pos.z + this.vel.z * dt;
    const res = this._resolve(nx2, nz2, colliders);
    nx2 = res.x;
    nz2 = res.z;
    if (res.hitX) this.vel.x = 0;
    if (res.hitZ) this.vel.z = 0;

    this.pos.x = nx2;
    this.pos.z = nz2;
    this.speed = Math.sqrt(this.vel.x * this.vel.x + this.vel.z * this.vel.z);

    // Update Roblox/Lego avatar position, orientation, and limb swing
    this.bob += this.speed * dt * 3.2;
    const swing = this.speed > 0.15 ? Math.sin(this.bob) * Math.min(this.speed * 0.22, 0.75) : 0;
    const bounce = this.speed > 0.15 ? Math.abs(Math.cos(this.bob)) * 0.035 : 0;

    if (this.avatar) {
      this.avatar.visible = this.thirdPerson;
      this.avatar.position.set(this.pos.x, bounce, this.pos.z);
      this.avatar.rotation.y = this.yaw;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.85;
      this.rightArm.rotation.x = swing * 0.85;
      this.headGroup.rotation.x = this.pitch * 0.45;
    }

    // Camera positioning (3rd-person over-shoulder with wall-clip check, or 1st-person)
    if (this.thirdPerson) {
      const targetDist = 2.35;
      const shoulderOffset = 0.35;
      const eyeHeight = 1.62;
      let camDist = targetDist;

      // Step backward along camera ray to prevent clipping through cleanroom walls
      for (let step = 0.25; step <= targetDist; step += 0.2) {
        const testX = this.pos.x - fwdX * step + rightX * (shoulderOffset * (step / targetDist));
        const testZ = this.pos.z - fwdZ * step + rightZ * (shoulderOffset * (step / targetDist));
        if (this._pointBlocked(testX, testZ, colliders)) {
          camDist = Math.max(0.45, step - 0.25);
          break;
        }
      }

      const cx = this.pos.x - fwdX * camDist + rightX * (shoulderOffset * (camDist / targetDist));
      const cz = this.pos.z - fwdZ * camDist + rightZ * (shoulderOffset * (camDist / targetDist));
      const cy = Math.min(2.7, Math.max(0.55, eyeHeight - Math.sin(this.pitch) * camDist * 0.65));

      this.cam.position.set(cx, cy, cz);
      this.cam.rotation.order = "YXZ";
      this.cam.rotation.y = this.yaw;
      this.cam.rotation.x = this.pitch;
      this.cam.rotation.z = 0;
    } else {
      const bobY = Math.sin(this.bob) * Math.min(this.speed, 4) * 0.02;
      this.cam.position.set(this.pos.x, 1.68 + bobY, this.pos.z);
      this.cam.rotation.order = "YXZ";
      this.cam.rotation.y = this.yaw;
      this.cam.rotation.x = this.pitch;
      this.cam.rotation.z = 0;
    }
  }

  _pointBlocked(x, z, boxes) {
    const pad = 0.18;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (x + pad > b.x0 && x - pad < b.x1 && z + pad > b.z0 && z - pad < b.z1) return true;
    }
    return false;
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
