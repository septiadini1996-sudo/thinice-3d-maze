import { makeGrid, setTile, ICE, WALL } from '../core/tile-grid.js';
import { DIRECTIONS } from '../core/four-directions.js';
import { randomInt } from '../core/seeded-random.js';
// Recursive-backtracker maze on odd tiles, then braid loops by type.
export function carveMaze(random, cols, rows, braid) {
  const grid = makeGrid(cols * 2 + 1, rows * 2 + 1, WALL);
  const seen = new Set(['0,0']);
  const stack = [{ cx: 0, cy: 0 }];
  setTile(grid, 1, 1, ICE);
  while (stack.length) {
    const top = stack[stack.length - 1];
    const options = DIRECTIONS
      .map((d) => ({ d, cx: top.cx + d.dx, cy: top.cy + d.dy }))
      .filter((o) => o.cx >= 0 && o.cy >= 0 && o.cx < cols && o.cy < rows && !seen.has(o.cx + ',' + o.cy));
    if (!options.length) { stack.pop(); continue; }
    const next = options[randomInt(random, options.length)];
    setTile(grid, top.cx * 2 + 1 + next.d.dx, top.cy * 2 + 1 + next.d.dy, ICE);
    setTile(grid, next.cx * 2 + 1, next.cy * 2 + 1, ICE);
    seen.add(next.cx + ',' + next.cy);
    stack.push({ cx: next.cx, cy: next.cy });
  }
  braidLoops(random, grid, braid);
  return grid;
}
function braidLoops(random, grid, braid) {
  if (braid <= 0) return;
  for (let y = 1; y < grid.height - 1; y++) {
    for (let x = 1; x < grid.width - 1; x++) {
      if ((x % 2 === 0) === (y % 2 === 0)) continue;
      if (grid.cells[y * grid.width + x] === WALL && random() < braid * 0.35) setTile(grid, x, y, ICE);
    }
  }
}
