// Procedural WebAudio: engine hum, wind, ring chime, touchdown thud. No audio files.
export function createAudio() {
  let ctx = null, engine = null, engineGain = null, wind = null, windGain = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 62;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
      engine.connect(lp).connect(engineGain).connect(ctx.destination); engine.start();
      const len = ctx.sampleRate * 1.2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
      wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 640;
      windGain = ctx.createGain(); windGain.gain.value = 0.0;
      wind.connect(bp).connect(windGain).connect(ctx.destination); wind.start();
    } catch { ctx = null; }
  }
  function update(p) {
    if (!ctx) return;
    engine.frequency.value = 52 + p.throttle * 68 + p.speed * 0.12;
    engineGain.gain.value = 0.015 + p.throttle * 0.035;
    windGain.gain.value = Math.min(0.05, p.speed * 0.00035);
  }
  function blip(freq, dur, gain) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    ensure, update,
    ring() { blip(880, 0.35, 0.12); setTimeout(() => blip(1318, 0.4, 0.1), 90); },
    thud() { blip(74, 0.3, 0.2); },
    stall() { blip(220, 0.18, 0.06); },
  };
}
