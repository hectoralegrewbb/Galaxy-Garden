// El granjero: camina sobre la superficie (angulo) y puede saltar (altura).
import { farmerSpeed, jumpVelocity, gravity } from '../config/constants.js';
import { wrapAngle, angleDelta } from '../model/planetLayout.js';

export class Farmer {
  constructor(angle = 0) {
    this.angle = angle;
    this.height = 0;
    this.verticalSpeed = 0;
    this.facing = 1;
    this.moving = false;
    this.walkTime = 0;
    this.idleTime = 0;
    this.actTimer = 0;
    this.target = null;
    this.stepAccumulator = 0;
  }

  get grounded() {
    return this.height <= 0 && this.verticalSpeed <= 0;
  }

  walkTo(angle) {
    this.target = wrapAngle(angle);
  }

  cancelWalk() {
    this.target = null;
  }

  jump() {
    if (!this.grounded) return false;
    this.verticalSpeed = jumpVelocity;
    return true;
  }

  act() {
    this.actTimer = 0.22;
  }

  // direction: -1, 0, 1 desde el teclado o los botones. Devuelve eventos ('step', 'land', 'arrived').
  update(dt, direction, radius) {
    const events = [];
    let dir = direction;
    if (dir !== 0) this.target = null;
    if (dir === 0 && this.target !== null) {
      const delta = angleDelta(this.angle, this.target);
      const arrive = (2 / radius);
      if (Math.abs(delta) <= arrive) {
        this.angle = this.target;
        this.target = null;
        events.push('arrived');
      } else {
        dir = Math.sign(delta);
      }
    }
    const speed = (farmerSpeed / radius) * (this.actTimer > 0 ? 0.35 : 1);
    this.moving = dir !== 0;
    if (this.moving) {
      this.facing = dir;
      this.angle = wrapAngle(this.angle + dir * speed * dt);
      this.walkTime += dt;
      this.stepAccumulator += dt;
      if (this.stepAccumulator > 0.28 && this.grounded) {
        this.stepAccumulator = 0;
        events.push('step');
      }
    } else {
      this.walkTime = 0;
      this.idleTime += dt;
    }

    if (this.height > 0 || this.verticalSpeed > 0) {
      this.verticalSpeed -= gravity * dt;
      this.height += this.verticalSpeed * dt;
      if (this.height <= 0) {
        this.height = 0;
        this.verticalSpeed = 0;
        events.push('land');
      }
    }
    if (this.actTimer > 0) this.actTimer -= dt;
    return events;
  }

  frameKey() {
    if (this.actTimer > 0) return 'farmerAct';
    if (!this.grounded) return 'farmerWalk0';
    if (this.moving) return 'farmerWalk' + (Math.floor(this.walkTime * 8) % 4);
    return Math.floor(this.idleTime * 1.6) % 2 === 0 ? 'farmerIdle0' : 'farmerIdle1';
  }
}
