import { tileAt, ICE, WALL } from '../core/tile-grid.js';
import { recordStep, isOpenWater } from './crack-trail.js';
import { revealAround } from './map-that-fills.js';
// One step: walls refuse, open water refuses, wrong turns cost.
export function tryStep(run, dir) {
  if (run.finished || run.fallen) return 'done';
  const nx = run.player.x + dir.dx, ny = run.player.y + dir.dy;
  run.facing = dir.name;
  if (tileAt(run.grid, nx, ny) === WALL) {
    run.message = 'Ice wall — the pick can break one.';
    return 'wall';
  }
  if (isOpenWater(run.trail, nx, ny)) {
    run.message = 'Open water — the way back is gone.';
    return 'water';
  }
  const before = run.dist.get(run.player.x + ',' + run.player.y) ?? 999;
  const after = run.dist.get(nx + ',' + ny) ?? 999;
  run.player = { x: nx, y: ny };
  run.steps++;
  if (run.ropeHold > 0) run.ropeHold--; else recordStep(run.trail, run.player);
  revealAround(run.explored, run.grid, run.player, 2);
  collectHere(run);
  if (nx === run.exit.x && ny === run.exit.y) {
    run.finished = true;
    run.message = 'The flag. You crossed.';
    return 'exit';
  }
  if (after > before) {
    run.wrongTurns++;
    run.message = 'Wrong turn ' + run.wrongTurns + ': the cracks come closer.';
    return 'wrong';
  }
  if (!run.message.includes('found')) run.message = '';
  return 'ok';
}
function collectHere(run) {
  for (const item of run.collectibles) {
    if (!item.taken && item.x === run.player.x && item.y === run.player.y) {
      item.taken = true;
      if (item.kind === 'shell') run.shells++; else run.stars++;
      run.message = item.kind === 'shell' ? 'Shell found.' : 'Star found.';
    }
  }
}
export function useTool(run, index, facingDir) {
  const tool = run.tools[index];
  if (!tool || tool.left <= 0) return 'none';
  if (tool.name === 'ICE PICK') {
    const tx = run.player.x + facingDir.dx, ty = run.player.y + facingDir.dy;
    if (tileAt(run.grid, tx, ty) !== WALL) return 'none';
    run.grid.cells[ty * run.grid.width + tx] = ICE;
    tool.left--; run.message = 'The pick breaks through: a shorter route.';
    return 'pick';
  }
  if (tool.name === 'LANTERN') { tool.left--; run.lanternBoost = 2.2; run.message = 'Lantern lit: fog pushed back.'; return 'lantern'; }
  if (tool.name === 'ROPE') { tool.left--; run.ropeHold = 5; run.message = 'Rope anchored: cracks hold for 5 steps.'; return 'rope'; }
  if (tool.name === 'PLANK') { tool.left--; run.message = 'Plank laid over the crack.'; return 'plank'; }
  return 'none';
}
