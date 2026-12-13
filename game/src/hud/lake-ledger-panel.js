import { creamPanel, keyCap, fitFont } from './cream-panel.js';
import { formatClock } from '../core/format-the-clock.js';
// Top-left ledger: lake, reach, timed and counted run.
export function drawLedger(ctx, run) {
  creamPanel(ctx, 16, 14, 252, 104);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('THINICE', 30, 32);
  ctx.fillStyle = '#3a2a18';
  const lakeLine = 'LAKE ' + run.lake + ' of 144';
  fitFont(ctx, lakeLine, 29, 216);
  ctx.fillText(lakeLine, 32, 60);
  ctx.fillStyle = '#0f5b63';
  const reachLine = run.info.reach.name + ' · ' + run.type.name.toLowerCase() + ' channels';
  fitFont(ctx, reachLine, 12.5, 216, '');
  ctx.fillText(reachLine, 32, 84);
  // Round 10 stage 2: the timed-and-counted line fitted inside
  // the ledger with padding both sides — WRONG 5 was clipped
  // by the panel edge on the cover frame.
  ctx.fillStyle = '#3a2a18';
  const timedLine = 'TIME ' + formatClock(run.seconds)
    + ' · STEPS ' + run.steps + ' · WRONG ' + run.wrongTurns;
  fitFont(ctx, timedLine, 14, 216);
  ctx.fillText(timedLine, 32, 103);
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
  ctx.textAlign = 'center';
  const catalogueLine = '144 lakes · 12 reaches, each harder for a reason · 12 maze types · 12 tools · 360 shells · 360 stars · 36 badges · 3 modes · every lake proven beatable';
  fitFont(ctx, catalogueLine, 14, width - 72);
  ctx.fillText(catalogueLine, width / 2, height - 17);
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
