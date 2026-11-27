// Sounds, all synthesised with WebAudio: no audio files, no network. Started on the first key
// press or click, since a browser will not play before one.
export function createSound() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.18;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, dur, type, slideTo, when) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (when || 0);
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.6, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, when, low) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (when || 0);
    const buffer = context.createBuffer(1, Math.max(1, Math.floor(context.sampleRate * dur)), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 1200;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  const sounds = {
    gobble() { tone(280, 0.09, 'sawtooth', 170); tone(340, 0.08, 'sawtooth', 210, 0.09); tone(250, 0.12, 'sawtooth', 150, 0.18); },
    flap() { noise(0.16, 0, 900); },
    dash() { noise(0.2, 0, 600); },
    corn() { tone(660, 0.08, 'sine'); tone(880, 0.1, 'sine', null, 0.07); },
    decoy() { tone(420, 0.1, 'sine', 260); noise(0.06, 0.08, 900); },
    spotted() { tone(220, 0.22, 'square', 440); tone(110, 0.3, 'sawtooth', 90, 0.05); },
    throwKnife() { noise(0.28, 0, 2600); },
    hit() { tone(180, 0.25, 'sawtooth', 60); noise(0.2, 0, 500); },
    clear() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', null, i * 0.09)); },
    caught() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'triangle', null, i * 0.16)); },
    escaped() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', null, i * 0.11)); },
    nearMiss() { tone(980, 0.07, 'sine', 1240); },
    burn() { noise(0.4, 0, 700); },
  };

  return {
    /** Wakes the audio context from a user gesture. */
    unlock: ensure,
    /** Plays `name` once, if the sound exists and sound is on. */
    play(name) { if (sounds[name]) sounds[name](); },
    /** Toggles mute and returns the new muted state. */
    toggleMute() { muted = !muted; return muted; },
    isMuted: () => muted,
  };
}
