import { makeRandom } from '../core/seeded-random.js';
import { hashSeed } from '../core/hash-the-seed.js';
import { carveMaze } from '../maze/carve-the-maze.js';
import { placeGateAndExit } from '../maze/place-gate-and-exit.js';
import { solveRoute, countDeadEnds } from '../maze/solve-the-route.js';
import { hideCollectibles } from '../maze/hide-shells-and-stars.js';
import { lakeInfo } from '../data/catalogue-of-lakes.js';
import { typeForLake } from '../data/catalogue-of-types.js';
import { startingTools } from '../data/catalogue-of-tools.js';
import { makeCrackTrail, recordStep } from './crack-trail.js';
import { makeExplored, revealAround } from './map-that-fills.js';
// One lake run: grid, skater, cracks, clock, tools.
export function makeRun(lakeNumber) {
  const info = lakeInfo(lakeNumber);
  const type = typeForLake(lakeNumber);
  const random = makeRandom(hashSeed(lakeNumber));
  const cols = 13, rows = 9;
  const grid = carveMaze(random, cols, rows, type.braid);
  const { gate, start, exit } = placeGateAndExit(grid);
  const solved = solveRoute(grid, start, exit);
  const collectibles = hideCollectibles(random, grid, lakeNumber, solved.route);
  const trail = makeCrackTrail();
  recordStep(trail, gate);
  recordStep(trail, start);
  const explored = makeExplored(grid);
  revealAround(explored, grid, start, 2);
  return {
    lake: lakeNumber, info, type, grid, gate, start, exit,
    route: solved.route, dist: solved.dist, deadEnds: countDeadEnds(grid),
    collectibles, trail, explored,
    player: { ...start }, renderPos: { x: start.x, y: start.y },
    facing: 'east', steps: 0, wrongTurns: 0, seconds: 0,
    shells: 0, stars: 0, tools: startingTools(),
    lanternBoost: 0, ropeHold: 0, message: '', finished: false, fallen: false,
    moveQueue: [], glide: null,
  };
}
