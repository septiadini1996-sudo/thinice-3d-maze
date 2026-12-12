import { addBox, addPyramid } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// Ink-wash mountain ridges beyond the lake, falling snow in the air.
export function buildMountains(batch, grid) {
  const ridge = (zRow, height, shade) => {
    for (let x = -4; x < grid.width + 4; x += 2) {
      const h = height * (0.7 + ((x * 13) % 5) / 8);
      addPyramid(batch, x, 0, zRow, 1.6, h, shadeColor(PALETTE.wallTop, shade));
      addPyramid(batch, x, h * 0.72, zRow, 0.55, h * 0.3, PALETTE.wallSnow);
    }
  };
  ridge(-4.5, 3.2, 0.55);
  ridge(-6.5, 4.6, 0.4);
  ridge(grid.height + 3.5, 2.6, 0.65);
}
export function buildSnow(batch, center, time) {
  for (let i = 0; i < 130; i++) {
    const seed = i * 37.7;
    const x = center.x + ((seed * 7) % 17) - 8.5 + Math.sin(time + i) * 0.3;
    const z = center.y + ((seed * 11) % 13) - 6.5;
    const y = 2.6 - ((time * 0.55 + seed) % 2.6);
    addBox(batch, x, y, z, 0.045, 0.045, 0.045, [1, 1, 1]);
  }
}
