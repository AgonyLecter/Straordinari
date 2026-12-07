/* STRAORDINARI — illustrazioni disegnate in codice.
   Ogni "eroe" riceve (ctx, x, y, s, t, k, p, acc): centro, misura, tempo, impulso del tocco (0..1), progresso del livello (0..1), colore.
   Restituisce il punto da cui escono le particelle. */
(function (root) {
'use strict';
const TAU = Math.PI * 2;
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function seeded(n) { let s = n * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const ease = k => 1 - Math.pow(1 - k, 3);
function outl(c, s) { c.lineWidth = Math.max(1.5, s * 0.012); c.strokeStyle = '#000'; c.lineJoin = 'round'; c.stroke(); }
function shadow(c, x, y, w, h) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); }

/* ---------- 1. fotocopiatrice ---------- */
function copier(c, x, y, s, t, k, p, acc) {
  const w = s * 0.86, h = s * 0.5, by = y + s * 0.3;
  shadow(c, x, by + s * 0.01, w * 0.62, s * 0.05);
  c.save(); c.translate(x, by); c.scale(1 + k * 0.025, 1 - k * 0.045);
  // vassoio di uscita + risma che cresce
  const stack = s * (0.015 + p * 0.14);
  c.fillStyle = '#5b5f72'; rr(c, -w / 2 - s * 0.2, -h * 0.58, s * 0.24, s * 0.035, 4); c.fill(); outl(c, s);
  for (let i = 0; i < 7; i++) {
    const hh = stack / 7; c.fillStyle = i % 2 ? '#fffdf6' : '#ece7d8';
    c.fillRect(-w / 2 - s * 0.19 + Math.sin(i * 7) * 2, -h * 0.58 - hh * (i + 1), s * 0.2, hh);
  }
  c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(-w / 2 - s * 0.19, -h * 0.58 - stack, s * 0.2, stack);
  // corpo
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#f1eee4'); g.addColorStop(1, '#bdb7a6');
  c.fillStyle = g; rr(c, -w / 2, -h, w, h, s * 0.05); c.fill(); outl(c, s);
  // cassetti
  c.fillStyle = '#a49d8a'; rr(c, -w / 2 + s * 0.04, -h * 0.5, w - s * 0.08, h * 0.42, s * 0.025); c.fill(); outl(c, s * 0.7);
  for (let i = 0; i < 2; i++) {
    const yy = -h * 0.46 + i * h * 0.2; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-w / 2 + s * 0.06, yy + h * 0.18); c.lineTo(w / 2 - s * 0.06, yy + h * 0.18); c.stroke();
    c.fillStyle = '#2a2c38'; rr(c, -s * 0.07, yy + h * 0.06, s * 0.14, s * 0.022, 4); c.fill();
  }
  // pannello comandi
  c.fillStyle = '#2a2c38'; rr(c, w * 0.12, -h * 0.9, w * 0.32, h * 0.26, s * 0.02); c.fill(); outl(c, s * 0.7);
  c.fillStyle = acc; c.globalAlpha = 0.85; rr(c, w * 0.15, -h * 0.86, w * 0.15, h * 0.12, 3); c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { c.fillStyle = (Math.floor(t * 3 + i) % 3 === 0) ? '#5dff9a' : '#444'; c.beginPath(); c.arc(w * 0.35 + i * s * 0.025, -h * 0.8, s * 0.008, 0, TAU); c.fill(); }
  c.fillStyle = '#2a2c38'; c.font = `bold ${s * 0.032}px "Space Mono"`; c.textAlign = 'left'; c.fillText('COPYMAX 3000', -w / 2 + s * 0.05, -h * 0.58);
  // coperchio + vetro con luce di scansione
  c.fillStyle = '#353849'; rr(c, -w * 0.48, -h - s * 0.075, w * 0.96, s * 0.085, s * 0.025); c.fill(); outl(c, s);
  if (k > 0.02) {
    const lx = -w * 0.44 + (1 - k) * w * 0.86;
    c.save(); c.shadowColor = '#7dffb0'; c.shadowBlur = 30 * k; c.fillStyle = `rgba(150,255,190,${k})`;
    c.fillRect(lx, -h - s * 0.01, s * 0.05, s * 0.02); c.restore();
    c.fillStyle = `rgba(125,255,176,${k * 0.25})`; c.fillRect(-w / 2, -h - s * 0.02, w, h * 0.5);
  }
  c.restore();
  return { x: x - w / 2 - s * 0.08, y: by - h * 0.58 - stack };
}

