// Luxury night backdrop for the atlas menu: aurora ribbons over a
// deep sapphire sky, a gilded moon, deterministic stars, pine
// silhouettes on snow hills and a double gold frame. Painted in
// layers so the menu reads as a bound, expensive atlas plate.
export function drawLuxuryBackdrop(ctx, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0a1a33');
  sky.addColorStop(0.45, '#0d2c46');
  sky.addColorStop(1, '#0a3a44');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // stars, deterministic so the plate never flickers
  for (let i = 0; i < 170; i++) {
    const sx = (i * 197.3) % width;
    const sy = (i * 89.7) % (height * 0.72);
    const r = 0.6 + ((i * 37) % 10) / 7;
    ctx.fillStyle = 'rgba(240,248,255,' + (0.25 + ((i * 53) % 10) / 16) + ')';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // aurora ribbons: emerald melting into violet
  const ribbons = [
    ['rgba(64,224,170,0.20)', 46, 120],
    ['rgba(96,200,235,0.16)', 84, 150],
    ['rgba(150,110,230,0.13)', 122, 185],
  ];
  for (const [color, top, bottom] of ribbons) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-40, top + 60);
    ctx.bezierCurveTo(width * 0.3, top - 50, width * 0.55, bottom, width + 40, top);
    ctx.lineTo(width + 40, top + 66);
    ctx.bezierCurveTo(width * 0.55, bottom + 58, width * 0.3, top + 26, -40, top + 118);
    ctx.closePath();
    ctx.fill();
  }
  // gilded moon with a halo, top right
  const moonX = width - 92, moonY = 74;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 86);
  halo.addColorStop(0, 'rgba(255,226,160,0.5)');
  halo.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 90, moonY - 90, 180, 180);
  const moon = ctx.createRadialGradient(moonX - 8, moonY - 8, 4, moonX, moonY, 30);
  moon.addColorStop(0, '#fff6d8');
  moon.addColorStop(1, '#e8c87e');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,155,90,0.35)';
  for (const [ox, oy, r] of [[-9, 4, 5], [8, -8, 4], [11, 11, 3]]) {
    ctx.beginPath();
    ctx.arc(moonX + ox, moonY + oy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // snow hills and pine silhouettes along the foot
  ctx.fillStyle = 'rgba(214,233,244,0.9)';
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.bezierCurveTo(width * 0.22, height - 74, width * 0.4, height - 26, width * 0.62, height - 52);
  ctx.bezierCurveTo(width * 0.8, height - 74, width * 0.92, height - 40, width, height - 58);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0c2e35';
  for (let i = 0; i < 26; i++) {
    const px = (i * 83.7) % width;
    const base = height - 18 - ((i * 29) % 34);
    const tall = 34 + ((i * 41) % 40);
    if (px > width / 2 - 310 && px < width / 2 + 310) continue;
    ctx.beginPath();
    ctx.moveTo(px, base - tall);
    ctx.lineTo(px - tall * 0.24, base);
    ctx.lineTo(px + tall * 0.24, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 2, base, 4, 7);
  }
  // double gold frame with corner diamonds
  ctx.strokeStyle = 'rgba(216,178,96,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, width - 28, height - 28);
  ctx.strokeStyle = 'rgba(216,178,96,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(21, 21, width - 42, height - 42);
  ctx.fillStyle = '#d8b260';
  for (const [cx, cy] of [[14, 14], [width - 14, 14], [14, height - 14], [width - 14, height - 14]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  // soft vignette so the plate glows from its centre
  const vig = ctx.createRadialGradient(
    width / 2, height / 2, height * 0.34, width / 2, height / 2, height * 0.86);
  vig.addColorStop(0, 'rgba(4,12,24,0)');
  vig.addColorStop(1, 'rgba(4,12,24,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}
