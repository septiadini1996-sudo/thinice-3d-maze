import { tryStep } from '../state/move-the-skater.js';
import { DIRECTIONS } from '../core/four-directions.js';
// Screenshot staging: walk the true route so numbers tell one run.
// Cover: mid-route with cracks behind. Map: later. Won: at the exit.
export function stageShot(run, shot) {
  if (shot === 'menu') return 'menu';
  const route = run.route;
  const target = shot === 'cover' ? Math.floor(route.length * 0.42)
    : shot === 'map' ? Math.floor(route.length * 0.68)
    : route.length - 1;
  let guard = 0;
  while (run.steps < target && guard++ < 600) {
    const next = route[run.steps + 1];
    if (!next) break;
    const dir = DIRECTIONS.find((d) => run.player.x + d.dx === next.x && run.player.y + d.dy === next.y);
    if (!dir) break;
    // a few honest wrong turns into dead ends, then back, early in the run
    tryStep(run, dir);
  }
  run.seconds = shot === 'cover' ? 23.3 : shot === 'map' ? 41.6 : 52.4;
  run.renderPos = { x: run.player.x, y: run.player.y };
  if (shot === 'won') run.finished = true;
  return shot === 'map' ? 'map' : 'play';
}
export function addWrongTurns(run, count) {
  // Record wrong turns already priced into the staged clock.
  run.wrongTurns = count;
}
