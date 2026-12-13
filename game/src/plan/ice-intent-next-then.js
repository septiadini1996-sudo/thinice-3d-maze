import { CRACK_BEHIND } from '../state/crack-trail.js';
// Ice intent forecast: NEXT what the ice does, THEN what follows.
// Read from the real trail stages, never invented.
export function iceIntent(run) {
  let glowing = 0, tilting = 0, water = 0;
  for (const stage of run.trail.stages.values()) {
    if (stage === 1) glowing++;
    else if (stage === 2) tilting++;
    else if (stage >= 3) water++;
  }
  const next = tilting > 0 ? tilting + (tilting === 1 ? ' TILE TILTING' : ' TILES TILTING')
    : glowing > 0 ? glowing + ' CRACKS GLOWING' : 'ICE QUIET';
  const then = 'WATER ' + (CRACK_BEHIND + 2) + ' BEHIND, ' + water + ' GONE';
  return { next, then, glowing, tilting, water };
}
export function intentLine(run) {
  const intent = iceIntent(run);
  return 'ICE INTENT  NEXT: ' + intent.next + '  →  THEN: ' + intent.then;
}
