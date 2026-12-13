import { addQuad } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// The exit flag as three cloth segments, each lifted by its own
// phase of the wave, so the banner ripples instead of sliding as
// one stiff card. A cream stripe rides the middle segment and a
// gold hem closes the fly end, readable at contact-sheet size.
export function buildWavingFlag(batch, x, z, wavePhase) {
  // Stage 5, visual maximum: cloth grown by a quarter — taller,
  // longer segments — crimson readable across the whole frame.
  const top = 1.86;
  const height = 0.64;
  const segW = 0.34;
  for (let i = 0; i < 3; i++) {
    const x0 = x + 0.05 + i * segW;
    const x1 = x0 + segW;
    const lift0 = Math.sin(wavePhase + i * 0.9) * 0.045 * i;
    const lift1 = Math.sin(wavePhase + (i + 1) * 0.9) * 0.045 * (i + 1);
    const taper = i * 0.035;
    const cloth = shadeColor(PALETTE.flag, 1 - i * 0.09);
    addQuad(batch, [
      [x0, top - taper + lift0, z],
      [x1, top - taper - 0.035 + lift1, z],
      [x1, top - height + taper + lift1, z],
      [x0, top - height + taper + lift0, z],
    ], cloth, [0, 0.25, 1]);
    // the same cloth seen from behind, a shade darker
    addQuad(batch, [
      [x0, top - taper + lift0, z - 0.012],
      [x0, top - height + taper + lift0, z - 0.012],
      [x1, top - height + taper + lift1, z - 0.012],
      [x1, top - taper - 0.035 + lift1, z - 0.012],
    ], shadeColor(cloth, 0.78), [0, 0.25, -1]);
  }
  // Cream stripe across the middle segment, taller in polish
  // round 6: from the tilted camera the cloth foreshortens into
  // a red bar, and the stripe is what proves it is a flag.
  const stripeLift = Math.sin(wavePhase + 1.35) * 0.06;
  addQuad(batch, [
    [x + 0.34, top - 0.14 + stripeLift, z + 0.006],
    [x + 0.68, top - 0.19 + stripeLift, z + 0.006],
    [x + 0.68, top - 0.4 + stripeLift, z + 0.006],
    [x + 0.34, top - 0.35 + stripeLift, z + 0.006],
  ], [0.98, 0.94, 0.84], [0, 0.25, 1]);
  // gold sun disc stitched over the stripe, both faces
  for (const face of [0.014, -0.02]) {
    addQuad(batch, [
      [x + 0.44, top - 0.2 + stripeLift, z + face],
      [x + 0.58, top - 0.22 + stripeLift, z + face],
      [x + 0.58, top - 0.36 + stripeLift, z + face],
      [x + 0.44, top - 0.34 + stripeLift, z + face],
    ], PALETTE.star, [0, 0.25, face > 0 ? 1 : -1]);
  }
  // gold hem at the fly end
  const hemLift = Math.sin(wavePhase + 2.7) * 0.135;
  addQuad(batch, [
    [x + 0.89, top - 0.13 + hemLift, z + 0.004],
    [x + 0.96, top - 0.15 + hemLift, z + 0.004],
    [x + 0.96, top - height + 0.12 + hemLift, z + 0.004],
    [x + 0.89, top - height + 0.1 + hemLift, z + 0.004],
  ], PALETTE.star, [0, 0.25, 1]);
}
