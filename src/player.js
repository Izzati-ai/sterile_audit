// ============================================================
//  player.js - 3rd/1st person controller with visible Roblox/Lego avatar
// ============================================================
import * as THREE from "../vendor/three.module.js";

export class Player {
  constructor(camera, dom, scene) {
    this.cam = camera;
    this.dom = dom;
    this.scene = scene || camera.parent || null;
    this.pos = new THREE.Vector3(6, 0, 7.5);
    this.vel = new THREE.Vector3();
    this.yaw = -Math.PI / 2; // face +X into the facility
    this.pitch = -0.18;
    this.keys = {};
    this.speed = 0;
    this.room = "garage";
    this.enabled = false;
    this.thirdPerson = true; // Roblox/Lego 3rd-person view (press V to toggle 1st-person)
    this.mouseSens = 0.0026;
    this.stickVec = { x: 0, y: 0 };
    this.locked = false;
    this.dragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.bob = 0;
    this.radius = 0.34;
    this.colliders = [];
    this.onInteract = null;
    this.onKey = null;
    this.onLockChange = null;

    this._fwdVec = new THREE.Vector3();
    this._rightVec = new THREE.Vector3();
    this._upVec = new THREE.Vector3(0, 1, 0);

    this._buildAvatar();
    this._bind();
  }

