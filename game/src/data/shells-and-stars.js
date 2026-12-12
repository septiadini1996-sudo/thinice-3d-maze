// 360 shells and 360 stars hidden across 144 lakes.
// Lakes 1..72 hide 3 shells, lakes 73..144 hide 2: 72*3 + 72*2 = 360.
export const shellsInLake = (lake) => (lake <= 72 ? 3 : 2);
export const starsInLake = (lake) => (lake % 2 === 0 ? 3 : 2);
export function catalogueTotals() {
  let shells = 0, stars = 0;
  for (let lake = 1; lake <= 144; lake++) { shells += shellsInLake(lake); stars += starsInLake(lake); }
  return { shells, stars };
}
