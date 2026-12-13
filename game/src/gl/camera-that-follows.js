import { clamp, lerp } from '../core/clamp-and-lerp.js';
// Tilted top-down camera gliding after the skater, badger-style framing.
export function makeCamera() { return { x: 1, y: 1 }; }
export function followSkater(camera, target, dt) {
  const speed = 1 - Math.pow(0.0015, dt);
  camera.x = lerp(camera.x, target.x, speed);
  camera.y = lerp(camera.y, target.y, speed);
}
export function cameraEye(camera) {
  // Stage 1, visual maximum: higher and less far south (8.1 -> 9.0
  // high, 4.3 -> 3.35 south). The old tilt hid the skater behind
  // the corridor's south wall on the cover; this steeper tilt
  // keeps her whole figure, the cracks behind her and the exit
  // flag in one readable frame, walls still showing their faces.
  return [camera.x, 9.0, camera.y + 3.35];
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
