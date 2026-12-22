// Tiny WebAudio synth: engine hum that follows speed, countdown beeps,
// item jingles and a finish fanfare. No audio files, no network.
export function makeKartAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;
  const ensure = () => {
    if (ctx) return ctx;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
    engineOsc = ctx.createOscillator();
    engineGain = ctx.createGain();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 60;
    engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    return ctx;
  };
  const blip = (freq, dur, type, vol, delay) => {
    const audio = ensure();
    if (!audio || muted) return;
    const t0 = audio.currentTime + (delay || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  };
  return {
    unlock() { const audio = ensure(); if (audio && audio.state === 'suspended') audio.resume(); },
    toggleMute() { muted = !muted; return muted; },
    engine(speedRatio, boosting) {
      if (!ctx || muted) return;
      engineOsc.frequency.value = 55 + speedRatio * 190 + (boosting ? 45 : 0);
      engineGain.gain.value = speedRatio > 0.02 ? 0.028 : 0.008;
    },
    count(final) { blip(final ? 880 : 440, final ? 0.42 : 0.16, 'square', 0.1, 0); },
    pickup() { blip(660, 0.09, 'triangle', 0.1, 0); blip(990, 0.14, 'triangle', 0.1, 0.08); },
    useItem() { blip(520, 0.1, 'sawtooth', 0.07, 0); blip(780, 0.16, 'sawtooth', 0.07, 0.07); },
    bump() { blip(120, 0.18, 'sine', 0.16, 0); },
    spin() { blip(900, 0.3, 'sine', 0.09, 0); blip(300, 0.34, 'sine', 0.09, 0.12); },
    fanfare() {
      [523, 659, 784, 1046].forEach((freq, i) => blip(freq, 0.34, 'triangle', 0.11, i * 0.15));
    },
  };
}
