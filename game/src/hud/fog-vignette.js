// Soft dark vignette so the fog reads at the frame edges.
export function drawFogVignette(ctx, width, height) {
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, Math.min(width, height) * 0.32,
    width / 2, height / 2, Math.max(width, height) * 0.72);
  gradient.addColorStop(0, 'rgba(10,26,42,0)');
  // Stage 7: deeper edge falloff focuses the eye on the corridor.
  gradient.addColorStop(1, 'rgba(8,22,38,0.52)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
