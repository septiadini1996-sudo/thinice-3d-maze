import { addBox, addQuad } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
// Entrance gate: two posts, snowy arch, hanging lantern.
export function buildEntranceGate(batch, gate) {
  const x = gate.x, z = gate.y;
  addBox(batch, x, 0.55, z - 0.42, 0.16, 1.1, 0.16, PALETTE.gateWood);
  addBox(batch, x, 0.55, z + 0.42, 0.16, 1.1, 0.16, PALETTE.gateWood);
  addBox(batch, x, 1.14, z, 0.2, 0.14, 1.1, PALETTE.gateWood);
  addBox(batch, x, 1.24, z, 0.24, 0.07, 1.16, PALETTE.wallSnow);
  addBox(batch, x + 0.05, 0.92, z, 0.13, 0.17, 0.13, PALETTE.lantern);
  // footprints leading in
  addBox(batch, x + 0.3, 0.012, z - 0.1, 0.16, 0.02, 0.1, [0.55, 0.75, 0.82]);
  addBox(batch, x + 0.55, 0.012, z + 0.1, 0.16, 0.02, 0.1, [0.55, 0.75, 0.82]);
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
