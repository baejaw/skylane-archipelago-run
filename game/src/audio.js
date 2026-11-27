// All sound is synthesised with Web Audio: a synthwave engine hum whose
// pitch follows airspeed (and screams up under afterburner), a two-note
// chime for a data gate, a zap for an energy cell, a thud for a storm hit
// and a small fanfare for a landing. No audio files, no network.
export function createAudio() {
  let ctx = null; let engine = null; let engineGain = null; let muted = false;
  function ensure() {
    if (ctx || !window.AudioContext) return;
    ctx = new window.AudioContext();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 52;
    const sub = ctx.createOscillator(); sub.type = 'square'; sub.frequency.value = 26;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engine.connect(filter); sub.connect(filter); filter.connect(engineGain); engineGain.connect(ctx.destination);
    engine.start(); sub.start();
  }
  function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t0 + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.02);
  }
  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; return muted; },
    isMuted() { return muted; },
    update(speed, flying, boosting) {
      if (!ctx || !engine) return;
      const target = muted || !flying ? 0 : 0.05 + (boosting ? 0.035 : 0);
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
      engine.frequency.setTargetAtTime(46 + speed * (boosting ? 0.55 : 0.36), ctx.currentTime, 0.1);
    },
    ring() { tone(880, 0, 0.14, 'triangle'); tone(1318, 0.09, 0.2, 'triangle'); },
    miss() { tone(196, 0, 0.22, 'sine', 0.1); },
    cell() { tone(1560, 0, 0.08, 'square', 0.07); tone(2093, 0.05, 0.12, 'square', 0.06); },
    nearMiss() { tone(1174, 0, 0.1, 'triangle', 0.1); },
    hit() { tone(82, 0, 0.3, 'sawtooth', 0.2); tone(55, 0.02, 0.34, 'square', 0.14); },
    shot() { tone(1750, 0, 0.05, 'square', 0.04); tone(840, 0.01, 0.06, 'sawtooth', 0.028); },
    down() { tone(392, 0, 0.12, 'triangle', 0.12); tone(523, 0.08, 0.12, 'triangle', 0.12); tone(659, 0.16, 0.24, 'triangle', 0.12); },
    landed() { tone(523, 0, 0.16, 'triangle'); tone(659, 0.12, 0.16, 'triangle'); tone(784, 0.24, 0.3, 'triangle'); },
  };
}
