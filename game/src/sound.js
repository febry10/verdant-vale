// Tiny synthesized sounds (WebAudio, no files): a pop for planting, a splash for
// watering, a chime for harvesting, a coin blip, a click for the shop.
export function createSound() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, gain) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const g = ac.createGain();
    g.gain.value = gain;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  }
  return {
    plant() { tone(320, 0.12, 'triangle', 0.18); tone(520, 0.1, 'sine', 0.12, 0.05); },
    water() { noise(0.35, 0.15); },
    harvest() { tone(660, 0.12, 'sine', 0.18); tone(880, 0.16, 'sine', 0.18, 0.08); tone(1320, 0.2, 'sine', 0.12, 0.16); },
    coin() { tone(990, 0.08, 'square', 0.06); tone(1320, 0.14, 'square', 0.06, 0.07); },
    click() { tone(440, 0.06, 'triangle', 0.1); },
    wilt() { tone(180, 0.3, 'sawtooth', 0.08); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
}
