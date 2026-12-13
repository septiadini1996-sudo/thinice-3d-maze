// Feel: the skater glides, then snaps into place with a small
// overshoot that settles — blades biting, not sliding on rails.
export function snapIntoPlace(t) {
  const x = Math.min(1, Math.max(0, t));
  const back = 1.35;
  const eased = 1 + (back + 1) * Math.pow(x - 1, 3) + back * Math.pow(x - 1, 2);
  return x >= 1 ? 1 : eased;
}
export const skaterSnapsIntoPlace = { name: 'skater-snaps-into-place', ease: snapIntoPlace };
