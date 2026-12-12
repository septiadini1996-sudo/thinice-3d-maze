// Tile grid helpers. 1 = wall block, 0 = ice corridor.
export const WALL = 1;
export const ICE = 0;
export function makeGrid(width, height, fill = WALL) {
  return { width, height, cells: new Uint8Array(width * height).fill(fill) };
}
export const insideGrid = (g, x, y) => x >= 0 && y >= 0 && x < g.width && y < g.height;
export const tileAt = (g, x, y) => (insideGrid(g, x, y) ? g.cells[y * g.width + x] : WALL);
export function setTile(g, x, y, value) { if (insideGrid(g, x, y)) g.cells[y * g.width + x] = value; }
export const tileKey = (x, y) => x + ',' + y;
