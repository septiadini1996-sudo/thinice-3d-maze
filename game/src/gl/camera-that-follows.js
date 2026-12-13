import { clamp, lerp } from '../core/clamp-and-lerp.js';
// Tilted top-down camera gliding after the skater, badger-style framing.
export function makeCamera() { return { x: 1, y: 1 }; }
export function followSkater(camera, target, dt) {
  const speed = 1 - Math.pow(0.0015, dt);
  camera.x = lerp(camera.x, target.x, speed);
  camera.y = lerp(camera.y, target.y, speed);
}
export function cameraEye(camera) {
  // Round 8 stage 1: tilt lowered hard (8.4 high/3.1 south ->
  // 7.0/4.6) so the keeper reads as a skating figure with a
  // face, scarf and lantern, wall faces gain depth, and the
  // flag stands against the sky instead of lying on a plan.
  return [camera.x, 8.0, camera.y + 3.6];
}
export function viewBounds(camera, grid) {
  return {
    x0: Math.max(-2, Math.floor(camera.x - 9)),
    x1: Math.min(grid.width + 1, Math.ceil(camera.x + 9)),
    y0: Math.max(-2, Math.floor(camera.y - 7)),
    y1: Math.min(grid.height + 1, Math.ceil(camera.y + 7)),
  };
}
export const clampCamera = (camera, grid) => {
  camera.x = clamp(camera.x, 2, grid.width - 3);
  camera.y = clamp(camera.y, 2, grid.height - 3);
};
