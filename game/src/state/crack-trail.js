// The ice remembers: trail tiles crack, tilt, then collapse to water.
// Stage 0 fresh crack, 1 glowing, 2 tilting shards, 3 open water.
export const CRACK_BEHIND = 11;
export function makeCrackTrail() { return { trail: [], stages: new Map() }; }
export function recordStep(trail, pos) {
  trail.trail.push({ x: pos.x, y: pos.y });
  refreshStages(trail);
}
export function refreshStages(trail) {
  trail.stages.clear();
  const n = trail.trail.length;
  trail.trail.forEach((p, i) => {
    const behind = n - 1 - i;
    let stage = 0;
    if (behind >= CRACK_BEHIND + 2) stage = 3;
    else if (behind >= CRACK_BEHIND + 1) stage = 2;
    else if (behind >= 4) stage = 1;
    const key = p.x + ',' + p.y;
    trail.stages.set(key, Math.max(stage, trail.stages.get(key) ?? 0));
  });
}
export const stageAt = (trail, x, y) => trail.stages.get(x + ',' + y) ?? -1;
export const isOpenWater = (trail, x, y) => stageAt(trail, x, y) >= 3;
export function cracksBehindCount(trail) {
  return Math.min(CRACK_BEHIND, Math.max(0, trail.trail.length - 1));
}
