import { creamPanel } from './cream-panel.js';
import { cracksBehindCount, CRACK_BEHIND } from '../state/crack-trail.js';
import { planLine } from '../plan/route-plan-preview.js';
import { intentLine } from '../plan/ice-intent-next-then.js';
import { crackSnapPulse } from '../feel/cracks-snap-and-sing.js';
import { drawLandingText } from '../feel/numbers-that-land.js';
// Giant decision banner: stakes, PLAN arithmetic, ice intent forecast.
export function drawBanner(ctx, run, width, time = 0) {
  const w = 480, x = (width - w) / 2 + 8, y = 14;
  creamPanel(ctx, x, y, w, 126);
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x + 10, y + 9, w - 20, 40);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const behind = cracksBehindCount(run.trail);
  drawLandingText(ctx, 'CRACKS ' + behind + ' TILES BEHIND YOU', x + w / 2, y + 30);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(planLine(run), x + w / 2, y + 63);
  ctx.fillStyle = '#8c2b1d';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(intentLine(run), x + w / 2, y + 83);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Wrong turn: cracks come 3 closer.', x + w / 2, y + 102);
  // danger pips, snapping ring on the nearest crack
  const pulse = crackSnapPulse(time, behind, CRACK_BEHIND);
  for (let i = 0; i < CRACK_BEHIND; i++) {
    const px = x + w / 2 - (CRACK_BEHIND - 1) * 11 + i * 22, py = y + 117;
    if (i === behind - 1) {
      ctx.strokeStyle = 'rgba(192,57,43,' + pulse.alpha.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, pulse.ring, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = i < behind ? (i >= CRACK_BEHIND - 3 ? '#c0392b' : '#17808c') : '#d8cdb2';
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
  }
}
