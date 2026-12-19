// Mission loop and scoring: deliver dawn mail through five rings, then land on the strip.
import { RINGS, resetCourse } from './terrain.js';
import { SCORE } from './config.js';

export const PHASE = { TITLE: 'title', FLY: 'fly', DEBRIEF: 'debrief' };

export function createMission() {
  const m = {
    phase: PHASE.TITLE, score: 0, ringIndex: 0, banner: '', bannerT: 0,
    lastRingPoints: 0, result: '',
    reset() {
      resetCourse(); this.score = 0; this.ringIndex = 0;
      this.banner = ''; this.bannerT = 0; this.result = '';
    },
    currentRing() { return RINGS[this.ringIndex] || null; },
    update(p, dt, audio) {
      this.bannerT = Math.max(0, this.bannerT - dt);
      const ring = this.currentRing();
      if (ring && this.phase === PHASE.FLY) {
        const dz = ring.z - p.z;
        if (dz < 6 && dz > -26) {
          const dist = Math.hypot(p.x - ring.x, p.alt - ring.alt);
          if (dist < ring.radius) {
            const pts = dist < ring.radius * 0.45 ? SCORE.ringCentre : SCORE.ringEdge;
            ring.done = true; this.score += pts; this.lastRingPoints = pts;
            this.banner = dist < ring.radius * 0.45 ? `RING ${this.ringIndex + 1} — CENTRE +${pts}` : `RING ${this.ringIndex + 1} — CLEAN +${pts}`;
            this.bannerT = 2.4; this.ringIndex += 1; audio.ring();
          } else if (dz < -12) {
            ring.missed = true; this.ringIndex += 1;
            this.banner = 'RING MISSED — CARRY ON TO THE STRIP'; this.bannerT = 2.2;
          }
        }
      }
      if ((p.landed || p.crashed) && this.phase === PHASE.FLY) {
        this.phase = PHASE.DEBRIEF;
        if (p.landed && !p.crashed) {
          const soft = Math.max(0, 180 - Math.abs(p.touchdownVs) / 6);
          const fuelPts = Math.round(p.fuel * SCORE.fuelPerPoint);
          this.score += SCORE.landingBase + Math.round(soft) + fuelPts;
          this.result = `TOUCHDOWN — mail delivered. Landing +${SCORE.landingBase}, softness +${Math.round(soft)}, fuel bonus +${fuelPts}.`;
          audio.thud();
        } else {
          this.result = 'ROUGH ARRIVAL — the mail sack survived, the pride did not. Press Enter to fly again.';
          audio.thud();
        }
      }
    },
  };
  m.reset();
  return m;
}
