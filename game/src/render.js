// World renderer: dawn sky, sea, island, fields, river, village, rings, runway and the
// chase-view aircraft, all drawn with canvas vector shapes projected from the plane.
import { VIEW, RUNWAY, WORLD } from './config.js';
import { FIELDS, HOUSES, LANDMARKS, RINGS, TREES, groundHeight } from './terrain.js';

function projector(p) {
  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  const rx = fz, rz = -fx;
  const camX = p.x - fx * 16, camZ = p.z - fz * 16, camAlt = p.alt + 7;
  return (x, y, z) => {
    const dx = x - camX, dz = z - camZ;
    const fwd = dx * fx + dz * fz, right = dx * rx + dz * rz;
    if (fwd < 6) return null;
    const s = VIEW.focal / fwd;
    return { x: VIEW.width / 2 + right * s, y: VIEW.horizon + (camAlt - y) * s + p.pitch * 130 - p.roll * 24, s, fwd };
  };
}

function poly(ctx, pts, fill) {
  if (pts.some((q) => q === null)) return;
  ctx.fillStyle = fill; ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.closePath(); ctx.fill();
}

export function drawWorld(ctx, p, mission, t) {
  const W = VIEW.width, H = VIEW.height;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  sky.addColorStop(0, '#2c3e70'); sky.addColorStop(0.55, '#c96f4a'); sky.addColorStop(1, '#f2b879');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sun low on the horizon, drifting with heading
  const sunX = W / 2 - Math.sin(p.heading) * 420;
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(sunX, VIEW.horizon - 46, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,138,.35)'; ctx.beginPath(); ctx.arc(sunX, VIEW.horizon - 46, 52, 0, 7); ctx.fill();
  // sea
  ctx.fillStyle = '#2e5f74'; ctx.fillRect(0, VIEW.horizon, W, H - VIEW.horizon);
  ctx.fillStyle = 'rgba(255,190,120,.20)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(0, VIEW.horizon + 26 + i * 44 + Math.sin(t * 0.7 + i) * 3, W, 3);

  const proj = projector(p);
  // island: fill each contiguous run of shore points that is in front of the camera, so the
  // landmass is drawn even when part of it wraps behind the plane.
  ctx.fillStyle = '#69a357';
  let run = [];
  const flush = () => {
    if (run.length >= 3) {
      ctx.beginPath();
      run.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      ctx.closePath(); ctx.fill();
    }
    run = [];
  };
  for (let i = 0; i <= 44; i += 1) {
    const a = (i / 44) * Math.PI * 2;
    const x = WORLD.islandCx + Math.cos(a) * WORLD.islandRx;
    const z = WORLD.islandCz + Math.sin(a) * WORLD.islandRz;
    const q = proj(x, 4, z);
    if (q && q.x > -900 && q.x < VIEW.width + 900 && q.y > -500 && q.y < VIEW.height + 500) run.push(q);
    else flush();
  }
  flush();
  // sandy beach rim at the island centre's scale, so the coast reads even at distance
  const centre = proj(WORLD.islandCx, 3, WORLD.islandCz);
  if (centre) {
    ctx.fillStyle = 'rgba(232,205,150,.5)';
    ctx.beginPath(); ctx.ellipse(centre.x, centre.y, WORLD.islandRx * centre.s * 1.01, WORLD.islandRx * centre.s * 0.30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#69a357';
    ctx.beginPath(); ctx.ellipse(centre.x, centre.y, WORLD.islandRx * centre.s * 0.97, WORLD.islandRx * centre.s * 0.285, 0, 0, 7); ctx.fill();
  }
  // fields
  for (const f of FIELDS) {
    poly(ctx, [proj(f.x, 8, f.z), proj(f.x + f.w, 8, f.z), proj(f.x + f.w, 8, f.z + f.d), proj(f.x, 8, f.z + f.d)], f.colour);
  }
  // river: a pale winding band down the island
  ctx.strokeStyle = '#7fc4d8'; ctx.lineWidth = 7;
  ctx.beginPath(); let started = false;
  for (let z = 240; z < 4000; z += 160) {
    const q = proj(Math.sin(z * 0.0021) * 330 - 60, 9, z);
    if (!q) { started = false; continue; }
    if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
    ctx.lineWidth = Math.max(1.5, q.s * 15);
  }
  ctx.stroke();
  // trees (far to near by sampling order is fine at this scale)
  for (const tr of TREES) {
    const q = proj(tr.x, groundHeight(tr.x, tr.z), tr.z);
    if (!q || q.fwd > 1500) continue;
    const h = tr.h * q.s;
    ctx.fillStyle = '#2f6b35'; ctx.beginPath();
    ctx.moveTo(q.x, q.y - h); ctx.lineTo(q.x - h * 0.32, q.y); ctx.lineTo(q.x + h * 0.32, q.y); ctx.closePath(); ctx.fill();
  }
  // houses
  for (const hs of HOUSES) {
    const q = proj(hs.x, 10, hs.z); if (!q || q.fwd > 1600) continue;
    const w = hs.w * q.s, h = hs.h * q.s;
    ctx.fillStyle = '#e8dcc4'; ctx.fillRect(q.x - w / 2, q.y - h, w, h);
    ctx.fillStyle = hs.roof; ctx.beginPath(); ctx.moveTo(q.x - w * 0.62, q.y - h); ctx.lineTo(q.x, q.y - h * 1.5); ctx.lineTo(q.x + w * 0.62, q.y - h); ctx.closePath(); ctx.fill();
  }
  // landmarks
  for (const m of LANDMARKS) {
    const q = proj(m.x, groundHeight(m.x, m.z), m.z); if (!q || q.fwd > 2600) continue;
    const h = m.h * q.s;
    if (m.kind === 'lighthouse') {
      ctx.fillStyle = '#f3ede0'; ctx.fillRect(q.x - 4 * q.s, q.y - h, 8 * q.s, h);
      ctx.fillStyle = '#c94f3d'; ctx.fillRect(q.x - 4 * q.s, q.y - h * 0.72, 8 * q.s, h * 0.16);
      ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(q.x, q.y - h, 4.5 * q.s, 0, 7); ctx.fill();
    } else if (m.kind === 'tower') {
      ctx.fillStyle = '#8a7f72'; ctx.fillRect(q.x - 3 * q.s, q.y - h, 6 * q.s, h);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(q.x - 1.2 * q.s, q.y - h * 0.8, 2.4 * q.s, 3 * q.s);
    } else {
      ctx.fillStyle = '#5d8a4e'; ctx.beginPath(); ctx.moveTo(q.x, q.y - h); ctx.lineTo(q.x - h * 0.9, q.y); ctx.lineTo(q.x + h * 0.9, q.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(q.x, q.y - h); ctx.lineTo(q.x - h * 0.22, q.y - h * 0.68); ctx.lineTo(q.x + h * 0.22, q.y - h * 0.68); ctx.closePath(); ctx.fill();
    }
  }
  // runway
  const r0 = RUNWAY;
  poly(ctx, [proj(r0.x - r0.width / 2, r0.alt + 1, r0.z0), proj(r0.x + r0.width / 2, r0.alt + 1, r0.z0), proj(r0.x + r0.width / 2, r0.alt + 1, r0.z1), proj(r0.x - r0.width / 2, r0.alt + 1, r0.z1)], '#4c4f55');
  ctx.strokeStyle = '#f5f2e6';
  for (let z = r0.z0 + 40; z < r0.z1 - 30; z += 70) {
    const a = proj(r0.x, r0.alt + 1.4, z), b = proj(r0.x, r0.alt + 1.4, z + 34);
    if (a && b) { ctx.lineWidth = Math.max(1, a.s * 3); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  const thr = proj(r0.x, r0.alt + 2, r0.z0 + 30);
  if (thr && thr.fwd > 130) { ctx.fillStyle = '#ffe9a0'; ctx.font = `700 ${Math.max(9, Math.min(22, thr.s * 11))}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('MAIL 07', thr.x, thr.y); }
  // rings
  RINGS.forEach((ring, i) => {
    const q = proj(ring.x, ring.alt, ring.z); if (!q || q.fwd > 3200) return;
    const r = ring.radius * q.s;
    const active = mission.ringIndex === i;
    ctx.lineWidth = Math.max(2, q.s * 5);
    ctx.strokeStyle = ring.done ? '#57d977' : ring.missed ? 'rgba(150,150,150,.55)' : active ? '#ffd23e' : 'rgba(255,210,62,.55)';
    ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * 0.92, 0, 0, 7); ctx.stroke();
    if (active) { ctx.fillStyle = '#ffd23e'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center'; ctx.fillText(ring.label, q.x, q.y - r - 10); }
  });
  drawPlane(ctx, p, t);
}

export function drawPlane(ctx, p, t) {
  const cx = VIEW.width / 2, cy = 520 + p.pitch * 160;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.roll * 0.55);
  const s = 1.15;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(6, 66, 74 * s, 10, 0, 0, 7); ctx.fill();
  // wings
  ctx.fillStyle = '#e2724f'; ctx.beginPath();
  ctx.moveTo(-118 * s, 6); ctx.lineTo(-16 * s, -8); ctx.lineTo(16 * s, -8); ctx.lineTo(118 * s, 6); ctx.lineTo(104 * s, 20); ctx.lineTo(-104 * s, 20); ctx.closePath(); ctx.fill();
  // fuselage
  ctx.fillStyle = '#f4ead2'; ctx.beginPath();
  ctx.moveTo(0, -64 * s); ctx.quadraticCurveTo(17 * s, -30 * s, 14 * s, 16 * s); ctx.lineTo(7 * s, 44 * s); ctx.lineTo(-7 * s, 44 * s); ctx.lineTo(-14 * s, 16 * s); ctx.quadraticCurveTo(-17 * s, -30 * s, 0, -64 * s); ctx.fill();
  ctx.fillStyle = '#2e6f79'; ctx.beginPath(); ctx.ellipse(0, -30 * s, 8.5 * s, 15 * s, 0, 0, 7); ctx.fill(); // canopy
  ctx.fillStyle = '#e2724f'; ctx.fillRect(-26 * s, 34 * s, 52 * s, 9 * s); // tailplane
  ctx.fillStyle = '#c94f3d'; ctx.fillRect(-3 * s, 20 * s, 6 * s, 24 * s); // fin stripe
  // prop blur
  ctx.fillStyle = 'rgba(240,240,240,.28)'; ctx.beginPath(); ctx.ellipse(0, -66 * s, 30 * s, 5 * s, 0, 0, 7); ctx.fill();
  // mail sack + gear
  ctx.fillStyle = '#b5854a'; ctx.fillRect(-9 * s, 6 * s, 18 * s, 12 * s);
  if (p.gear) { ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12 * s, 18 * s); ctx.lineTo(-16 * s, 34 * s); ctx.moveTo(12 * s, 18 * s); ctx.lineTo(16 * s, 34 * s); ctx.stroke(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-16 * s, 37 * s, 5, 0, 7); ctx.arc(16 * s, 37 * s, 5, 0, 7); ctx.fill(); }
  ctx.restore();
  if (p.stalled) { ctx.fillStyle = '#ff5347'; ctx.font = '800 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('STALL', cx, cy - 120); }
}
