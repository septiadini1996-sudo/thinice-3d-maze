import { setTile, ICE } from '../core/tile-grid.js';
// Entrance gate on the west wall, exit flag on the east wall.
export function placeGateAndExit(grid) {
  const gate = { x: 0, y: 1 };
  const exit = { x: grid.width - 1, y: grid.height - 2 };
  setTile(grid, gate.x, gate.y, ICE);
  setTile(grid, 1, 1, ICE);
  setTile(grid, exit.x, exit.y, ICE);
  setTile(grid, grid.width - 2, grid.height - 2, ICE);
  return { gate, start: { x: 1, y: 1 }, exit };
}
