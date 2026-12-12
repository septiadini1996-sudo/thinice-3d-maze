// Looping filtered noise for wind; started on first input.
let started = false;
export function startWind() {
  if (started) return;
  started = true;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
      data[i] = last * 3;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = true;
    const gain = ctx.createGain(); gain.gain.value = 0.05;
    source.connect(gain).connect(ctx.destination);
    source.start();
  } catch { /* wind is decoration */ }
}
