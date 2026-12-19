// AURORA DRIFT — game glue: canvas, fixed-step loop, phase flow. Loads offline, no network.
import { STEP, VIEW } from './config.js';
import { createPlane, stepPlane } from './flight.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createMission, PHASE } from './missions.js';
import { drawWorld } from './render.js';
import { drawHud, drawOverlay } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;

const plane = createPlane();
const mission = createMission();
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, plane, mission);

let last = performance.now(), acc = 0, elapsed = 0, stallBeep = 0;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (shot) { drawWorld(ctx, plane, mission, 1.2); drawHud(ctx, plane, mission); drawOverlay(ctx, mission, plane); return; }
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP; elapsed += STEP;
    const ctl = input.poll();
    if (mission.phase !== PHASE.FLY) {
      if (ctl.start) {
        audio.ensure();
        Object.assign(plane, createPlane());
        mission.reset(); mission.phase = PHASE.FLY;
      }
    } else {
      stepPlane(plane, ctl, STEP);
      mission.update(plane, STEP, audio);
      audio.update(plane);
      if (plane.stalled) { stallBeep -= STEP; if (stallBeep <= 0) { audio.stall(); stallBeep = 0.5; } }
    }
  }
  drawWorld(ctx, plane, mission, elapsed);
  drawHud(ctx, plane, mission);
  drawOverlay(ctx, mission, plane);
}
requestAnimationFrame(frame);
