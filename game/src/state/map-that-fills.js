import { tileAt, ICE } from '../core/tile-grid.js';
// Explored tiles fill the minimap as the skater goes.
export function makeExplored(grid) {
  let corridor = 0;
  for (let y = 0; y < grid.height; y++) for (let x = 0; x < grid.width; x++) {
    if (tileAt(grid, x, y) === ICE) corridor++;
  }
  return { seen: new Set(), corridor };
}
export function revealAround(explored, grid, pos, radius = 2) {
  for (let y = pos.y - radius; y <= pos.y + radius; y++) {
    for (let x = pos.x - radius; x <= pos.x + radius; x++) {
      if (tileAt(grid, x, y) === ICE) explored.seen.add(x + ',' + y);
    }
  }
}
export const mapFilledPercent = (explored) =>
  Math.round((explored.seen.size / Math.max(1, explored.corridor)) * 100);
