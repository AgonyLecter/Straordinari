/* STRAORDINARI — gioco: rendering, interfaccia, sequenze. */
(function () {
'use strict';
const E = window.ENG, A = window.ART, S = window.SND;
const NEG = E.NEG;
const $ = id => document.getElementById(id);
const KEY = 'straordinari_v1';

/* ------------------------------------------------------------------ posta */
const WELCOME = [
  ['Ufficio Personale', 'Benvenuto in Totalcorp S.p.A.', 'Il tuo compito è semplice: fotocopiare. Non chiedere cosa. La fotocopiatrice è tua dalle 9 alle ∞.'],
  ['Il Capo', 'Promozione', 'Da oggi sei Impiegato. Ogni pratica che timbri vale un bilione di fogli. Non chiederti come, l\'ha deciso la contabilità.'],
  ['Risorse Umane', 'Nuovo incarico', 'Ora assegni scrivanie. Ogni scrivania contiene tutte le pratiche che hai timbrato finora. Sono un po\' pesanti.'],
  ['Direzione', 'Responsabile', 'Gestirai interi uffici. Ti abbiamo dato un ufficio per gestire gli uffici. È dentro un altro ufficio.'],
  ['Consiglio di Amministrazione', 'Dirigente', 'Ora costruisci piani. Interi piani di uffici, in verticale. Le vertigini sono incluse nel contratto.'],
  ['Il Comune', 'Licenza edilizia', 'Le sue sedi hanno coperto tre quartieri. Il quarto ha chiesto di essere assunto.'],
  ['Borsa di Milano', 'Quotazione', 'Le sue aziende sono quotate. Il titolo sale anche quando il mercato è chiuso.'],
  ['Notaio', 'Presidente', 'Holding di holding di holding. Il notaio ha finito l\'inchiostro. Anche quello di riserva.'],
  ['Assemblea delle Nazioni', 'Benvenuto, Ministro', 'Ora governa nazioni. Ogni nazione è un\'intera economia di holding. Si ricordi di timbrare.'],
  ['Agenzia Spaziale', 'Promozione orbitale', 'La Terra le stava stretta. Le abbiamo preparato una scrivania in orbita. Il caffè galleggia.'],
  ['Il Cosmo', 'Imperatore', 'Le galassie ora sono reparti. La Via Lattea è l\'ufficio fotocopie. Ci sono ancora i tuoi fogli dentro.'],
  ['???', 'Contratto finale', 'Ora crei universi. È l\'ultimo gradino. O almeno, è quello che c\'era scritto sul primo foglio.']
];
const MID = [
  ['Il Capo', 'Ottimo lavoro', 'Ho visto i numeri. Non li capisco, ma sono tanti. Continua così. Non ti aumento lo stipendio.'],
  ['Collega Fabrizio', 'Pranzo?', 'Andiamo a pranzo? Ah no, sei troppo produttivo. Lascia stare, ti porto un tramezzino.'],
  ['Facility', 'Spazio', 'Abbiamo finito le stanze. Abbiamo iniziato a mettere scrivanie sopra le scrivanie.'],
  ['Ufficio Acquisti', 'Graffette', 'Abbiamo ordinato graffette per 10^40 pratiche. Il fornitore ha chiesto se siamo un pianeta.'],
  ['Il tuo ex capo', 'Una domanda', 'Scusa, posso chiederti un giorno di ferie? Ora sei tu il mio capo. Anche del mio capo.'],
  ['Ufficio Stampa', 'Intervista', 'Un giornale vuole sapere quante persone lavorano per lei. Abbiamo risposto: sì.'],
  ['Antitrust', 'Gentile monopolio', 'Le scriviamo per contestarle... ah, ci ha comprato. Ritiriamo tutto.'],
  ['Banca Centrale', 'Moneta', 'Abbiamo esaurito i numeri sulle banconote. Possiamo stampare i suoi?'],
  ['Il Popolo', 'Petizione', 'Chiediamo il venerdì libero. Anche solo uno. In tutta la storia.'],
  ['Colonia 7', 'Problema', 'Qui un giorno dura 900 ore. Gli straordinari sono ancora più straordinari.'],
  ['Buco Nero', 'Reclamo', 'Ho inghiottito tre reparti. Volevo solo una pausa.'],
  ['Stagista #7', 'Ciao', 'Ti ricordi di me? Sono ancora qui. Sono diventato un universo. La carta è finita anche qui.']
];
const welcomeOf = L => WELCOME[L - 1] || ['Te stesso', 'Sopra', 'Pensavi fosse finita. Non finisce. Da qui si può solo salire.'];
const midOf = L => MID[L - 1] || ['Ufficio Centrale', 'Nota', 'Il numero ha smesso di avere un nome. Abbiamo dato un nome al nome.'];

/* ------------------------------------------------------------------ stato */
let G, started = false, phase = 'intro', dirty = true;
function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1 && j.s) return j; } catch (e) { }
  return null;
}
let wiping = false;
function save() { if (wiping) return; try { G.last = Date.now(); localStorage.setItem(KEY, JSON.stringify(G, (k, v) => (v === -Infinity ? '__neg' : v))); } catch (e) { } }
function revive(o) { if (o && typeof o === 'object') for (const k in o) { if (o[k] === '__neg') o[k] = NEG; else revive(o[k]); } return o; }
G = revive(load());
let fresh = false;
let combo = 0, comboIdle = 9, numBump = 0, dispL = NEG, gold = null, goldNext = 35;
const rings = [], flies = [], buffs = { prod: { until: 0, mul: 1 }, tap: { until: 0, mul: 1 } };
if (!G) { G = E.newGame(); fresh = true; addMail(welcomeOf(1), 'w1'); }
G.fx = { prod: 0, tap: 0, combo: 0 };
E.migrate(G);
const plv = id => E.plv(G, id), cmax = () => 3 + plv('combo');

function addMail(m, id, silent) {
  if (id && G.s.mail.some(x => x.id === id)) return;
  G.s.mail.unshift({ id, from: m[0], title: m[1], body: m[2], read: false, at: Date.now() });
  if (!silent && started) { S.mail(); vib(25); toast('Nuova mail: ' + m[1]); }
  dirty = true;
}

/* ------------------------------------------------------------------ canvas */
const bg = $('bg'), fx = $('fx'), bc = bg.getContext('2d'), fc = fx.getContext('2d');
let W = 0, H = 0, DPR = 1, stageR = { x: 0, y: 0, w: 0, h: 0 };
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  for (const cv of [bg, fx]) { cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }
  const r = $('stage').getBoundingClientRect(); stageR = { x: r.left, y: r.top, w: r.width, h: r.height };
}
addEventListener('resize', () => setTimeout(resize, 60));

/* ------------------------------------------------------------------ colori */
let ACC = '#ffd84a';
function applyTheme() {
  const h = E.layerDef(G.L).hue;
  ACC = `hsl(${h},96%,62%)`;
  document.documentElement.style.setProperty('--acc', ACC);
  document.documentElement.style.setProperty('--acc2', `hsl(${(h + 25) % 360},96%,55%)`);
}

