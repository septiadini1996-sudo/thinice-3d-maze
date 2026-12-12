import { addBox, addPyramid } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// The keeper: coat, scarf, hat, lantern. Total height 0.58, below the walls.
export const SKATER_HEIGHT = 0.58;
export function buildSkater(batch, pos, facing, bobPhase) {
  const bob = Math.sin(bobPhase) * 0.015;
  const x = pos.x, z = pos.y;
  const dir = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing] || [1, 0];
  // shadow blob on the corridor floor
  addBox(batch, x, 0.012, z, 0.42, 0.02, 0.42, [0.35, 0.55, 0.62]);
  // skates and legs
  addBox(batch, x - 0.09, 0.05 + bob, z, 0.09, 0.1, 0.3, PALETTE.hat);
  addBox(batch, x + 0.09, 0.05 - bob, z, 0.09, 0.1, 0.3, PALETTE.hat);
  // coat body
  addBox(batch, x, 0.28 + bob, z, 0.46, 0.38, 0.36, PALETTE.coat);
  addBox(batch, x, 0.13 + bob, z, 0.4, 0.08, 0.32, PALETTE.coat);
  // scarf ring and tail behind
  addBox(batch, x, 0.47 + bob, z, 0.4, 0.11, 0.4, PALETTE.scarf);
  addBox(batch, x - dir[0] * 0.24, 0.4 + bob, z - dir[1] * 0.24, 0.12, 0.22, 0.12, PALETTE.scarf);
  // head and hat
  addBox(batch, x, 0.55 + bob, z, 0.3, 0.2, 0.3, PALETTE.skin);
  addPyramid(batch, x, 0.6 + bob, z, 0.27, 0.18, PALETTE.hat);
  // lantern held ahead, glowing
  const lx = x + dir[0] * 0.3, lz = z + dir[1] * 0.3;
  addBox(batch, lx, 0.3 + bob, lz, 0.13, 0.17, 0.13, PALETTE.lantern);
  addBox(batch, lx, 0.41 + bob, lz, 0.16, 0.04, 0.16, PALETTE.gateWood);
}
