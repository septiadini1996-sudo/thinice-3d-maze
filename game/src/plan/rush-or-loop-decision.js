import { tileAt, ICE } from '../core/tile-grid.js';
import { DIRECTIONS } from '../core/four-directions.js';
import { isOpenWater } from '../state/crack-trail.js';
import { cracksBehindCount } from '../state/crack-trail.js';
// Round 11 stage 1: RUSH shortest ice to flag, LOOP detour to
// nearest shell/star then flag. BFS over non-water tiles, timed
// at her pace, scored 18/s, 6/step, shell 90, star 160.
function bfs(run, from, goal) {
  const prev = new Map([[from.x + ',' + from.y, null]]);
  const queue = [{ ...from }];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === goal.x && cur.y === goal.y) break;
    for (const dir of DIRECTIONS) {
      const nx = cur.x + dir.dx, ny = cur.y + dir.dy, key = nx + ',' + ny;
      if (tileAt(run.grid, nx, ny) !== ICE || prev.has(key)) continue;
      if (isOpenWater(run.trail, nx, ny)) continue;
      prev.set(key, { from: cur, dir });
      queue.push({ x: nx, y: ny });
    }
  }
  const goalKey = goal.x + ',' + goal.y;
  if (!prev.has(goalKey)) return null;
  let tiles = 0, firstDir = null, key = goalKey;
  while (prev.get(key)) {
    firstDir = prev.get(key).dir;
    const p = prev.get(key).from;
    key = p.x + ',' + p.y;
    tiles++;
  }
  return { tiles, firstDir };
}
export function rushOrLoop(run) {
  const pace = Math.max(0.5, run.seconds / Math.max(1, run.steps));
  const rushPath = bfs(run, run.player, run.exit);
  const rush = rushPath ? rushPath.tiles : 0;
  let loop = null;
  for (const item of run.collectibles) {
    if (item.taken) continue;
    const there = bfs(run, run.player, item);
    const home = bfs(run, item, run.exit);
    if (!there || !home) continue;
    const tiles = there.tiles + home.tiles;
    if (!loop || tiles < loop.tiles) {
      loop = { tiles, firstDir: there.firstDir, kind: item.kind };
    }
  }
  const bonus = loop ? (loop.kind === 'shell' ? 90 : 160) : 0;
  const extra = loop ? loop.tiles - rush : 0;
  const extraSeconds = extra * pace;
  return {
    rush, rushSeconds: rush * pace,
    rushDir: rushPath ? rushPath.firstDir : null,
    loopTiles: loop ? loop.tiles : 0,
    loopDir: loop ? loop.firstDir : null,
    loopKind: loop ? loop.kind : null,
    extra, extraSeconds, bonus,
    scoreDelta: Math.round(bonus - extra * 6 - extraSeconds * 18),
    behind: cracksBehindCount(run.trail),
  };
}
export function decisionLine(run) {
  const d = rushOrLoop(run);
  if (!d.loopKind) return 'RUSH ' + d.rush + ' TILES · NO LOOP LEFT';
  return 'RUSH ' + d.rush + ' TILES ' + d.rushSeconds.toFixed(1) + 's'
    + '  OR  LOOP ' + d.loopTiles + ' +' + d.extra
    + ' FOR ' + d.loopKind.toUpperCase() + ' +' + d.bonus;
}
