import { addBox, addQuad } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// Entrance gate: tall timber posts with snow caps, a crossbeam with
// muted snow, a hanging name plaque, red pennants, twin lanterns and
// footprints leading in. The doorway the keeper enters through.
export function buildEntranceGate(batch, gate) {
  const x = gate.x, z = gate.y;
  // posts, taller than the walls so the entrance reads from afar
  addBox(batch, x, 0.65, z - 0.44, 0.18, 1.3, 0.18, PALETTE.gateWood);
  addBox(batch, x, 0.65, z + 0.44, 0.18, 1.3, 0.18, PALETTE.gateWood);
  addBox(batch, x, 1.34, z - 0.44, 0.26, 0.08, 0.26, PALETTE.wallSnow);
  addBox(batch, x, 1.34, z + 0.44, 0.26, 0.08, 0.26, PALETTE.wallSnow);
  // crossbeam and its drift of muted snow
  addBox(batch, x, 1.26, z, 0.22, 0.16, 1.14, PALETTE.gateWood);
  addBox(batch, x, 1.37, z - 0.12, 0.26, 0.06, 0.7, PALETTE.wallSnow);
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
  // twin lanterns flanking the doorway
  addBox(batch, x + 0.16, 0.88, z - 0.44, 0.15, 0.2, 0.15, PALETTE.lantern);
  addBox(batch, x + 0.16, 0.88, z + 0.44, 0.15, 0.2, 0.15, PALETTE.lantern);
  addBox(batch, x + 0.16, 1.0, z - 0.44, 0.19, 0.05, 0.19, PALETTE.gateWood);
  addBox(batch, x + 0.16, 1.0, z + 0.44, 0.19, 0.05, 0.19, PALETTE.gateWood);
  // chains holding the plaque, glow pools under the lanterns
  addBox(batch, x + 0.04, 1.2, z - 0.2, 0.03, 0.14, 0.03, PALETTE.belt);
  addBox(batch, x + 0.04, 1.2, z + 0.2, 0.03, 0.14, 0.03, PALETTE.belt);
  addBox(batch, x + 0.16, 0.02, z - 0.44, 0.5, 0.02, 0.5, [0.99, 0.8, 0.45]);
  addBox(batch, x + 0.16, 0.02, z + 0.44, 0.5, 0.02, 0.5, [0.99, 0.8, 0.45]);
  // threshold stones and footprints leading in
  addBox(batch, x + 0.12, 0.03, z, 0.5, 0.06, 0.9, [0.45, 0.55, 0.62]);
  addBox(batch, x + 0.42, 0.012, z - 0.1, 0.16, 0.02, 0.1, [0.55, 0.75, 0.82]);
  addBox(batch, x + 0.68, 0.012, z + 0.1, 0.16, 0.02, 0.1, [0.55, 0.75, 0.82]);
  addBox(batch, x + 0.94, 0.012, z - 0.08, 0.16, 0.02, 0.1, [0.55, 0.75, 0.82]);
}
// Exit flag, drawn only when seen through the fog.
export function buildExitFlag(batch, exit, wavePhase) {
  const x = exit.x, z = exit.y;
  addBox(batch, x, 0.5, z, 0.07, 1.0, 0.07, PALETTE.gateWood);
  const wave = Math.sin(wavePhase) * 0.06;
  addQuad(batch, [
    [x + 0.04, 0.98, z], [x + 0.52, 0.92 + wave, z],
    [x + 0.52, 0.68 + wave, z], [x + 0.04, 0.72, z],
  ], PALETTE.flag, [0, 0, 1]);
  addBox(batch, x, 0.03, z, 0.5, 0.05, 0.5, [0.9, 0.75, 0.4]);
}
