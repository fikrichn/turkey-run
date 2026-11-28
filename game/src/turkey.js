// Gobble Run — Tom the turkey: run, jump, double-flap, slide, stumble.
// Physics live here; drawing lives in render.js's drawTurkey, which reads
// these same fields so the pose always matches the state.

import { GROUND_Y, GRAVITY, TURKEY_X, COLORS } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.w = 64;
    this.h = 74;
    this.grounded = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.flaps = 0;
    this.squash = 0;
    this.stretch = 0;
    this.stumbleTimer = 0;
    this.runPhase = 0;
    this.shield = false;
    this.invulnerable = 0;
  }

  get feetY() {
    return this.y;
  }

  get bodyTop() {
    return this.y - (this.sliding ? 44 : this.h);
  }

  jump() {
    if (this.sliding) return false;
    if (this.grounded) {
      this.vy = -880;
      this.grounded = false;
      this.flaps = 1;
      this.stretch = 1;
      return true;
    }
    if (this.flaps < 2) {
      this.vy = -720;
      this.flaps = 2;
      this.stretch = 1;
      return true;
    }
    return false;
  }

  slide() {
    if (!this.grounded || this.sliding) return;
    this.sliding = true;
    this.slideTimer = 0.55;
  }

  stumble() {
    this.stumbleTimer = 0.9;
    this.squash = 1;
  }

  update(dt, input, speed) {
    this.runPhase += dt * (speed / 34);
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 3);
    if (this.stretch > 0) this.stretch = Math.max(0, this.stretch - dt * 3);

    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0 || !this.grounded) this.sliding = false;
    }
    if (input.jumpPressed) {
      if (this.jump()) this.flapped = true;
    }
    if (input.slideHeld && this.grounded) this.slide();

    if (!this.grounded) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.grounded = true;
        this.flaps = 0;
        this.squash = 1;
      }
    }
  }
}
