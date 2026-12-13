import { depthRows, depthTotal } from '../plan/depth-you-can-count.js';
// Codex panel: the whole catalogue on one strip, counted from data.
export function drawCodex(ctx, x, y, width) {
  ctx.fillStyle = '#0f5b63';
  ctx.fillRect(x, y, width, 58);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('CODEX — ' + depthTotal() + ' COUNTED THINGS ON THE ICE', x + width / 2, y + 12);
  const rows = depthRows();
  const line = (part) => part.map(([name, n]) => n + ' ' + name).join(' · ');
  ctx.font = '13px Georgia, serif';
  ctx.fillText(line(rows.slice(0, 6)), x + width / 2, y + 30);
  ctx.fillText(line(rows.slice(6)), x + width / 2, y + 47);
}
