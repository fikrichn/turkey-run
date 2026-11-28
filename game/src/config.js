// Gobble Run — tuning and world constants. One place for every number the
// game balances on, so a zone or an obstacle can be retuned without hunting
// through the loop.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2600;
export const BASE_SPEED = 360;
export const MAX_SPEED = 620;
export const ESCAPE_DISTANCE = 2000;
export const TURKEY_X = 300;
export const MAX_HEARTS = 3;

// Speed grows with distance, and the farmer's pressure with it.
export function runSpeed(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * 0.12);
}

// Three zones, farmyard to kitchen. Each carries its own sky, ground and
// the obstacles it spawns, so the run visibly changes as you get closer
// to the house.
export const ZONES = [
  {
    name: 'FARMYARD',
    banner: 'THE FARMYARD',
    from: 0,
    to: 600,
    skyTop: '#7ec8f7',
    skyMid: '#cfeefb',
    skyBot: '#ffe9b8',
    sun: '#ffd94d',
    ground: '#8a6b3f',
    grass: '#69a84f',
    obstacles: ['fence', 'bale', 'beam', 'pumpkin'],
  },
  {
    name: 'BARN',
    banner: 'THE BARN',
    from: 600,
    to: 1400,
    skyTop: '#e8a04c',
    skyMid: '#f7cf8a',
    skyBot: '#f9e2b0',
    sun: '#ff9d2e',
    ground: '#6e4a2f',
    grass: '#b98a3e',
    obstacles: ['bale', 'beam', 'crate', 'fence'],
  },
  {
    name: 'KITCHEN',
    banner: 'THE KITCHEN',
    from: 1400,
    to: ESCAPE_DISTANCE,
    skyTop: '#5d4a7a',
    skyMid: '#a06a8a',
    skyBot: '#e8a06a',
    sun: '#ffcf5e',
    ground: '#4a3428',
    grass: '#7a4a3a',
    obstacles: ['oven', 'pin', 'beam', 'crate'],
  },
];

export function zoneAt(distance) {
  for (const z of ZONES) if (distance < z.to) return z;
  return ZONES[ZONES.length - 1];
}

// Spawn tables: type, weight, and what the player must do about it.
export const OBSTACLE_DEFS = {
  fence:   { w: 46,  h: 78,  dodge: 'jump',  weight: 3 },
  bale:    { w: 84,  h: 84,  dodge: 'jump',  weight: 3 },
  pumpkin: { w: 62,  h: 58,  dodge: 'jump',  weight: 2 },
  crate:   { w: 72,  h: 72,  dodge: 'jump',  weight: 2 },
  beam:    { w: 130, h: 52,  dodge: 'slide', weight: 3, top: 118 },
  oven:    { w: 96,  h: 128, dodge: 'jump',  weight: 3, hot: true },
  pin:     { w: 150, h: 44,  dodge: 'slide', weight: 2, top: 110 },
};

export const PICKUP_DEFS = {
  corn:   { score: 100, radius: 16 },
  gold:   { score: 300, radius: 18 },
  feather:{ score: 50,  radius: 16, shield: true },
};

export const COLORS = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b4423',
  turkeyBelly: '#d9a066',
  turkeyHead: '#c96f4a',
  wattle: '#e5484d',
  beak: '#f2a541',
  farmerShirt: '#3b6ea5',
  farmerHat: '#d9b380',
  farmerSkin: '#f2c89b',
  knife: '#dfe6ee',
  ovenGlow: '#ff7a2e',
};
