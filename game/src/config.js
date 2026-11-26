// Tuning for Skylane: Archipelago Run. The view is a fixed 1280x720 logical
// canvas that the renderer scales to the window, so gameplay never depends
// on the display size.
export const FIELD = { width: 1280, height: 720, horizon: 252 };
export const STEP = 1 / 60;
export const PLANE = {
  minAlt: 24, maxAlt: 2400, startAlt: 780,
  minSpeed: 58, maxSpeed: 235, startSpeed: 132,
  rollRate: 2.4, pitchRate: 190, climbRate: 260,
  lateralRate: 235, throttleRate: 46, drag: 3.2,
  invulnerable: 1.6,
};
export const COURSE = { rings: 14, ringSpacing: 1150, firstRing: 1500, runwayAfter: 2100, ringRadius: 96 };
export const HULL = 3;
export const SCORE = { ring: 100, centreBonus: 50, landing: 400, secondLeft: 5 };
export const BEST_KEY = 'skylane-archipelago-run.best';
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const PALETTE = {
  ink: '#eef6ff', muted: '#a9bdd1', amber: '#ffc94d', gold: '#ffd76a',
  cyan: '#63e6ff', green: '#5df2a6', red: '#ff6b5e', panel: '#0d1a29',
};