/* ------------------------------------------------------------------ utilità */
function vib(p) { if (!G.haptic) return; try { if (window.AndroidBridge) AndroidBridge.vibrate(JSON.stringify(Array.isArray(p) ? p : [p])); else if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
const fmt = E.fmt;

/* ------------------------------------------------------------------ particelle */
const parts = [], pops = [];
let kick = 0, shake = 0, tNow = 0;
function spawn(x, y, n, spread, up) {
  const def = E.layerDef(G.L), type = A.PTYPE[def.art] || 'star';
  for (let i = 0; i < n && parts.length < 700; i++) {
    parts.push({ x, y, vx: (Math.random() - 0.5) * spread, vy: -(up || 260) * (0.5 + Math.random()), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12,
      life: 0, max: 1.2 + Math.random() * 0.8, type, sz: 6 + Math.random() * 6, hue: Math.random() * 360 });
  }
}
function pop(x, y, txt, big) { if (pops.length > 40) pops.shift(); pops.push({ x, y, txt, life: 0, big }); }

/* ------------------------------------------------------------------ eroe */
let heroOut = { x: 0, y: 0 };
function heroGeom() { const s = Math.min(stageR.w * 0.86, stageR.h * 0.92); return { x: stageR.x + stageR.w / 2, y: stageR.y + stageR.h * 0.47, s }; }

function drawBG(t) {
  const c = bc, L = G.L, def = E.layerDef(L), h = def.hue;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${h},28%,11%)`); g.addColorStop(1, `hsl(${(h + 30) % 360},30%,6%)`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save();
  if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  // carta millimetrata
  const gs = 26, off = (t * 8) % gs;
  c.strokeStyle = `hsla(${h},60%,70%,.06)`; c.lineWidth = 1; c.beginPath();
  for (let x = -gs + off; x < W + gs; x += gs) { c.moveTo(x, 0); c.lineTo(x, H); }
  for (let y = -gs + off; y < H + gs; y += gs) { c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
  const hg = heroGeom();
  // il livello precedente, ora piccolo: motivo di sfondo + anello attorno all'eroe
  if (L > 1) {
    const pd = E.layerDef(L - 1), pacc = `hsl(${pd.hue},96%,62%)`, m = A.mini(pd.art, pacc, 64);
    c.globalAlpha = 0.07; const ts = 90, o2 = (t * 6) % ts;
    for (let y = -ts; y < H + ts; y += ts) for (let x = -ts; x < W + ts; x += ts) c.drawImage(m, x + o2 + ((y / ts) % 2 ? ts / 2 : 0), y + o2, 56, 56);
    c.globalAlpha = 1;
    const a0 = G.s.gens[0].a, n = Math.max(3, Math.min(14, Math.round(3 + (a0 === NEG ? 0 : a0) * 1.4)));
    for (let i = 0; i < n; i++) {
      const a = t * 0.15 + i * Math.PI * 2 / n, px = hg.x + Math.cos(a) * hg.s * 0.6, py = hg.y + Math.sin(a) * hg.s * 0.46, sc = 0.75 + 0.25 * Math.sin(a);
      c.globalAlpha = 0.28 + 0.25 * sc; const sz = 44 * sc; c.drawImage(m, px - sz / 2, py - sz / 2, sz, sz);
    }
    c.globalAlpha = 1;
  }
  // bagliore dietro all'eroe (pulsa quando la crescita è esponenziale)
  const ex = E.exOn(G), pr = E.progress(G);
  const glow = 0.18 + (ex ? 0.18 + 0.12 * Math.sin(t * 6) : 0) + kick * 0.2;
  const rg = c.createRadialGradient(hg.x, hg.y, 4, hg.x, hg.y, hg.s * 0.7);
  rg.addColorStop(0, `hsla(${h},96%,62%,${glow})`); rg.addColorStop(1, `hsla(${h},96%,62%,0)`);
  c.fillStyle = rg; c.fillRect(hg.x - hg.s, hg.y - hg.s, hg.s * 2, hg.s * 2);
  if (buffs.prod.until > tNow || combo > 0.98) { // raggi di gloria
    c.save(); c.translate(hg.x, hg.y); c.rotate(t * 0.5); c.fillStyle = `hsla(${h},96%,70%,.13)`;
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(hg.s, -hg.s * 0.14); c.lineTo(hg.s, hg.s * 0.14); c.closePath(); c.fill(); }
    c.restore();
  }
  drawHeap(c, pr, def);
  heroOut = A.HEROES[def.art](c, hg.x, hg.y, hg.s, t, kick, pr, ACC, { marks: G.s.taps });
  drawWorkers(c, t, hg);
  c.restore();
  // vignetta
  const vg = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H * 0.45, Math.max(W, H) * 0.8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

/* la carta (o quello che è) che si accumula sul pavimento */
let heapCache = null, heapKey = '';
function drawHeap(c, pr, def) {
  const key = G.L + '|' + Math.round(stageR.w) + 'x' + Math.round(stageR.h);
  if (key !== heapKey) {
    heapKey = key; const R = A.seeded(G.L * 13 + 5); heapCache = [];
    for (let i = 0; i < 110; i++) {
      const side = i % 2, u = Math.pow(R(), 0.8), mw = stageR.w * 0.36, mh = stageR.h * 0.34;
      const x = side ? stageR.x + stageR.w - u * mw : stageR.x + u * mw;
      const lim = mh * Math.pow(1 - u, 1.3) * (0.35 + 0.65 * (i / 110));
      heapCache.push({ x, y: stageR.y + stageR.h + 6 - R() * lim, r: (R() - 0.5) * 2.4, sz: 6 + R() * 5, hue: R() * 360 });
    }
    heapCache.sort((a, b) => a.y - b.y);
  }
  const n = Math.floor(110 * Math.min(1, pr * 1.15)), type = A.PTYPE[def.art] || 'star';
  for (let i = 0; i < heapCache.length; i++) {
    const p = heapCache[i]; if ((i * 7919) % 110 >= n) continue;
    c.save(); c.translate(p.x, p.y); c.rotate(p.r); A.drawPart(c, type, p.sz, ACC, p.hue); c.restore();
  }
}
/* il personale che riempie la stanza */
let crowd = null, crowdKey = '', s7pos = null;
function drawWorkers(c, t, hg) {
  if (G.L > 8) return;
  const n = Math.min(34, G.s.gens[0].b + Math.min(6, G.s.gens[1].b));
  if (!n) return;
  const key = G.L + '|' + Math.round(stageR.w);
  if (key !== crowdKey) { crowdKey = key; const R = A.seeded(G.L * 7 + 1); crowd = []; for (let i = 0; i < 34; i++) crowd.push({ hx: stageR.x + 20 + R() * (stageR.w - 40), yb: 0.66 + R() * 0.2, sp: 0.35 + R() * 0.5, ph: R() * 6.28, tx: (R() - 0.5) * 0.5 }); }
  const sc = G.L <= 2 ? 1.45 : G.L <= 4 ? 1.2 : 1.0, list = [];
  for (let i = 0; i < n; i++) {
    const w = crowd[i], f = (Math.sin(t * w.sp + w.ph) + 1) / 2, tx = hg.x + w.tx * hg.s;
    const x = w.hx + (tx - w.hx) * f * 0.55, vel = Math.cos(t * w.sp + w.ph);
    list.push({ x, y: stageR.y + stageR.h * w.yb, walk: Math.abs(vel) > 0.25, carry: vel > 0, ph: w.ph, dir: (tx - w.hx) * vel });
  }
  s7pos = null;
  if (n >= 7 && G.L <= 2) { list[6].cap = true; s7pos = { x: list[6].x, y: list[6].y - 16 * sc }; }
  list.sort((a, b) => a.y - b.y).forEach(p => {
    c.save(); c.translate(p.x, 0); if (p.dir < 0) c.scale(-1, 1);
    A.person(c, 0, p.y, sc * (0.85 + (p.y - stageR.y) / stageR.h * 0.25), t, p.ph, ACC, p.carry, p.walk, p.cap); c.restore();
  });
}

let cracks = null, crackK = 0, flash = 0, snap = null, snapK = -1;
function makeCracks() {
  cracks = []; const cx = W / 2, cy = H * 0.42;
  for (let i = 0; i < 11; i++) {
    let a = i / 11 * Math.PI * 2 + Math.random() * 0.4, x = cx, y = cy; const pts = [[x, y]];
    for (let j = 0; j < 14; j++) { a += (Math.random() - 0.5) * 0.8; const l = 18 + Math.random() * 40; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
    cracks.push(pts);
  }
}
function drawFX(dt) {
  const c = fc; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
  c.save(); if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
    p.vy += 620 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, (p.max - p.life) * 3);
    A.drawPart(c, p.type, p.sz, ACC, p.hue); c.restore();
  }
  c.globalAlpha = 1; c.textAlign = 'center';
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.life += dt; if (p.life > 1) { pops.splice(i, 1); continue; }
    const y = p.y - p.life * 70, a = 1 - p.life;
    c.font = `${p.big ? 30 : 20}px "Archivo Black"`; c.globalAlpha = a; c.lineWidth = 5; c.strokeStyle = '#000'; c.strokeText(p.txt, p.x, y); c.fillStyle = p.big ? '#fff' : ACC; c.fillText(p.txt, p.x, y);
  }
  c.globalAlpha = 1;
  if (cracks && crackK > 0) {
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.shadowColor = '#000'; c.shadowBlur = 6;
    cracks.forEach(pts => { const n = Math.floor(pts.length * Math.min(1, crackK)); c.beginPath(); for (let j = 0; j < n; j++) j ? c.lineTo(pts[j][0], pts[j][1]) : c.moveTo(pts[j][0], pts[j][1]); c.stroke(); });
    c.shadowBlur = 0;
  }
  c.restore();
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.life += dt * (r.big ? 1.6 : 2.6); if (r.life > 1) { rings.splice(i, 1); continue; }
    c.strokeStyle = r.big ? '#fff' : ACC; c.globalAlpha = 1 - r.life; c.lineWidth = (r.big ? 7 : 4) * (1 - r.life) + 1;
    c.beginPath(); c.arc(r.x, r.y, 10 + r.life * (r.big ? 140 : 60), 0, Math.PI * 2); c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.t += dt; if (f.t < 0) continue; const k = f.t / f.dur;
    if (k >= 1) { flies.splice(i, 1); kick = Math.max(kick, 0.7); spawn(heroOut.x, heroOut.y, 1, 300, 250); continue; }
    const tx = heroOut.x, ty = heroOut.y, mx = (f.x0 + tx) / 2 + (f.x0 > tx ? 60 : -60), my = Math.min(f.y0, ty) - 120;
    const x = (1 - k) * (1 - k) * f.x0 + 2 * (1 - k) * k * mx + k * k * tx, y = (1 - k) * (1 - k) * f.y0 + 2 * (1 - k) * k * my + k * k * ty;
    c.fillStyle = ACC; c.strokeStyle = '#000'; c.lineWidth = 2; c.save(); c.translate(x, y); c.rotate(k * 8); c.fillRect(-6, -6, 12, 12); c.strokeRect(-6, -6, 12, 12); c.restore();
  }
  if (gold) { if (gold.plat) { c.save(); c.filter = 'saturate(0) brightness(1.5)'; } A.golden(c, gold.x, gold.y, 26, tNow); if (gold.plat) c.restore(); }
  if (snap && snapK >= 0) { // lo schermo di prima che si rimpicciolisce e diventa una tessera
    const k = Math.min(1, snapK), e = 1 - Math.pow(1 - k, 3), sc = 1 - e * 0.9, hg = heroGeom();
    const cx = W / 2 + (hg.x - W / 2) * e, cy = H / 2 + (hg.y - H / 2) * e;
    c.save(); c.translate(cx, cy); c.rotate(e * 0.25); c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    const w = W * sc, h = H * sc; c.fillStyle = '#fff'; c.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12 + 18 * e);
    c.drawImage(snap, -w / 2, -h / 2, w, h); c.restore();
  }
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(1, flash)})`; c.fillRect(0, 0, W, H); }
}

