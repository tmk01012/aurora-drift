// Terrain and course layout: a dawn island with fields, a river, a village, a lighthouse,
// pine woods, five mail rings and one grass-and-asphalt strip. Deterministic, no randomness.
import { RING_RADIUS, RUNWAY, WORLD } from './config.js';

export const RINGS = [
  { x: -120, z: 620, alt: 400, label: 'RING 1' },
  { x: 260, z: 1180, alt: 470, label: 'RING 2' },
  { x: -300, z: 1760, alt: 380, label: 'RING 3' },
  { x: 180, z: 2380, alt: 520, label: 'RING 4' },
  { x: -60, z: 3020, alt: 430, label: 'RING 5' },
];
RINGS.forEach((r) => { r.radius = RING_RADIUS; r.done = false; r.missed = false; });

export const FIELDS = [];
const FIELD_COLOURS = ['#7fae4c', '#c9b458', '#5d9a52', '#b5854a', '#8fbf62', '#d3c06a'];
for (let i = 0; i < 14; i += 1) {
  const gx = -950 + (i % 5) * 430 + ((i * 37) % 90);
  const gz = 260 + Math.floor(i / 5) * 1050 + ((i * 53) % 160);
  FIELDS.push({ x: gx, z: gz, w: 300, d: 420, colour: FIELD_COLOURS[i % FIELD_COLOURS.length] });
}

export const TREES = [];
for (let i = 0; i < 90; i += 1) {
  const a = (i * 2.39996) % (Math.PI * 2);
  const rr = 0.55 + ((i * 29) % 40) / 100;
  TREES.push({ x: WORLD.islandCx + Math.cos(a) * WORLD.islandRx * rr - 500 + ((i * 71) % 240),
    z: WORLD.islandCz + Math.sin(a) * WORLD.islandRz * rr * 0.8, h: 16 + (i % 5) * 3 });
}

export const HOUSES = [];
for (let i = 0; i < 12; i += 1) {
  HOUSES.push({ x: 420 + (i % 4) * 62, z: 1450 + Math.floor(i / 4) * 74, w: 30, h: 18 + (i % 3) * 5,
    roof: i % 2 ? '#b3543e' : '#7a4a8f' });
}

export const LANDMARKS = [
  { kind: 'lighthouse', x: -880, z: 430, h: 86 },
  { kind: 'tower', x: 640, z: 2650, h: 64 },
  { kind: 'hill', x: -760, z: 3350, h: 150 },
  { kind: 'hill', x: 820, z: 700, h: 120 },
];

export function groundHeight(x, z) {
  const dx = (x - WORLD.islandCx) / WORLD.islandRx;
  const dz = (z - WORLD.islandCz) / WORLD.islandRz;
  const d = dx * dx + dz * dz;
  if (d >= 1) return -4;
  let h = 6 + (1 - d) * 26;
  for (const m of LANDMARKS) {
    if (m.kind !== 'hill') continue;
    const dd = Math.hypot(x - m.x, z - m.z);
    if (dd < 320) h += (1 - dd / 320) * m.h;
  }
  if (Math.abs(x - RUNWAY.x) < 90 && z > RUNWAY.z0 - 160 && z < RUNWAY.z1 + 160) return RUNWAY.alt;
  return h;
}

export function resetCourse() { RINGS.forEach((r) => { r.done = false; r.missed = false; }); }
