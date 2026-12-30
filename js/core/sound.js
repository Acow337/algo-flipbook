/* 可选音效：比较是轻点，交换是拨弦，完成是和弦。默认关闭。 */
(function () {
  'use strict';
  const AF = window.AF;
  let ctx = null;
  const get = () => {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(f, dur, type, vol, delay = 0) {
    const c = get(); if (!c) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const PENTA = [0, 2, 4, 7, 9];
  AF.sound = {
    on: false,
    note(ratio, dur = 0.12) { if (!this.on) return; const i = Math.round(ratio * 14); tone(262 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12), dur, 'triangle', 0.09); },
    play(kind) {
      if (!this.on) return;
      if (kind === 'cmp') tone(520, 0.05, 'sine', 0.05);
      else if (kind === 'swap') { tone(392, 0.12, 'triangle', 0.09); tone(523, 0.14, 'triangle', 0.08, 0.06); }
      else if (kind === 'ok') { tone(523, 0.22, 'triangle', 0.09); tone(659, 0.22, 'triangle', 0.08, 0.08); tone(784, 0.3, 'triangle', 0.08, 0.16); }
      else if (kind === 'bad') tone(170, 0.16, 'sawtooth', 0.04);
      else if (kind === 'key' || kind === 'new') tone(660, 0.1, 'triangle', 0.07);
      else tone(330, 0.03, 'sine', 0.025);
    },
  };
})();