/* ------------------------------------------------------------------ tocco */
function doTap(x, y) {
  if (phase !== 'play') return;
  S.init();
  if (gold && Math.hypot(x - gold.x, y - gold.y) < 46) { collectGold(); return; }
  if (s7pos && Math.hypot(x - s7pos.x, y - s7pos.y) < 22) { stagista7(); }
  const art = E.layerDef(G.L).art, hgm = heroGeom();
  if ((art === 'city' || art === 'city2') && Math.hypot(x - (hgm.x + hgm.s * 0.3), y - (hgm.y - hgm.s * 0.26)) < hgm.s * 0.08) { unlock('moon'); toast('La luna ti ha fatto l\'occhiolino. Anche lei vuole un contratto.'); }
  combo = Math.min(1, combo + 0.065); comboIdle = 0; G.fx.combo = Math.log10(1 + cmax() * combo);
  const crit = Math.random() < 0.05 + 0.02 * plv('crit');
  if (crit) G.st.crit++;
  const v = E.tap(G, crit ? Math.log10(10 + 5 * plv('crit')) : 0); kick = crit ? 1.6 : 1; numBump = Math.min(0.4, numBump + (crit ? 0.35 : 0.09));
  S.tap(E.layerDef(G.L).art); if (crit) { S.crit(); vib([15, 25, 40]); shakePulse = 0.35; } else vib(8);
  rings.push({ x, y, life: 0, big: crit });
  spawn(heroOut.x, heroOut.y, (crit ? 10 : 2) + Math.floor(Math.random() * 2), crit ? 520 : 300, crit ? 420 : 280);
  if (crit) pop(x, y - 50, 'GENIALE! ×' + (10 + 5 * plv('crit')), true);
  pop(x + (Math.random() - 0.5) * 30, y - 20, '+' + fmt(v));
  const vb = $('verb'); vb.classList.add('hit'); setTimeout(() => vb.classList.remove('hit'), 70);
  if (G.L === 1 && G.s.taps >= 5) $('hint').classList.add('hide');
}
function collectGold() {
  const g = gold; gold = null; goldNext = tNow + (45 + Math.random() * 55) * (1 - 0.15 * plv('gold')); G.st.gold++;
  const dur = 1 + 0.25 * plv('gold');
  if (g.plat) { buffs.prod = { until: tNow + 7 * dur, mul: 777 }; S.gold(); S.milestone(); vib([60, 40, 60, 40, 200]); confetti(g.x, g.y, 90); pop(g.x, g.y - 30, 'TAZZINA DI PLATINO! ×777', true); toast('Tazzina di platino: produzione ×777 per pochi secondi!'); unlock('plat'); kick = 2; return; }
  S.gold(); vib([30, 40, 30, 40, 80]); kick = 1.4; shakePulse = 0.4;
  rings.push({ x: g.x, y: g.y, life: 0, big: true });
  confetti(g.x, g.y, 40);
  const r = Math.random(); let msg;
  if (r < 0.45) { buffs.prod = { until: tNow + 20 * dur, mul: 7 }; msg = 'CAFFÈ DOPPIO! ×7'; toast('Caffè doppio: tutta la produzione ×7 per 20 secondi'); }
  else if (r < 0.75) { buffs.tap = { until: tNow + 15 * dur, mul: 15 }; msg = 'RIUNIONE ANNULLATA!'; toast('Riunione annullata: ogni tocco vale ×15 per 15 secondi. Tocca!'); }
  else { const gain = E.lsum(E.unitRate(G) + Math.log10(90), E.tapLog(G) + Math.log10(60)); G.s.u = E.lsum(G.s.u, gain); msg = '+' + fmt(gain); toast('Bonus produttività: +' + fmt(gain) + ' ' + E.layerDef(G.L).unit.toLowerCase()); numBump = 0.4; }
  pop(g.x, g.y - 30, msg, true);
}
function confetti(x, y, n) {
  for (let i = 0; i < n && parts.length < 760; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 700, vy: -250 - Math.random() * 500, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, life: 0, max: 1.4 + Math.random(), type: 'conf', sz: 7 + Math.random() * 5, hue: Math.random() * 360 });
}
$('stage').addEventListener('pointerdown', e => { e.preventDefault(); doTap(e.clientX, e.clientY); });

