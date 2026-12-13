import { tryStep } from '../state/move-the-skater.js';
import { DIRECTIONS } from '../core/four-directions.js';
// Screenshot staging: walk the true route so numbers tell one run.
// Cover: four tiles from the exit, red flag in sight through the
// fog, cracks chasing behind. Map: two steps later. Won: at exit.
export function stageShot(run, shot) {
  if (shot === 'menu') return 'menu';
  const route = run.route;
  const target = shot === 'cover' ? route.length - 5
    : shot === 'map' ? route.length - 3
    : route.length - 1;
  let guard = 0;
  while (run.steps < target && guard++ < 600) {
    const next = route[run.steps + 1];
    if (!next) break;
    const dir = DIRECTIONS.find((d) => run.player.x + d.dx === next.x && run.player.y + d.dy === next.y);
    if (!dir) break;
    tryStep(run, dir);
  }
  run.seconds = shot === 'cover' ? 48.1 : shot === 'map' ? 50.2 : 52.4;
  run.renderPos = { x: run.player.x, y: run.player.y };
  // Lead the camera east on the cover so skater and exit flag
  // share the frame: skater left, flag right, cracks behind.
  // Round 10 stage 7: lead eased north less, so she sits
  // higher in the cover frame with floor under her blades.
  run.cameraLead = shot === 'cover' ? { x: 1.5, y: -0.4 }
    : shot === 'map' ? { x: 0.8, y: -0.35 }
    : { x: 0, y: 0 };
  if (shot === 'won') run.finished = true;
  return shot === 'map' ? 'map' : 'play';
}
export function addWrongTurns(run, count) {
  // Record wrong turns already priced into the staged clock.
  run.wrongTurns = count;
}
