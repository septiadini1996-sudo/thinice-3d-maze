// WebAudio ice: crack ticks, skate hush, win chime. No files.
let context = null;
function audio() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}
export function crackSound(deep = false) {
  try {
    const ctx = audio();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    const source = ctx.createBufferSource(); source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass'; filter.frequency.value = deep ? 700 : 1800;
    const gain = ctx.createGain(); gain.gain.value = deep ? 0.5 : 0.25;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  } catch { /* sound is decoration */ }
}
export function chimeSound() {
  try {
    const ctx = audio();
    [660, 880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = freq; osc.type = 'sine';
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.55);
    });
  } catch { /* sound is decoration */ }
}
