import { tileAt, ICE } from '../core/tile-grid.js';
import { shellsInLake, starsInLake } from '../data/shells-and-stars.js';
import { randomInt } from '../core/seeded-random.js';
// Hide this lake's shells and stars on corridor tiles off the route.
export function hideCollectibles(random, grid, lake, route) {
  const onRoute = new Set(route.map((p) => p.x + ',' + p.y));
  const spots = [];
  for (let y = 1; y < grid.height - 1; y++) for (let x = 1; x < grid.width - 1; x++) {
    if (tileAt(grid, x, y) === ICE && !onRoute.has(x + ',' + y)) spots.push({ x, y });
  }
  const take = (count, kind) => {
    const placed = [];
    for (let i = 0; i < count && spots.length; i++) {
      const spot = spots.splice(randomInt(random, spots.length), 1)[0];
      placed.push({ ...spot, kind, taken: false });
    }
    return placed;
  };
  return [...take(shellsInLake(lake), 'shell'), ...take(starsInLake(lake), 'star')];
}
