// Deterministic random stream: same seed, same lake, every replay.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}
export function randomInt(random, limit) { return Math.floor(random() * limit); }
export function pickFrom(random, list) { return list[randomInt(random, list.length)]; }