/* ------------------------------------------------------------------ pannello */
let tab = 'staff', mode = 1, rowsKey = '';
const MODES = [1, 10, 'MAX'];
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
  tab = b.dataset.t; document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b)); dirty = true; S.init(); S.click();
  if (tab === 'mail') setTimeout(() => { G.s.mail.forEach(m => (m.read = true)); dirty = true; }, 1200);
}));
$('mode').addEventListener('click', () => { mode = MODES[(MODES.indexOf(mode) + 1) % 3]; $('mode').textContent = mode === 'MAX' ? 'MAX' : '×' + mode; dirty = true; S.init(); S.click(); });

function buyN(k) {
  if (mode === 'MAX') return E.maxBuy(G, k);
  if (mode === 10) return 10;
  return 1;
}
function tryBuy(k) {
  let n = buyN(k); if (n <= 0) n = 1;
  const before = Math.floor(G.s.gens[k].b / 10);
  if (E.buyGen(G, k, n)) {
    S.buy(); vib(12); const r = $('list').querySelector(`[data-g="${k}"]`);
    if (r) { const b = r.getBoundingClientRect(); pop(b.right - 50, b.top, '+' + n, false);
      r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash');
      for (let i = 0; i < Math.min(8, 2 + n); i++) flies.push({ x0: b.right - 50 + (Math.random() - 0.5) * 40, y0: b.top + 20, t: -i * 0.04, dur: 0.45 + Math.random() * 0.15 }); }
    const after = Math.floor(G.s.gens[k].b / 10);
    if (after > before) {
      const nm = E.layerDef(G.L).gens[k]; S.milestone(); vib([20, 40, 60]); const hg = heroGeom();
      confetti(hg.x, hg.y, 34); pop(hg.x, hg.y - hg.s * 0.3, nm.toUpperCase() + ' ×2!', true); toast(after * 10 + ' ' + nm + ': ora rendono ×' + Math.pow(2, after));
    }
    updateRows(); return true;
  }
  S.no(); return false;
}
let holdT = 0;
function holdStart(fn) { fn(); clearInterval(holdT); let i = 0; holdT = setInterval(() => { if (++i > 3) { if (!fn()) clearInterval(holdT); } }, 110); }
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => $('list').addEventListener(ev, () => clearInterval(holdT)));

function structKey() {
  const s = G.s; if (tab === 'staff') return 'st' + G.L + s.gens.map(g => g.b > 0 ? 1 : 0).join('') + s.ex + s.gens.map(g => g.b).join('.');
  if (tab === 'upg') return 'up' + G.L + s.upg.join('') + E.UPG.map((u, i) => s.u >= E.upgCost(G, i) - 2 ? 1 : 0).join('');
  if (tab === 'car') return 'car' + G.tfr + '|' + E.tfrGain(G) + '|' + E.achCount(G) + '|' + JSON.stringify(G.perm) + G.auto + quitArm;
  return 'ml' + G.L + s.mail.length + s.ex + s.mail.filter(m => m.read).length;
}
function buildRows() {
  const L = $('list'), s = G.s, def = E.layerDef(G.L); let h = '';
  if (tab === 'staff') {
    for (let k = 0; k < 4; k++) {
      const vis = k === 0 || s.gens[k - 1].b > 0;
      if (!vis) { h += `<div class="row lock"><div class="ic">?</div><div class="tx"><div class="nm">??? </div><div class="sb">Assumi almeno un ${def.gens[k - 1]}</div></div></div>`; break; }
      h += `<div class="row" data-g="${k}"><div class="ic">${k + 1}</div><div class="tx"><div class="nm">${def.gens[k]}</div><div class="sb" data-sb></div><div class="ms"><i data-ms></i></div></div>
        <button class="buy" data-buy="${k}"><span class="a" data-a></span><span class="c" data-c></span></button></div>`;
    }
    if (s.ex === 'later') h = exRow() + h;
    h += `<div class="mail" style="background:#ffe86b;transform:rotate(-1deg)"><div class="h"><span>NOTA SUL MONITOR</span></div><div class="b">${tip()}</div></div>`;
  } else if (tab === 'upg') {
    E.UPG.forEach((u, i) => {
      const got = s.upg[i], near = s.u >= E.upgCost(G, i) - 2;
      if (!got && !near) { h += `<div class="row lock"><div class="ic">?</div><div class="tx"><div class="nm">Miglioria riservata</div><div class="sb">Serve più ${def.unit.toLowerCase()}</div></div></div>`; return; }
      h += `<div class="row${got ? ' got' : ''}" data-u="${i}"><div class="ic">★</div><div class="tx"><div class="nm">${E.upgName(G.L, i)}</div><div class="sb">${E.upgDesc(i)}</div></div>
        <button class="buy" data-upg="${i}"><span class="a">${got ? 'FATTO' : 'COMPRA'}</span><span class="c" data-c>${got ? '✓' : fmt(E.upgCost(G, i))}</span></button></div>`;
    });
  } else if (tab === 'car') {
    h += carHTML();
  } else {
    if (s.ex === 'later') h += exRow();
    if (!s.mail.length) h += '<div class="empty">Nessuna mail. Strano.</div>';
    s.mail.forEach(m => { h += `<div class="mail${m.read ? '' : ' new'}"><div class="h"><span>${m.from}</span><span>${m.read ? '' : 'NUOVA'}</span></div><div class="t">${m.title}</div><div class="b">${m.body}</div></div>`; });
  }
  L.innerHTML = h;
  L.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); S.init(); const k = +b.dataset.buy; holdStart(() => tryBuy(k)); }));
  L.querySelectorAll('[data-upg]').forEach(b => b.addEventListener('click', () => { S.init(); const i = +b.dataset.upg;
    if (E.buyUpg(G, i)) { S.upg(); vib([15, 40, 15]); toast(E.upgName(G.L, i) + ': ' + E.upgDesc(i)); dirty = true; } else if (!G.s.upg[i]) S.no(); }));
  L.querySelectorAll('[data-perm]').forEach(b => b.addEventListener('click', () => { S.init(); const id = b.dataset.perm;
    if (E.buyPerm(G, id)) { S.upg(); vib([15, 40, 15]); const r = b.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 20); toast(E.PERM.find(x => x.id === id).name + ' → livello ' + plv(id)); save(); dirty = true; } else S.no(); }));
  const qb = L.querySelector('#quitBtn'); if (qb) qb.addEventListener('click', () => { S.init(); doQuit(); });
  const ab = L.querySelector('#autoT'); if (ab) ab.addEventListener('click', () => { G.auto = !G.auto; S.click(); dirty = true; save(); });
  L.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { S.init(); acceptExploit(); }));
  rowsKey = structKey(); updateRows();
}
function tip() {
  const s = G.s, def = E.layerDef(G.L);
  if (G.L === 1 && s.gens[0].b === 0) return 'Tocca la fotocopiatrice. Con 10 fogli assumi il primo stagista: lavorerà anche quando non tocchi.';
  if (G.L === 1 && s.gens[1].b === 0) return 'Ogni ruolo produce quello sotto: i tutor creano stagisti, gli stagisti creano fogli. Ogni 10 assunti di un ruolo, quel ruolo rende il doppio.';
  let k = 0; for (let i = 3; i >= 0; i--) if (s.gens[i].b > 0) { k = i; break; }
  const nx = (Math.floor(s.gens[k].b / 10) + 1) * 10;
  const goal = `<b>OBIETTIVO:</b> ${nx} × ${def.gens[k]} (${s.gens[k].b}/${nx}) → rendono il doppio.<br>`;
  if (s.ex === 'no') return goal + 'Qualcuno in ufficio prima o poi avrà un\'idea strana. Ascoltalo.';
  if (s.ex === 'on') return goal + 'Questo non dovrebbe funzionare. Funziona. Guarda la barra della capienza.';
  return goal + 'Ogni tanto passa una tazzina d\'oro: toccala.';

}
let quitArm = 0;
function carHTML() {
  const g = E.tfrGain(G); let h = '';
  h += `<div class="quit"><div class="from" style="color:#999">LETTERA DI DIMISSIONI</div>
    <div class="big">${G.tfr} TFR</div>
    <p>Licenziati e ricomincia da stagista. Tieni la liquidazione (TFR): ogni punto mai guadagnato dà +10% di produzione per sempre, e si spende nel contratto qui sotto.<br>Totale guadagnato: <b style="color:#fff">${G.tfrTot}</b> · Bonus attuale: <b style="color:#fff">×${fmt(E.bonusLog(G), { frac: 1 })}</b></p>
    <button class="btn ${g > 0 ? 'r' : 'off'}" id="quitBtn">${g > 0 ? (quitArm ? 'SICURO? +' + g + ' TFR' : 'LICENZIATI: +' + g + ' TFR') : 'DISPONIBILE DAL LIVELLO 3'}</button></div>`;
  h += `<div class="sec">CONTRATTO PERMANENTE <small>resta dopo le dimissioni</small></div>`;
  E.PERM.forEach(p => {
    const lv = plv(p.id), mx = lv >= p.max, c = E.permCost(G, p.id);
    h += `<div class="row"><div class="ic" style="background:#000;color:var(--acc)">${lv}</div><div class="tx"><div class="nm">${p.name}</div><div class="sb">${p.desc}</div></div>
      <button class="buy ${mx || G.tfr < c ? 'no' : ''}" data-perm="${p.id}"><span class="a">${mx ? 'MAX' : 'FIRMA'}</span><span class="c">${mx ? '✓' : c + ' TFR'}</span></button></div>`;
  });
  if (plv('auto')) h += `<div class="row"><div class="ic">✎</div><div class="tx"><div class="nm">Segretaria</div><div class="sb">Assume da sola il personale</div></div><button class="tog ${G.auto ? 'on' : ''}" id="autoT" style="flex:0 0 auto"></button></div>`;
  const n = E.achCount(G);
  h += `<div class="sec">ENCOMI ${n}/${ACH.length} <small>+3% produzione l'uno</small></div><div class="medals">`;
  ACH.forEach(a => { const got = G.ach[a.id]; h += `<div class="mdl ${got ? '' : 'no'}"><i>${got ? '★' : (a.sec ? '?' : '☆')}</i>${got || !a.sec ? a.n : '???'}<br><span style="font-weight:400;color:#666">${got || !a.sec ? a.d : 'Segreto'}</span></div>`; });
  return h + '</div>';
}
function exRow() { const e = E.exDef(G); return `<div class="row ex"><div class="ic" style="background:var(--red);color:#fff">!</div><div class="tx"><div class="nm">${e.title}</div><div class="sb">${e.from}: "${e.yes}?"</div></div><button class="buy" data-ex="1" style="background:var(--red);color:#fff"><span class="a">PROVA</span><span class="c">???</span></button></div>`; }
function updateRows() {
  const L = $('list'), s = G.s, def = E.layerDef(G.L);
  if (tab === 'staff') {
    L.querySelectorAll('[data-g]').forEach(r => {
      const k = +r.dataset.g, gg = s.gens[k];
      const rate = gg.a === NEG ? NEG : gg.a + Math.log10(E.RATE[k]) + E.multLog(G, k);
      const tgt = k === 0 ? def.unit.toLowerCase() : def.gens[k - 1];
      r.querySelector('[data-sb]').innerHTML = `<b>${fmt(gg.a)}</b> · +${fmt(rate, { frac: 1 })} ${tgt}/s` + (gg.b ? ` · ×${Math.pow(2, Math.floor(gg.b / 10))}` : '');
      r.querySelector('[data-ms]').style.width = ((gg.b % 10) * 10) + '%';
      let n = buyN(k); const mx = n; if (n <= 0) n = 1;
      const cost = E.genCost(G, k, n), ok = s.u >= cost && mx > 0;
      const b = r.querySelector('.buy'); b.classList.toggle('no', !ok);
      b.querySelector('[data-a]').textContent = 'ASSUMI ×' + n; b.querySelector('[data-c]').textContent = fmt(cost);
    });
  } else if (tab === 'upg') {
    L.querySelectorAll('[data-u]').forEach(r => { const i = +r.dataset.u; if (s.upg[i]) return; r.querySelector('.buy').classList.toggle('no', s.u < E.upgCost(G, i)); });
  }
}

