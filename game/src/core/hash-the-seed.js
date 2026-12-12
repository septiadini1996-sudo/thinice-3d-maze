// Turn a lake number into a stable 32-bit seed.
export function hashSeed(lakeNumber) {
  let h = 2166136261 ^ (lakeNumber * 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return (h ^ (h >>> 16)) >>> 0;
}
export function seedLabel(lakeNumber) { return 'LAKE-' + lakeNumber.toString(36).toUpperCase(); }
