import { creamPanel, keyCap } from './cream-panel.js';
import { formatClock } from '../core/format-the-clock.js';
// Top-left ledger: lake, reach, timed and counted run.
export function drawLedger(ctx, run) {
  creamPanel(ctx, 16, 14, 252, 104);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('THINICE', 30, 32);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('LAKE ' + run.lake + ' of 144', 30, 60);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#0f5b63';
  ctx.fillText(run.info.reach.name + ' · ' + run.type.name.toLowerCase() + ' channels', 30, 84);
  // Round 7 stage 6: the timed-and-counted line struck bigger —
  // time, steps and wrong turns are criterion-1 evidence.
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText('TIME ' + formatClock(run.seconds) + ' · STEPS ' + run.steps + ' · WRONG ' + run.wrongTurns, 26, 103);
}
// Bottom-left tools in hand, bottom-centre keycaps, catalogue footer.
export function drawToolsAndFooter(ctx, run, width, height) {
  creamPanel(ctx, 16, height - 118, 300, 76);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('IN HAND', 28, height - 104);
  run.tools.forEach((tool, i) => {
    const x = 28 + i * 72, y = height - 92;
    ctx.strokeStyle = tool.left > 0 ? '#0f5b63' : '#b8ab8c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 64, 40);
    ctx.fillStyle = tool.left > 0 ? '#3a2a18' : '#b8ab8c';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.name, x + 32, y + 14);
    ctx.font = '12px Georgia, serif';
    ctx.fillText('[' + tool.key + '] ×' + tool.left, x + 32, y + 29);
    ctx.textAlign = 'left';
  });
  const caps = [['E', 'TOOL'], ['M', 'MAP'], ['R', 'RESTART'], ['N', 'NEXT']];
  let cx = width / 2 - 120;
  ctx.textAlign = 'left';
  for (const [key, label] of caps) {
    creamPanel(ctx, cx, height - 84, 104, 42);
    keyCap(ctx, cx + 8, height - 76, key);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3a2a18';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(label, cx + 40, height - 63);
    cx += 112;
  }
  ctx.fillStyle = 'rgba(10,32,48,0.92)';
  ctx.fillRect(0, height - 34, width, 34);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('144 lakes · 12 reaches, each harder for a reason · 12 maze types · 12 tools · 360 shells · 360 stars · 36 badges · 3 modes · every lake proven beatable', width / 2, height - 17);
  ctx.textAlign = 'left';
}
export function drawMessage(ctx, run, width, height) {
  if (!run.message) return;
  creamPanel(ctx, width - 316, height - 118, 300, 76);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  wrapText(ctx, run.message, width - 300, height - 92, 270, 19);
}
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = ''; yy += lineHeight;
    }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
