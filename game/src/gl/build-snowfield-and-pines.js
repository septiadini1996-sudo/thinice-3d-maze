import { addBox } from './box-batch.js';
import {
  addEllipsoid, addCapsule, addLathe, addRing, addGradientDisc,
} from './rounded-primitives.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// Snowfield the lake sits in: drifts and pines ring the maze so it
// rests on winter ground instead of floating in the night sky.
export function buildSnowfield(batch, grid) {
  const cx = (grid.width - 1) / 2, cz = (grid.height - 1) / 2;
  // broad snow plain under and around the lake, laid in small slabs
  // so per-vertex fog stays local instead of washing the field dark
  for (let gx = -14; gx < grid.width + 13; gx += 3) {
    for (let gz = -14; gz < grid.height + 13; gz += 3) {
      const tint = ((gx * 7 + gz * 13) % 5) / 60;
      addBox(batch, gx + 1, -0.22, gz + 1, 3.02, 0.24, 3.02,
        shadeColor(PALETTE.snowfield, 0.94 + tint));
    }
  }
  // a slightly bluer frozen shore hugging the maze walls
  for (let gx = -2; gx < grid.width + 1; gx += 2) {
    for (let gz = -2; gz < grid.height + 1; gz += 2) {
      addBox(batch, gx + 0.5, -0.13, gz + 0.5, 2.02, 0.1, 2.02, PALETTE.snowShore);
    }
  }
  // wind drifts banked against the outer walls, deterministic
  for (let i = 0; i < 46; i++) {
    const side = i % 4;
    const along = ((i * 37) % 23) / 23;
    const out = 1.15 + ((i * 13) % 7) / 6;
    const x = side === 0 ? -out : side === 1 ? grid.width - 1 + out
      : along * (grid.width - 1);
    const z = side === 2 ? -out : side === 3 ? grid.height - 1 + out
      : along * (grid.height - 1);
    const r = 0.4 + ((i * 11) % 5) / 9;
    // Rounded wind drift, not a pyramid; blue-shadowed in polish
    // round 6 so the plain edge never outshines the corridor.
    addEllipsoid(batch, x, -0.08, z, r, 0.16 + ((i * 7) % 4) / 22, r * 0.78,
      shadeColor(PALETTE.wallSnow, 0.78), 9, 5);
  }
  // Stage 7: wind streaks combed across the plain — long low
  // blue-white ellipsoids outside the maze, so the snowfield has
  // direction and texture instead of one flat white sheet.
  for (let i = 0; i < 70; i++) {
    const x = cx + (((i * 37) % 43) - 21) * 0.9;
    const z = cz + (((i * 23) % 39) - 19) * 0.9;
    if (x > -2.2 && x < grid.width + 1.2 && z > -2.2 && z < grid.height + 1.2) continue;
    const len = 0.55 + ((i * 7) % 5) * 0.16;
    addEllipsoid(batch, x, -0.09, z, len, 0.045, 0.13,
      shadeColor(PALETTE.snowShore, 0.92 + ((i * 11) % 4) * 0.03), 9, 4);
  }
  // snow sparkle scattered on the plain
  for (let i = 0; i < 90; i++) {
    const x = cx + (((i * 53) % 41) - 20) * 0.85;
    const z = cz + (((i * 29) % 37) - 18) * 0.85;
    if (x > -1.6 && x < grid.width + 0.6 && z > -1.6 && z < grid.height + 0.6) continue;
    addEllipsoid(batch, x, -0.08, z, 0.055, 0.02, 0.055, [1, 1, 1], 7, 4);
  }
}
function pineTree(batch, x, z, scale, shade) {
  const green = shadeColor(PALETTE.pineGreen, shade);
  const dir = [1, 0], side = [0, 1];
  // Stage 2 detail: capsule trunk, lathed drooping tiers with snow
  // rings resting on each skirt — a real tree silhouette, no pyramids.
  addCapsule(batch, [x, -0.05, z], [x, 0.55 * scale, z],
    0.11 * scale, 0.075 * scale, PALETTE.gateWood, 8);
  const tier = (baseY, radius, height, color) => addLathe(batch, x, z, dir, side, [
    [radius * 0.92, baseY, shadeColor(color, 0.78)],
    [radius, baseY + height * 0.16, color],
    [radius * 0.72, baseY + height * 0.55, shadeColor(color, 1.1)],
    [radius * 0.38, baseY + height * 0.85, shadeColor(color, 1.2)],
    [0.02, baseY + height, shadeColor(color, 1.28)],
  ], 1, 1, 12);
  tier(0.3 * scale, 0.78 * scale, 1.0 * scale, green);
  tier(0.92 * scale, 0.58 * scale, 0.9 * scale, shadeColor(green, 1.08));
  tier(1.46 * scale, 0.38 * scale, 0.8 * scale, shadeColor(green, 1.16));
  // Stage 7: snow resting ON each tier surface where the overhead
  // camera can see it — rings ride the cone slope, not buried
  // inside it — plus a snow cap disc on every tier top.
  // Polish round 6: pine snow dimmed into blue shadow — bright
  // rings made every tree a stack of white donuts from above.
  addRing(batch, x, 0.78 * scale, z, dir, side, 0.52 * scale, 0.07 * scale,
    shadeColor(PALETTE.wallSnow, 0.8), 1, 1, 12, 5);
  addRing(batch, x, 1.32 * scale, z, dir, side, 0.38 * scale, 0.062 * scale,
    shadeColor(PALETTE.wallSnow, 0.82), 1, 1, 12, 5);
  addRing(batch, x, 1.8 * scale, z, dir, side, 0.24 * scale, 0.05 * scale,
    shadeColor(PALETTE.wallSnow, 0.84), 1, 1, 12, 5);
  addEllipsoid(batch, x, 1.24 * scale, z, 0.26 * scale, 0.06 * scale, 0.26 * scale,
    shadeColor(PALETTE.wallSnow, 0.78), 10, 5);
  addEllipsoid(batch, x, 1.74 * scale, z, 0.17 * scale, 0.05 * scale, 0.17 * scale,
    shadeColor(PALETTE.wallSnow, 0.8), 10, 5);
  addEllipsoid(batch, x, 2.24 * scale, z, 0.13 * scale, 0.16 * scale, 0.13 * scale,
    PALETTE.wallSnow, 9, 6);
  // rounded snow mound at the roots
  addEllipsoid(batch, x, -0.08, z, 0.62 * scale, 0.18 * scale, 0.55 * scale,
    shadeColor(PALETTE.wallSnow, 0.8), 10, 5);
  // moon shadow pooled to the south-east, grounding the tree
  addGradientDisc(batch, x + 0.35 * scale, -0.06, z + 0.3 * scale,
    0.85 * scale, 0.7 * scale, [0.42, 0.58, 0.74], PALETTE.snowfield, 4, 14);
  // snow clumps caught on the lowest branches, hash-scattered
  for (let i = 0; i < 4; i++) {
    const a = shade * 9 + i * 1.7;
    addEllipsoid(batch,
      x + Math.cos(a) * 0.55 * scale, 0.52 * scale, z + Math.sin(a) * 0.55 * scale,
      0.14 * scale, 0.06 * scale, 0.12 * scale,
      shadeColor(PALETTE.wallSnow, 0.9), 8, 5);
  }
}
export function buildPines(batch, grid) {
  // a loose forest ring beyond the walls; gaps at the west gate row
  // and the east exit row so the way in and out stay readable
  let placed = 0;
  // Stage 6, visual maximum: the forest ring closes in (out from
  // 2.5, 84 trees) so frame edges hold trees and drifts instead
  // of empty plain, clearings at gate and exit kept.
  for (let i = 0; i < 300 && placed < 84; i++) {
    const side = i % 4;
    const along = ((i * 41) % 97) / 97;
    const out = 2.5 + ((i * 17) % 9) * 0.7;
    const x = side === 0 ? -out : side === 1 ? grid.width - 1 + out
      : -3 + along * (grid.width + 5);
    const z = side === 2 ? -out : side === 3 ? grid.height - 1 + out
      : -3 + along * (grid.height + 5);
    if (side === 0 && Math.abs(z - 1) < 1.6) continue; // gate clearing
    if (side === 1 && Math.abs(z - (grid.height - 2)) < 1.6) continue; // exit clearing
    const scale = 0.55 + ((i * 23) % 7) / 14;
    pineTree(batch, x, z, scale, 0.82 + ((i * 19) % 5) / 16);
    placed++;
  }
}
