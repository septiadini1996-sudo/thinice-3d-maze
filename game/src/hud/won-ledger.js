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
  // Stage 8: ribbon tails under the medallion, then the medallion
  // itself with an inner ring and laurel leaves curving up both
  // sides — a struck medal, not a plain gold disc.
  const mx = width / 2, my = y + 150;
  for (const s of [-1, 1]) {
    ctx.fillStyle = s < 0 ? '#a83226' : '#c23b2a';
    ctx.beginPath();
    ctx.moveTo(mx + s * 8, my + 24);
    ctx.lineTo(mx + s * 36, my + 48);
    ctx.lineTo(mx + s * 24, my + 52);
    ctx.lineTo(mx + s * 27, my + 64);
    ctx.lineTo(mx + s * 5, my + 42);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath(); ctx.arc(mx, my, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b07a2a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(176,122,42,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a8c3a';
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.32 + i * 0.13);
      const lx = mx + s * Math.cos(a) * 52;
      const ly = my + Math.sin(a) * 52 - 6;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(s * (a - 0.5));
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(grade, width / 2, y + 152);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('RUN SCORE ' + formatCount(score.total), width / 2, y + 232);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  ctx.fillText('9,000 base − ' + formatCount(score.timeCost) + ' time − ' + formatCount(score.stepCost) +
    ' steps − ' + formatCount(score.wrongCost) + ' wrong + ' + formatCount(score.shellBonus) +
    ' shells + ' + formatCount(score.starBonus) + ' stars', width / 2, y + 262);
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
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#8c2b1d';
  ctx.fillText('NEXT: LAKE ' + Math.min(144, run.lake + 1) + ' OF 144 · CRACKS RESET, MAP EMPTY', width / 2, y + h - 52);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#0f5b63';
  ctx.fillText('[N] NEXT LAKE    [R] SKATE AGAIN', width / 2, y + h - 26);
}
