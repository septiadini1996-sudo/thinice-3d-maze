import { creamPanel } from './cream-panel.js';
import { cracksBehindCount, CRACK_BEHIND } from '../state/crack-trail.js';
import { planLine } from '../plan/route-plan-preview.js';
import { intentLine } from '../plan/ice-intent-next-then.js';
import { crackSnapPulse } from '../feel/cracks-snap-and-sing.js';
import { drawLandingText } from '../feel/numbers-that-land.js';
import { exitIsSeen } from '../state/fog-of-the-lake.js';
// Giant decision banner, slimmed: stakes, PLAN arithmetic, ice
// intent forecast, then one shared row for the wrong-turn cost
// and the danger pips. 102px tall instead of 126, so the maze
// keeps the frame and the banner stops burying the playfield.
export function drawBanner(ctx, run, width, time = 0) {
  const w = 480, x = (width - w) / 2 + 8, y = 12;
  creamPanel(ctx, x, y, w, 102);
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x + 10, y + 7, w - 20, 36);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const behind = cracksBehindCount(run.trail);
  drawLandingText(ctx, 'CRACKS ' + behind + ' TILES BEHIND YOU', x + w / 2, y + 26);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(planLine(run), x + w / 2, y + 57);
  ctx.fillStyle = '#8c2b1d';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(intentLine(run), x + w / 2, y + 75);
  // Stage 6: wrong-turn cost shares the pip row, left-aligned,
  // instead of taking a whole line of its own.
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  if (exitIsSeen(run.player, run.exit, run.lanternBoost)) {
    const away = Math.ceil(Math.hypot(
      run.exit.x - run.player.x, run.exit.y - run.player.y));
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillText('EXIT FLAG IN SIGHT · ' + away + ' TILES', x + 16, y + 92);
  } else {
    ctx.fillText('Wrong turn: cracks +3', x + 16, y + 92);
  }
  ctx.textAlign = 'center';
  // danger pips, snapping ring on the nearest crack
  const pulse = crackSnapPulse(time, behind, CRACK_BEHIND);
  for (let i = 0; i < CRACK_BEHIND; i++) {
    const px = x + w - 24 - (CRACK_BEHIND - 1 - i) * 19, py = y + 92;
    if (i === behind - 1) {
      ctx.strokeStyle = 'rgba(192,57,43,' + pulse.alpha.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, pulse.ring, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = i < behind ? (i >= CRACK_BEHIND - 3 ? '#c0392b' : '#17808c') : '#d8cdb2';
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
  }
}
