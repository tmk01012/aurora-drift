// Staged screenshot scenes (?shot=cover|rings|approach|landed). Each places the real plane
// and mission in a deterministic pose the game's own renderer draws — no fake frames.
import { createPlane } from './flight.js';
import { PHASE } from './missions.js';
import { RINGS } from './terrain.js';

export function stageShot(name, plane, mission) {
  Object.assign(plane, createPlane());
  mission.reset();
  mission.phase = PHASE.FLY;
  if (name === 'rings') {
    RINGS[0].done = true; RINGS[1].done = true;
    mission.ringIndex = 2; mission.score = 271;
    mission.banner = 'RING 2 — CLEAN +121'; mission.bannerT = 99;
    plane.x = -190; plane.z = 1420; plane.alt = 395; plane.heading = -0.14;
    plane.roll = -0.28; plane.pitch = 0.03; plane.speed = 96; plane.throttle = 0.7;
  } else if (name === 'approach') {
    RINGS.forEach((r) => { r.done = true; });
    mission.ringIndex = 5; mission.score = 640;
    plane.x = 26; plane.z = 3160; plane.alt = 128; plane.heading = 0.02;
    plane.roll = 0.04; plane.pitch = -0.06; plane.speed = 68; plane.throttle = 0.34; plane.gear = true;
  } else if (name === 'landed') {
    RINGS.forEach((r, i) => { r.done = i < 4; if (i === 4) r.missed = true; });
    mission.ringIndex = 5; mission.score = 1087;
    mission.phase = PHASE.DEBRIEF;
    plane.x = 4; plane.z = 3980; plane.alt = 8; plane.heading = 0;
    plane.speed = 12; plane.throttle = 0; plane.landed = true; plane.onGround = true;
    plane.touchdownVs = -210; plane.touchdownSpeed = 34; plane.fuel = 41;
    mission.result = 'TOUCHDOWN — mail delivered. Landing +300, softness +145, fuel bonus +164.';
  } else { // cover
    mission.phase = PHASE.TITLE;
    plane.x = -60; plane.z = 120; plane.alt = 430; plane.heading = 0.1;
    plane.roll = 0.3; plane.pitch = 0.02; plane.speed = 92;
  }
  // refresh display values for the HUD
  plane.displayAlt = Math.round(plane.alt * 3.1);
  plane.displaySpeed = Math.round(plane.speed * 1.94);
  plane.displayHeading = ((Math.round(plane.heading * 180 / Math.PI) % 360) + 360) % 360;
  plane.displayVs = name === 'approach' ? -512 : 120;
  return plane;
}
