import { addBox } from './box-batch.js';
// Big ink-wash moon hanging over the northern ridge.
export function buildMoon(batch, grid) {
  const cx = grid.width / 2, cy = 7.5, cz = -9;
  addBox(batch, cx, cy, cz, 2.6, 2.6, 0.2, [0.96, 0.94, 0.84]);
  addBox(batch, cx + 0.7, cy + 0.5, cz + 0.12, 2.0, 2.0, 0.1, [0.10, 0.20, 0.34]);
}