/* ---------- 2. scrivania col timbro ---------- */
function stamp(c, x, y, s, t, k, p, acc, extra) {
  const dy = y + s * 0.12;
  // piano scrivania
  const g = c.createLinearGradient(0, dy - s * 0.1, 0, dy + s * 0.32); g.addColorStop(0, '#a26b45'); g.addColorStop(1, '#6e4329');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.36, dy - s * 0.08); c.lineTo(x + s * 0.36, dy - s * 0.08); c.lineTo(x + s * 0.5, dy + s * 0.3); c.lineTo(x - s * 0.5, dy + s * 0.3); c.closePath(); c.fill(); outl(c, s);
  c.fillStyle = '#4d2e1c'; c.fillRect(x - s * 0.5, dy + s * 0.3, s, s * 0.05); c.strokeRect(x - s * 0.5, dy + s * 0.3, s, s * 0.05);
  // pile di pratiche ai lati
  const piles = [[-0.3, 0.1], [0.3, 0.12]];
  piles.forEach(([px, py], j) => {
    const n = 3 + Math.floor(p * 9) - j;
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff9e6' : '#e9e1c8'; c.fillRect(x + px * s - s * 0.08 + Math.sin(i * 3 + j) * 2, dy + py * s - i * s * 0.012, s * 0.16, s * 0.012); }
    c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(x + px * s - s * 0.08, dy + py * s - n * s * 0.012 + s * 0.012, s * 0.16, n * s * 0.012);
  });
  // foglio centrale
  c.save(); c.translate(x, dy + s * 0.1); c.rotate(-0.04);
  c.fillStyle = '#fffdf4'; c.fillRect(-s * 0.15, -s * 0.1, s * 0.3, s * 0.2); c.lineWidth = 2; c.strokeStyle = '#000'; c.strokeRect(-s * 0.15, -s * 0.1, s * 0.3, s * 0.2);
  c.strokeStyle = '#bbb'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-s * 0.12, -s * 0.07 + i * s * 0.03); c.lineTo(s * 0.06 - (i % 2) * s * 0.04, -s * 0.07 + i * s * 0.03); c.stroke(); }
  const marks = Math.min(4, (extra && extra.marks) || 0);
  for (let i = 0; i < marks; i++) {
    c.save(); c.translate(s * 0.05 - i * s * 0.03, s * 0.03 - i * s * 0.015); c.rotate(-0.3 + i * 0.25); c.globalAlpha = 0.85;
    c.strokeStyle = '#e0233a'; c.lineWidth = s * 0.008; rr(c, -s * 0.06, -s * 0.025, s * 0.12, s * 0.05, s * 0.01); c.stroke();
    c.fillStyle = '#e0233a'; c.font = `900 ${s * 0.03}px "Archivo Black"`; c.textAlign = 'center'; c.fillText('OK', 0, s * 0.011); c.restore();
  }
  c.restore();
  // timbro
  const up = -s * 0.36, down = -s * 0.02, kk = ease(k);
  const sy = dy + up + (down - up) * kk;
  shadow(c, x, dy + s * 0.12, s * (0.07 + kk * 0.03), s * 0.02);
  c.fillStyle = '#26262e'; rr(c, x - s * 0.08, sy + s * 0.04, s * 0.16, s * 0.05, 4); c.fill(); outl(c, s);
  c.fillStyle = '#e0233a'; c.fillRect(x - s * 0.075, sy + s * 0.088, s * 0.15, s * 0.01);
  c.fillStyle = '#c9a36a'; rr(c, x - s * 0.025, sy - s * 0.09, s * 0.05, s * 0.14, 5); c.fill(); outl(c, s);
  const kg = c.createRadialGradient(x - s * 0.02, sy - s * 0.12, 2, x, sy - s * 0.1, s * 0.07); kg.addColorStop(0, '#ff6b7d'); kg.addColorStop(1, '#b3122a');
  c.fillStyle = kg; c.beginPath(); c.arc(x, sy - s * 0.1, s * 0.065, 0, TAU); c.fill(); outl(c, s);
  return { x: x, y: dy + s * 0.05 };
}

