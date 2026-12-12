import { tileAt, ICE } from '../core/tile-grid.js';
import { DIRECTIONS } from '../core/four-directions.js';
// Breadth-first fields: route from start, steps-remaining to exit.
export function distanceField(grid, from) {
  const dist = new Map([[from.x + ',' + from.y, 0]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    const d = dist.get(cur.x + ',' + cur.y);
    for (const dir of DIRECTIONS) {
      const nx = cur.x + dir.dx, ny = cur.y + dir.dy, key = nx + ',' + ny;
      if (tileAt(grid, nx, ny) !== ICE || dist.has(key)) continue;
      dist.set(key, d + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}
export function solveRoute(grid, start, exit) {
  const dist = distanceField(grid, exit);
  if (!dist.has(start.x + ',' + start.y)) return { route: [], dist, solvable: false };
  const route = [{ ...start }];
  let cur = { ...start };
  let guard = 0;
  while (!(cur.x === exit.x && cur.y === exit.y) && guard++ < 2000) {
    const here = dist.get(cur.x + ',' + cur.y);
    const next = DIRECTIONS
      .map((d) => ({ x: cur.x + d.dx, y: cur.y + d.dy }))
      .find((p) => dist.get(p.x + ',' + p.y) === here - 1);
    if (!next) break;
    route.push(next);
    cur = next;
  }
  return { route, dist, solvable: cur.x === exit.x && cur.y === exit.y };
}
export function countDeadEnds(grid) {
  let dead = 0;
  for (let y = 1; y < grid.height - 1; y++) for (let x = 1; x < grid.width - 1; x++) {
    if (tileAt(grid, x, y) !== ICE) continue;
    const open = DIRECTIONS.filter((d) => tileAt(grid, x + d.dx, y + d.dy) === ICE).length;
    if (open === 1) dead++;
  }
  return dead;
}
