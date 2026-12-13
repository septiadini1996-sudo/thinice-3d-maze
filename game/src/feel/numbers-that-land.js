// Feel: headline numbers land with weight — a hard offset shadow
// under the glyphs, so the count reads at contact-sheet size.
export function drawLandingText(ctx, text, x, y, shadow = 'rgba(6,24,32,0.55)') {
  const keep = ctx.fillStyle;
  ctx.fillStyle = shadow;
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = keep;
  ctx.fillText(text, x, y);
}
export const numbersThatLand = { name: 'numbers-that-land', draw: drawLandingText };
