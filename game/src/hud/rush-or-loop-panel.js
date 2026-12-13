import { creamPanel, fitFont, keyCap } from './cream-panel.js';
import { rushOrLoop } from '../plan/rush-or-loop-decision.js';
// Round 11 stage 2: two priced buttons bottom-right, ENTER
// rushes, L loops; numbers are the live BFS trade.
export function drawRushOrLoop(ctx, run, width, height) {
  if (run.finished || run.fallen || run.message) return;
  const d = rushOrLoop(run);
  const w = 300, h = 68, x = width - w - 14, y = height - 104;
  creamPanel(ctx, x, y, w, h);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8c2b1d';
  const head = d.loopKind
    ? 'RUSH OR LOOP?  cracks ' + d.behind + ' behind'
    : 'RUSH THE FLAG  cracks ' + d.behind + ' behind';
  fitFont(ctx, head, 13.5, w - 32);
  ctx.fillText(head, x + 16, y + 14);
  // RUSH button: deep teal, white counted line.
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x + 14, y + 24, 132, 36);
  keyCap(ctx, x + 20, y + 29, '↵');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e3';
  const rushText = 'RUSH ' + d.rush + ' · ' + d.rushSeconds.toFixed(1) + 's';
  fitFont(ctx, rushText, 14.5, 86);
  ctx.fillText(rushText, x + 56, y + 43);
  // LOOP button: cream with teal edge, the priced detour.
  ctx.strokeStyle = '#0f5b63'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 154, y + 24, 132, 36);
  keyCap(ctx, x + 160, y + 29, 'L');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3a2a18';
  const loopText = d.loopKind
    ? 'LOOP +' + d.extra + ' · ' + d.loopKind + ' +' + d.bonus
    : 'LOOP — none left';
  fitFont(ctx, loopText, 13.5, 88);
  ctx.fillText(loopText, x + 196, y + 43);
}
