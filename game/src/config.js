// Tuning for CYBERWING: Purple Protocol. The view is a fixed 1280x720
// logical canvas that the renderer scales to the window, so gameplay never
// depends on the display size.
export const FIELD = { width: 1280, height: 720, horizon: 252 };
export const STEP = 1 / 60;
export const PLANE = {
  minAlt: 24, maxAlt: 2400, startAlt: 780,
  minSpeed: 58, maxSpeed: 265, startSpeed: 138,
  rollRate: 2.4, pitchRate: 190, climbRate: 265,
  lateralRate: 240, boostAccel: 62, brakeDecel: 68, drag: 3.2,
  invulnerable: 1.6,
  energyMax: 100, energyStart: 82, boostDrain: 25, energyRegen: 4.5, cellEnergy: 30,
};
export const COURSE = { rings: 14, ringSpacing: 1150, firstRing: 1500, runwayAfter: 2100, ringRadius: 96, cellRadius: 74 };
export const HULL = 3;
export const SCORE = { ring: 100, centreBonus: 50, landing: 400, cell: 40, nearMiss: 25 };
export const BEST_KEY = 'cyberwing-purple-protocol.best';
export const FONT = 'ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace';
export const PALETTE = {
  ink: '#f2eaff', muted: '#a58fd6', violet: '#a64dff', magenta: '#ff3df0',
  purple: '#7b2ff7', deepPurple: '#4c1d95', red: '#ff2e4d', hotRed: '#ff5470',
  cyan: '#39e6ff', teal: '#2affd5', amber: '#ffc94d', panel: '#0a0618',
};
