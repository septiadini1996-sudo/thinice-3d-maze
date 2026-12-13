// The binding mechanic, counted: every step erases the way back.
// Tiles at stage 3 are open water — that part of the route is gone.
export function erasedTiles(trail) {
  let gone = 0;
  for (const stage of trail.stages.values()) if (stage >= 3) gone++;
  return gone;
}
export function wayBackGone(trail) {
  const walked = Math.max(1, trail.stages.size);
  return Math.round((erasedTiles(trail) / walked) * 100);
}
