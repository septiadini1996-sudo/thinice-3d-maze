import { creamPanel, keyCap, roundRect } from './cream-panel.js';
import { drawLuxuryBackdrop } from './luxury-menu-backdrop.js';
import { lakeInfo, REACHES } from '../data/catalogue-of-lakes.js';
import { typeForLake } from '../data/catalogue-of-types.js';
// The keeper's atlas as a luxury plate: aurora night, gilded
// title, 144 jewel cells on cream, the chosen lake ringed in
// crimson and gold. Every catalogue number still printed.
const JEWELS = [
  '#14666e', '#175f7d', '#1a5c8f', '#20579b', '#2b4f96', '#3d4a8c',
  '#513f80', '#653a72', '#76375f', '#82394c', '#8a4238', '#7d5a2e',
];
export function drawAtlas(ctx, chosen, width, height) {
  drawLuxuryBackdrop(ctx, width, height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // gilded title with flanking rules and diamonds
  const gold = ctx.createLinearGradient(0, 22, 0, 74);
  gold.addColorStop(0, '#fff3cf');
  gold.addColorStop(0.55, '#e9c877');
  gold.addColorStop(1, '#b98a3e');
  ctx.fillStyle = gold;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillText('T H I N I C E', width / 2, 50);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(216,178,96,0.8)';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    const x0 = width / 2 + side * 218;
    const x1 = width / 2 + side * 348;
    ctx.beginPath();
    ctx.moveTo(x0, 50);
    ctx.lineTo(x1, 50);
    ctx.stroke();
    ctx.save();
    ctx.translate(x1 + side * 10, 50);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#d8b260';
    ctx.fillRect(-4.5, -4.5, 9, 9);
    ctx.restore();
  }
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#cfe9ef';
  ctx.fillText('the ice remembers every step', width / 2, 86);
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillStyle = '#f3e3b3';
  ctx.fillText('144 lakes · 12 reaches · 12 maze types · 12 tools · 360 shells · 360 stars · 36 badges', width / 2, 110);
  // the atlas plate itself
  const plateW = 724, plateX = width / 2 - plateW / 2, plateY = 124, plateH = 352;
  creamPanel(ctx, plateX, plateY, plateW, plateH);
  const gx = width / 2 - 322, gy = plateY + 14;
  const cellW = 50, cellH = 23, gapX = 4, gapY = 4;
  for (let lake = 1; lake <= 144; lake++) {
    const col = (lake - 1) % 12, row = Math.floor((lake - 1) / 12);
    const x = gx + col * (cellW + gapX);
    const y = gy + row * (cellH + gapY);
    const jewel = ctx.createLinearGradient(x, y, x, y + cellH);
    if (lake === chosen) {
      jewel.addColorStop(0, '#e0483a');
      jewel.addColorStop(1, '#9e2418');
    } else if (lake < chosen) {
      jewel.addColorStop(0, JEWELS[row]);
      jewel.addColorStop(1, '#0d3d47');
    } else {
      jewel.addColorStop(0, 'rgba(120,160,175,0.55)');
      jewel.addColorStop(1, 'rgba(90,125,145,0.45)');
    }
    ctx.fillStyle = jewel;
    roundRect(ctx, x, y, cellW, cellH, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x + 2, y + 2, cellW - 4, 8, 4);
    ctx.fill();
    if (lake === chosen) {
      ctx.strokeStyle = '#d8b260';
      ctx.lineWidth = 2.5;
      roundRect(ctx, x - 2, y - 2, cellW + 4, cellH + 4, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.fillText(String(lake), x + cellW / 2, y + cellH / 2 + 0.5);
  }
  // chosen lake, named on its own cream cartouche
  const info = lakeInfo(chosen);
  creamPanel(ctx, width / 2 - 290, height - 152, 580, 86);
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText("T H E   K E E P E R ' S   A T L A S", width / 2, height - 132);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('Lake ' + chosen + ' · ' + info.name, width / 2, height - 104);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(info.reach.name + ' — ' + info.reach.harder + ' · ' + typeForLake(chosen).name + ' maze', width / 2, height - 79);
  keyCap(ctx, width / 2 - 118, height - 58, '↵');
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText('SKATE   [arrows] choose a lake', width / 2 - 82, height - 44);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  void REACHES;
}
