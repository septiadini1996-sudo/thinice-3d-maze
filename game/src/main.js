import { makeRun } from './state/run-state.js';
import { tryStep, useTool } from './state/move-the-skater.js';
import { directionNamed } from './core/four-directions.js';
import { makeRenderer, drawLake } from './gl/render-the-lake.js';
import { makeCamera, followSkater, clampCamera } from './gl/camera-that-follows.js';
import { drawBanner } from './hud/decision-banner.js';
import { drawRushOrLoop } from './hud/rush-or-loop-panel.js';
import { rushOrLoop } from './plan/rush-or-loop-decision.js';
import { drawMinimap } from './hud/minimap-that-fills.js';
import { drawLedger, drawToolsAndFooter, drawMessage } from './hud/lake-ledger-panel.js';
import { drawAtlas } from './hud/atlas-menu.js';
import { drawWon } from './hud/won-ledger.js';
import { drawFullMap } from './hud/full-map-overlay.js';
import { bindInput, bindClick } from './input/keyboard-and-mouse.js';
import { crackSound, chimeSound } from './audio/ice-sounds.js';
import { stageShot, addWrongTurns } from './scenes/stage-the-shots.js';
import { feelCount } from './feel/feel-registry.js';
import { MODES, weatherForLake } from './data/catalogue-extras.js';
import { lerp } from './core/clamp-and-lerp.js';
import { snapIntoPlace } from './feel/skater-snaps-into-place.js';
import { drawFogVignette } from './hud/fog-vignette.js';
import { traumaShake } from './feel/trauma-shake.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let lake = Number(params.get('lake') || 85);
let screen = shot === 'menu' ? 'menu' : 'play';
let run = makeRun(lake);
let camera = makeCamera();
camera.x = run.player.x; camera.y = run.player.y;
if (shot && shot !== 'menu') {
  screen = stageShot(run, shot);
  addWrongTurns(run, 5);
  camera.x = run.player.x + (run.cameraLead?.x || 0);
  camera.y = run.player.y + (run.cameraLead?.y || 0);
}
void feelCount(); void MODES; void weatherForLake(lake);

const glCanvas = document.getElementById('gl');
const hudCanvas = document.getElementById('hud');
const renderer = makeRenderer(glCanvas);
const hud = hudCanvas.getContext('2d');

function restart(nextLake) {
  lake = nextLake;
  run = makeRun(lake);
  camera = makeCamera();
  camera.x = run.player.x; camera.y = run.player.y;
  screen = 'play';
}
function queueMove(dir) {
  if (screen === 'menu') {
    lake = Math.min(144, Math.max(1, lake + dir.dx + dir.dy * 12));
    run = makeRun(lake);
    return;
  }
  if (screen !== 'play' || run.finished) return;
  if (run.moveQueue.length < 3) run.moveQueue.push(dir);
}
bindInput({
  move: queueMove,
  confirm: () => {
    if (screen === 'menu') restart(lake);
    else if (screen === 'play') { const d = rushOrLoop(run); if (d.rushDir) queueMove(d.rushDir); }
  },
  loop: () => {
    if (screen === 'play') { const d = rushOrLoop(run); if (d.loopDir) queueMove(d.loopDir); }
  },
  map: () => { if (screen === 'play') screen = 'map'; else if (screen === 'map') screen = 'play'; },
  restart: () => restart(lake),
  next: () => restart(Math.min(144, lake + 1)),
  tool: (index) => { if (screen === 'play') useTool(run, index, directionNamed(run.facing)); },
  escape: () => { screen = 'menu'; },
});
bindClick(hudCanvas, (fx, fy) => {
  if (screen === 'menu') { restart(lake); return; }
  if (screen !== 'play') return;
  const dx = fx - 0.5, dy = fy - 0.5;
  const name = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north');
  queueMove(directionNamed(name));
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (screen === 'play' && !run.finished && !shot) {
    run.seconds += dt;
    if (!run.glide && run.moveQueue.length) {
      const dir = run.moveQueue.shift();
      const from = { x: run.player.x, y: run.player.y };
      const result = tryStep(run, dir);
      if (result !== 'wall' && result !== 'water') {
        run.glide = { from, to: { x: run.player.x, y: run.player.y }, t: 0 };
        crackSound(result === 'wrong');
        if (result === 'wrong') traumaShake.add(0.45);
        if (result === 'exit') chimeSound();
      } else { crackSound(true); traumaShake.add(0.18); }
    }
    if (run.glide) {
      run.glide.t += dt / 0.19;
      const e = snapIntoPlace(run.glide.t);
      run.renderPos = {
        x: lerp(run.glide.from.x, run.glide.to.x, e),
        y: lerp(run.glide.from.y, run.glide.to.y, e),
      };
      if (run.glide.t >= 1) { run.renderPos = { ...run.glide.to }; run.glide = null; }
    }
  }
  followSkater(camera, {
    x: run.renderPos.x + (run.cameraLead?.x || 0),
    y: run.renderPos.y + (run.cameraLead?.y || 0),
  }, dt);
  clampCamera(camera, run.grid);
  const shake = traumaShake.offset(dt, time);
  drawLake(renderer, run, { x: camera.x + shake.x, y: camera.y + shake.y }, time);
  drawHud(time);
  requestAnimationFrame(frame);
}
function drawHud(time) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = hudCanvas.clientWidth, h = hudCanvas.clientHeight;
  if (hudCanvas.width !== w * dpr) { hudCanvas.width = w * dpr; hudCanvas.height = h * dpr; }
  hud.setTransform(dpr, 0, 0, dpr, 0, 0);
  hud.clearRect(0, 0, w, h);
  if (screen === 'menu') { drawAtlas(hud, lake, w, h); return; }
  drawFogVignette(hud, w, h);
  drawLedger(hud, run);
  drawBanner(hud, run, w, time);
  drawMinimap(hud, run, w);
  drawToolsAndFooter(hud, run, w, h);
  drawRushOrLoop(hud, run, w, h);
  drawMessage(hud, run, w, h);
  if (screen === 'map') drawFullMap(hud, run, w, h);
  if (run.finished) drawWon(hud, run, w, h);
}
requestAnimationFrame(frame);
