/* STRAORDINARI — suoni sintetizzati (nessun file esterno). */
(function (root) {
'use strict';
let ac = null, master = null, on = true, noiseBuf = null, hum = null;
function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = on ? 0.7 : 0;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
  master.connect(comp); comp.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = i % 2 ? w : b * 3.5; }
  startHum();
}
function now() { return ac.currentTime; }
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function tone(type, f, t, dur, vol, f2) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, 0.005, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, vol, type, freq, q, f2) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq || 1200, t); f.Q.value = q || 1;
  if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ac.createGain(); env(g, t, 0.01, vol, dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function startHum() {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
  const g = ac.createGain(); g.gain.value = 0.05;
  const o = ac.createOscillator(); o.frequency.value = 50; const og = ac.createGain(); og.gain.value = 0.012; o.connect(og); og.connect(master); o.start();
  s.connect(f); f.connect(g); g.connect(master); s.start(); hum = g;
}
let combo = 0, lastTap = 0;
const S = {
  init,
  set(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 0.7 : 0, now(), 0.05); },
  tap(art) {
    if (!ac || !on) return; const t = now();
    combo = (t - lastTap < 0.35) ? Math.min(combo + 1, 24) : 0; lastTap = t;
    const up = Math.pow(2, combo / 24);
    if (art === 'copier') { noise(t, 0.09, 0.35, 'bandpass', 2400 * up, 2); tone('square', 180 * up, t, 0.04, 0.08); }
    else if (art === 'stamp') { tone('sine', 140, t, 0.16, 0.6, 50); noise(t, 0.05, 0.3, 'lowpass', 900); }
    else if (art === 'desks' || art === 'office') { tone('triangle', 520 * up, t, 0.07, 0.25); tone('triangle', 780 * up, t + 0.03, 0.06, 0.15); }
    else if (art.startsWith('tower') || art.startsWith('city')) { tone('square', 110 * up, t, 0.08, 0.15, 70); noise(t, 0.06, 0.25, 'bandpass', 600, 3); }
    else { tone('sine', 660 * up, t, 0.18, 0.22, 990 * up); tone('triangle', 330 * up, t, 0.12, 0.1); }
  },
  buy() { if (!ac || !on) return; const t = now(); tone('square', 660, t, 0.06, 0.12); tone('square', 990, t + 0.05, 0.08, 0.12); noise(t, 0.03, 0.15, 'highpass', 5000); },
  no() { if (!ac || !on) return; tone('square', 140, now(), 0.08, 0.1, 110); },
  upg() { if (!ac || !on) return; const t = now(); [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, t + i * 0.06, 0.18, 0.18)); },
  mail() { if (!ac || !on) return; const t = now(); tone('sine', 1318, t, 0.25, 0.2); tone('sine', 988, t + 0.14, 0.35, 0.2); },
  exploit() { if (!ac || !on) return; const t = now();
    for (let i = 0; i < 10; i++) tone('square', 200 + Math.random() * 1400, t + i * 0.035, 0.04, 0.12);
    tone('sawtooth', 80, t + 0.35, 1.3, 0.25, 1600); noise(t + 0.35, 1.2, 0.25, 'bandpass', 300, 2, 6000); },
  riser(d) { if (!ac || !on) return; const t = now(); tone('sawtooth', 60, t, d, 0.22, 2400); tone('sawtooth', 61.5, t, d, 0.18, 2380); noise(t, d, 0.3, 'bandpass', 200, 1.5, 8000); },
  crash() { if (!ac || !on) return; const t = now(); noise(t, 1.4, 0.9, 'lowpass', 6000, 0.7, 120); tone('sine', 90, t, 1.2, 0.8, 30);
    for (let i = 0; i < 14; i++) tone('square', 100 + Math.random() * 3000, t + Math.random() * 0.6, 0.05, 0.12); },
  fanfare() { if (!ac || !on) return; const t = now();
    [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.38]].forEach(([f, d]) => { tone('square', f, t + d, 0.3, 0.12); tone('triangle', f / 2, t + d, 0.4, 0.15); });
    [523, 659, 784, 1046].forEach(f => tone('sawtooth', f, t + 0.55, 1.2, 0.07)); },
  crit() { if (!ac || !on) return; const t = now(); tone('square', 880, t, 0.08, 0.18); tone('square', 1320, t + 0.06, 0.12, 0.18); tone('sine', 220, t, 0.25, 0.4, 60); noise(t, 0.12, 0.3, 'highpass', 4000); },
  gold() { if (!ac || !on) return; const t = now(); [784, 988, 1175, 1568, 1976].forEach((f, i) => { tone('triangle', f, t + i * 0.05, 0.3, 0.16); tone('sine', f * 2, t + i * 0.05, 0.2, 0.05); }); },
  milestone() { if (!ac || !on) return; const t = now(); [523, 784, 1046].forEach((f, i) => tone('square', f, t + i * 0.08, 0.16, 0.13)); tone('sawtooth', 1046, t + 0.25, 0.5, 0.06); noise(t + 0.25, 0.3, 0.12, 'highpass', 6000); },
  click() { if (!ac || !on) return; tone('square', 1200, now(), 0.02, 0.06); }
};
root.SND = S;
})(this);