  _buildAvatar() {
    this.avatar = new THREE.Group();

    // High-contrast Roblox/Lego materials so the character stands out clearly against white cleanroom walls
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4, metalness: 0.08 });   // Cleanroom blue bunny suit
    const chestMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.05 }); // Sterile white apron/vest
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.1 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.05 });   // Classic Lego/Roblox yellow
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.7 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.05 });

    // Torso (Roblox/Lego blocky body)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.60, 0.30), suitMat);
    torso.position.y = 0.96;
    this.avatar.add(torso);

    // White sterile front/back vest panel for clear silhouette contrast
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.315), chestMat);
    vest.position.y = 0.96;
    this.avatar.add(vest);

    // Cleanroom HEPA air-pack on back (+Z) so it looks great from behind in 3rd-person
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.12), trimMat);
    pack.position.set(0, 1.00, 0.19);
    this.avatar.add(pack);

    // Head + Cleanroom Hood & Goggles (front faces -Z, away from camera)
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 1.46;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
    this.headGroup.add(head);

    // Blue cleanroom hood covering top, back, and sides
    const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.11, 0.39), suitMat);
    hoodTop.position.y = 0.16;
    this.headGroup.add(hoodTop);

    const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.38, 0.25), suitMat);
    hoodBack.position.set(0, 0.01, 0.075);
    this.headGroup.add(hoodBack);

    // Sterile mask & protective visor on front (-Z)
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.04), chestMat);
    mask.position.set(0, -0.09, -0.185);
    this.headGroup.add(mask);

    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.11, 0.04), visorMat);
    goggles.position.set(0, 0.05, -0.188);
    this.headGroup.add(goggles);

    this.avatar.add(this.headGroup);

    // Left & Right Arms
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.38, 1.22, 0);
    const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.54, 0.21), suitMat);
    lArmMesh.position.y = -0.24;
    const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.20), chestMat);
    lGlove.position.y = -0.49;
    this.leftArm.add(lArmMesh, lGlove);
    this.avatar.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.38, 1.22, 0);
    const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.54, 0.21), suitMat);
    rArmMesh.position.y = -0.24;
    const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.20), chestMat);
    rGlove.position.y = -0.49;
    this.rightArm.add(rArmMesh, rGlove);
    this.avatar.add(this.rightArm);

    // Left & Right Legs
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.15, 0.66, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.56, 0.25), trimMat);
    lLegMesh.position.y = -0.28;
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.30), bootMat);
    lBoot.position.set(0, -0.59, -0.02);
    this.leftLeg.add(lLegMesh, lBoot);
    this.avatar.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.15, 0.66, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.56, 0.25), trimMat);
    rLegMesh.position.y = -0.28;
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.30), bootMat);
    rBoot.position.set(0, -0.59, -0.02);
    this.rightLeg.add(rLegMesh, rBoot);
    this.avatar.add(this.rightLeg);

    if (this.scene) this.scene.add(this.avatar);
  }

  attachToScene(scene) {
    if (scene && this.avatar && this.avatar.parent !== scene) {
      this.scene = scene;
      scene.add(this.avatar);
    }
  }

  requestLock() {
    this.enabled = true;
    if (this.locked || !this.dom.requestPointerLock) return;
    try {
      const p = this.dom.requestPointerLock();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (_) {}
  }

  _bind() {
    const self = this;

    // Request pointer lock on canvas click/mousedown AND support drag-to-look fallback
    this.dom.addEventListener("mousedown", function (e) {
      if (!self.enabled) return;
      self.dragging = true;
      self.lastMouse.x = e.clientX;
      self.lastMouse.y = e.clientY;
      self.requestLock();
    });

    this.dom.addEventListener("click", function () {
      if (!self.enabled) return;
      self.requestLock();
    });

    window.addEventListener("mouseup", function () {
      self.dragging = false;
    });

    document.addEventListener("pointerlockchange", function () {
      self.locked = document.pointerLockElement === self.dom;
      if (self.locked) self.dragging = false;
      if (self.onLockChange) self.onLockChange(self.locked);
    });

    document.addEventListener("mousemove", function (e) {
      if (!self.enabled) return;
      if (self.locked) {
        self.yaw -= e.movementX * self.mouseSens;
        self.pitch -= e.movementY * self.mouseSens;
        self.pitch = Math.max(-1.25, Math.min(1.15, self.pitch));
      } else if (self.dragging) {
        // Fallback click-and-drag look when browser blocks pointer lock after closing a modal
        const dx = e.clientX - self.lastMouse.x;
        const dy = e.clientY - self.lastMouse.y;
        self.lastMouse.x = e.clientX;
        self.lastMouse.y = e.clientY;
        self.yaw -= dx * self.mouseSens * 1.35;
        self.pitch -= dy * self.mouseSens * 1.35;
        self.pitch = Math.max(-1.25, Math.min(1.15, self.pitch));
      }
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
    // Ensure avatar is attached to the active scene even if Player was constructed before scene.add
    if (!this.avatar.parent && this.scene) {
      this.scene.add(this.avatar);
    }

    // 1. Update camera rotation first so getWorldDirection() matches screen direction
    this.cam.rotation.order = "YXZ";
    this.cam.rotation.y = this.yaw;
    this.cam.rotation.x = this.pitch;
    this.cam.rotation.z = 0;
    this.cam.updateMatrixWorld();

    // 2. Extract horizontal Forward and Right vectors directly from camera
    this.cam.getWorldDirection(this._fwdVec);
    this._fwdVec.y = 0;
    if (this._fwdVec.lengthSq() > 0.0001) {
      this._fwdVec.normalize();
    } else {
      this._fwdVec.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    }
    this._rightVec.crossVectors(this._fwdVec, this._upVec).normalize();

    const fwdX = this._fwdVec.x;
    const fwdZ = this._fwdVec.z;
    const rightX = this._rightVec.x;
    const rightZ = this._rightVec.z;

    // 3. Read movement keys (W = forward, S = backward, A = left, D = right)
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

    // 4. Animate Roblox/Lego avatar position, facing angle, and walking limbs
    this.bob += this.speed * dt * 3.4;
    const swing = this.speed > 0.15 ? Math.sin(this.bob) * Math.min(this.speed * 0.24, 0.8) : 0;
    const bounce = this.speed > 0.15 ? Math.abs(Math.cos(this.bob)) * 0.04 : 0;

    if (this.avatar) {
      this.avatar.visible = this.thirdPerson;
      this.avatar.position.set(this.pos.x, bounce, this.pos.z);
      this.avatar.rotation.y = Math.atan2(-fwdX, -fwdZ);
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.85;
      this.rightArm.rotation.x = swing * 0.85;
      this.headGroup.rotation.x = this.pitch * 0.45;
    }

    // 5. Camera position (3rd-person over-shoulder view so the Roblox/Lego player is clearly visible)
    if (this.thirdPerson) {
      const targetDist = 2.65;
      const shoulderOffset = 0.28;
      const eyeHeight = 1.78;
      let camDist = targetDist;

      for (let step = 0.25; step <= targetDist; step += 0.2) {
        const testX = this.pos.x - fwdX * step + rightX * (shoulderOffset * (step / targetDist));
        const testZ = this.pos.z - fwdZ * step + rightZ * (shoulderOffset * (step / targetDist));
        if (this._pointBlocked(testX, testZ, colliders)) {
          camDist = Math.max(0.55, step - 0.25);
          break;
        }
      }

      const cx = this.pos.x - fwdX * camDist + rightX * (shoulderOffset * (camDist / targetDist));
      const cz = this.pos.z - fwdZ * camDist + rightZ * (shoulderOffset * (camDist / targetDist));
      const cy = Math.min(2.75, Math.max(0.6, eyeHeight - Math.sin(this.pitch) * camDist * 0.65));

      this.cam.position.set(cx, cy, cz);
    } else {
      const bobY = Math.sin(this.bob) * Math.min(this.speed, 4) * 0.02;
      this.cam.position.set(this.pos.x, 1.68 + bobY, this.pos.z);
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
    this.cam.getWorldDirection(this._fwdVec);
    this._fwdVec.y = 0;
    if (this._fwdVec.lengthSq() > 0.0001) return this._fwdVec.clone().normalize();
    return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }
}
