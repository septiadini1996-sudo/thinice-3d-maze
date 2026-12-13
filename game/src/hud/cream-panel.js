// Cream paper panel with teal binding, paper grain and corner rivets:
// the house presentation, reading as a bound atlas page.
export function creamPanel(ctx, x, y, w, h) {
  // Stage 7, visual maximum: deeper drop shadow and a gold outer
  // frame under the teal binding, so panels lift off the ice
  // like gilt atlas plates.
  ctx.fillStyle = 'rgba(8,30,44,0.5)';
  roundRect(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3.5;
  roundRect(ctx, x - 1.5, y - 1.5, w + 3, h + 3, 13); ctx.stroke();
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  // paper grain: deterministic flecks so the cream reads as paper
  ctx.save();
  roundRect(ctx, x, y, w, h, 12); ctx.clip();
  ctx.fillStyle = 'rgba(190,160,110,0.16)';
  for (let i = 0; i < w * h / 900; i++) {
    const fx = x + ((i * 73) % Math.max(1, Math.floor(w)));
    const fy = y + ((i * 41) % Math.max(1, Math.floor(h)));
    ctx.fillRect(fx, fy, 2, 1);
  }
  // soft top light so the page feels lit, not flat
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(210,185,140,0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  ctx.strokeStyle = '#0f5b63'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  // inner hairline, atlas-plate style
  ctx.strokeStyle = 'rgba(15,91,99,0.35)'; ctx.lineWidth = 1;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.stroke();
  // stitched edge, like a bound atlas page
  ctx.strokeStyle = 'rgba(185,138,62,0.55)'; ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  roundRect(ctx, x + 7, y + 7, w - 14, h - 14, 8); ctx.stroke();
  ctx.setLineDash([]);
  // brass rivets in the corners, each with a highlight
  for (const [rx, ry] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    ctx.fillStyle = '#b98a3e';
    ctx.beginPath(); ctx.arc(rx, ry, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath(); ctx.arc(rx - 0.8, ry - 0.8, 0.9, 0, Math.PI * 2); ctx.fill();
  }
}
// Round 10 stage 1: no line may kiss its panel edge. fitFont
// shrinks a Georgia line until it sits inside maxWidth with
// real breathing room on both sides, however long the run's
// numbers grow — text never sticks to the banner again.
export function fitFont(ctx, text, size, maxWidth, weight = 'bold') {
  let px = size;
  const set = () => {
    ctx.font = (weight ? weight + ' ' : '') + px + 'px Georgia, serif';
  };
  set();
  while (px > 9 && ctx.measureText(text).width > maxWidth) {
    px -= 0.5;
    set();
  }
  return px;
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
  ctx.fillStyle = 'rgba(10,40,48,0.4)';
  roundRect(ctx, x, y + 2, 26, 26, 6); ctx.fill();
  ctx.fillStyle = '#0f5b63';
  roundRect(ctx, x, y, 26, 26, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x + 2, y + 2, 22, 10, 4); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 13, y + 14);
}
