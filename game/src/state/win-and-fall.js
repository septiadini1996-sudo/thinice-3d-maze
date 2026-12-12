// Win at the flag; fall if cracks collapse under a waiting skater.
export const hasWon = (run) => run.finished;
export function checkFall(run, idleSeconds) {
  if (idleSeconds > 20 && !run.finished) run.fallen = true;
  return run.fallen;
}