/* ------------------------------------------------------------------ testata */
let lastNum = '';
function updateTop() {
  const s = G.s, def = E.layerDef(G.L), T = E.threshold(G.L);
  $('rate').textContent = '+' + fmt(E.unitRate(G), { frac: 1 }) + ' al secondo';
  $('expo').classList.toggle('hide', !E.exOn(G));
  let bh = ''; if (buffs.prod.until > tNow) bh += `<span class="buff">CAFFÈ ×${buffs.prod.mul} · ${Math.ceil(buffs.prod.until - tNow)}s</span>`;
  if (Date.now() < G.day.until) bh += `<span class="buff" style="background:#9fe8ff">BUONO PASTO ×3 · ${Math.ceil((G.day.until - Date.now()) / 60000)} min</span>`;
  if (buffs.tap.until > tNow) bh += `<span class="buff">TOCCHI ×${buffs.tap.mul} · ${Math.ceil(buffs.tap.until - tNow)}s</span>`;
  if ($('buffs').innerHTML !== bh) $('buffs').innerHTML = bh;
  const p = E.progress(G); $('capfill').style.width = (p * 100).toFixed(1) + '%'; $('cappct').textContent = Math.floor(p * 100) + '%';
  $('cap').classList.toggle('hot', p > 0.85);
  $('tapv').textContent = '+' + fmt(E.tapLog(G));
  $('total').textContent = G.L > 1 ? '= ' + fmt(E.baseLog(G.L) + (s.u === NEG ? 0 : s.u)) + ' fogli in tutto' : '';
  let nu = 0; E.UPG.forEach((u, i) => { if (!s.upg[i] && s.u >= E.upgCost(G, i)) nu++; });
  $('bdgU').textContent = nu; $('bdgU').classList.toggle('hide', !nu);
  const pc = E.PERM.some(p => plv(p.id) < p.max && G.tfr >= E.permCost(G, p.id)) ? 1 : 0, qg = E.tfrGain(G) > 0 ? 1 : 0;
  $('bdgC').textContent = '!'; $('bdgC').classList.toggle('hide', !(pc || qg));
  const nm = s.mail.filter(m => !m.read).length + (s.ex === 'later' ? 1 : 0);
  $('bdgM').textContent = nm; $('bdgM').classList.toggle('hide', !nm);
}
function applyLayerUI() {
  const def = E.layerDef(G.L);
  applyTheme();
  $('lv').textContent = 'LV ' + G.L; $('role').textContent = def.role; $('unit').textContent = def.unit.toUpperCase();
  $('verb').firstChild.nodeValue = def.verb;
  $('caplbl').textContent = 'CAPIENZA MASSIMA · ' + fmt(E.threshold(G.L));
  $('hint').classList.toggle('hide', !(G.L === 1 && G.s.taps < 5));
  lastNum = ''; dirty = true;
}

/* ------------------------------------------------------------------ exploit */
function offerExploit() {
  const e = E.exDef(G); G.s.ex = 'ask';
  $('mFrom').textContent = 'Da: ' + e.from; $('mTitle').textContent = e.title; $('mBody').textContent = e.body;
  $('mYes').textContent = e.yes.toUpperCase(); $('mNo').textContent = e.no.toUpperCase();
  $('mailOv').classList.remove('hide'); S.mail(); vib([20, 60, 20]);
}
function acceptExploit() {
  const e = E.exDef(G); G.s.ex = 'on'; G.s.exT = 0; $('mailOv').classList.add('hide');
  S.exploit(); vib([40, 30, 40, 30, 120]); shakePulse = 1.2;
  document.body.classList.add('gl'); $('num').classList.add('glitch'); setTimeout(() => $('num').classList.remove('glitch'), 1400);
  addMail([e.from, 'Re: ' + e.title, e.done], 'exd' + G.L, true);
  setTimeout(() => toast(e.done), 900); dirty = true; save();
}
$('mYes').addEventListener('click', () => { S.init(); acceptExploit(); });
$('mNo').addEventListener('click', () => { S.init(); S.click(); G.s.ex = 'later'; G.st.decl++; if (G.st.decl >= 3) unlock('decl'); $('mailOv').classList.add('hide'); toast('La proposta resta nella posta. Ci ripensi?'); dirty = true; });

