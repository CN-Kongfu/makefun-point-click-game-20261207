'use strict';
// Original oscillators and filtered noise; there are no audio files or network sources.
window.DawnSound = (() => {
  let context, master, sea, enabled = false;
  function start() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
      const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
      const channel = buffer.getChannelData(0);
      let seed = 11741, smooth = 0;
      for (let i = 0; i < channel.length; i++) {
        seed = (seed * 16807) % 2147483647;
        smooth = (smooth + ((seed / 2147483647) * 2 - 1) * .035) / 1.035;
        channel[i] = smooth * (0.4 + 0.3 * Math.sin(i / context.sampleRate * 1.3));
      }
      sea = context.createBufferSource();
      sea.buffer = buffer;
      sea.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 430;
      const gain = context.createGain();
      gain.gain.value = 0.28;
      sea.connect(filter).connect(gain).connect(master);
      sea.start();
    }
    return true;
  }
  function tone(frequency, delay, duration, strength = .18, type = 'sine') {
    if (!enabled || !context) return;
    const time = context.currentTime + delay;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(strength, time + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(time);
    oscillator.stop(time + duration + .02);
  }
  return {
    toggle() {
      try {
        if (!start()) return false;
        enabled = !enabled;
        if (enabled) context.resume(); else context.suspend();
        return enabled;
      } catch (_) { return false; }
    },
    play(kind) {
      if (kind === 'bell') { tone(392, 0, 2, .3); tone(784, .008, 1.2, .09); tone(1108, .01, .7, .04); }
      else if (kind === 'success') { [293.66, 369.99, 440, 587.33].forEach((n, i) => tone(n, i * .12, .85, .2)); }
      else if (kind === 'ending') { [196, 293.66, 392, 493.88, 587.33, 784].forEach((n, i) => tone(n, i * .35, 3, .2)); }
      else if (kind === 'turn') { tone(130.81, 0, .15, .1, 'triangle'); tone(196, .04, .13, .08); }
      else if (kind === 'ember') { tone(174.61, 0, .9, .14); tone(261.63, .15, 1.2, .1); }
      else tone(440, 0, .08, .07);
    },
    get active() { return enabled; }
  };
})();
