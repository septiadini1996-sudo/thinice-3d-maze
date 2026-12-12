import { creamPanel, keyCap } from './cream-panel.js';
import { lakeInfo, REACHES } from '../data/catalogue-of-lakes.js';
import { typeForLake } from '../data/catalogue-of-types.js';
// The keeper's atlas: 144 lakes, the chosen one ringed in red.
export function drawAtlas(ctx, chosen, width, height) {
  ctx.fillStyle = '#12283f';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('THINICE', width / 2, 52);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#bfe3ea';
  ctx.fillText('the ice remembers every step', width / 2, 88);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#fdf6e3';
  ctx.fillText('144 lakes · 12 reaches · 12 maze types · 12 tools · 360 shells · 360 stars · 36 badges', width / 2, 116);
  const gx = width / 2 - 330, gy = 140, cell = 52, gap = 4;
  for (let lake = 1; lake <= 144; lake++) {
    const col = (lake - 1) % 12, row = Math.floor((lake - 1) / 12);
    const x = gx + col * (cell + gap) * 0.92, y = gy + row * 30;
    ctx.fillStyle = lake === chosen ? '#c0392b' : lake < chosen ? '#17808c' : 'rgba(191,227,234,0.35)';
    ctx.fillRect(x, y, 44, 24);
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(String(lake), x + 22, y + 12);
  }
  const info = lakeInfo(chosen);
  creamPanel(ctx, width / 2 - 250, height - 128, 500, 84);
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText("THE KEEPER'S ATLAS", width / 2, height - 108);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Lake ' + chosen + ' · ' + info.name, width / 2, height - 82);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(info.reach.name + ' — ' + info.reach.harder + ' · ' + typeForLake(chosen).name + ' maze', width / 2, height - 58);
  keyCap(ctx, width / 2 - 90, height - 40, '↵');
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SKATE   [arrows] choose a lake', width / 2 - 56, height - 27);
  ctx.textAlign = 'center';
  void REACHES;
}
