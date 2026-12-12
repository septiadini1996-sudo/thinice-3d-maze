import { addBox, addPyramid } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// The keeper read from the tilted top-down camera: the hat no longer
// swallows the figure. Wide teal shoulders frame a bright red scarf
// ring, red mittens mark the swinging arms, a red pompom crowns a
// small cap, and the lantern glows ahead. Crown stays at 0.88,
// still below the 0.95 walls.
export const SKATER_HEIGHT = 0.88;
export function buildSkater(batch, pos, facing, bobPhase) {
  const bob = Math.sin(bobPhase) * 0.018;
  const x = pos.x, z = pos.y;
  const dir = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing] || [1, 0];
  // shadow blob on the corridor floor, sized to the figure
  addBox(batch, x, 0.012, z, 0.66, 0.02, 0.66, [0.35, 0.55, 0.62]);
  // skates and legs, planted apart on the ice
  addBox(batch, x - 0.14, 0.06 + bob, z, 0.12, 0.12, 0.44, PALETTE.hat);
  addBox(batch, x + 0.14, 0.06 - bob, z, 0.12, 0.12, 0.44, PALETTE.hat);
  // coat skirt flaring wide, hem trimmed so the silhouette reads
  addBox(batch, x, 0.16 + bob, z, 0.78, 0.14, 0.68, PALETTE.coat);
  addBox(batch, x, 0.1 + bob, z, 0.82, 0.05, 0.72, PALETTE.scarf);
  // broad shoulders: the teal mass the camera actually sees
  addBox(batch, x, 0.38 + bob, z, 0.82, 0.34, 0.66, PALETTE.coat);
  // gold buttons down the front, a bright spine from above
  addBox(batch, x + dir[0] * 0.31, 0.44 + bob, z + dir[1] * 0.31, 0.09, 0.2, 0.09, PALETTE.star);
  // arms swung wide of the coat, red mittens at the ends
  addBox(batch, x - 0.46, 0.36 - bob, z, 0.15, 0.34, 0.18, PALETTE.coat);
  addBox(batch, x + 0.46, 0.36 + bob, z, 0.15, 0.34, 0.18, PALETTE.coat);
  addBox(batch, x - 0.47, 0.16 - bob, z, 0.17, 0.13, 0.2, PALETTE.scarf);
  addBox(batch, x + 0.47, 0.16 + bob, z, 0.17, 0.13, 0.2, PALETTE.scarf);
  // scarf ring wider than the head, tail streaming behind
  addBox(batch, x, 0.58 + bob, z, 0.52, 0.14, 0.52, PALETTE.scarf);
  addBox(batch, x - dir[0] * 0.4, 0.5 + bob, z - dir[1] * 0.4, 0.2, 0.3, 0.2, PALETTE.scarf);
  addBox(batch, x - dir[0] * 0.52, 0.4 + bob, z - dir[1] * 0.52, 0.16, 0.18, 0.16, PALETTE.scarf);
  // head, then a small cap instead of a swallowing pyramid
  addBox(batch, x, 0.68 + bob, z, 0.36, 0.2, 0.36, PALETTE.skin);
  addBox(batch, x, 0.79 + bob, z, 0.42, 0.07, 0.42, PALETTE.hat);
  addPyramid(batch, x, 0.8 + bob, z, 0.17, 0.07, PALETTE.hat);
  // red pompom: the one bright dot that says "keeper" from above
  addBox(batch, x, 0.865 + bob, z, 0.13, 0.09, 0.13, PALETTE.scarf);
  // lantern held ahead, bigger, with a pale halo of lamplight
  const lx = x + dir[0] * 0.5, lz = z + dir[1] * 0.5;
  addBox(batch, lx, 0.3 + bob, lz, 0.3, 0.04, 0.3, [0.98, 0.85, 0.55]);
  addBox(batch, lx, 0.42 + bob, lz, 0.2, 0.26, 0.2, PALETTE.lantern);
  addBox(batch, lx, 0.58 + bob, lz, 0.25, 0.06, 0.25, PALETTE.gateWood);
}
