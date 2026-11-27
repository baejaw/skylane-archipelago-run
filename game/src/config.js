// Tuning for BAMBURA: Ancient Skies. The view is a fixed 1280x720 logical
// canvas that the renderer scales to the window, so gameplay never depends
// on the display size.
export const FIELD = { width: 1280, height: 720, horizon: 252 };
export const STEP = 1 / 60;
export const PLANE = {
  minAlt: 24, maxAlt: 2400, startAlt: 560,
  minSpeed: 58, maxSpeed: 265, startSpeed: 138,
  rollRate: 2.4, pitchRate: 190, climbRate: 265,
  lateralRate: 240, boostAccel: 62, brakeDecel: 68, drag: 3.2,
  invulnerable: 1.6,
  energyMax: 100, energyStart: 82, boostDrain: 25, energyRegen: 4.5, cellEnergy: 30,
};
export const COURSE = { rings: 14, ringSpacing: 1150, firstRing: 1500, runwayAfter: 2100, ringRadius: 96, cellRadius: 74 };
export const HULL = 3;
export const SCORE = { ring: 100, centreBonus: 50, landing: 400, cell: 40, nearMiss: 25, bird: 150 };
export const BEST_KEY = 'bambura-ancient-skies.best';
export const FONT = 'ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace';
export const PALETTE = {
  ink: '#fdf6e0', muted: '#d8c49a', gold: '#d9a441', deepGold: '#c97b4a',
  terracotta: '#b56545', red: '#a83c32', turquoise: '#3f8f83', teal: '#2e7d84',
  sand: '#e9cf8f', bronze: '#8a6238', panel: '#3b2416',
};
