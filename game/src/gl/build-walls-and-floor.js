import { addBox } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';
import { tileAt, WALL } from '../core/tile-grid.js';
import { stageAt } from '../state/crack-trail.js';
// Walls rise 0.95 high; the skater crown is 0.88. Corridors stay low
// and bright. Snow caps are muted blue-grey drifts, never uniform
// white squares: each cap is smaller, thinner, offset and shaded by
// a per-tile hash, so the wall tops read as wind-packed snow.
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
        // drifted cap: hash picks size, offset and shade per tile
        const h = Math.abs((x * 73856093) ^ (y * 19349663)) % 100 / 100;
        const h2 = Math.abs((x * 83492791) ^ (y * 2971215073)) % 100 / 100;
        const capW = 0.34 + h * 0.3;
        const capD = 0.34 + h2 * 0.3;
        const offX = (h - 0.5) * 0.34;
        const offZ = (h2 - 0.5) * 0.34;
        const capShade = 0.82 + h * 0.18;
        addBox(batch, x + offX, WALL_HEIGHT + 0.02, y + offZ, capW, 0.045, capD,
          shadeColor(PALETTE.wallSnow, capShade));
        // a second smaller drift on some walls breaks the grid rhythm
        if (h > 0.55) {
          addBox(batch, x - offX * 1.4, WALL_HEIGHT + 0.015, y - offZ * 1.4,
            capW * 0.45, 0.035, capD * 0.45, shadeColor(PALETTE.wallSnow, capShade * 0.94));
        }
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
