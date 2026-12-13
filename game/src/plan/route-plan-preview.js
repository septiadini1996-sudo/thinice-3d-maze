import { CRACK_BEHIND, cracksBehindCount } from '../state/crack-trail.js';
import { wayBackGone } from './steps-erase-the-way-back.js';
// PLAN preview, printed like arithmetic: what the next step costs.
// STEP n + CRACKS c = the tile behind you sinks in k · way back p% gone.
export function stepsUntilNextSink(trail) {
  const n = trail.trail.length;
  let soonest = Infinity;
  trail.trail.forEach((p, i) => {
    const behind = n - 1 - i;
    const stage = trail.stages.get(p.x + ',' + p.y) ?? 0;
    if (stage < 3) soonest = Math.min(soonest, CRACK_BEHIND + 2 - behind);
  });
  return Number.isFinite(soonest) ? Math.max(0, soonest) : 0;
}
export function planLine(run) {
  const behind = cracksBehindCount(run.trail);
  const sink = stepsUntilNextSink(run.trail);
  return 'PLAN: STEP ' + (run.steps + 1) + ' + CRACKS ' + behind
    + ' = SINKS IN ' + sink
    + ' · WAY BACK ' + wayBackGone(run.trail) + '% GONE';
}