/* ---------- 3/4. scrivanie dall'alto / uffici ---------- */
function deskCell(c, x, y, w, t, i, acc) {
  c.fillStyle = '#c7925f'; rr(c, x, y, w, w * 0.55, w * 0.06); c.fill(); c.strokeStyle = '#000'; c.lineWidth = Math.max(1, w * 0.04); c.stroke();
  const on = Math.sin(t * 2 + i * 1.7) > -0.6;
  c.fillStyle = '#1b1c26'; c.fillRect(x + w * 0.3, y + w * 0.06, w * 0.4, w * 0.16);
  c.fillStyle = on ? acc : '#333a55'; c.fillRect(x + w * 0.33, y + w * 0.08, w * 0.34, w * 0.11);
  c.fillStyle = '#2c2e3c'; c.beginPath(); c.arc(x + w * 0.5, y + w * 0.78, w * 0.16, 0, TAU); c.fill();
  const skins = ['#f1c7a1', '#c98d63', '#8a5a3c', '#ffdcb8'];
  c.fillStyle = skins[i % 4]; c.beginPath(); c.arc(x + w * 0.5, y + w * 0.7 + Math.sin(t * 6 + i) * w * 0.02, w * 0.11, 0, TAU); c.fill(); c.lineWidth = Math.max(1, w * 0.03); c.stroke();
}
function desks(c, x, y, s, t, k, p, acc, extra) {
  const N = 2 + Math.floor(p * 5), sz = s * 0.84, cell = sz / N;
  c.save(); c.translate(x, y + s * 0.02); c.scale(1 - k * 0.03, 1 - k * 0.03);
  c.fillStyle = '#d9d4c5'; rr(c, -sz / 2 - 8, -sz / 2 - 8, sz + 16, sz + 16, 16); c.fill(); outl(c, s);
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1; for (let i = 0; i <= N * 2; i++) { c.beginPath(); c.moveTo(-sz / 2 + i * cell / 2, -sz / 2); c.lineTo(-sz / 2 + i * cell / 2, sz / 2); c.stroke(); }
  let i = 0; for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) deskCell(c, -sz / 2 + q * cell + cell * 0.12, -sz / 2 + r * cell + cell * 0.12, cell * 0.76, t, i++, acc);
  if (k > 0.02) { c.strokeStyle = acc; c.globalAlpha = k; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, (1 - k) * sz * 0.7 + 10, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  c.restore();
  return { x, y };
}
function office(c, x, y, s, t, k, p, acc) {
  const R = 2 + (p > 0.5 ? 1 : 0), sz = s * 0.86, cell = sz / R;
  c.save(); c.translate(x, y + s * 0.02); c.scale(1 - k * 0.03, 1 - k * 0.03);
  c.fillStyle = '#e6e1d3'; rr(c, -sz / 2 - 6, -sz / 2 - 6, sz + 12, sz + 12, 12); c.fill(); outl(c, s);
  let n = 0;
  for (let r = 0; r < R; r++) for (let q = 0; q < R; q++) {
    const ox = -sz / 2 + q * cell, oy = -sz / 2 + r * cell, lit = (r * R + q) / (R * R) <= p + 0.25;
    c.fillStyle = lit ? '#f5f1e6' : '#bfb9a8'; c.fillRect(ox + 4, oy + 4, cell - 8, cell - 8);
    if (lit) { const M = 2 + Math.floor(p * 2), cw = (cell - 14) / M; for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) deskCell(c, ox + 7 + b * cw + cw * 0.1, oy + 7 + a * cw + cw * 0.12, cw * 0.8, t, n++, acc); }
    c.strokeStyle = '#000'; c.lineWidth = Math.max(3, s * 0.014); c.strokeRect(ox + 4, oy + 4, cell - 8, cell - 8);
    c.fillStyle = '#e6e1d3'; c.fillRect(ox + cell / 2 - cell * 0.1, oy + cell - 8, cell * 0.2, 8);
  }
  if (k > 0.02) { c.strokeStyle = acc; c.globalAlpha = k; c.lineWidth = 6; c.strokeRect(-sz / 2 - 6 - (1 - k) * 30, -sz / 2 - 6 - (1 - k) * 30, sz + 12 + (1 - k) * 60, sz + 12 + (1 - k) * 60); c.globalAlpha = 1; }
  c.restore();
  return { x, y };
}

