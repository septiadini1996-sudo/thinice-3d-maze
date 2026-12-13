import { creamPanel } from './cream-panel.js';
import { tileAt, ICE } from '../core/tile-grid.js';
import { mapFilledPercent } from '../state/map-that-fills.js';
import { exitIsSeen } from '../state/fog-of-the-lake.js';
import { drawCodex } from './codex-of-the-lake.js';
// Full map: explored ice in ink, the rest faint pencil.
export function drawFullMap(ctx, run, width, height) {
  ctx.fillStyle = 'rgba(10,26,42,0.6)';
  ctx.fillRect(0, 0, width, height);
  const w = 640, h = 470, x = (width - w) / 2, y = (height - h) / 2;
  creamPanel(ctx, x, y, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('LAKE ' + run.lake + ' · ' + run.info.name, width / 2, y + 28);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('MAP ' + mapFilledPercent(run.explored) + '% FILLED', width / 2, y + 62);
  const gx = x + 40, gy = y + 92, gw = w - 80, gh = h - 216;
  const cw = gw / run.grid.width, ch = gh / run.grid.height;
  ctx.fillStyle = '#e9dfc6'; ctx.fillRect(gx, gy, gw, gh);
  for (let ty = 0; ty < run.grid.height; ty++) for (let tx = 0; tx < run.grid.width; tx++) {
    if (tileAt(run.grid, tx, ty) !== ICE) continue;
    const seen = run.explored.seen.has(tx + ',' + ty);
    ctx.fillStyle = seen ? '#14626e' : 'rgba(20,98,110,0.15)';
    ctx.fillRect(gx + tx * cw, gy + ty * ch, cw - 1, ch - 1);
  }
  ctx.fillStyle = '#b07a2a';
  ctx.fillRect(gx + run.gate.x * cw - 3, gy + run.gate.y * ch - 3, 10, 10);
  if (exitIsSeen(run.player, run.exit, run.lanternBoost)) {
    const fx = gx + (run.exit.x + 0.5) * cw;
    const fy = gy + (run.exit.y + 0.5) * ch;
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 4, fy + 8);
    ctx.lineTo(fx - 4, fy - 10);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(fx - 4, fy - 10);
    ctx.lineTo(fx + 9, fy - 6);
    ctx.lineTo(fx - 4, fy - 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.arc(gx + (run.player.x + 0.5) * cw, gy + (run.player.y + 0.5) * ch, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2; ctx.stroke();
  drawCodex(ctx, x + 40, y + h - 116, w - 80);
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('[M] CLOSE MAP', width / 2, y + h - 24);
}
