export function formatClock(seconds) {
  const whole = Math.floor(seconds);
  const tenths = Math.floor((seconds - whole) * 10);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return minutes + ':' + String(rest).padStart(2, '0') + '.' + tenths;
}
export function formatCount(n) { return n.toLocaleString('en-US'); }
