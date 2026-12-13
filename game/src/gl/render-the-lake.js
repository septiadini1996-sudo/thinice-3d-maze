import { compileProgram } from './compile-the-program.js';
import { perspective, lookAt, multiply } from './matrix-math.js';
import { makeBatch, uploadBatch } from './box-batch.js';
import { PALETTE } from './lake-palette.js';
import { buildWallsAndFloor } from './build-walls-and-floor.js';
import { buildSkater } from './build-the-skater.js';
import { buildEntranceGate, buildExitFlag } from './build-gate-and-flag.js';
import { buildCracks, buildCollectibles } from './build-cracks-that-collapse.js';
import { buildMountains, buildSnow } from './build-snow-and-mountains.js';
import { buildSnowfield, buildPines } from './build-snowfield-and-pines.js';
import { cameraEye, viewBounds } from './camera-that-follows.js';
import { exitIsSeen } from '../state/fog-of-the-lake.js';
import { buildMoon } from './moon-in-the-sky.js';
// WebGL renderer: one dynamic batch per frame, depth-tested solids.
export function makeRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true });
  if (!gl) throw new Error('WebGL unavailable');
  const shader = compileProgram(gl);
  gl.enable(gl.DEPTH_TEST);
  return { gl, shader, canvas };
}
export function drawLake(renderer, run, camera, time) {
  const { gl, shader, canvas } = renderer;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  gl.clearColor(PALETTE.sky[0], PALETTE.sky[1], PALETTE.sky[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const batch = makeBatch();
  buildMoon(batch, run.grid);
  buildSnowfield(batch, run.grid);
  buildMountains(batch, run.grid);
  buildPines(batch, run.grid);
  buildWallsAndFloor(batch, run, viewBounds(camera, run.grid));
  buildCracks(batch, run, time);
  buildCollectibles(batch, run, time);
  buildEntranceGate(batch, run.gate);
  if (exitIsSeen(run.player, run.exit, run.lanternBoost)) buildExitFlag(batch, run.exit, time * 4);
  buildSkater(batch, run.renderPos, run.facing, time * 7);
  buildSnow(batch, camera, time);
  const uploaded = uploadBatch(gl, batch);
  const eye = cameraEye(camera);
  // Stage 1: a touch narrower lens (0.82 -> 0.78) pays back the
  // size the steeper camera gave up, so detail stays large.
  const proj = perspective(0.78, w / h, 0.1, 80);
  const view = lookAt(eye, [camera.x, 0, camera.y - 0.25], [0, 1, 0]);
  gl.useProgram(shader.program);
  gl.uniformMatrix4fv(shader.uMVP, false, multiply(proj, view));
  gl.uniform3fv(shader.uCamPos, eye);
  gl.uniform3fv(shader.uFogColor, PALETTE.fog);
  gl.uniform1f(shader.uFogNear, 15.5);
  gl.uniform1f(shader.uFogFar, 34);
  gl.uniform3f(shader.uLanternPos, run.renderPos.x, 0.4, run.renderPos.y);
  gl.uniform1f(shader.uTime, time);
  bindAttrib(gl, shader.aPos, uploaded.pos);
  bindAttrib(gl, shader.aColor, uploaded.col);
  bindAttrib(gl, shader.aNormal, uploaded.nor);
  gl.drawArrays(gl.TRIANGLES, 0, uploaded.count);
  gl.deleteBuffer(uploaded.pos); gl.deleteBuffer(uploaded.col); gl.deleteBuffer(uploaded.nor);
}
function bindAttrib(gl, location, buffer) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
}
