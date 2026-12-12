import { addBox, addPyramid } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// The keeper, bigger in frame: wide coat, scarf, hat, lantern.
// Hat crown reaches 0.88, still below the 0.95 walls.
export const SKATER_HEIGHT = 0.88;
export function buildSkater(batch, pos, facing, bobPhase) {
  const bob = Math.sin(bobPhase) * 0.018;
  const x = pos.x, z = pos.y;
  const dir = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing] || [1, 0];
  // shadow blob on the corridor floor, sized to the bigger figure
  addBox(batch, x, 0.012, z, 0.58, 0.02, 0.58, [0.35, 0.55, 0.62]);
  // skates and legs, planted apart on the ice
  addBox(batch, x - 0.13, 0.06 + bob, z, 0.12, 0.12, 0.42, PALETTE.hat);
  addBox(batch, x + 0.13, 0.06 - bob, z, 0.12, 0.12, 0.42, PALETTE.hat);
  // coat body, broad enough to read from the tilted camera
  addBox(batch, x, 0.34 + bob, z, 0.62, 0.44, 0.5, PALETTE.coat);
  addBox(batch, x, 0.15 + bob, z, 0.54, 0.1, 0.44, PALETTE.coat);
  // arms swinging at the sides
  addBox(batch, x - 0.37, 0.34 - bob, z, 0.13, 0.36, 0.16, PALETTE.coat);
  addBox(batch, x + 0.37, 0.34 + bob, z, 0.13, 0.36, 0.16, PALETTE.coat);
  // scarf ring and tail streaming behind
  addBox(batch, x, 0.56 + bob, z, 0.54, 0.13, 0.54, PALETTE.scarf);
  addBox(batch, x - dir[0] * 0.32, 0.48 + bob, z - dir[1] * 0.32, 0.16, 0.28, 0.16, PALETTE.scarf);
  // head and hat, crown below the wall tops
  addBox(batch, x, 0.65 + bob, z, 0.4, 0.24, 0.4, PALETTE.skin);
  addPyramid(batch, x, 0.72 + bob, z, 0.36, 0.16, PALETTE.hat);
  // lantern held ahead, glowing
  const lx = x + dir[0] * 0.42, lz = z + dir[1] * 0.42;
  addBox(batch, lx, 0.36 + bob, lz, 0.17, 0.22, 0.17, PALETTE.lantern);
  addBox(batch, lx, 0.5 + bob, lz, 0.21, 0.05, 0.21, PALETTE.gateWood);
}