/* ---------- 5/6. grattacieli ---------- */
function building(c, x, by, w, h, floors, cols, lit, t, acc, seed, crane) {
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#3b4466'); g.addColorStop(1, '#262c45');
  c.fillStyle = g; c.fillRect(x, by - h, w, h); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(x, by - h, w, h);
  const fh = h / floors, cw = w / cols, R = seeded(seed);
  for (let f = 0; f < floors; f++) for (let q = 0; q < cols; q++) {
    const on = f / floors < lit && R() > 0.18;
    c.fillStyle = on ? (R() > 0.85 ? '#ffffff' : acc) : '#1a1e33';
    c.fillRect(x + q * cw + cw * 0.22, by - (f + 1) * fh + fh * 0.22, cw * 0.56, fh * 0.56);
  }
  if (crane) {
    const top = by - h; c.strokeStyle = '#ffcc33'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + w * 0.7, top); c.lineTo(x + w * 0.7, top - h * 0.18); c.lineTo(x - w * 0.3, top - h * 0.18); c.moveTo(x + w * 0.7, top - h * 0.18); c.lineTo(x + w * 1.0, top - h * 0.18); c.stroke();
    const sw = Math.sin(t * 1.5) * 4; c.beginPath(); c.moveTo(x - w * 0.1, top - h * 0.18); c.lineTo(x - w * 0.1 + sw, top - h * 0.07); c.stroke();
    c.fillStyle = '#ffcc33'; c.fillRect(x - w * 0.1 + sw - 6, top - h * 0.07, 12, 8);
    c.fillStyle = Math.floor(t * 2) % 2 ? '#ff3d54' : '#550010'; c.beginPath(); c.arc(x + w * 0.7, top - h * 0.19, 4, 0, TAU); c.fill();
  }
}
function tower(c, x, y, s, t, k, p, acc) {
  const by = y + s * 0.42; shadow(c, x, by, s * 0.32, s * 0.04);
  c.save(); c.translate(x, by); c.scale(1 + k * 0.03, 1 - k * 0.03); c.translate(-x, -by);
  const h = s * (0.5 + p * 0.38);
  building(c, x - s * 0.15, by, s * 0.3, h, Math.round(14 + p * 12), 4, 0.1 + p * 0.9, t, acc, 7, true);
  c.restore();
  return { x, y: by - h };
}
function tower2(c, x, y, s, t, k, p, acc) {
  const by = y + s * 0.42; shadow(c, x, by, s * 0.46, s * 0.05);
  c.save(); c.translate(x, by); c.scale(1 + k * 0.03, 1 - k * 0.03); c.translate(-x, -by);
  const hs = [0.5, 0.82, 0.62, 0.42];
  [[-0.42, 0.18, 0], [-0.22, 0.2, 1], [0.0, 0.22, 2], [0.24, 0.18, 3]].forEach(([dx, w, i]) => {
    building(c, x + dx * s, by, w * s, s * hs[i] * (0.6 + p * 0.45), 12 + i * 3, 3, Math.min(1, p * 1.3 - i * 0.12 + 0.2), t, acc, 11 + i, i === 1);
  });
  c.restore();
  return { x, y: by - s * 0.6 };
}

