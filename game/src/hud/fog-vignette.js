// Soft dark vignette so the fog reads at the frame edges.
export function drawFogVignette(ctx, width, height) {
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, Math.min(width, height) * 0.32,
    width / 2, height / 2, Math.max(width, height) * 0.72);
  gradient.addColorStop(0, 'rgba(10,26,42,0)');
  gradient.addColorStop(1, 'rgba(10,26,42,0.42)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
