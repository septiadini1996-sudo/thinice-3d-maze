// Cream paper panel with teal binding, the house presentation.
export function creamPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,60,70,0.35)';
  roundRect(ctx, x + 3, y + 4, w, h, 12); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#0f5b63'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function keyCap(ctx, x, y, label) {
  ctx.fillStyle = '#0f5b63';
  roundRect(ctx, x, y, 26, 26, 6); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 13, y + 14);
}
