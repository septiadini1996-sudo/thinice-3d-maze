import { creamPanel } from './cream-panel.js';
import { cracksBehindCount, CRACK_BEHIND } from '../state/crack-trail.js';
// Giant decision banner: the stakes in one sentence, priced wrong turns.
export function drawBanner(ctx, run, width) {
  const w = 470, x = (width - w) / 2, y = 14;
  creamPanel(ctx, x, y, w, 92);
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x + 10, y + 9, w - 20, 40);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const behind = cracksBehindCount(run.trail);
  ctx.fillText('CRACKS ' + behind + ' TILES BEHIND YOU', x + w / 2, y + 30);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The ice remembers every step. Wrong turn: cracks come 3 closer.', x + w / 2, y + 64);
  // danger pips
  for (let i = 0; i < CRACK_BEHIND; i++) {
    ctx.fillStyle = i < behind ? (i >= CRACK_BEHIND - 3 ? '#c0392b' : '#17808c') : '#d8cdb2';
    ctx.beginPath();
    ctx.arc(x + w / 2 - (CRACK_BEHIND - 1) * 11 + i * 22, y + 82, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
