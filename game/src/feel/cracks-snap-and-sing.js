// Feel: danger pips snap with a singing pulse as cracks close in.
// The nearer the collapse, the faster and wider the ring breathes.
export function crackSnapPulse(time, behind, crackBehind) {
  const danger = Math.min(1, behind / Math.max(1, crackBehind));
  const speed = 2 + danger * 6;
  const wave = 0.5 + 0.5 * Math.sin(time * speed);
  return { ring: 7 + wave * (2 + danger * 5), alpha: 0.25 + wave * 0.55, danger };
}
export const cracksSnapAndSing = { name: 'cracks-snap-and-sing', pulse: crackSnapPulse };
