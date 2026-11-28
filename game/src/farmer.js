// Gobble Run — Farmer Dale: the chase pressure behind the whole run.
// He never leaves the screen; his gap behind Tom shrinks on every stumble
// and slowly recovers while Tom runs clean. In the Barn and Kitchen he
// hurls carving knives at head height — slide under them, never jump into
// them. His mood (chase / windup / throw) is drawn by render.js.

import { TURKEY_X, GROUND_Y, zoneAt } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 200; // px behind the turkey
    this.knives = [];
    this.throwTimer = 2.2;
    this.mood = 'chase';
    this.moodTimer = 0;
    this.runPhase = 0;
    this.armRaise = 0;
  }

  get x() {
    return TURKEY_X - this.gap - 70;
  }

  get y() {
    return GROUND_Y;
  }

  // A stumble lets him close in fast; a clean stretch lets Tom pull away.
  onStumble() {
    this.gap = Math.max(40, this.gap - 95);
  }

  update(dt, distance, speed, world) {
    this.runPhase += dt * (speed / 30);
    if (this.moodTimer > 0) this.moodTimer -= dt;
    if (this.armRaise > 0) this.armRaise = Math.max(0, this.armRaise - dt * 2.4);

    // He never falls further back than the left edge: the chase stays visible.
    if (this.gap > 60) this.gap = Math.min(210, this.gap + 14 * dt);
    if (this.mood === 'chase') {
      this.throwTimer -= dt;
      const zone = zoneAt(distance);
      const throwEvery = zone.name === 'KITCHEN' ? 2.6 : zone.name === 'BARN' ? 3.4 : 99;
      if (this.throwTimer <= 0 && throwEvery < 90) {
        this.mood = 'windup';
        this.moodTimer = 0.45;
        this.armRaise = 1;
        this.throwTimer = throwEvery;
      }
    } else if (this.mood === 'windup' && this.moodTimer <= 0) {
      this.mood = 'chase';
      this.knives.push({
        x: this.x + 60,
        y: GROUND_Y - 70,
        vx: speed + 420,
        spin: 0,
      });
      world.onKnifeThrown();
    }

    for (const k of this.knives) {
      k.x += k.vx * dt;
      k.spin += dt * 14;
    }
    this.knives = this.knives.filter((k) => k.x < 1400);
  }
}
