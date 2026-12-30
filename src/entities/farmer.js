// El granjero: camina sobre la superficie (angulo) y puede saltar (altura).
// Movimiento con aceleracion y frenado suave, salto con margen (coyote y buffer) y altura variable.
import { farmerSpeed, farmerAccel, farmerBrake, jumpVelocity, gravity, coyoteTime, jumpBuffer } from '../config/constants.js';
import { wrapAngle, angleDelta } from '../model/planetLayout.js';

const actTimes = { plant: 0.32, water: 0.5, harvest: 0.45 };
const actFrames = { plant: 'farmerPlant', water: 'farmerWater', harvest: 'farmerHarvest' };

const approach = (value, goal, rate, dt) => value + (goal - value) * Math.min(1, rate * dt);

export class Farmer {
  constructor(angle = 0) {
    this.angle = angle;
    this.height = 0;
    this.verticalSpeed = 0;
    this.speed = 0; // px de mundo por segundo, con signo
    this.facing = 1;
    this.moving = false;
    this.walkTime = 0;
    this.idleTime = 0;
    this.actTimer = 0;
    this.target = null;
    this.stepAccumulator = 0;
    this.airTime = 0;
    this.jumpQueued = 0;
    this.jumpHeld = false;
    this.squash = 0; // >0 aplastado al caer, <0 estirado al saltar
  }

  get grounded() {
    return this.height <= 0 && this.verticalSpeed <= 0;
  }

  // 0 a 1: que tan rapido va respecto de su maximo
  get pace() {
    return Math.min(1, Math.abs(this.speed) / farmerSpeed);
  }

  walkTo(angle) {
    this.target = wrapAngle(angle);
  }

  cancelWalk() {
    this.target = null;
  }

  // Devuelve true si salto ya; si esta en el aire lo guarda un instante
  jump() {
    this.jumpHeld = true;
    if (this.tryJump()) return true;
    this.jumpQueued = jumpBuffer;
    return false;
  }

  // Soltar el salto mientras sube lo corta: salto corto o largo segun cuanto mantengas
  releaseJump() {
    this.jumpHeld = false;
    if (this.verticalSpeed > jumpVelocity * 0.35) this.verticalSpeed *= 0.5;
  }

  tryJump() {
    if (this.airTime > coyoteTime || this.verticalSpeed > 0) return false;
    this.verticalSpeed = jumpVelocity;
    this.height = Math.max(this.height, 0.01);
    this.airTime = coyoteTime + 1;
    this.jumpQueued = 0;
    this.squash = -1;
    return true;
  }

  // kind: 'plant', 'water', 'harvest' (cada uno tiene su gesto)
  act(kind = 'plant') {
    this.actKind = kind;
    this.actTimer = actTimes[kind] || 0.3;
  }

  // direction: -1, 0, 1 desde el teclado o los botones. Devuelve eventos ('step', 'land', 'arrived', 'jump').
  update(dt, direction, radius) {
    const events = [];
    const goal = this.goalSpeed(direction, radius, events);
    const turning = goal !== 0 && Math.sign(goal) !== Math.sign(this.speed) && this.speed !== 0;
    const rate = goal === 0 || turning ? farmerBrake : farmerAccel;
    this.speed = approach(this.speed, goal, rate, dt);
    if (goal === 0 && Math.abs(this.speed) < 2) this.speed = 0;
    if (goal !== 0) this.facing = Math.sign(goal);

    this.moving = this.speed !== 0;
    if (this.moving) {
      this.angle = wrapAngle(this.angle + (this.speed / radius) * dt);
      this.walkTime += dt * Math.max(0.45, this.pace);
      this.stepAccumulator += dt * this.pace;
      if (this.stepAccumulator > 0.27 && this.grounded) {
        this.stepAccumulator = 0;
        events.push('step');
      }
      this.idleTime = 0;
    } else {
      this.walkTime = 0;
      this.idleTime += dt;
    }

    this.updateVertical(dt, events);
    if (this.actTimer > 0) this.actTimer -= dt;
    this.squash = approach(this.squash, 0, 12, dt);
    return events;
  }

  goalSpeed(direction, radius, events) {
    const slow = this.actTimer > 0 ? 0.6 : 1;
    if (direction !== 0) {
      this.target = null;
      return direction * farmerSpeed * slow;
    }
    if (this.target === null) return 0;
    const distance = angleDelta(this.angle, this.target) * radius;
    if (Math.abs(distance) < 0.6) {
      this.angle = this.target;
      this.target = null;
      this.speed = 0;
      events.push('arrived');
      return 0;
    }
    // llega frenando: la velocidad baja al acercarse
    return Math.sign(distance) * Math.min(farmerSpeed * slow, Math.abs(distance) * 7 + 6);
  }

  updateVertical(dt, events) {
    if (this.jumpQueued > 0) {
      this.jumpQueued -= dt;
      if (this.tryJump()) {
        events.push('jump');
        if (!this.jumpHeld) this.verticalSpeed *= 0.6;
      }
    }
    if (this.height > 0 || this.verticalSpeed > 0) {
      this.airTime += dt;
      this.verticalSpeed -= gravity * (this.verticalSpeed < 0 ? 1.25 : 1) * dt;
      this.height += this.verticalSpeed * dt;
      if (this.height <= 0) {
        this.height = 0;
        this.squash = Math.min(1, -this.verticalSpeed / jumpVelocity);
        this.verticalSpeed = 0;
        this.airTime = 0;
        events.push('land');
      }
    } else {
      this.airTime = 0;
    }
  }

  // Aplastar (>0) o estirar (<0) en pixeles de arte
  squashPixels() {
    return Math.round(this.squash * (this.squash > 0 ? 7 : 5));
  }

  // Se inclina hacia donde corre
  leanPixels() {
    return this.grounded ? Math.round((this.speed / farmerSpeed) * 1.4) : 0;
  }

  frameKey() {
    if (this.actTimer > 0) return actFrames[this.actKind] || 'farmerPlant';
    if (!this.grounded) return 'farmerJump';
    if (this.moving) return 'farmerWalk' + (Math.floor(this.walkTime * 9) % 4);
    if (this.idleTime % 3.4 > 3.24) return 'farmerGlint';
    return Math.floor(this.idleTime * 1.6) % 2 === 0 ? 'farmerIdle0' : 'farmerIdle1';
  }
}
