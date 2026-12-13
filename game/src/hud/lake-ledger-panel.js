import { creamPanel, keyCap, fitFont } from './cream-panel.js';
import { formatClock } from '../core/format-the-clock.js';
// Top-left ledger: lake, reach, timed and counted run.
// Round 11 stage 3: ledger slimmed 252x104 -> 230x94 so the
// maze, not the panels, owns the cover frame.
export function drawLedger(ctx, run) {
  creamPanel(ctx, 14, 12, 230, 94);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('THINICE', 28, 27);
  ctx.fillStyle = '#3a2a18';
  const lakeLine = 'LAKE ' + run.lake + ' of 144';
  fitFont(ctx, lakeLine, 27, 196);
  ctx.fillText(lakeLine, 30, 52);
  ctx.fillStyle = '#0f5b63';
  const reachLine = run.info.reach.name + ' · ' + run.type.name.toLowerCase() + ' channels';
  fitFont(ctx, reachLine, 12, 196, '');
  ctx.fillText(reachLine, 30, 74);
  // Round 10 stage 2: the timed-and-counted line fitted inside
  // the ledger with padding both sides — WRONG 5 was clipped
  // by the panel edge on the cover frame.
  ctx.fillStyle = '#3a2a18';
  const timedLine = 'TIME ' + formatClock(run.seconds)
    + ' · STEPS ' + run.steps + ' · WRONG ' + run.wrongTurns;
  fitFont(ctx, timedLine, 13.5, 196);
  ctx.fillText(timedLine, 30, 93);
}
// Bottom-left tools in hand, bottom-centre keycaps, catalogue footer.
// Round 11 stage 6: tools slimmed 300x76 -> 264x64 and the four
// keycap panels merged into one slim strip, same keys, less frame.
// Round 11 stage 7: catalogue footer slimmed 34 -> 28px.
export function drawToolsAndFooter(ctx, run, width, height) {
  creamPanel(ctx, 14, height - 100, 264, 64);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('IN HAND', 26, height - 88);
  run.tools.forEach((tool, i) => {
    const x = 26 + i * 62, y = height - 78;
    ctx.strokeStyle = tool.left > 0 ? '#0f5b63' : '#b8ab8c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 56, 34);
    ctx.fillStyle = tool.left > 0 ? '#3a2a18' : '#b8ab8c';
    fitFont(ctx, tool.name, 10.5, 50);
    ctx.textAlign = 'center';
    ctx.fillText(tool.name, x + 28, y + 12);
    ctx.font = '11px Georgia, serif';
    ctx.fillText('[' + tool.key + '] ×' + tool.left, x + 28, y + 25);
    ctx.textAlign = 'left';
  });
  const caps = [['E', 'TOOL'], ['M', 'MAP'], ['R', 'RESTART'], ['N', 'NEXT']];
  const stripW = 368, stripX = width / 2 - stripW / 2 + 8;
  creamPanel(ctx, stripX, height - 72, stripW, 36);
  let cx = stripX + 10;
  ctx.textAlign = 'left';
  for (const [key, label] of caps) {
    keyCap(ctx, cx, height - 67, key);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3a2a18';
    fitFont(ctx, label, 11.5, 52);
    ctx.fillText(label, cx + 32, height - 54);
    cx += 90;
  }
  ctx.fillStyle = 'rgba(10,32,48,0.92)';
  ctx.fillRect(0, height - 28, width, 28);
  ctx.fillStyle = '#fdf6e3';
  ctx.textAlign = 'center';
  const catalogueLine = '144 lakes · 12 reaches, each harder for a reason · 12 maze types · 12 tools · 360 shells · 360 stars · 36 badges · 3 modes · every lake proven beatable';
  fitFont(ctx, catalogueLine, 13.5, width - 72);
  ctx.fillText(catalogueLine, width / 2, height - 14);
  ctx.textAlign = 'left';
}
export function drawMessage(ctx, run, width, height) {
  if (!run.message) return;
  creamPanel(ctx, width - 314, height - 104, 300, 68);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  wrapText(ctx, run.message, width - 298, height - 84, 270, 19);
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
