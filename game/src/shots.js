// Gobble Run — staged screenshot scenes. Each ?shot= name builds one frozen
// frame of the real game (same renderer, same world code), so every
// screenshot is a true render of the game's own code, not a mock-up.

import { GROUND_Y, VIEW_W, zoneAt } from './config.js';

function clearWorld(game) {
  game.world.obstacles = [];
  game.world.pickups = [];
  game.world.particles = [];
  game.farmer.knives = [];
}

export function stageShot(game, name, seed) {
  game.state = 'title';
  game.best = 5200;
  clearWorld(game);

  if (name === 'start') {
    game.state = 'title';
    game.world.distance = 0;
    return;
  }

  if (name === 'play') {
    // Kitchen action: Tom mid-jump over a glowing oven, a knife in the air,
    // Dale close behind, corn ahead, HUD reading a real mid-run score.
    game.state = 'playing';
    game.world.distance = 1520;
    game.world.score = 2450;
    game.world.hearts = 2;
    game.world.zone = zoneAt(1520);
    game.zone = game.world.zone;
    game.turkey.y = GROUND_Y - 130;
    game.turkey.vy = -300;
    game.turkey.grounded = false;
    game.turkey.flaps = 1;
    game.farmer.gap = 92;
    game.farmer.mood = 'chase';
    game.world.obstacles.push(
      { type: 'oven', x: 560, y: GROUND_Y - 128, w: 96, h: 128, dodge: 'jump', hot: true, passed: false, wobble: 0.4 },
      { type: 'pin', x: 900, y: GROUND_Y - 110, w: 150, h: 44, dodge: 'slide', hot: false, passed: false, wobble: 1.1 },
    );
    game.world.pickups.push(
      { type: 'corn', x: 700, y: GROUND_Y - 200, r: 16, score: 100, shield: false, bob: 0.2 },
      { type: 'corn', x: 756, y: GROUND_Y - 200, r: 16, score: 100, shield: false, bob: 0.9 },
      { type: 'gold', x: 812, y: GROUND_Y - 200, r: 18, score: 300, shield: false, bob: 1.7 },
    );
    game.farmer.knives.push({ x: 520, y: GROUND_Y - 70, vx: 700, spin: 0.8 });
    game.world.burstDust(280, GROUND_Y, 3);
    return;
  }

  if (name === 'barn') {
    // Barn run: Tom sliding under a low beam, hay bales ahead, a corn arc,
    // Dale a little further back, dusk light.
    game.state = 'playing';
    game.world.distance = 940;
    game.world.score = 1180;
    game.world.hearts = 3;
    game.world.zone = zoneAt(940);
    game.zone = game.world.zone;
    game.turkey.sliding = true;
    game.turkey.slideTimer = 0.4;
    game.farmer.gap = 165;
    game.world.obstacles.push(
      { type: 'beam', x: 470, y: GROUND_Y - 118, w: 130, h: 52, dodge: 'slide', hot: false, passed: false, wobble: 0.7 },
      { type: 'bale', x: 720, y: GROUND_Y - 84, w: 84, h: 84, dodge: 'jump', hot: false, passed: false, wobble: 2.0 },
      { type: 'bale', x: 980, y: GROUND_Y - 84, w: 84, h: 84, dodge: 'jump', hot: false, passed: false, wobble: 0.1 },
    );
    game.world.pickups.push(
      { type: 'corn', x: 560, y: GROUND_Y - 120, r: 16, score: 100, shield: false, bob: 0.3 },
      { type: 'corn', x: 616, y: GROUND_Y - 160, r: 16, score: 100, shield: false, bob: 1.1 },
      { type: 'corn', x: 672, y: GROUND_Y - 120, r: 16, score: 100, shield: false, bob: 2.2 },
      { type: 'feather', x: 1060, y: GROUND_Y - 170, r: 16, score: 50, shield: true, bob: 0.5 },
    );
    game.world.burstDust(280, GROUND_Y, 3);
    return;
  }

  if (name === 'end') {
    // Escaped: the Wildwood Gate, confetti feathers, the final score.
    game.state = 'escaped';
    game.world.distance = 2000;
    game.world.score = 5240;
    game.world.hearts = 2;
    game.world.zone = zoneAt(2000);
    game.zone = game.world.zone;
    game.world.burstConfetti(640, 300, 46);
    // Pre-simulate the burst so the frozen frame shows it mid-air, spread out.
    for (let step = 0; step < 3; step++) {
      for (const pt of game.world.particles) {
        pt.x += pt.vx * 0.15;
        pt.y += pt.vy * 0.15;
        pt.vy += 500 * 0.15;
        pt.rot += pt.vr * 0.15;
        pt.life -= 0.15;
      }
    }
    return;
  }

  game.state = 'title';
}
