import { addBox, addPyramid } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// The keeper as a layered figure, not a box: fur-trimmed trapezoid
// coat with belt and brass buttons, angled swinging arms with red
// mittens, a segmented scarf ring with streaming tail, hair fringe
// and cheeks under a fur-brimmed cap with red pompom, brown boots on
// silver blades, and a framed lantern held ahead. Crown 0.88, still
// below the 0.95 walls; feet planted on the corridor floor.
export const SKATER_HEIGHT = 0.88;
export function buildSkater(batch, pos, facing, bobPhase) {
  const bob = Math.sin(bobPhase) * 0.018;
  const swing = Math.sin(bobPhase) * 0.09;
  const x = pos.x, z = pos.y;
  const dir = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing] || [1, 0];
  const side = [dir[1], dir[0]];
  const at = (along, across) => [x + dir[0] * along + side[0] * across,
    z + dir[1] * along + side[1] * across];
  // soft shadow pool on the ice
  addBox(batch, x, 0.012, z, 0.72, 0.02, 0.72, [0.32, 0.52, 0.60]);
  addBox(batch, x, 0.016, z, 0.52, 0.02, 0.52, [0.26, 0.44, 0.52]);
  // Stage 6: boots on silver blades, striding apart
  for (const s of [-1, 1]) {
    const [bx, bz] = at(s * swing, s * 0.15);
    addBox(batch, bx, 0.025, bz, 0.07, 0.03, 0.46, PALETTE.blade);
    addBox(batch, bx, 0.09 + bob * s, bz, 0.13, 0.11, 0.36, PALETTE.boot);
    addBox(batch, bx, 0.16 + bob * s, bz, 0.15, 0.05, 0.3, PALETTE.furTrim);
    const [lx, lz] = at(s * swing * 0.6, s * 0.15);
    addBox(batch, lx, 0.22, lz, 0.14, 0.14, 0.16, PALETTE.hat);
  }
  // trapezoid coat: three shrinking tiers over a fur hem
  addBox(batch, x, 0.26 + bob, z, 0.8, 0.1, 0.7, PALETTE.furTrim);
  addBox(batch, x, 0.34 + bob, z, 0.76, 0.14, 0.66, PALETTE.coatDark);
  addBox(batch, x, 0.45 + bob, z, 0.68, 0.14, 0.58, PALETTE.coat);
  addBox(batch, x, 0.55 + bob, z, 0.58, 0.12, 0.5, PALETTE.coatLight);
  // belt with brass buckle, chest panel and button spine
  addBox(batch, x, 0.4 + bob, z, 0.72, 0.07, 0.62, PALETTE.belt);
  const [buckleX, buckleZ] = at(0.33, 0);
  addBox(batch, buckleX, 0.4 + bob, buckleZ, 0.1, 0.09, 0.1, PALETTE.star);
  const [chestX, chestZ] = at(0.27, 0);
  addBox(batch, chestX, 0.52 + bob, chestZ, 0.16, 0.2, 0.16, PALETTE.coatLight);
  for (let i = 0; i < 3; i++) {
    const [gx, gz] = at(0.36, 0);
    addBox(batch, gx, 0.46 + i * 0.09 + bob, gz, 0.055, 0.055, 0.055, PALETTE.star);
  }
  // rounded shoulders stepping down to angled arms and mittens
  for (const s of [-1, 1]) {
    const [shX, shZ] = at(0, s * 0.36);
    addBox(batch, shX, 0.56 + bob, shZ, 0.2, 0.16, 0.2, PALETTE.coat);
    const [armX, armZ] = at(-s * swing * 1.4, s * 0.47);
    addBox(batch, armX, 0.44 + bob * s, armZ, 0.15, 0.26, 0.17, PALETTE.coatDark);
    const [handX, handZ] = at(-s * swing * 2.0, s * 0.5);
    addBox(batch, handX, 0.3 + bob * s, handZ, 0.16, 0.1, 0.16, PALETTE.furTrim);
    addBox(batch, handX, 0.22 + bob * s, handZ, 0.13, 0.11, 0.14, PALETTE.scarf);
  }
  // Stage 7: segmented scarf ring, tail streaming and fluttering
  for (const [along, across] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) {
    const [sx, sz] = at(along, across);
    addBox(batch, sx, 0.64 + bob, sz, 0.2, 0.12, 0.2,
      (along + across) > 0 ? PALETTE.scarf : PALETTE.scarfDark);
  }
  const flutter = Math.sin(bobPhase * 1.7) * 0.05;
  const [tailX, tailZ] = at(-0.38, flutter);
  addBox(batch, tailX, 0.56 + bob, tailZ, 0.2, 0.22, 0.2, PALETTE.scarf);
  const [tipX, tipZ] = at(-0.54, flutter * 1.8);
  addBox(batch, tipX, 0.46 + bob, tipZ, 0.16, 0.16, 0.16, PALETTE.scarfDark);
  addBox(batch, tipX, 0.37 + bob, tipZ, 0.17, 0.04, 0.17, PALETTE.furTrim);
  // head: cheeks, eyes and hair fringe on the facing side
  addBox(batch, x, 0.72 + bob, z, 0.34, 0.2, 0.34, PALETTE.skin);
  for (const s of [-1, 1]) {
    const [eyeX, eyeZ] = at(0.175, s * 0.08);
    addBox(batch, eyeX, 0.74 + bob, eyeZ, 0.045, 0.06, 0.045, PALETTE.hair);
    const [cheekX, cheekZ] = at(0.17, s * 0.13);
    addBox(batch, cheekX, 0.68 + bob, cheekZ, 0.04, 0.05, 0.07, PALETTE.cheek);
  }
  const [fringeX, fringeZ] = at(0.15, 0);
  addBox(batch, fringeX, 0.8 + bob, fringeZ, 0.12, 0.07, 0.3, PALETTE.hair);
  // fur-brimmed cap and the red pompom that marks the keeper
  addBox(batch, x, 0.815 + bob, z, 0.42, 0.06, 0.42, PALETTE.furTrim);
  addPyramid(batch, x, 0.83 + bob, z, 0.16, 0.05, shadeColor(PALETTE.hat, 1.15));
  addBox(batch, x, 0.875 + bob, z, 0.11, 0.07, 0.11, PALETTE.scarf);
  // cream fur collar ring and gold medallion, read from above
  addBox(batch, x, 0.62 + bob, z, 0.46, 0.04, 0.46, PALETTE.furTrim);
  const [medX, medZ] = at(0.3, 0);
  addBox(batch, medX, 0.58 + bob, medZ, 0.13, 0.13, 0.13, PALETTE.star);
  // framed lantern ahead: posts, warm core, cap and handle
  const [lanX, lanZ] = at(0.55, 0.18);
  addBox(batch, lanX, 0.02, lanZ, 0.4, 0.02, 0.4, [0.99, 0.85, 0.55]);
  addBox(batch, lanX, 0.24 + bob, lanZ, 0.34, 0.03, 0.34, [0.98, 0.85, 0.55]);
  addBox(batch, lanX, 0.4 + bob, lanZ, 0.17, 0.24, 0.17, PALETTE.lantern);
  for (const [ox, oz] of [[0.1, 0.1], [0.1, -0.1], [-0.1, 0.1], [-0.1, -0.1]]) {
    addBox(batch, lanX + ox, 0.4 + bob, lanZ + oz, 0.035, 0.28, 0.035, PALETTE.gateWood);
  }
  addBox(batch, lanX, 0.56 + bob, lanZ, 0.27, 0.05, 0.27, PALETTE.gateWood);
  addBox(batch, lanX, 0.62 + bob, lanZ, 0.05, 0.09, 0.05, PALETTE.belt);
}
