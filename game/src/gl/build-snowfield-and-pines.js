import { addBox, addPyramid } from './box-batch.js';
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
    addPyramid(batch, x, -0.1, z, r, 0.22 + ((i * 7) % 4) / 18, PALETTE.wallSnow);
  }
  // snow sparkle scattered on the plain
  for (let i = 0; i < 90; i++) {
    const x = cx + (((i * 53) % 41) - 20) * 0.85;
    const z = cz + (((i * 29) % 37) - 18) * 0.85;
    if (x > -1.6 && x < grid.width + 0.6 && z > -1.6 && z < grid.height + 0.6) continue;
    addBox(batch, x, -0.08, z, 0.09, 0.03, 0.09, [1, 1, 1]);
  }
}
function pineTree(batch, x, z, scale, shade) {
  const green = shadeColor(PALETTE.pineGreen, shade);
  // trunk, then three stacked tiers with snow dusted on top
  addBox(batch, x, 0.22 * scale, z, 0.16 * scale, 0.5 * scale, 0.16 * scale, PALETTE.gateWood);
  addPyramid(batch, x, 0.34 * scale, z, 0.72 * scale, 0.95 * scale, green);
  addPyramid(batch, x, 0.92 * scale, z, 0.55 * scale, 0.85 * scale, shadeColor(green, 1.08));
  addPyramid(batch, x, 1.44 * scale, z, 0.37 * scale, 0.75 * scale, shadeColor(green, 1.16));
  addPyramid(batch, x, 1.98 * scale, z, 0.2 * scale, 0.3 * scale, PALETTE.wallSnow);
  // snow mound at the roots
  addPyramid(batch, x, -0.1, z, 0.62 * scale, 0.22 * scale, PALETTE.wallSnow);
}
export function buildPines(batch, grid) {
  // a loose forest ring beyond the walls; gaps at the west gate row
  // and the east exit row so the way in and out stay readable
  let placed = 0;
  for (let i = 0; i < 220 && placed < 64; i++) {
    const side = i % 4;
    const along = ((i * 41) % 97) / 97;
    const out = 3.4 + ((i * 17) % 9) * 0.8;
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