/* ------------------------------------------------------------------ rottura e promozione */
let bt = 0, shakePulse = 0, crashed = false, snapped = false;
function startBreak() {
  phase = 'break'; bt = 0; crashed = false; snapped = false; S.riser(3.4); vib([30, 50, 30, 50, 60, 40, 80, 30, 120]);
  $('top').classList.add('glitch'); makeCracks(); crackK = 0;
  ['mailOv', 'menu'].forEach(id => $(id).classList.add('hide'));
}
const CRASH_TXT = u => `Il contatore delle ${u.toLowerCase()} ha superato la capienza massima consentita.\n\nIl sistema non è in grado di contare oltre.\nContattare l'amministratore.`;
function breakStep(dt) {
  bt += dt; const def = E.layerDef(G.L);
  shake = snapped ? 0 : Math.min(18, bt * 6);
  if (bt < 3.6 && !snapped) { // diluvio
    const n = Math.floor(6 + bt * 10);
    for (let i = 0; i < n; i++) { const p = { x: Math.random() * W, y: -20 - Math.random() * 80 }; spawn(p.x, p.y, 1, 200, -100); }
    spawn(heroOut.x, heroOut.y, 3, 700, 600);
    let digits = '9'.repeat(12 + Math.floor(bt * 9)); $('num').textContent = digits; $('num').classList.add('over');
  }
  if (bt > 1.3 && !snapped) crackK = Math.min(1, (bt - 1.3) / 1.2);
  if (bt > 2.3 && !crashed) { crashed = true;
    $('crashNum').textContent = '9'.repeat(40); $('crashTxt').innerText = CRASH_TXT(def.unit);
    $('crash').classList.remove('hide'); S.crash(); vib([200, 60, 300]);
  }
  if (bt > 3.4 && !snapped) flash = Math.min(1, (bt - 3.4) / 0.4);
  if (bt > 3.8 && !snapped) { snapped = true;
    // fotografa lo schermo vecchio, poi promuovi
    snap = document.createElement('canvas'); snap.width = bg.width; snap.height = bg.height; snap.getContext('2d').drawImage(bg, 0, 0);
    $('crash').classList.add('hide'); $('top').classList.remove('glitch'); $('num').classList.remove('over');
    parts.length = 0; cracks = null; crackK = 0; shake = 0;
    const oldUnit = def.unit, oldL = G.L;
    E.promote(G); applyLayerUI(); snapK = 0; $('num').textContent = '0';
    promoInfo = { oldUnit, oldL };
    addMail(welcomeOf(G.L), 'w' + G.L, true);
  }
  if (snapped && snap) { flash = Math.max(0, flash - dt * 1.8); snapK += dt / 1.5; if (snapK >= 1) { snap = null; snapK = -1; showPromo(); } }
}
let promoInfo = null;
function showPromo() {
  phase = 'promo'; flash = 0; shake = 0; $('crash').classList.add('hide'); const def = E.layerDef(G.L);
  $('pRole').textContent = def.role.toUpperCase();
  $('pConv').innerHTML = `1 ${def.one} = ${fmt(E.convLog(G.L))} ${promoInfo.oldUnit.toLowerCase()}<br><span style="color:#fff;font-weight:400">Tutto quello che avevi ora vale 1.</span>`;
  $('pPerks').innerHTML = `Esperienza: tutto ×${fmt(E.expLog(G.L))}<br>Il lavoro di prima ora si fa da solo: +${fmt(E.tileLog(G.L), { frac: 1 })} ${def.unit.toLowerCase()}/s`;
  $('promo').classList.remove('hide'); S.fanfare(); vib([60, 80, 60, 80, 200]);
  save();
}
$('pGo').addEventListener('click', () => {
  S.init(); S.click(); $('promo').classList.add('hide'); phase = 'play'; kick = 1;
  const hg = heroGeom(); spawn(hg.x, hg.y, 30, 900, 700); pop(hg.x, hg.y - 40, G.L === 13 ? 'OLTRE' : E.layerDef(G.L).role.toUpperCase(), true);
  setTimeout(() => { S.mail(); toast('Nuova mail: ' + welcomeOf(G.L)[1]); }, 1200);
  save();
});

/* ------------------------------------------------------------------ menù */
function statsHTML() {
  const t = Math.floor((Date.now() - G.start) / 60000);
  return [['Ruolo', E.layerDef(G.L).role], ['Promozioni', G.L - 1], ['Tocchi totali', G.totalTaps.toLocaleString('it-IT')], ['In servizio da', t < 60 ? t + ' min' : Math.floor(t / 60) + ' h ' + (t % 60) + ' min'],
    ['Fogli totali', fmt(E.baseLog(G.L) + (G.s.u === NEG ? 0 : G.s.u))], ['Dimissioni', G.prest], ['TFR totali', G.tfrTot], ['Encomi', E.achCount(G) + '/' + ACH.length], ['Giorni di fila', G.day.streak]].map(([a, b]) => `<div class="stat"><span>${a}</span><b>${b}</b></div>`).join('');
}
let rstArm = 0;
$('menuBtn').addEventListener('click', () => { if (phase !== 'play') return; S.init(); S.click(); $('stats').innerHTML = statsHTML(); $('tSnd').classList.toggle('on', G.sound); $('tVib').classList.toggle('on', G.haptic); rstArm = 0; $('rst').textContent = 'RICOMINCIA'; $('menu').classList.remove('hide'); });
$('mClose').addEventListener('click', () => { S.click(); $('menu').classList.add('hide'); });
$('tSnd').addEventListener('click', () => { G.sound = !G.sound; S.set(G.sound); $('tSnd').classList.toggle('on', G.sound); save(); });
$('tVib').addEventListener('click', () => { G.haptic = !G.haptic; $('tVib').classList.toggle('on', G.haptic); vib(30); save(); });
$('rst').addEventListener('click', () => {
  if (!rstArm) { rstArm = 1; $('rst').textContent = 'SICURO?'; $('rst').classList.add('r'); return; }
  wiping = true; paused = true; try { localStorage.removeItem(KEY); } catch (e) { } location.reload();
});

/* ------------------------------------------------------------------ fuori ufficio */
function offline() {
  const cap = (8 + 4 * plv('off')) * 3600, away = Math.min(cap, (Date.now() - (G.last || Date.now())) / 1000);
  if (away < 20) return;
  const before = G.s.u, T = E.threshold(G.L), steps = Math.min(600, Math.ceil(away));
  for (let i = 0; i < steps; i++) { E.tick(G, away / steps); if (G.s.u >= T - 0.02) { G.s.u = T - 0.02; } }
  const gain = G.s.u === NEG ? NEG : (before === NEG ? G.s.u : E.lsub(G.s.u, before));
  if (away > 3600) unlock('away');
  if (gain !== NEG && gain > 0) {
    const h = Math.floor(away / 3600), m = Math.floor(away / 60) % 60;
    queueInfo('Rapporto del turno', 'Mentre eri via', '+' + fmt(gain), `Il personale ha lavorato per ${h ? h + ' h ' : ''}${m} min senza di te. ${E.layerDef(G.L).unit} prodotte.` + (cap < 8 * 3600 + 1 && away >= cap ? ' (Limite raggiunto: con lo Smart working lavorano più a lungo.)' : ''), 'RISCUOTI');
  }
}

