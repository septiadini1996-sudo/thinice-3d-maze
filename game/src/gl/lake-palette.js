// Ink-wash ice palette, rgb 0..1.
export const PALETTE = {
  corridor: [0.78, 0.93, 0.96],
  corridorAlt: [0.68, 0.88, 0.93],
  wallTop: [0.16, 0.38, 0.55],
  wallSnow: [0.92, 0.97, 1.0],
  crackGlow: [1.0, 0.98, 0.9],
  openWater: [0.02, 0.10, 0.18],
  shard: [0.62, 0.85, 0.92],
  coat: [0.05, 0.42, 0.45],
  scarf: [0.82, 0.22, 0.18],
  hat: [0.13, 0.25, 0.38],
  skin: [0.96, 0.78, 0.62],
  flag: [0.85, 0.16, 0.14],
  gateWood: [0.42, 0.28, 0.16],
  lantern: [1.0, 0.72, 0.3],
  shell: [0.98, 0.82, 0.55],
  star: [1.0, 0.85, 0.25],
  fog: [0.10, 0.20, 0.34],
  sky: [0.07, 0.14, 0.28],
};
export const shadeColor = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
