/* 所有音色均由振荡器现场合成，不加载外部声音或采样。 */
window.TideSound = (() => {
  let context;
  let master;
  let enabled = true;
  function wake() {
    if (!enabled) return;
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        master = context.createGain();
        master.gain.value = 0.12;
        master.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { /* 不支持音频的浏览器仍能完整游玩。 */ }
  }
  function note(frequency, delay, duration, kind = 'sine', volume = 0.4) {
    if (!enabled || !context || !master) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = kind;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }
  function play(kind) {
    wake();
    if (kind === 'pick') { note(523.25, 0, .24, 'triangle', .25); note(783.99, .06, .32, 'sine', .2); }
    else if (kind === 'step') { note(100, 0, .09, 'triangle', .15); }
    else if (kind === 'turn') { note(220, 0, .09, 'triangle', .18); note(330, .02, .09, 'triangle', .07); }
    else if (kind === 'warm') { [293.66, 440, 587.33].forEach((f, i) => note(f, i * .13, .7, 'sine', .2)); }
    else if (kind === 'repair') { [261.63, 329.63, 392].forEach((f, i) => note(f, i * .1, .7, 'triangle', .22)); }
    else if (kind === 'bell' || kind === 'ending') {
      const phrase = kind === 'ending' ? [293.66, 440, 587.33, 659.25, 587.33, 880] : [293.66, 440, 587.33];
      phrase.forEach((f, i) => { note(f, i * .35, 1.8, 'sine', .45); note(f * 2.003, i * .35, .75, 'sine', .1); });
    } else if (kind === 'no') note(146.83, 0, .3, 'sine', .13);
    else note(392, 0, .12, 'sine', .12);
  }
  function set(value) {
    enabled = value;
    if (master) master.gain.setTargetAtTime(enabled ? .12 : 0, context.currentTime, .04);
    if (enabled) wake();
  }
  return { wake, play, set };
})();