/* ------------------------------------------------------------------ ciclo */
let autoT = 0, lastT = performance.now(), uiT = 0, emitAcc = 0, saveT = 0, paused = false;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - lastT) / 1000); lastT = now; if (paused) return; tNow += dt;
  kick = Math.max(0, kick - dt * 4.5);
  if (phase === 'play') {
    // febbre da tocco
    comboIdle += dt; if (comboIdle > 0.45) combo = Math.max(0, combo - dt * 0.5 * (1 - 0.15 * plv('combo')));
    if (combo > 0.98) unlock('fire');
    G.fx.combo = Math.log10(1 + cmax() * combo);
    G.fx.prod = (buffs.prod.until > tNow ? Math.log10(buffs.prod.mul) : 0) + (Date.now() < G.day.until ? Math.log10(3) : 0);
    autoT += dt; if (autoT > 0.5) { autoT = 0; checkAch(); if (plv('auto') && G.auto) { let any = false; for (let k = 3; k >= 0; k--) { const n = E.maxBuy(G, k); if (n > 0 && E.buyGen(G, k, n)) any = true; } if (any) dirty = true; } }
    G.fx.tap = buffs.tap.until > tNow ? Math.log10(buffs.tap.mul) : 0;
    const cb = $('combo'); cb.classList.toggle('on', combo > 0.03); cb.classList.toggle('max', combo > 0.98);
    $('comboF').style.width = (combo * 100) + '%'; $('comboT').textContent = (combo > 0.98 ? 'IN FIAMME ' : 'FEBBRE ') + '×' + (1 + cmax() * combo).toFixed(1).replace('.', ',');
    if (combo > 0.98 && Math.random() < dt * 14) confetti(heroOut.x + (Math.random() - 0.5) * 80, heroOut.y, 1);
    // tazzina d'oro
    if (!gold && tNow > goldNext && G.s.gens[0].b > 0) {
      const left = Math.random() < 0.5; gold = { x: left ? stageR.x - 40 : stageR.x + stageR.w + 40, y0: stageR.y + stageR.h * (0.2 + Math.random() * 0.4), vx: (left ? 1 : -1) * (stageR.w / 8.5), life: 0 };
      gold.y = gold.y0; gold.plat = Math.random() < 1 / 60; S.mail();
    }
    if (gold) { gold.life += dt; gold.x += gold.vx * dt; gold.y = gold.y0 + Math.sin(gold.life * 2.2) * 26;
      if (gold.life > 10) { gold = null; goldNext = tNow + 40 + Math.random() * 50; } }
    E.tick(G, dt);
    const p = E.progress(G);
    shake = shakePulse > 0 ? shakePulse * 8 : (p > 0.85 ? (p - 0.85) * 26 : 0); shakePulse = Math.max(0, shakePulse - dt);
    // produzione visibile
    const r = E.unitRate(G); emitAcc += dt * Math.max(0, Math.min(16, (r === NEG ? 0 : r + 1) * 1.6));
    while (emitAcc >= 1) { emitAcc--; spawn(heroOut.x, heroOut.y, 1, 220, 200); }
    if (G.s.ex === 'no' && E.exReady(G) && $('info').classList.contains('hide')) offerExploit();
    if (!G.s.mid && p > 0.6) { G.s.mid = 1; addMail(midOf(G.L), 'm' + G.L); }
    if (E.broken(G)) startBreak();
    saveT += dt; if (saveT > 5) { saveT = 0; save(); }
  } else if (phase === 'break') breakStep(dt);
  if (phase !== 'break' && flash > 0) flash = Math.max(0, flash - dt * 1.5);
  if (phase !== 'break') {
    const u = G.s.u;
    if (u === NEG) dispL = NEG; else if (dispL === NEG || u < dispL) dispL = u; else { dispL += (u - dispL) * Math.min(1, dt * 9); if (u - dispL < 1e-4) dispL = u; }
    const n = fmt(dispL); if (n !== lastNum) { $('num').textContent = n; $('num').classList.toggle('long', n.length > 9); lastNum = n; }
  }
  numBump = Math.max(0, numBump - dt * 1.6); $('num').style.transform = numBump > 0.001 ? `scale(${1 + numBump})` : '';
  $('top').style.transform = shake > 0 ? `translate(${(Math.random() - 0.5) * shake}px,${(Math.random() - 0.5) * shake}px)` : '';
  drawBG(tNow); drawFX(dt);
  uiT += dt;
  if (uiT > 0.1) { uiT = 0; updateTop(); if (dirty || structKey() !== rowsKey) { dirty = false; buildRows(); } else updateRows(); }
}