/* ---------- 7/8. città ---------- */
function city(c, x, y, s, t, k, p, acc, extra) {
  const w = s * 1.0, by = y + s * 0.36, two = extra && extra.two;
  c.save(); c.beginPath(); rr(c, x - w / 2, y - s * 0.44, w, s * 0.86, s * 0.06); c.clip();
  const g = c.createLinearGradient(0, y - s * 0.44, 0, by); g.addColorStop(0, '#0b0d22'); g.addColorStop(1, two ? '#47215e' : '#1f3a66');
  c.fillStyle = g; c.fillRect(x - w / 2, y - s * 0.44, w, s * 0.86);
  const R = seeded(3); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`; c.fillRect(x - w / 2 + R() * w, y - s * 0.44 + R() * s * 0.4, 2, 2); }
  c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(x + w * 0.3, y - s * 0.26, s * 0.06, 0, TAU); c.fill();
  c.fillStyle = two ? '#47215e' : '#1f3a66'; c.beginPath(); c.arc(x + w * 0.33, y - s * 0.28, s * 0.05, 0, TAU); c.fill();
  const rows = two ? 2 : 1;
  for (let rw = rows - 1; rw >= 0; rw--) {
    const R2 = seeded(20 + rw), n = 9 + Math.floor(p * 8) + rw * 4; let xx = x - w / 2;
    while (xx < x + w / 2) {
      const bw = s * (0.05 + R2() * 0.07), bh = s * (0.12 + R2() * (0.25 + p * 0.25)) * (rw ? 1.25 : 1);
      c.fillStyle = rw ? '#151a33' : '#232a4a'; c.fillRect(xx, by - bh, bw, bh + 2); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(xx, by - bh, bw, bh + 2);
      if (!rw) for (let wy = by - bh + 5; wy < by - 4; wy += 7) for (let wx = xx + 3; wx < xx + bw - 3; wx += 6) if (R2() < 0.25 + p * 0.6) { c.fillStyle = R2() > 0.9 ? '#fff' : acc; c.fillRect(wx, wy, 3, 3); }
      if (rw && R2() > 0.6) { c.fillStyle = Math.floor(t * 2 + xx) % 2 ? '#ff3d54' : '#300'; c.fillRect(xx + bw / 2 - 2, by - bh - 4, 4, 4); }
      xx += bw + 2; if (n < 0) break;
    }
  }
  c.fillStyle = '#0a0b14'; c.fillRect(x - w / 2, by, w, s * 0.1);
  if (k > 0.02) { c.fillStyle = acc; c.globalAlpha = k * 0.25; c.fillRect(x - w / 2, y - s * 0.44, w, s * 0.86); c.globalAlpha = 1; }
  c.restore();
  c.lineWidth = Math.max(3, s * 0.014); c.strokeStyle = '#000'; rr(c, x - w / 2, y - s * 0.44, w, s * 0.86, s * 0.06); c.stroke();
  return { x, y: by - s * 0.2 };
}

/* ---------- 9. globo ---------- */
const LAND = (() => { const R = seeded(5), a = []; for (let i = 0; i < 46; i++) a.push([R() * TAU, (R() - 0.5) * 2.4, 0.12 + R() * 0.3]); return a; })();
function globe(c, x, y, s, t, k, p, acc) {
  const r = s * 0.36 * (1 + k * 0.03);
  const ag = c.createRadialGradient(x, y, r * 0.9, x, y, r * 1.35); ag.addColorStop(0, 'rgba(90,180,255,.45)'); ag.addColorStop(1, 'rgba(90,180,255,0)');
  c.fillStyle = ag; c.beginPath(); c.arc(x, y, r * 1.35, 0, TAU); c.fill();
  const og = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); og.addColorStop(0, '#4fb6ff'); og.addColorStop(1, '#123a8a');
  c.fillStyle = og; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  const rot = t * 0.25;
  LAND.forEach(([lon, lat, sz], i) => {
    const L = lon + rot, cz = Math.cos(L) * Math.cos(lat * 0.6); if (cz < -0.1) return;
    const px = x + Math.sin(L) * Math.cos(lat * 0.6) * r, py = y + Math.sin(lat * 0.6) * r;
    c.fillStyle = i % 5 === 0 ? '#e9d79a' : '#3fbf6a'; c.globalAlpha = Math.min(1, 0.4 + cz);
    c.beginPath(); c.ellipse(px, py, sz * r * 0.5 * Math.max(0.25, cz), sz * r * 0.42, 0, 0, TAU); c.fill();
    if ((i / LAND.length) < p && cz > 0.2) { c.fillStyle = acc; c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + i); c.beginPath(); c.arc(px, py, Math.max(2, r * 0.02), 0, TAU); c.fill(); }
  });
  c.globalAlpha = 1;
  const sh = c.createLinearGradient(x - r, 0, x + r, 0); sh.addColorStop(0.55, 'rgba(0,0,20,0)'); sh.addColorStop(1, 'rgba(0,0,20,.55)');
  c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = Math.max(3, s * 0.014); c.strokeStyle = '#000'; c.stroke();
  if (k > 0.02) { c.strokeStyle = acc; c.globalAlpha = k; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r + (1 - k) * r * 0.6, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  return { x, y };
}

/* ---------- 10. sistema planetario ---------- */
const PCOL = ['#ff8a5c', '#5cc8ff', '#b07cff', '#7dffa8', '#ffd84a', '#ff5ca8', '#9aa6ff', '#ffffff'];
function planets(c, x, y, s, t, k, p, acc) {
  const n = 2 + Math.floor(p * 6), items = [];
  for (let i = 0; i < n; i++) { const rx = s * (0.14 + i * 0.045), a = t * (0.9 - i * 0.08) + i * 2.1; items.push({ i, rx, a, z: Math.sin(a) }); }
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5;
  items.forEach(o => { c.beginPath(); c.ellipse(x, y, o.rx, o.rx * 0.35, 0, 0, TAU); c.stroke(); });
  const draw = o => { const px = x + Math.cos(o.a) * o.rx, py = y + Math.sin(o.a) * o.rx * 0.35, pr = s * (0.018 + (o.i % 3) * 0.007) * (1 + o.z * 0.15);
    c.fillStyle = PCOL[o.i % PCOL.length]; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = '#000'; c.stroke();
    if (o.i % 3 === 2) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * 0.5, -0.3, 0, TAU); c.stroke(); } };
  items.filter(o => o.z < 0).forEach(draw);
  const sr = s * 0.09 * (1 + k * 0.15);
  const sg = c.createRadialGradient(x, y, 2, x, y, sr * 3); sg.addColorStop(0, 'rgba(255,230,140,1)'); sg.addColorStop(0.3, 'rgba(255,170,60,.6)'); sg.addColorStop(1, 'rgba(255,120,40,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(x, y, sr * 3, 0, TAU); c.fill();
  c.fillStyle = '#fff4c2'; c.beginPath(); c.arc(x, y, sr, 0, TAU); c.fill();
  items.filter(o => o.z >= 0).forEach(draw);
  return { x, y };
}

/* ---------- 11/12+. galassia ---------- */
const GAL = (() => { const R = seeded(9), a = []; for (let i = 0; i < 1100; i++) { const arm = i % 3, r = Math.pow(R(), 0.7); a.push([r, arm * TAU / 3 + r * 5.2 + (R() - 0.5) * 0.7 * (1 - r * 0.5), R()]); } return a; })();
function galaxy(c, x, y, s, t, k, p, acc, extra) {
  const R = s * 0.46 * (1 + k * 0.04), rot = t * 0.12, two = extra && extra.two;
  const cg = c.createRadialGradient(x, y, 1, x, y, R * 0.5); cg.addColorStop(0, 'rgba(255,245,220,.95)'); cg.addColorStop(0.25, two ? 'rgba(255,90,150,.35)' : 'rgba(150,140,255,.35)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = cg; c.beginPath(); c.arc(x, y, R * 0.5, 0, TAU); c.fill();
  const lim = Math.floor(GAL.length * (0.35 + p * 0.65));
  for (let i = 0; i < lim; i++) {
    const [r, a, b] = GAL[i], A = a + rot * (1.4 - r);
    const px = x + Math.cos(A) * r * R, py = y + Math.sin(A) * r * R * (two ? 0.75 : 0.55);
    c.fillStyle = b > 0.82 ? '#ffffff' : (b > 0.45 ? acc : (two ? '#ff6fa8' : '#7f8cff'));
    c.globalAlpha = 0.35 + 0.65 * (1 - r) * (0.6 + 0.4 * Math.sin(t * 3 + i));
    const sz = b > 0.95 ? 3 : 1.6; c.fillRect(px, py, sz, sz);
  }
  c.globalAlpha = 1;
  return { x, y };
}

const HEROES = {
  copier, stamp, desks, office, tower, tower2,
  city: (c, x, y, s, t, k, p, a) => city(c, x, y, s, t, k, p, a, {}),
  city2: (c, x, y, s, t, k, p, a) => city(c, x, y, s, t, k, p, a, { two: true }),
  globe, planets,
  galaxy: (c, x, y, s, t, k, p, a) => galaxy(c, x, y, s, t, k, p, a, {}),
  galaxy2: (c, x, y, s, t, k, p, a) => galaxy(c, x, y, s, t, k, p, a, { two: true })
};

/* ---------- particelle ---------- */
const PTYPE = { copier: 'paper', stamp: 'doc', desks: 'desk', office: 'desk', tower: 'win', tower2: 'win', city: 'bld', city2: 'bld', globe: 'dot', planets: 'planet', galaxy: 'star', galaxy2: 'star' };
function drawPart(c, type, sz, acc, hue) {
  switch (type) {
    case 'paper': c.fillStyle = '#fffdf4'; c.fillRect(-sz * 0.7, -sz, sz * 1.4, sz * 2); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(-sz * 0.7, -sz, sz * 1.4, sz * 2);
      c.fillStyle = '#bbb'; c.fillRect(-sz * 0.45, -sz * 0.6, sz * 0.9, 1.5); c.fillRect(-sz * 0.45, -sz * 0.2, sz * 0.7, 1.5); c.fillRect(-sz * 0.45, sz * 0.2, sz * 0.9, 1.5); break;
    case 'doc': c.fillStyle = '#fff9e6'; c.fillRect(-sz * 0.7, -sz, sz * 1.4, sz * 2); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(-sz * 0.7, -sz, sz * 1.4, sz * 2);
      c.strokeStyle = '#e0233a'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, sz * 0.3, sz * 0.45, sz * 0.25, -0.3, 0, TAU); c.stroke(); break;
    case 'desk': c.fillStyle = '#c7925f'; c.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); c.fillStyle = acc; c.fillRect(-sz * 0.4, -sz * 0.45, sz * 0.8, sz * 0.4); break;
    case 'win': c.fillStyle = '#2b3150'; c.fillRect(-sz * 1.4, -sz * 0.5, sz * 2.8, sz); c.fillStyle = acc; for (let i = 0; i < 4; i++) c.fillRect(-sz * 1.25 + i * sz * 0.7, -sz * 0.3, sz * 0.4, sz * 0.6); break;
    case 'bld': c.fillStyle = '#232a4a'; c.fillRect(-sz * 0.5, -sz * 1.4, sz, sz * 2.8); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(-sz * 0.5, -sz * 1.4, sz, sz * 2.8); c.fillStyle = acc; c.fillRect(-sz * 0.25, -sz, sz * 0.18, sz * 0.18); c.fillRect(sz * 0.08, -sz * 0.4, sz * 0.18, sz * 0.18); break;
    case 'dot': c.fillStyle = '#2f7de0'; c.beginPath(); c.arc(0, 0, sz, 0, TAU); c.fill(); c.fillStyle = '#3fbf6a'; c.beginPath(); c.arc(-sz * 0.3, -sz * 0.2, sz * 0.45, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, sz, 0, TAU); c.stroke(); break;
    case 'planet': c.fillStyle = `hsl(${hue},80%,65%)`; c.beginPath(); c.arc(0, 0, sz, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, sz * 1.8, sz * 0.5, -0.3, 0, TAU); c.stroke(); break;
    case 'conf': c.fillStyle = `hsl(${hue},95%,62%)`; c.fillRect(-sz * 0.5, -sz * 0.25, sz, sz * 0.5); break;
    default: c.fillStyle = acc; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? sz * 0.35 : sz * 1.2, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
  }
}

/* omino da ufficio (il personale che riempie la stanza) */
const SKIN = ['#f1c7a1', '#c98d63', '#8a5a3c', '#ffdcb8', '#e0a87e'];
const SHIRT = ['#f3efe4', '#9fc3ff', '#ffffff', '#c9c3b3', '#ffd0d8'];
function person(c, x, y, sc, t, ph, acc, carry, walk, cap) {
  const b = walk ? Math.abs(Math.sin(t * 9 + ph)) * 2.2 * sc : Math.sin(t * 3 + ph) * 0.8 * sc;
  const i = Math.floor(ph * 7) % 5;
  c.save(); c.translate(x, y - b);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, b + 1, 6 * sc, 2 * sc, 0, 0, TAU); c.fill();
  // gambe
  const lg = walk ? Math.sin(t * 9 + ph) * 3 * sc : 0;
  c.strokeStyle = '#1b1c26'; c.lineWidth = 2.6 * sc; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-2 * sc, -6 * sc); c.lineTo(-2 * sc + lg, 0); c.moveTo(2 * sc, -6 * sc); c.lineTo(2 * sc - lg, 0); c.stroke();
  // corpo
  c.fillStyle = SHIRT[i]; rr(c, -5 * sc, -17 * sc, 10 * sc, 12 * sc, 3 * sc); c.fill(); c.lineWidth = 1.4 * sc; c.strokeStyle = '#000'; c.stroke();
  c.fillStyle = acc; c.beginPath(); c.moveTo(0, -16 * sc); c.lineTo(1.6 * sc, -11 * sc); c.lineTo(0, -8 * sc); c.lineTo(-1.6 * sc, -11 * sc); c.closePath(); c.fill();
  // testa
  c.fillStyle = SKIN[(i + 2) % 5]; c.beginPath(); c.arc(0, -21 * sc, 4.4 * sc, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#2a1d14'; c.beginPath(); c.arc(0, -22.5 * sc, 4.4 * sc, Math.PI, TAU); c.fill();
  if (cap) { c.fillStyle = '#ff3d54'; c.beginPath(); c.arc(0, -23 * sc, 4.8 * sc, Math.PI, TAU); c.fill(); c.stroke(); c.fillRect(0, -23.5 * sc, 7 * sc, 1.8 * sc); c.fillStyle = '#fff'; c.font = `bold ${5 * sc}px "Space Mono"`; c.textAlign = 'center'; c.fillText('7', 0, -12 * sc); }
  if (carry) { c.fillStyle = '#fffdf4'; c.fillRect(3 * sc, -19 * sc, 7 * sc, 9 * sc); c.strokeRect(3 * sc, -19 * sc, 7 * sc, 9 * sc); }
  c.restore();
}

/* tazzina d'oro (bonus da acchiappare) */
function golden(c, x, y, sz, t) {
  c.save(); c.translate(x, y);
  c.save(); c.rotate(t * 0.8); c.fillStyle = 'rgba(255,214,90,.22)';
  for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(sz * 1.9, -sz * 0.22); c.lineTo(sz * 1.9, sz * 0.22); c.closePath(); c.fill(); }
  c.restore();
  const g = c.createRadialGradient(0, 0, 2, 0, 0, sz * 1.4); g.addColorStop(0, 'rgba(255,230,120,.7)'); g.addColorStop(1, 'rgba(255,200,60,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, sz * 1.4, 0, TAU); c.fill();
  c.rotate(Math.sin(t * 3) * 0.15);
  const cg = c.createLinearGradient(-sz, 0, sz, 0); cg.addColorStop(0, '#b8860b'); cg.addColorStop(0.45, '#ffe680'); cg.addColorStop(1, '#c48a12');
  c.fillStyle = cg; c.strokeStyle = '#000'; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, sz * 0.62, sz * 0.95, sz * 0.18, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-sz * 0.6, -sz * 0.3); c.lineTo(sz * 0.6, -sz * 0.3); c.lineTo(sz * 0.45, sz * 0.48); c.lineTo(-sz * 0.45, sz * 0.48); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(sz * 0.62, sz * 0.05, sz * 0.22, -1.3, 1.3); c.lineWidth = 4; c.stroke(); c.strokeStyle = '#ffe680'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#3b2412'; c.beginPath(); c.ellipse(0, -sz * 0.3, sz * 0.58, sz * 0.1, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2;
  for (let i = -1; i <= 1; i++) { c.beginPath(); const ox = i * sz * 0.25; c.moveTo(ox, -sz * 0.45); c.quadraticCurveTo(ox + Math.sin(t * 4 + i) * 6, -sz * 0.8, ox, -sz * 1.1); c.stroke(); }
  c.restore();
}

/* miniatura del livello precedente (cache) */
const miniCache = {};
function mini(art, acc, px) {
  const key = art + acc + px; if (miniCache[key]) return miniCache[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = px * 2; const c = cv.getContext('2d'); c.scale(2, 2);
  HEROES[art](c, px / 2, px / 2, px * 0.95, 1.3, 0, 1, acc, {});
  return (miniCache[key] = cv);
}

root.ART = { HEROES, PTYPE, drawPart, mini, rr, seeded, person, golden };
})(this);
