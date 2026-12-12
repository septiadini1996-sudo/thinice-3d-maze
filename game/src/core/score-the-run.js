// Run score with a written formula the ledger can show.
export function scoreRun(run) {
  const base = 9000;
  const timeCost = Math.round(run.seconds * 18);
  const stepCost = run.steps * 6;
  const wrongCost = run.wrongTurns * 140;
  const shellBonus = run.shells * 90;
  const starBonus = run.stars * 160;
  const total = Math.max(0, base - timeCost - stepCost - wrongCost + shellBonus + starBonus);
  return { base, timeCost, stepCost, wrongCost, shellBonus, starBonus, total };
}
export function gradeForScore(total) {
  if (total >= 7000) return 'A';
  if (total >= 5500) return 'B';
  if (total >= 4000) return 'C';
  if (total >= 2500) return 'D';
  return 'E';
}
