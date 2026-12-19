// AURORA DRIFT — shared tuning constants. One job: numbers every other module reads.
export const VIEW = { width: 1280, height: 800, focal: 620, horizon: 330 };
export const PLANE = {
  startAlt: 420, startSpeed: 82, minSpeed: 24, maxSpeed: 165,
  stallSpeed: 44, throttleRate: 0.55, engineAccel: 26, dragBase: 0.055,
  gearDrag: 0.05, pitchRate: 0.85, rollRate: 1.9, turnFactor: 0.55,
  climbFactor: 46, gravitySink: 9, fuelStart: 100, fuelBurn: 0.55,
};
export const WORLD = { seaLevel: 0, islandCx: 0, islandCz: 2100, islandRx: 1250, islandRz: 2300 };
export const RING_RADIUS = 46;
export const RUNWAY = { x: 0, z0: 3560, z1: 4160, width: 54, alt: 6 };
export const STEP = 1 / 120;
export const SCORE = { ringCentre: 150, ringEdge: 60, landingBase: 300, fuelPerPoint: 4 };
