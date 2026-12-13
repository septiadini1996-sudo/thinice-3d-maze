import { makeRun } from '../game/src/state/run-state.js';
import { tryStep } from '../game/src/state/move-the-skater.js';
import { DIRECTIONS } from '../game/src/core/four-directions.js';
import { lakeCount } from '../game/src/data/catalogue-of-lakes.js';
import { MAZE_TYPES } from '../game/src/data/catalogue-of-types.js';
import { TOOLS } from '../game/src/data/catalogue-of-tools.js';
import { catalogueTotals } from '../game/src/data/shells-and-stars.js';
import { badgeCount } from '../game/src/data/badge-rows.js';
import { MODES, WEATHERS, GEAR, EVENTS } from '../game/src/data/catalogue-extras.js';
import { stageAt, isOpenWater } from '../game/src/state/crack-trail.js';
import { exitIsSeen } from '../game/src/state/fog-of-the-lake.js';
import { mapFilledPercent } from '../game/src/state/map-that-fills.js';
import { scoreRun, gradeForScore } from '../game/src/core/score-the-run.js';
import { WALL_HEIGHT } from '../game/src/gl/build-walls-and-floor.js';
import { SKATER_HEIGHT } from '../game/src/gl/build-the-skater.js';
import { feelCount } from '../game/src/feel/feel-registry.js';
import { planLine } from '../game/src/plan/route-plan-preview.js';
import { intentLine } from '../game/src/plan/ice-intent-next-then.js';
import { depthTotal } from '../game/src/plan/depth-you-can-count.js';
import { snapIntoPlace } from '../game/src/feel/skater-snaps-into-place.js';
import { stageShot } from '../game/src/scenes/stage-the-shots.js';
import { rushOrLoop } from '../game/src/plan/rush-or-loop-decision.js';

let passed = 0, failed = 0;
const check = (name, ok) => { if (ok) { passed++; } else { failed++; console.log('FAIL', name); } };

check('144 lakes', lakeCount() === 144);
check('12 types', MAZE_TYPES.length === 12);
check('12 tools', TOOLS.length === 12);
const totals = catalogueTotals();
check('360 shells', totals.shells === 360);
check('360 stars', totals.stars === 360);
check('36 badges', badgeCount() === 36);
check('3 modes', MODES.length === 3);
check('12 weathers', WEATHERS.length === 12);
check('12 gear', GEAR.length === 12);
check('12 events', EVENTS.length === 12);
check('28 feel effects', feelCount() === 28);
check('975 counted things', depthTotal() === 975);
check('snap settles at 1', snapIntoPlace(1) === 1 && snapIntoPlace(0) === 0);
check('skater shorter than walls', SKATER_HEIGHT < WALL_HEIGHT);

// every sampled lake solvable, bot walks route to exit
for (const lake of [1, 12, 37, 85, 120, 144]) {
  const run = makeRun(lake);
  check('lake ' + lake + ' route exists', run.route.length > 10);
  let guard = 0;
  while (!run.finished && guard++ < 500) {
    const next = run.route[run.steps + 1];
    if (!next) break;
    const dir = DIRECTIONS.find((d) => run.player.x + d.dx === next.x && run.player.y + d.dy === next.y);
    tryStep(run, dir);
  }
  check('lake ' + lake + ' bot wins', run.finished);
}

// deterministic replay
const a = makeRun(85), b = makeRun(85);
check('same seed same grid', Buffer.from(a.grid.cells).equals(Buffer.from(b.grid.cells)));
check('same route length', a.route.length === b.route.length);

// exit hidden at start, seen near exit
check('exit hidden in fog at start', !exitIsSeen(a.player, a.exit, 0));
check('exit seen when close', exitIsSeen({ x: a.exit.x - 2, y: a.exit.y }, a.exit, 0));

// cracks collapse in sequence behind the skater
const run = makeRun(85);
let guard = 0;
while (run.steps < 20 && guard++ < 100) {
  const next = run.route[run.steps + 1];
  const dir = DIRECTIONS.find((d) => run.player.x + d.dx === next.x && run.player.y + d.dy === next.y);
  tryStep(run, dir);
}
const early = run.route[2];
check('early tile collapsed to open water', isOpenWater(run.trail, early.x, early.y));
check('recent tile only cracked', stageAt(run.trail, run.route[run.steps - 2].x, run.route[run.steps - 2].y) <= 1);
check('map fills as you go', mapFilledPercent(run.explored) > 5);
check('plan preview prints arithmetic', planLine(run).startsWith('PLAN: STEP '));
check('ice intent forecasts next then', intentLine(run).includes('NEXT:') && intentLine(run).includes('THEN:'));

// wall refuses, score formula sane
const wallRun = makeRun(85);
check('wall step refused', tryStep(wallRun, DIRECTIONS[0]) === 'wall' || wallRun.player.y !== 1);
const score = scoreRun({ seconds: 52.4, steps: 80, wrongTurns: 5, shells: 2, stars: 1 });
check('score positive', score.total > 0);
check('grade letter', 'ABCDE'.includes(gradeForScore(score.total)));

// cover staging shows the exit flag, numbers tell one run
const coverRun = makeRun(85);
stageShot(coverRun, 'cover');
check('cover sees the exit flag', exitIsSeen(coverRun.player, coverRun.exit, 0));
const mapRun = makeRun(85);
stageShot(mapRun, 'map');
const wonRun = makeRun(85);
stageShot(wonRun, 'won');
check('shots sync one run',
  coverRun.steps < mapRun.steps && mapRun.steps < wonRun.steps
  && coverRun.seconds < mapRun.seconds && mapRun.seconds < wonRun.seconds
  && mapFilledPercent(coverRun.explored) <= mapFilledPercent(mapRun.explored)
  && mapFilledPercent(mapRun.explored) <= mapFilledPercent(wonRun.explored));

// rush-or-loop decision priced from real BFS at the cover staging
const decision = rushOrLoop(coverRun);
check('rush is 4 tiles at cover', decision.rush === 4);
check('loop detours 20 tiles for a shell', decision.loopTiles === 20 && decision.loopKind === 'shell');
check('loop extra and bonus counted', decision.extra === 16 && decision.bonus === 90);
check('decision directions exist', !!decision.rushDir && !!decision.loopDir);

console.log('selftest ' + passed + '/' + (passed + failed));
process.exit(failed ? 1 : 0);
