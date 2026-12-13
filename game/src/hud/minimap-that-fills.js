import { creamPanel, fitFont } from './cream-panel.js';
import { tileAt, ICE } from '../core/tile-grid.js';
import { mapFilledPercent } from '../state/map-that-fills.js';
import { exitIsSeen } from '../state/fog-of-the-lake.js';
// Minimap fills with explored ice; exit appears only once seen.
// Round 11 stage 4: minimap slimmed 218x168 -> 196x146; the
// filled percent and flag marker stay, the ice gains room.
export function drawMinimap(ctx, run, width) {
  const w = 196, h = 146, x = width - w - 14, y = 12;
  creamPanel(ctx, x, y, w, h);
  ctx.fillStyle = '#0f5b63';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  fitFont(ctx, 'MAP FILLS AS YOU GO', 12.5, w - 36);
  ctx.fillText('MAP FILLS AS YOU GO', x + 18, y + 17);
  const gx = x + 18, gy = y + 30, gw = w - 36, gh = h - 62;
  const cw = gw / run.grid.width, ch = gh / run.grid.height;
  ctx.fillStyle = '#e9dfc6'; ctx.fillRect(gx, gy, gw, gh);
  for (let ty = 0; ty < run.grid.height; ty++) for (let tx = 0; tx < run.grid.width; tx++) {
    if (tileAt(run.grid, tx, ty) !== ICE) continue;
    const seen = run.explored.seen.has(tx + ',' + ty);
    ctx.fillStyle = seen ? '#17808c' : 'rgba(23,128,140,0.16)';
    ctx.fillRect(gx + tx * cw, gy + ty * ch, Math.max(1.5, cw - 0.5), Math.max(1.5, ch - 0.5));
  }
  // entrance gate marker
  ctx.fillStyle = '#b07a2a';
  ctx.fillRect(gx + run.gate.x * cw - 2, gy + run.gate.y * ch - 2, 6, 6);
  if (exitIsSeen(run.player, run.exit, run.lanternBoost)) {
    // a tiny flag on a pole, not a plain square
    const fx = gx + (run.exit.x + 0.5) * cw;
    const fy = gy + (run.exit.y + 0.5) * ch;
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx - 3, fy + 6);
    ctx.lineTo(fx - 3, fy - 7);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(fx - 3, fy - 7);
    ctx.lineTo(fx + 6, fy - 4.5);
    ctx.lineTo(fx - 3, fy - 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.arc(gx + (run.player.x + 0.5) * cw, gy + (run.player.y + 0.5) * ch, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  const filledLine = 'MAP ' + mapFilledPercent(run.explored) + '% FILLED';
  fitFont(ctx, filledLine, 14.5, w - 36);
  ctx.fillText(filledLine, x + 18, y + h - 15);
}
