// Gobble Run — the game loop and state machine: title, playing, paused,
// caught, escaped. It owns the clock, the score, the shake, and the zone
// banners; the world, the turkey and the farmer own the rest.

import { VIEW_W, VIEW_H, GROUND_Y, MAX_HEARTS, runSpeed, zoneAt, ESCAPE_DISTANCE } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'gobble-run-best';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = createInput(canvas);
    this.audio = createAudio();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(20261128);
    this.zone = zoneAt(0);
    this.state = 'title';
    this.time = 0;
    this.shake = 0;
    this.bannerTimer = 0;
    this.best = 0;
    try {
      this.best = Number(localStorage.getItem(BEST_KEY) || 0);
    } catch (e) {
      this.best = 0;
    }
    this.last = 0;
  }

  reset() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.zone = zoneAt(0);
    this.state = 'playing';
    this.shake = 0;
    this.bannerTimer = 2.2;
  }

  start() {
    this.reset();
  }

  saveBest() {
    const score = Math.floor(this.world.score);
    if (score > this.best) {
      this.best = score;
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch (e) {
        // Storage may be unavailable; the best score is a nicety, not a rule.
      }
    }
  }

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);

    if (this.input.mutePressed) this.audio.toggleMute();

    if (this.state === 'title') {
      if (this.input.anyPressed) {
        this.audio.gobble();
        this.start();
      }
      this.input.consumeEdges();
      return;
    }

    if (this.state === 'paused') {
      if (this.input.pausePressed) this.state = 'playing';
      this.input.consumeEdges();
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.restartPressed || this.input.anyPressed) this.start();
      this.input.consumeEdges();
      return;
    }

    // Playing.
    if (this.input.pausePressed) {
      this.state = 'paused';
      this.input.consumeEdges();
      return;
    }

    const speed = runSpeed(this.world.distance);
    const events = [];

    this.turkey.update(dt, this.input, speed);
    this.farmer.update(dt, this.world.distance, speed, this.world);
    const reached = this.world.update(dt, speed, this.turkey, this.farmer);
    const hit = this.world.checkCollisions(this.turkey, this.farmer, events);

    if (this.world.zoneJustChanged) {
      this.zone = this.world.zone;
      this.bannerTimer = 2.2;
      this.audio.zone();
    }
    if (this.bannerTimer > 0) this.bannerTimer -= dt;

    for (const e of events) {
      if (e.kind === 'pickup') {
        if (e.pickup.shield) {
          this.turkey.shield = true;
          this.audio.shield();
        } else {
          this.audio.pickup();
        }
      } else if (e.kind === 'shieldBreak') {
        this.audio.stumble();
      } else if (e.kind === 'stumble') {
        this.shake = 14;
        this.audio.stumble();
        this.audio.gobble();
      }
    }

    if (this.turkey.flapped) {
      this.audio.flap();
      this.turkey.flapped = false;
    }

    if (reached === 'escaped') {
      this.state = 'escaped';
      this.saveBest();
      this.audio.escape();
      this.world.burstConfetti(this.turkey.x, this.turkey.y - 80, 60);
    } else if (hit === 'caught' || this.farmer.gap <= 40) {
      this.state = 'caught';
      this.saveBest();
      this.audio.caught();
      this.shake = 18;
    } else if (hit === 'hit') {
      // A stumble already shook the screen and played its sound above.
    }

    this.input.consumeEdges();
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.update(dt);
    render(this.ctx, this, this.time);
    requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    requestAnimationFrame((t) => {
      this.last = t;
      this.frame(t);
    });
  }
}

function boot() {
  const canvas = document.getElementById('game');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const game = new Game(canvas);
  window.__game = game; // Exposed for play-testing and debugging only.
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) {
    const seed = Number(params.get('seed') || 1);
    stageShot(game, shot, seed);
    render(game.ctx, game, 1.2);
    return;
  }
  game.run();
}

boot();
