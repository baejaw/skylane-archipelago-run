// All sound is synthesised with Web Audio: a low engine hum whose pitch
// follows airspeed, a two-note chime for a ring, a soft thud for a hit and
// a small fanfare for a landing. No audio files, no network.
export function createAudio() {
  let ctx = null; let engine = null; let engineGain = null; let muted = false;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 62;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 320;
      engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
      engine.connect(filter); filter.connect(engineGain); engineGain.connect(ctx.destination);
      engine.start();
    } catch { ctx = null; return false; }
    return true;
  }
  function tone(freq, at, dur, type, vol) {
    if (!ensure() || muted) return;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + at);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur);
  }
  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    update(speed, flying) {
      if (!ctx || !engine) return;
      engine.frequency.value = 46 + speed * 0.42;
      engineGain.gain.value = muted || !flying ? 0 : 0.035;
    },
    ring() { tone(880, 0, 0.16, 'sine', 0.16); tone(1318, 0.09, 0.24, 'sine', 0.14); },
    miss() { tone(220, 0, 0.18, 'triangle', 0.08); },
    hit() { tone(96, 0, 0.3, 'square', 0.16); tone(58, 0, 0.38, 'sawtooth', 0.12); },
    land() { tone(523, 0, 0.18, 'sine', 0.14); tone(659, 0.14, 0.18, 'sine', 0.14); tone(784, 0.28, 0.34, 'sine', 0.15); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
}