/* ------------------------------------------------------------------ Android */
window.__back = () => {
  if (!$('menu').classList.contains('hide')) { $('menu').classList.add('hide'); return true; }
  if (!$('mailOv').classList.contains('hide')) { $('mNo').click(); return true; }
  if (!$('info').classList.contains('hide')) { $('inGo').click(); return true; }
  if (tab !== 'staff') { document.querySelector('.tab[data-t="staff"]').click(); return true; }
  return false;
};
window.__pause = () => { save(); paused = true; };
window.__resume = () => { if (paused) { paused = false; offline(); daily(); lastT = performance.now(); if (phase === 'play' && infoQ.length && $('info').classList.contains('hide')) nextInfo(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.__pause(); else window.__resume(); });

/* ------------------------------------------------------------------ encomi */
const ACH = [
  { id: 't100', n: 'Dito caldo', d: '100 tocchi', c: () => G.totalTaps >= 100 },
  { id: 't1k', n: 'Tendinite', d: '1.000 tocchi', c: () => G.totalTaps >= 1000 },
  { id: 't10k', n: 'Il dito di Dio', d: '10.000 tocchi', c: () => G.totalTaps >= 10000 },
  { id: 'cr10', n: 'Genio incompreso', d: '10 colpi geniali', c: () => G.st.crit >= 10 },
  { id: 'cr100', n: 'Premio Nobel', d: '100 colpi geniali', c: () => G.st.crit >= 100 },
  { id: 'fire', n: 'In fiamme', d: 'Febbre al massimo' },
  { id: 'g1', n: 'Prima tazzina', d: 'Prendi una tazzina d\'oro', c: () => G.st.gold >= 1 },
  { id: 'g10', n: 'Caffeinomane', d: '10 tazzine', c: () => G.st.gold >= 10 },
  { id: 'g50', n: 'Cuore a 200', d: '50 tazzine', c: () => G.st.gold >= 50 },
  { id: 'ex1', n: 'Non dovrebbe funzionare', d: 'Accetta la prima idea strana', c: () => G.done >= 1 || E.exOn(G) },
  { id: 'h100', n: 'Assunzione di massa', d: '100 dello stesso ruolo', c: () => G.s.gens.some(g => g.b >= 100) },
  { id: 'upg', n: 'Ufficio arredato', d: 'Tutte le migliorie di un livello', c: () => G.s.upg.every(Boolean) },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(L => ({ id: 'L' + L, n: E.layerDef(L).role, d: 'Raggiungi il livello ' + L, c: () => G.L >= L || G.done >= L - 1 })),
  { id: 'q1', n: 'Dimissioni irrevocabili', d: 'Licenziati una volta', c: () => G.prest >= 1 },
  { id: 'q5', n: 'Pendolare', d: 'Licenziati 5 volte', c: () => G.prest >= 5 },
  { id: 'q25', n: 'Curriculum infinito', d: 'Licenziati 25 volte', c: () => G.prest >= 25 },
  { id: 'fast', n: 'Carriera lampo', d: 'Livello 5 in meno di 12 minuti', c: () => G.L >= 5 && Date.now() - G.runStart < 12 * 60000 },
  { id: 'streak', n: 'Timbratore seriale', d: '7 giorni di fila', c: () => G.day.streak >= 7 },
  // segreti
  { id: 'chip', n: 'Chi è il capo?', d: 'Hai toccato il tuo grado 10 volte', sec: 1 },
  { id: 's7', n: 'Stagista #7', d: 'Gli hai dato retta', sec: 1 },
  { id: 'moon', n: 'Sulla luna', d: 'Hai toccato la luna', sec: 1 },
  { id: 'inf', n: 'Tempo indeterminato', d: 'Hai toccato l\'∞ del cartellino', sec: 1 },
  { id: 'nap', n: 'Pausa caffè', d: 'Hai tenuto premuto 3 secondi', sec: 1 },
  { id: 'decl', n: 'Integerrimo', d: 'Hai detto no tre volte', sec: 1 },
  { id: 'night', n: 'Turno di notte', d: 'Hai lavorato tra mezzanotte e le 5', sec: 1, c: () => new Date().getHours() < 5 },
  { id: 'diy', n: 'Faccio tutto io', d: '300 tocchi senza assumere nessuno', sec: 1, c: () => G.L === 1 && G.s.gens[0].b === 0 && G.s.taps >= 300 },
  { id: 'away', n: 'Bentornato', d: 'Sei stato via più di un\'ora', sec: 1 },
  { id: 'plat', n: 'Tazzina di platino', d: 'Una su sessanta', sec: 1 },
  { id: 'hour', n: 'Sei ancora qui?', d: 'Un\'ora di gioco di fila', sec: 1, c: () => tNow > 3600 }
];
const achQ = []; let achBusy = false;
function unlock(id) {
  if (G.ach[id]) return; const a = ACH.find(x => x.id === id); if (!a) return;
  G.ach[id] = Date.now(); achQ.push(a); dirty = true; save(); showAch();
}
function showAch() {
  if (achBusy || !achQ.length || !started) return; achBusy = true; const a = achQ.shift();
  $('achN').textContent = a.n; $('achD').textContent = a.d + ' · +3% produzione';
  $('achb').classList.add('on'); S.milestone(); vib([20, 30, 20]); confetti(W / 2, 60, 26);
  setTimeout(() => { $('achb').classList.remove('on'); setTimeout(() => { achBusy = false; showAch(); }, 500); }, 2800);
}
function checkAch() { ACH.forEach(a => { if (a.c && !G.ach[a.id] && a.c()) unlock(a.id); }); }

/* stagista #7 */
const S7 = ['Ciao capo! Sono il #7.', 'Sì, sono sempre io.', 'La carta è finita. Di nuovo.', 'Mi tocchi spesso. È nel regolamento?', 'Sto pensando di fotocopiarmi ancora.', 'Ho un segreto: la capienza massima non esiste.', 'Ok, ti do una medaglia. Ma non dirlo a nessuno.'];
function stagista7() { const i = G.st.s7 % S7.length; G.st.s7++; toast('Stagista #7: "' + S7[i] + '"'); S.mail(); if (G.st.s7 >= 7) unlock('s7'); }

/* finestre informative in coda */
const infoQ = [];
function queueInfo(from, title, big, body, btn, cb) { infoQ.push({ from, title, big, body, btn, cb }); if (infoQ.length === 1 && phase === 'play') nextInfo(); }
function nextInfo() {
  const i = infoQ[0]; if (!i) return;
  $('inFrom').textContent = i.from; $('inTitle').textContent = i.title; $('inBig').textContent = i.big || ''; $('inBody').textContent = i.body; $('inGo').textContent = i.btn || 'OK';
  $('info').classList.remove('hide'); S.mail();
}
$('inGo').addEventListener('click', () => { S.init(); S.click(); const i = infoQ.shift(); $('info').classList.add('hide'); if (i && i.cb) i.cb(); confetti(W / 2, H / 2, 30); setTimeout(nextInfo, 250); });

/* timbratura giornaliera */
function daily() {
  const d = new Date(), key = d.toISOString().slice(0, 10); if (G.day.d === key) return;
  const y = new Date(d - 86400000).toISOString().slice(0, 10);
  G.day.streak = G.day.d === y ? G.day.streak + 1 : 1; G.day.d = key;
  const min = Math.min(30, 10 + 2 * (G.day.streak - 1)); G.day.until = Date.now() + min * 60000;
  queueInfo('Ufficio Personale', 'Timbratura del giorno', 'GIORNO ' + G.day.streak, `Buono pasto: tutta la produzione ×3 per ${min} minuti. Torna domani: ogni giorno di fila il buono dura di più.`, 'TIMBRA');
  save();
}

/* dimissioni */
function doQuit() {
  const g = E.tfrGain(G); if (g <= 0) { S.no(); toast('Prima arriva almeno al livello 3.'); return; }
  if (!quitArm) { quitArm = 1; dirty = true; S.click(); setTimeout(() => { quitArm = 0; dirty = true; }, 4000); return; }
  quitArm = 0; phase = 'quit'; S.crash(); vib([100, 50, 200]); flash = 1;
  setTimeout(() => {
    E.prestige(G); dispL = NEG; parts.length = 0; buffs.prod.until = buffs.tap.until = 0; combo = 0;
    applyLayerUI(); tab = 'staff'; document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x.dataset.t === 'staff'));
    addMail(['Ufficio Personale', 'Riassunto', 'Ti abbiamo riassunto come stagista. Abbiamo perso il tuo fascicolo. Però la liquidazione l\'hai incassata.'], 'q' + G.prest, true);
    save(); phase = 'play';
    queueInfo('Dimissioni accettate', 'Si ricomincia', '+' + g + ' TFR', `Liquidazione totale: ${G.tfrTot} TFR. Produzione per sempre ×${fmt(E.bonusLog(G), { frac: 1 })}. Spendi i TFR in Carriera.`, 'TORNA A FOTOCOPIARE');
  }, 700);
}

/* easter egg vari */
let chipN = 0, chipT = 0;
document.querySelector('.chip').addEventListener('click', () => { const n = performance.now(); chipN = n - chipT < 1500 ? chipN + 1 : 1; chipT = n; if (chipN >= 10) { chipN = 0; unlock('chip'); toast('Il capo sei tu. Più o meno.'); } });
$('iInf').addEventListener('click', e => { e.stopPropagation(); unlock('inf'); toast('Orario: ∞. Nessuna pausa prevista.'); });
let pressT = 0;
$('stage').addEventListener('pointerdown', () => { pressT = performance.now(); });
$('stage').addEventListener('pointerup', () => { if (pressT && performance.now() - pressT > 3000) { unlock('nap'); toast('Ti sei preso una pausa. Il mondo ha continuato a fotocopiare.'); } pressT = 0; });

/* ------------------------------------------------------------------ test */
window.__dbg = { G: () => G, jump(L) { while (G.L < L) E.promote(G); applyLayerUI(); }, near(f) { G.s.u = E.threshold(G.L) * f; } };

/* ------------------------------------------------------------------ avvio */
function boot() {
  resize(); applyLayerUI(); if (!fresh) offline();
  $('iRole').textContent = E.layerDef(G.L).role.toUpperCase();
  $('iWho').textContent = fresh ? 'NUOVO ASSUNTO' : 'IN SERVIZIO';
  $('go').textContent = fresh ? 'TIMBRA IL CARTELLINO' : 'TORNA AL LAVORO';
  $('app').style.opacity = '0.15';
  S.set(G.sound);
  requestAnimationFrame(frame);
  $('go').addEventListener('click', () => {
    S.init(); S.set(G.sound); S.fanfare(); vib(40); started = true;
    $('intro').style.transition = 'opacity .45s, transform .45s'; $('intro').style.opacity = '0'; $('intro').style.transform = 'scale(1.08)';
    $('app').style.transition = 'opacity .5s'; $('app').style.opacity = '1';
    setTimeout(() => { $('intro').classList.add('hide'); phase = 'play'; resize(); daily(); if (infoQ.length) nextInfo(); showAch(); if (G.s.ex === 'ask') offerExploit(); }, 450);
  });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
