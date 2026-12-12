import { euclid } from '../core/distance-between-tiles.js';
import { clamp } from '../core/clamp-and-lerp.js';
// Limited sight: the exit flag is invisible until the skater is near.
export const SIGHT_RADIUS = 4.6;
export const EXIT_SEEN_RADIUS = 4.5;
export function fogAlphaAt(player, x, y, lanternBoost = 0) {
  const d = euclid(player.x, player.y, x, y);
  const radius = SIGHT_RADIUS + lanternBoost;
  return clamp((d - radius * 0.55) / (radius * 0.75), 0, 0.88);
}
export const exitIsSeen = (player, exit, boost = 0) =>
  euclid(player.x, player.y, exit.x, exit.y) <= EXIT_SEEN_RADIUS + boost;
