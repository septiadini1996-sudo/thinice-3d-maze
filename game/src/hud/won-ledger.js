import { creamPanel } from './cream-panel.js';
import { formatClock, formatCount } from '../core/format-the-clock.js';
import { scoreRun, gradeForScore } from '../core/score-the-run.js';
import { mapFilledPercent } from '../state/map-that-fills.js';
// Finish ledger: score with its written formula, grade medallion.
export function drawWon(ctx, run, width, height) {
  ctx.fillStyle = 'rgba(10,26,42,0.55)';
  ctx.fillRect(0, 0, width, height);
  const w = 560, h = 430, x = (width - w) / 2, y = (height - h) / 2;
  creamPanel(ctx, x, y, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f5b63';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('LAKE ' + run.lake + ' CROSSED', width / 2, y + 34);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('RUN WON', width / 2, y + 76);
  const score = scoreRun(run);
  const grade = gradeForScore(score.total);
  // medallion
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath(); ctx.arc(width / 2, y + 150, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b07a2a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(grade, width / 2, y + 152);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('RUN SCORE ' + formatCount(score.total), width / 2, y + 222);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  ctx.fillText('9,000 base − ' + formatCount(score.timeCost) + ' time − ' + formatCount(score.stepCost) +
    ' steps − ' + formatCount(score.wrongCost) + ' wrong + ' + formatCount(score.shellBonus) +
    ' shells + ' + formatCount(score.starBonus) + ' stars', width / 2, y + 252);
  const rows = [
    ['TIME', formatClock(run.seconds)], ['STEPS', String(run.steps)],
    ['WRONG TURNS', String(run.wrongTurns)], ['MAP FILLED', mapFilledPercent(run.explored) + '%'],
    ['SHELLS', run.shells + ' found'], ['STARS', run.stars + ' found'],
  ];
  ctx.font = 'bold 16px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const colX = x + 90 + (i % 3) * 170, rowY = y + 296 + Math.floor(i / 3) * 44;
    ctx.fillStyle = '#0f5b63'; ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(label, colX, rowY);
    ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(value, colX, rowY + 20);
  });
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#0f5b63';
  ctx.fillText('[N] NEXT LAKE    [R] SKATE AGAIN', width / 2, y + h - 26);
}
