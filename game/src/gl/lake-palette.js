// Ink-wash ice palette, rgb 0..1. Corridor ice is deep enough that
// dark crack cores read against it; wall snow is near-white but only
// ever laid as clustered drifts, never as flat grey slabs.
export const PALETTE = {
  // Stage 4, visual maximum: corridor ice deepened toward jewel
  // teal so the pale route no longer washes out against the walls
  // and the dark crack cores and warm trail read at a glance.
  // Polish round 6: one step deeper again, so the corridor is
  // jewel water between sapphire walls and the amber trail and
  // dark crack cores carry the frame.
  // Round 7 stage 3: corridor lifted pale and bright so the
  // walkable route is the lightest thing in the maze and dark
  // crack cores strike against it at contact-sheet size.
  corridor: [0.34, 0.76, 0.89],
  corridorAlt: [0.27, 0.65, 0.83],
  corridorHeart: [0.64, 0.91, 0.96],
  iceVein: [0.92, 0.98, 1.0],
  iceVeinDeep: [0.38, 0.66, 0.80],
  bubble: [0.95, 0.99, 1.0],
  // Round 7 stage 3: walls sunk deeper sapphire against the
  // brightened corridor — route versus wall in one glance.
  wallTop: [0.05, 0.27, 0.52],
  wallDeep: [0.02, 0.16, 0.38],
  wallBand: [0.20, 0.48, 0.64],
  wallSnow: [0.80, 0.89, 0.97],
  frost: [0.70, 0.85, 0.95],
  icicle: [0.82, 0.94, 0.99],
  // Round 7 stage 4: crack core near-black, rim pure white,
  // glow hotter amber — the chase behind her cannot be missed.
  crackCore: [0.01, 0.07, 0.16],
  crackRim: [1.0, 1.0, 1.0],
  crackGlow: [1.0, 0.55, 0.18],
  openWater: [0.02, 0.10, 0.18],
  shard: [0.62, 0.85, 0.92],
  shardSnow: [0.90, 0.96, 0.99],
  foam: [0.92, 0.97, 0.99],
  coat: [0.01, 0.56, 0.42],
  coatLight: [0.08, 0.64, 0.48],
  coatDark: [0.01, 0.38, 0.30],
  furTrim: [0.96, 0.93, 0.86],
  scarf: [0.92, 0.20, 0.15],
  scarfDark: [0.72, 0.12, 0.10],
  hat: [0.10, 0.22, 0.36],
  hair: [0.30, 0.17, 0.09],
  skin: [0.96, 0.78, 0.62],
  cheek: [0.95, 0.55, 0.48],
  boot: [0.32, 0.19, 0.11],
  blade: [0.85, 0.90, 0.95],
  belt: [0.36, 0.22, 0.12],
  flag: [0.90, 0.14, 0.12],
  gateWood: [0.42, 0.28, 0.16],
  lantern: [1.0, 0.74, 0.28],
  shell: [0.98, 0.82, 0.55],
  star: [1.0, 0.85, 0.25],
  // Stage 6, visual maximum: the plain is blue-shadowed snow,
  // not a grey-white void at the frame edge.
  // Polish round 6: blue-shadowed plain, never a white void
  // competing with the corridor at the frame edge.
  snowfield: [0.7, 0.8, 0.95],
  snowShore: [0.6, 0.74, 0.91],
  pineGreen: [0.10, 0.34, 0.30],
  fog: [0.10, 0.20, 0.34],
  sky: [0.05, 0.13, 0.32],
};
export const shadeColor = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
export const mixColor = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
