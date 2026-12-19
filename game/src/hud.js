// HUD and instrument panel: altitude, speed, heading readouts, gyro horizon, VSI,
// throttle and fuel bars, ring progress, banners and the title / debrief screens.
import { VIEW } from './config.js';
import { PHASE } from './missions.js';
import { RINGS } from './terrain.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12,16,26,.78)'; ctx.strokeStyle = 'rgba(255,217,138,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
}
function readout(ctx, x, y, label, value, colour = '#ffe9a0') {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb4c8'; ctx.font = '700 12px system-ui'; ctx.fillText(label, x, y);
  ctx.fillStyle = colour; ctx.font = '800 30px system-ui'; ctx.fillText(value, x, y + 32);
}

export function drawHud(ctx, p, mission) {
  const W = VIEW.width;
  panel(ctx, W / 2 - 300, 14, 600, 66);
  readout(ctx, W / 2 - 200, 38, 'ALT FT', String(p.displayAlt ?? 0));
  readout(ctx, W / 2, 38, 'SPD KT', String(p.displaySpeed ?? 0), p.stalled ? '#ff5347' : '#ffe9a0');
  readout(ctx, W / 2 + 200, 38, 'HDG', String(p.displayHeading ?? 0).padStart(3, '0') + '°');
  // bottom instrument cluster
  panel(ctx, 18, VIEW.height - 148, 300, 130);
  // artificial horizon
  const hx = 84, hy = VIEW.height - 84;
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, 46, 0, 7); ctx.clip();
  ctx.translate(hx, hy); ctx.rotate(-p.roll); ctx.translate(0, p.pitch * 90);
  ctx.fillStyle = '#3d7dc2'; ctx.fillRect(-60, -60, 120, 60);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-60, 0, 120, 60);
  ctx.fillStyle = '#fff'; ctx.fillRect(-60, -1, 120, 2);
  ctx.restore();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(hx - 24, hy); ctx.lineTo(hx - 6, hy); ctx.lineTo(hx, hy + 5); ctx.lineTo(hx + 6, hy); ctx.lineTo(hx + 24, hy); ctx.stroke();
  ctx.fillStyle = '#9fb4c8'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('ATTITUDE', hx, hy + 62);
  // VSI + bars
  ctx.textAlign = 'left'; ctx.fillStyle = '#9fb4c8'; ctx.font = '700 12px system-ui';
  ctx.fillText('VSI FPM', 152, VIEW.height - 118);
  ctx.fillStyle = '#ffe9a0'; ctx.font = '800 22px system-ui';
  ctx.fillText(String(p.displayVs ?? 0), 152, VIEW.height - 92);
  bar(ctx, 152, VIEW.height - 76, 140, 12, p.throttle, '#e2724f', 'THR');
  bar(ctx, 152, VIEW.height - 46, 140, 12, p.fuel / 100, p.fuel < 25 ? '#ff5347' : '#57d977', 'FUEL');
  ctx.fillStyle = p.gear ? '#57d977' : '#8a93a3'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(p.gear ? 'GEAR ▼ DOWN' : 'GEAR ▲ UP', 300, VIEW.height - 124);
  ctx.textAlign = 'left';
  // mission panel
  panel(ctx, W - 318, VIEW.height - 148, 300, 130);
  ctx.textAlign = 'left'; ctx.fillStyle = '#9fb4c8'; ctx.font = '700 12px system-ui';
  ctx.fillText('DAWN MAIL — RINGS', W - 296, VIEW.height - 118);
  RINGS.forEach((r, i) => {
    ctx.fillStyle = r.done ? '#57d977' : r.missed ? '#666' : i === mission.ringIndex ? '#ffd23e' : '#c8d2dd';
    ctx.beginPath(); ctx.arc(W - 282 + i * 34, VIEW.height - 92, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#10131c'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), W - 282 + i * 34, VIEW.height - 88);
  });
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9a0'; ctx.font = '800 24px system-ui';
  ctx.fillText('SCORE ' + mission.score, W - 296, VIEW.height - 52);
  ctx.fillStyle = '#c8d2dd'; ctx.font = '600 12px system-ui';
  const ring = mission.currentRing();
  ctx.fillText(ring ? `Next: ${ring.label} — then land strip MAIL 07` : 'All rings done — land on strip MAIL 07', W - 296, VIEW.height - 30);
  if (mission.bannerT > 0) {
    ctx.fillStyle = 'rgba(12,16,26,.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - 260, 104, 520, 44, 9); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.font = '800 20px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(mission.banner, W / 2, 133);
  }
}

function bar(ctx, x, y, w, h, frac, colour, label) {
  ctx.fillStyle = '#9fb4c8'; ctx.font = '700 10px system-ui'; ctx.textAlign = 'left'; ctx.fillText(label, x, y - 3);
  ctx.fillStyle = '#222a38'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
}

export function drawOverlay(ctx, mission, p) {
  const W = VIEW.width, H = VIEW.height;
  if (mission.phase === PHASE.TITLE) {
    ctx.fillStyle = 'rgba(10,12,22,.45)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a'; ctx.font = '900 64px system-ui'; ctx.fillText('AURORA DRIFT', W / 2, 190);
    ctx.fillStyle = '#f4ead2'; ctx.font = '700 24px system-ui'; ctx.fillText('Dawn Mail Run — five rings over Aurora Island, then land on MAIL 07', W / 2, 232);
    ctx.font = '600 17px system-ui'; ctx.fillStyle = '#c8d2dd';
    ctx.fillText('Arrows / WASD fly · mouse steers · E/Q throttle · G gear · Enter to launch', W / 2, 286);
    ctx.fillText('Thread each golden ring, mind the stall, and put her down soft on the strip.', W / 2, 316);
    ctx.fillStyle = '#ffd23e'; ctx.font = '800 22px system-ui'; ctx.fillText('PRESS ENTER OR CLICK TO FLY', W / 2, 372);
  } else if (mission.phase === PHASE.DEBRIEF) {
    ctx.fillStyle = 'rgba(10,12,22,.62)'; ctx.fillRect(0, 120, W, 330);
    ctx.textAlign = 'center';
    ctx.fillStyle = p.crashed ? '#ff8a7a' : '#57d977'; ctx.font = '900 46px system-ui';
    ctx.fillText(p.crashed ? 'ROUGH ARRIVAL' : 'MAIL DELIVERED', W / 2, 200);
    ctx.fillStyle = '#f4ead2'; ctx.font = '600 19px system-ui';
    ctx.fillText(mission.result, W / 2, 248);
    ctx.fillStyle = '#ffe9a0'; ctx.font = '800 30px system-ui';
    ctx.fillText('FINAL SCORE ' + mission.score, W / 2, 302);
    ctx.fillStyle = '#c8d2dd'; ctx.font = '600 16px system-ui';
    ctx.fillText(`Rings: ${RINGS.filter((r) => r.done).length}/5 · Touchdown ${Math.round(p.touchdownSpeed * 1.94)} kt · Sink ${p.touchdownVs} fpm · Fuel left ${Math.round(p.fuel)}%`, W / 2, 340);
    ctx.fillStyle = '#ffd23e'; ctx.font = '800 20px system-ui'; ctx.fillText('PRESS ENTER TO FLY AGAIN', W / 2, 392);
  }
}
