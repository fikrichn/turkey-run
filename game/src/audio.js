// Gobble Run — synthesized sound effects. No audio files: every sound is a
// small WebAudio patch, so the game stays offline and self-contained.

export function createAudio() {
  const audio = { muted: false, ctx: null };

  function ensure() {
    if (!audio.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio.ctx = new AC();
    }
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (audio.muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (audio.muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }

  audio.jump = () => tone(420, 0.14, 'sine', 0.1, 760);
  audio.flap = () => { tone(300, 0.1, 'triangle', 0.09, 520); noise(0.08, 0.05, 900); };
  audio.pickup = () => { tone(880, 0.09, 'sine', 0.1); setTimeout(() => tone(1320, 0.12, 'sine', 0.1), 70); };
  audio.shield = () => { tone(520, 0.12, 'triangle', 0.1, 1040); };
  audio.stumble = () => { noise(0.22, 0.2, 700); tone(180, 0.25, 'sawtooth', 0.1, 90); };
  audio.gobble = () => {
    [0, 90, 180].forEach((d, i) => setTimeout(() => tone(240 - i * 30, 0.09, 'square', 0.06), d));
  };
  audio.knife = () => tone(1400, 0.16, 'sawtooth', 0.05, 700);
  audio.caught = () => {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.12), i * 170));
  };
  audio.escape = () => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 110));
  };
  audio.zone = () => { tone(660, 0.12, 'sine', 0.09); setTimeout(() => tone(880, 0.16, 'sine', 0.09), 110); };

  audio.toggleMute = () => {
    audio.muted = !audio.muted;
    return audio.muted;
  };

  return audio;
}
