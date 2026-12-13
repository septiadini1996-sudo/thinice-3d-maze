import { creamPanel, fitFont } from './cream-panel.js';
import { cracksBehindCount, CRACK_BEHIND } from '../state/crack-trail.js';
import { planLine } from '../plan/route-plan-preview.js';
import { intentLine } from '../plan/ice-intent-next-then.js';
import { crackSnapPulse } from '../feel/cracks-snap-and-sing.js';
import { drawLandingText } from '../feel/numbers-that-land.js';
import { exitIsSeen } from '../state/fog-of-the-lake.js';
// Round 7 stage 5: banner numbers struck big — stakes 29px,
// PLAN arithmetic 15.5px, intent forecast 14px — so the counted
// decision reads at contact-sheet size, deckbuilder-style. The
// panel grows only 102 -> 112px; the maze still keeps the frame.
export function drawBanner(ctx, run, width, time = 0) {
  const w = 496, x = (width - w) / 2 + 8, y = 12;
  creamPanel(ctx, x, y, w, 112);
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x + 14, y + 8, w - 28, 40);
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const behind = cracksBehindCount(run.trail);
  const stakes = 'CRACKS ' + behind + ' TILES BEHIND YOU';
  fitFont(ctx, stakes, 28, w - 72);
  drawLandingText(ctx, stakes, x + w / 2, y + 29);
  ctx.fillStyle = '#3a2a18';
  const plan = planLine(run);
  fitFont(ctx, plan, 15, w - 56);
  ctx.fillText(plan, x + w / 2, y + 64);
  ctx.fillStyle = '#8c2b1d';
  const intent = intentLine(run);
  fitFont(ctx, intent, 12.5, w - 64);
  ctx.fillText(intent, x + w / 2, y + 84);
  // Stage 6: wrong-turn cost shares the pip row, left-aligned,
  // instead of taking a whole line of its own.
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  if (exitIsSeen(run.player, run.exit, run.lanternBoost)) {
    const away = Math.ceil(Math.hypot(
      run.exit.x - run.player.x, run.exit.y - run.player.y));
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 93); ctx.lineTo(x + 40, y + 98);
    ctx.lineTo(x + 24, y + 103); ctx.closePath(); ctx.fill();
    ctx.fillRect(x + 22, y + 92, 3, 20);
    const exitText = 'EXIT FLAG IN SIGHT · ' + away + ' TILES →';
    fitFont(ctx, exitText, 13.5, w - 292);
    ctx.fillText(exitText, x + 50, y + 102);
  } else {
    ctx.fillText('Wrong turn: cracks +3', x + 24, y + 102);
  }
  ctx.textAlign = 'center';
  // Round 7 stage 6: danger pips grown and spaced wider, so the
  // counted distance to the collapse reads without squinting.
  const pulse = crackSnapPulse(time, behind, CRACK_BEHIND);
  for (let i = 0; i < CRACK_BEHIND; i++) {
    const px = x + w - 32 - (CRACK_BEHIND - 1 - i) * 19, py = y + 102;
    if (i === behind - 1) {
      ctx.strokeStyle = 'rgba(192,57,43,' + pulse.alpha.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, pulse.ring, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = i < behind ? (i >= CRACK_BEHIND - 3 ? '#c0392b' : '#17808c') : '#d8cdb2';
    ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
  }
}
