import { addBox } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';
import { tileAt, WALL } from '../core/tile-grid.js';
import { stageAt } from '../state/crack-trail.js';
// Walls rise 0.95 high; the skater is 0.58. Corridors stay low and bright.
export const WALL_HEIGHT = 0.95;
export function buildWallsAndFloor(batch, run, view) {
  const { grid } = run;
  for (let y = view.y0; y <= view.y1; y++) {
    for (let x = view.x0; x <= view.x1; x++) {
      if (x < -1 || y < -1 || x > grid.width || y > grid.height) continue;
      const isWall = x < 0 || y < 0 || x >= grid.width || y >= grid.height || tileAt(grid, x, y) === WALL;
      if (isWall) {
        const vary = ((x * 31 + y * 17) % 7) / 70;
        addBox(batch, x, WALL_HEIGHT / 2, y, 1.0, WALL_HEIGHT, 1.0, shadeColor(PALETTE.wallTop, 0.92 + vary));
        addBox(batch, x, WALL_HEIGHT + 0.03, y, 0.58, 0.06, 0.58, PALETTE.wallSnow);
      } else {
        const stage = stageAt(run.trail, x, y);
        if (stage >= 3) {
          addBox(batch, x, -0.16, y, 0.98, 0.06, 0.98, PALETTE.openWater);
        } else {
          const base = (x + y) % 2 === 0 ? PALETTE.corridor : PALETTE.corridorAlt;
          addBox(batch, x, -0.05, y, 1.0, 0.1, 1.0, base);
        }
      }
    }
  }
}
