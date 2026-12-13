import { addBox, addQuad } from './box-batch.js';
import { addEllipsoid, addCapsule, addGradientDisc } from './rounded-primitives.js';
import { buildWavingFlag } from './flag-that-waves-in-segments.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// Entrance gate: tall timber posts with snow caps, a crossbeam with
// muted snow, a hanging name plaque, red pennants, twin lanterns and
// footprints leading in. The doorway the keeper enters through.
export function buildEntranceGate(batch, gate) {
  const x = gate.x, z = gate.y;
  // posts, taller than the walls so the entrance reads from afar
  addBox(batch, x, 0.65, z - 0.44, 0.18, 1.3, 0.18, PALETTE.gateWood);
  addBox(batch, x, 0.65, z + 0.44, 0.18, 1.3, 0.18, PALETTE.gateWood);
  // rounded snow caps crowning both posts
  addEllipsoid(batch, x, 1.34, z - 0.44, 0.16, 0.07, 0.16, PALETTE.wallSnow, 10, 6);
  addEllipsoid(batch, x, 1.34, z + 0.44, 0.16, 0.07, 0.16, PALETTE.wallSnow, 10, 6);
  // crossbeam and its rounded drift of muted snow
  addBox(batch, x, 1.26, z, 0.22, 0.16, 1.14, PALETTE.gateWood);
  addEllipsoid(batch, x, 1.37, z - 0.12, 0.15, 0.055, 0.42,
    shadeColor(PALETTE.wallSnow, 0.94), 10, 6);
  addEllipsoid(batch, x, 1.36, z + 0.3, 0.12, 0.045, 0.2,
    shadeColor(PALETTE.wallSnow, 0.9), 9, 5);
  // hanging plaque under the beam, cream with a red stripe
  addBox(batch, x + 0.04, 1.02, z, 0.05, 0.3, 0.62, [0.96, 0.92, 0.82]);
  addBox(batch, x + 0.07, 1.08, z, 0.02, 0.07, 0.5, PALETTE.flag);
  addBox(batch, x + 0.07, 0.95, z, 0.02, 0.05, 0.4, PALETTE.hat);
  // red pennants on both posts
  addQuad(batch, [
    [x, 1.28, z - 0.44], [x + 0.34, 1.2, z - 0.44],
    [x + 0.34, 1.08, z - 0.44], [x, 1.12, z - 0.44],
  ], PALETTE.flag, [0, 0, 1]);
  addQuad(batch, [
    [x, 1.28, z + 0.44], [x + 0.34, 1.2, z + 0.44],
    [x + 0.34, 1.08, z + 0.44], [x, 1.12, z + 0.44],
  ], PALETTE.flag, [0, 0, 1]);
  // Stage 8 detail: twin round glass lanterns flanking the doorway
  for (const s of [-1, 1]) {
    addEllipsoid(batch, x + 0.16, 0.88, z + s * 0.44, 0.09, 0.115, 0.09,
      PALETTE.lantern, 12, 9);
    addEllipsoid(batch, x + 0.16, 0.87, z + s * 0.44, 0.035, 0.055, 0.035,
      [1.0, 0.88, 0.55], 10, 8);
    addEllipsoid(batch, x + 0.16, 1.0, z + s * 0.44, 0.12, 0.04, 0.12,
      PALETTE.gateWood, 10, 6);
    addCapsule(batch, [x + 0.16, 1.02, z + s * 0.44],
      [x + 0.05, 1.18, z + s * 0.44], 0.018, 0.018, PALETTE.belt, 7);
    addGradientDisc(batch, x + 0.16, 0.02, z + s * 0.44, 0.42, 0.42,
      [0.99, 0.82, 0.5], PALETTE.corridor, 5, 16);
  }
  // chains holding the plaque, as capsule links
  addCapsule(batch, [x + 0.04, 1.26, z - 0.2], [x + 0.04, 1.14, z - 0.2],
    0.016, 0.016, PALETTE.belt, 7);
  addCapsule(batch, [x + 0.04, 1.26, z + 0.2], [x + 0.04, 1.14, z + 0.2],
    0.016, 0.016, PALETTE.belt, 7);
  // rounded threshold stones and oval footprints leading in
  for (const [ox, oz, r] of [[0.0, -0.28, 0.2], [0.14, 0.05, 0.24], [0.02, 0.34, 0.18]]) {
    addEllipsoid(batch, x + 0.12 + ox, 0.025, z + oz, r, 0.045, r * 0.8,
      [0.45, 0.55, 0.62], 10, 6);
  }
  for (const [ox, oz] of [[0.42, -0.1], [0.68, 0.1], [0.94, -0.08]]) {
    addEllipsoid(batch, x + ox, 0.012, z + oz, 0.09, 0.014, 0.055,
      [0.55, 0.75, 0.82], 9, 5);
  }
}
// Exit flag, drawn only when seen through the fog. The pole now
// stands taller than the walls and the cloth waves in segments,
// so the goal reads the moment it enters sight.
export function buildExitFlag(batch, exit, wavePhase) {
  const x = exit.x, z = exit.y;
  // Stage 5, visual maximum: the goal towers — pole to 1.66 with
  // a big gold finial and a thin light pillar above it, so the
  // exit reads as the brightest promise in the frame.
  addCapsule(batch, [x, 0, z], [x, 1.92, z], 0.055, 0.036, PALETTE.gateWood, 8);
  addEllipsoid(batch, x, 2.0, z, 0.11, 0.11, 0.11, PALETTE.star, 12, 9);
  addCapsule(batch, [x, 2.06, z], [x, 2.7, z], 0.018, 0.004,
    [1.0, 0.86, 0.45], 6);
  addQuad(batch, [
    [x, 1.08, z], [x + 0.52, 0.98, z], [x + 0.52, 0.96, z], [x, 0.86, z],
  ], shadeColor(PALETTE.flag, 0.82), [0, 0, 1]);
  addEllipsoid(batch, x, 0.04, z, 0.16, 0.07, 0.16,
    shadeColor(PALETTE.wallSnow, 0.82), 10, 6);
  buildWavingFlag(batch, x, z, wavePhase);
  // golden ring of stones marking the exit tile, smaller and
  // flatter in polish round 6 so the ring frames the tile
  // instead of reading as scattered eggs around the pole
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addEllipsoid(batch, x + Math.cos(a) * 0.42, 0.028, z + Math.sin(a) * 0.42,
      0.065, 0.038, 0.055, shadeColor([0.92, 0.76, 0.4], 0.88 + (i % 3) * 0.08), 8, 5);
  }
  addGradientDisc(batch, x, 0.018, z, 0.72, 0.72, [0.99, 0.86, 0.5],
    PALETTE.corridor, 6, 20);
}
