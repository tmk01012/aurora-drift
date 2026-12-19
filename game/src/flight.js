// Flight model: throttle, lift, stall, gear drag, fuel. One job: advance the aircraft state.
import { PLANE } from './config.js';
import { groundHeight } from './terrain.js';

export function createPlane() {
  return {
    x: 0, z: -260, alt: PLANE.startAlt, heading: 0, pitch: 0.02, roll: 0,
    speed: PLANE.startSpeed, throttle: 0.62, vspeed: 0, fuel: PLANE.fuelStart,
    gear: true, stalled: false, onGround: false, crashed: false, landed: false,
    touchdownVs: 0, touchdownSpeed: 0,
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function stepPlane(p, input, dt) {
  if (p.landed || p.crashed) {
    p.speed = Math.max(0, p.speed - 30 * dt);
    return;
  }
  p.throttle = clamp(p.throttle + input.throttle * PLANE.throttleRate * dt, 0, 1);
  if (input.gearToggle) p.gear = !p.gear;
  const targetRoll = input.roll * 0.95;
  p.roll += clamp(targetRoll - p.roll, -PLANE.rollRate * dt, PLANE.rollRate * dt);
  const targetPitch = input.pitch * 0.34;
  p.pitch += clamp(targetPitch - p.pitch, -PLANE.pitchRate * dt, PLANE.pitchRate * dt);

  p.heading += Math.sin(p.roll) * PLANE.turnFactor * (p.speed / 80) * dt;

  const gearDrag = p.gear ? PLANE.gearDrag : 0;
  const accel = p.throttle * PLANE.engineAccel - PLANE.dragBase * p.speed
    - gearDrag * 10 - Math.sin(p.pitch) * 34;
  p.speed = clamp(p.speed + accel * dt, PLANE.minSpeed, PLANE.maxSpeed);

  p.stalled = p.speed < PLANE.stallSpeed;
  let climb = Math.sin(p.pitch) * p.speed * 0.62 - PLANE.gravitySink * (PLANE.stallSpeed / Math.max(p.speed, 20));
  if (p.stalled) climb -= (PLANE.stallSpeed - p.speed) * 0.9;
  p.vspeed = climb * 19.7; // feet per minute-ish display value scaled below
  p.alt += climb * dt * 3.1;

  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  p.x += fx * p.speed * dt * 1.65;
  p.z += fz * p.speed * dt * 1.65;

  if (p.fuel > 0) p.fuel = Math.max(0, p.fuel - PLANE.fuelBurn * p.throttle * dt);
  else p.throttle = Math.min(p.throttle, 0.0);

  const ground = groundHeight(p.x, p.z);
  if (p.alt <= ground + 2) {
    p.alt = ground + 2;
    const hard = p.vspeed < -950 || p.speed > 96 || !p.gear;
    const onStrip = Math.abs(p.x) < 60 && p.z > 3500 && p.z < 4220 && p.gear;
    if (onStrip && !hard && p.vspeed > -950) {
      p.landed = true; p.onGround = true;
      p.touchdownVs = p.vspeed; p.touchdownSpeed = p.speed;
    } else if (p.speed > 40 || p.vspeed < -500) {
      p.crashed = true; p.touchdownVs = p.vspeed; p.touchdownSpeed = p.speed;
    } else {
      p.onGround = true; p.landed = true;
      p.touchdownVs = p.vspeed; p.touchdownSpeed = p.speed;
    }
  }
  p.displayVs = Math.round(p.vspeed * 3.1);
  p.displayAlt = Math.max(0, Math.round(p.alt * 3.1));
  p.displaySpeed = Math.round(p.speed * 1.94);
  p.displayHeading = ((Math.round(p.heading * 180 / Math.PI) % 360) + 360) % 360;
}
