import { addBox, addQuad } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// Cracks glow, then the tile tilts into shards over black water.
export function buildCracks(batch, run, time) {
  for (const [key, stage] of run.trail.stages) {
    if (stage < 0) continue;
    const [x, y] = key.split(',').map(Number);
    if (stage === 0) crackLines(batch, x, y, 0.5, [0.45, 0.65, 0.72]);
    if (stage === 1) crackLines(batch, x, y, 0.75 + Math.sin(time * 6 + x) * 0.2, PALETTE.crackGlow);
    if (stage === 2) collapsingTile(batch, x, y, time);
    if (stage >= 3) openWaterShards(batch, x, y);
  }
}
function crackLines(batch, x, y, reach, color) {
  const arms = [[1, 0.3], [-0.8, -0.5], [0.2, 1], [-0.4, 0.8], [0.9, -0.7]];
  for (const [dx, dy] of arms) {
    addQuad(batch, [
      [x - 0.03, 0.015, y], [x + dx * reach * 0.45, 0.015, y + dy * reach * 0.45],
      [x + dx * reach * 0.45 + 0.05, 0.015, y + dy * reach * 0.45 + 0.03], [x + 0.03, 0.015, y + 0.04],
    ], color);
    // hairline branch forking off each arm, like real ice splitting
    const mx = x + dx * reach * 0.28, my = y + dy * reach * 0.28;
    const px = -dy * 0.35, py = dx * 0.35;
    addQuad(batch, [
      [mx - 0.015, 0.016, my], [mx + px * reach * 0.4, 0.016, my + py * reach * 0.4],
      [mx + px * reach * 0.4 + 0.025, 0.016, my + py * reach * 0.4 + 0.02], [mx + 0.015, 0.016, my + 0.02],
    ], color);
  }
  // bright impact centre where the skate struck
  addBox(batch, x, 0.018, y, 0.12, 0.012, 0.12, color);
}
function collapsingTile(batch, x, y, time) {
  const tilt = 0.16 + Math.sin(time * 9 + x * 3) * 0.03;
  addQuad(batch, [
    [x - 0.48, 0.02, y - 0.48], [x + 0.48, 0.02 - tilt, y - 0.48],
    [x + 0.48, 0.02 - tilt * 1.6, y + 0.48], [x - 0.48, 0.02 - tilt * 0.4, y + 0.48],
  ], PALETTE.shard);
  crackLines(batch, x, y, 0.9, PALETTE.crackGlow);
  addBox(batch, x + 0.3, -0.05, y + 0.28, 0.3, 0.05, 0.24, PALETTE.shard);
}
function openWaterShards(batch, x, y) {
  addBox(batch, x - 0.28, -0.1, y - 0.2, 0.34, 0.05, 0.26, PALETTE.shard);
  addBox(batch, x + 0.3, -0.12, y + 0.24, 0.26, 0.05, 0.3, PALETTE.shard);
  addBox(batch, x + 0.05, -0.14, y - 0.32, 0.2, 0.04, 0.18, PALETTE.shard);
  // foam flecks ringing the black water where the tile went under
  const foam = [0.85, 0.93, 0.96];
  addBox(batch, x - 0.42, -0.08, y + 0.3, 0.16, 0.03, 0.1, foam);
  addBox(batch, x + 0.4, -0.08, y - 0.34, 0.14, 0.03, 0.1, foam);
  addBox(batch, x + 0.12, -0.09, y + 0.42, 0.18, 0.03, 0.09, foam);
  addBox(batch, x - 0.15, -0.09, y - 0.44, 0.15, 0.03, 0.09, foam);
}
export function buildCollectibles(batch, run, time) {
  for (const item of run.collectibles) {
    if (item.taken) continue;
    const bob = Math.sin(time * 3 + item.x * 2 + item.y) * 0.04;
    const color = item.kind === 'shell' ? PALETTE.shell : PALETTE.star;
    addBox(batch, item.x, 0.18 + bob, item.y, 0.2, 0.2, 0.2, color);
    addBox(batch, item.x, 0.34 + bob, item.y, 0.1, 0.12, 0.1, color);
  }
}
