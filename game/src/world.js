// Gobble Run — the world Tom runs through: the obstacle and pickup spawner,
// the dust and feather particles, and every collision in the game. Zones
// come from config.js; the spawn director tightens the gaps as the run
// speeds up.

import {
  VIEW_W, GROUND_Y, ESCAPE_DISTANCE, OBSTACLE_DEFS, PICKUP_DEFS,
  zoneAt, runSpeed,
} from './config.js';
import { mulberry32, pickWeighted } from './random.js';

export class World {
  constructor(seed) {
    this.random = mulberry32(seed || 20261128);
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.score = 0;
    this.hearts = 3;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.knivesThrown = 0;
    this.spawnIn = 1.1;
    this.pickupIn = 2.0;
    this.zone = zoneAt(0);
    this.zoneJustChanged = false;
    this.dustTimer = 0;
  }

  onKnifeThrown() {
    this.knivesThrown += 1;
  }

  burstFeathers(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        kind: 'feather',
        x, y,
        vx: (this.random() - 0.7) * 260,
        vy: -this.random() * 320 - 60,
        rot: this.random() * Math.PI * 2,
        vr: (this.random() - 0.5) * 10,
        life: 0.9 + this.random() * 0.5,
        size: 7 + this.random() * 7,
      });
    }
  }

  burstDust(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        kind: 'dust',
        x: x + (this.random() - 0.5) * 20,
        y,
        vx: -this.random() * 60,
        vy: -this.random() * 40,
        rot: 0, vr: 0,
        life: 0.4 + this.random() * 0.3,
        size: 6 + this.random() * 8,
      });
    }
  }

  burstConfetti(x, y, n) {
    const colors = ['#ffd94d', '#e5484d', '#69a84f', '#7ec8f7', '#ff9d2e'];
    for (let i = 0; i < n; i++) {
      this.particles.push({
        kind: 'confetti',
        x, y,
        vx: (this.random() - 0.5) * 520,
        vy: -this.random() * 560 - 120,
        rot: this.random() * Math.PI * 2,
        vr: (this.random() - 0.5) * 14,
        life: 1.4 + this.random() * 0.8,
        size: 6 + this.random() * 6,
        color: colors[i % colors.length],
      });
    }
  }

  spawnObstacle() {
    const zone = this.zone;
    const defs = zone.obstacles.map((t) => ({ type: t, weight: OBSTACLE_DEFS[t].weight }));
    const type = pickWeighted(this.random, defs);
    const def = OBSTACLE_DEFS[type];
    const top = def.top !== undefined ? GROUND_Y - def.top : GROUND_Y - def.h;
    this.obstacles.push({
      type, x: VIEW_W + 80, y: top, w: def.w, h: def.h,
      dodge: def.dodge, hot: !!def.hot, passed: false, wobble: this.random() * Math.PI * 2,
    });
  }

  spawnPickupLine() {
    const roll = this.random();
    const type = roll < 0.12 ? 'gold' : roll < 0.26 ? 'feather' : 'corn';
    const def = PICKUP_DEFS[type];
    const baseY = GROUND_Y - 110 - this.random() * 90;
    const n = type === 'corn' ? 4 : 1;
    for (let i = 0; i < n; i++) {
      this.pickups.push({
        type, x: VIEW_W + 80 + i * 56, y: baseY, r: def.radius,
        score: def.score, shield: !!def.shield, bob: this.random() * Math.PI * 2,
      });
    }
  }

  update(dt, speed, turkey, farmer) {
    const prevZone = this.zone;
    this.distance += (speed * dt) / 18; // ~18 px of road per metre
    this.score += speed * dt * 0.06;
    this.zone = zoneAt(this.distance);
    this.zoneJustChanged = this.zone !== prevZone;

    // Spawn pacing tightens as speed rises.
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnObstacle();
      const gap = Math.max(0.85, 1.75 - speed / 700) + this.random() * 0.55;
      this.spawnIn = gap;
    }
    this.pickupIn -= dt;
    if (this.pickupIn <= 0) {
      this.spawnPickupLine();
      this.pickupIn = 2.4 + this.random() * 2.2;
    }

    const dx = speed * dt;
    for (const o of this.obstacles) o.x -= dx;
    for (const p of this.pickups) p.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x + p.r > -40);

    // Running dust.
    this.dustTimer -= dt;
    if (turkey.grounded && this.dustTimer <= 0) {
      this.burstDust(turkey.x - 20, GROUND_Y, 1);
      this.dustTimer = 0.12;
    }

    for (const pt of this.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vr * dt;
      if (pt.kind === 'feather' || pt.kind === 'confetti') pt.vy += 500 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.distance >= ESCAPE_DISTANCE) return 'escaped';
    return null;
  }

  // Collision checks. Returns 'hit' (stumble), 'caught' (no hearts left),
  // or null. Pickups return their score through events.
  checkCollisions(turkey, farmer, events) {
    const tLeft = turkey.x - 26;
    const tRight = turkey.x + 26;
    // Collision top includes the head when upright (y-76) and stays low
    // when sliding (y-38), so head-height knives and pins are ducked by a
    // slide but hit a standing turkey.
    const tTop = turkey.sliding ? turkey.y - 38 : turkey.y - 76;
    const tBot = turkey.y;

    for (const o of this.obstacles) {
      if (o.passed) continue;
      const overlapX = tRight > o.x + 6 && tLeft < o.x + o.w - 6;
      const overlapY = tBot > o.y + 4 && tTop < o.y + o.h;
      if (overlapX && overlapY) {
        o.passed = true;
        return this.resolveHit(turkey, farmer, events);
      }
      if (!o.passed && o.x + o.w < tLeft) {
        o.passed = true;
        this.score += 25;
      }
    }

    for (const k of farmer.knives) {
      const kx = k.x;
      const ky = k.y;
      const hitX = kx > tLeft - 8 && kx < tRight + 8;
      const hitY = ky > tTop && ky < tBot;
      if (hitX && hitY) {
        farmer.knives.splice(farmer.knives.indexOf(k), 1);
        return this.resolveHit(turkey, farmer, events);
      }
    }

    for (const p of this.pickups) {
      const dx = p.x - turkey.x;
      const dy = p.y - (turkey.y - 40);
      if (dx * dx + dy * dy < (p.r + 30) * (p.r + 30)) {
        this.pickups.splice(this.pickups.indexOf(p), 1);
        this.score += p.score;
        events.push({ kind: 'pickup', pickup: p });
      }
    }
    return null;
  }

  resolveHit(turkey, farmer, events) {
    if (turkey.invulnerable > 0) return null;
    if (turkey.shield) {
      turkey.shield = false;
      turkey.invulnerable = 1.2;
      events.push({ kind: 'shieldBreak' });
      this.burstFeathers(turkey.x, turkey.y - 40, 10);
      return null;
    }
    this.hearts -= 1;
    turkey.stumble();
    turkey.invulnerable = 1.4;
    farmer.onStumble();
    this.burstFeathers(turkey.x, turkey.y - 40, 16);
    events.push({ kind: 'stumble', hearts: this.hearts });
    if (this.hearts <= 0) return 'caught';
    return 'hit';
  }
}
