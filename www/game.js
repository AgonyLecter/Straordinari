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
function save() { try { G.last = Date.now(); localStorage.setItem(KEY, JSON.stringify(G, (k, v) => (v === -Infinity ? '__neg' : v))); } catch (e) { } }
function revive(o) { if (o && typeof o === 'object') for (const k in o) { if (o[k] === '__neg') o[k] = NEG; else revive(o[k]); } return o; }
G = revive(load());
let fresh = false;
if (!G) { G = E.newGame(); fresh = true; addMail(welcomeOf(1), 'w1'); }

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
  heroOut = A.HEROES[def.art](c, hg.x, hg.y, hg.s, t, kick, pr, ACC, { marks: G.s.taps });
  c.restore();
  // vignetta
  const vg = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H * 0.45, Math.max(W, H) * 0.8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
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
  S.init(); const v = E.tap(G); kick = 1; S.tap(E.layerDef(G.L).art); vib(8);
  spawn(heroOut.x, heroOut.y, 1 + Math.floor(Math.random() * 2), 260);
  pop(x + (Math.random() - 0.5) * 30, y - 20, '+' + fmt(v));
  const vb = $('verb'); vb.classList.add('hit'); setTimeout(() => vb.classList.remove('hit'), 70);
  if (G.L === 1 && G.s.taps >= 5) $('hint').classList.add('hide');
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
  if (E.buyGen(G, k, n)) {
    S.buy(); vib(12); const r = $('list').querySelector(`[data-g="${k}"]`);
    if (r) { const b = r.getBoundingClientRect(); pop(b.right - 50, b.top, '+' + n, false); }
    updateRows(); return true;
  }
  S.no(); return false;
}
let holdT = 0;
function holdStart(fn) { fn(); clearInterval(holdT); let i = 0; holdT = setInterval(() => { if (++i > 3) { if (!fn()) clearInterval(holdT); } }, 110); }
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => $('list').addEventListener(ev, () => clearInterval(holdT)));

function structKey() {
  const s = G.s; if (tab === 'staff') return 'st' + G.L + s.gens.map(g => g.b > 0 ? 1 : 0).join('') + s.ex;
  if (tab === 'upg') return 'up' + G.L + s.upg.join('') + E.UPG.map((u, i) => s.u >= E.upgCost(G, i) - 2 ? 1 : 0).join('');
  return 'ml' + G.L + s.mail.length + s.ex + s.mail.filter(m => m.read).length;
}
function buildRows() {
  const L = $('list'), s = G.s, def = E.layerDef(G.L); let h = '';
  if (tab === 'staff') {
    for (let k = 0; k < 4; k++) {
      const vis = k === 0 || s.gens[k - 1].b > 0;
      if (!vis) { h += `<div class="row lock"><div class="ic">?</div><div class="tx"><div class="nm">??? </div><div class="sb">Assumi almeno un ${def.gens[k - 1]}</div></div></div>`; break; }
      h += `<div class="row" data-g="${k}"><div class="ic">${k + 1}</div><div class="tx"><div class="nm">${def.gens[k]}</div><div class="sb" data-sb></div></div>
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
  } else {
    if (s.ex === 'later') h += exRow();
    if (!s.mail.length) h += '<div class="empty">Nessuna mail. Strano.</div>';
    s.mail.forEach(m => { h += `<div class="mail${m.read ? '' : ' new'}"><div class="h"><span>${m.from}</span><span>${m.read ? '' : 'NUOVA'}</span></div><div class="t">${m.title}</div><div class="b">${m.body}</div></div>`; });
  }
  L.innerHTML = h;
  L.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); S.init(); const k = +b.dataset.buy; holdStart(() => tryBuy(k)); }));
  L.querySelectorAll('[data-upg]').forEach(b => b.addEventListener('click', () => { S.init(); const i = +b.dataset.upg;
    if (E.buyUpg(G, i)) { S.upg(); vib([15, 40, 15]); toast(E.upgName(G.L, i) + ': ' + E.upgDesc(i)); dirty = true; } else if (!G.s.upg[i]) S.no(); }));
  L.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { S.init(); acceptExploit(); }));
  rowsKey = structKey(); updateRows();
}
function tip() {
  const s = G.s, def = E.layerDef(G.L);
  if (G.L === 1 && s.gens[0].b === 0) return 'Tocca la fotocopiatrice. Con 10 fogli assumi il primo stagista: lavorerà anche quando non tocchi.';
  if (G.L === 1 && s.gens[1].b === 0) return 'Ogni ruolo produce quello sotto: i tutor creano stagisti, gli stagisti creano fogli. Ogni 10 assunti di un ruolo, quel ruolo rende il doppio.';
  if (s.ex === 'no') return 'Qualcuno in ufficio prima o poi avrà un\'idea strana. Ascoltalo.';
  if (s.ex === 'on') return 'Questo non dovrebbe funzionare. Funziona. Guarda la barra della capienza.';
  return 'Tieni premuto ASSUMI per assumere a raffica. Il tasto ×1 in alto cambia quanti ne prendi.';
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
  if (phase !== 'break') { const n = fmt(s.u); if (n !== lastNum) { $('num').textContent = n; $('num').classList.toggle('long', n.length > 9); lastNum = n; } }
  $('rate').textContent = '+' + fmt(E.unitRate(G), { frac: 1 }) + ' al secondo';
  $('expo').classList.toggle('hide', !E.exOn(G));
  const p = E.progress(G); $('capfill').style.width = (p * 100).toFixed(1) + '%'; $('cappct').textContent = Math.floor(p * 100) + '%';
  $('cap').classList.toggle('hot', p > 0.85);
  $('tapv').textContent = '+' + fmt(E.tapLog(G));
  $('total').textContent = G.L > 1 ? '= ' + fmt(E.baseLog(G.L) + (s.u === NEG ? 0 : s.u)) + ' fogli in tutto' : '';
  let nu = 0; E.UPG.forEach((u, i) => { if (!s.upg[i] && s.u >= E.upgCost(G, i)) nu++; });
  $('bdgU').textContent = nu; $('bdgU').classList.toggle('hide', !nu);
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
$('mNo').addEventListener('click', () => { S.init(); S.click(); G.s.ex = 'later'; $('mailOv').classList.add('hide'); toast('La proposta resta nella posta. Ci ripensi?'); dirty = true; });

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
    ['Fogli totali', fmt(E.baseLog(G.L) + (G.s.u === NEG ? 0 : G.s.u))]].map(([a, b]) => `<div class="stat"><span>${a}</span><b>${b}</b></div>`).join('');
}
let rstArm = 0;
$('menuBtn').addEventListener('click', () => { if (phase !== 'play') return; S.init(); S.click(); $('stats').innerHTML = statsHTML(); $('tSnd').classList.toggle('on', G.sound); $('tVib').classList.toggle('on', G.haptic); rstArm = 0; $('rst').textContent = 'RICOMINCIA'; $('menu').classList.remove('hide'); });
$('mClose').addEventListener('click', () => { S.click(); $('menu').classList.add('hide'); });
$('tSnd').addEventListener('click', () => { G.sound = !G.sound; S.set(G.sound); $('tSnd').classList.toggle('on', G.sound); save(); });
$('tVib').addEventListener('click', () => { G.haptic = !G.haptic; $('tVib').classList.toggle('on', G.haptic); vib(30); save(); });
$('rst').addEventListener('click', () => {
  if (!rstArm) { rstArm = 1; $('rst').textContent = 'SICURO?'; $('rst').classList.add('r'); return; }
  localStorage.removeItem(KEY); location.reload();
});

/* ------------------------------------------------------------------ fuori ufficio */
function offline() {
  const away = Math.min(8 * 3600, (Date.now() - (G.last || Date.now())) / 1000);
  if (away < 20) return;
  const before = G.s.u, T = E.threshold(G.L), steps = Math.min(600, Math.ceil(away));
  for (let i = 0; i < steps; i++) { E.tick(G, away / steps); if (G.s.u >= T - 0.02) { G.s.u = T - 0.02; } }
  const gain = G.s.u === NEG ? NEG : (before === NEG ? G.s.u : E.lsub(G.s.u, before));
  if (gain !== NEG && gain > 0) setTimeout(() => toast('Mentre eri via: +' + fmt(gain) + ' ' + E.layerDef(G.L).unit.toLowerCase()), 900);
}

/* ------------------------------------------------------------------ ciclo */
let lastT = performance.now(), uiT = 0, emitAcc = 0, saveT = 0, paused = false;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - lastT) / 1000); lastT = now; if (paused) return; tNow += dt;
  kick = Math.max(0, kick - dt * 4.5);
  if (phase === 'play') {
    E.tick(G, dt);
    const p = E.progress(G);
    shake = shakePulse > 0 ? shakePulse * 8 : (p > 0.85 ? (p - 0.85) * 26 : 0); shakePulse = Math.max(0, shakePulse - dt);
    // produzione visibile
    const r = E.unitRate(G); emitAcc += dt * Math.max(0, Math.min(16, (r === NEG ? 0 : r + 1) * 1.6));
    while (emitAcc >= 1) { emitAcc--; spawn(heroOut.x, heroOut.y, 1, 220, 200); }
    if (G.s.ex === 'no' && E.exReady(G)) offerExploit();
    if (!G.s.mid && p > 0.6) { G.s.mid = 1; addMail(midOf(G.L), 'm' + G.L); }
    if (E.broken(G)) startBreak();
    saveT += dt; if (saveT > 5) { saveT = 0; save(); }
  } else if (phase === 'break') breakStep(dt);
  $('top').style.transform = shake > 0 ? `translate(${(Math.random() - 0.5) * shake}px,${(Math.random() - 0.5) * shake}px)` : '';
  drawBG(tNow); drawFX(dt);
  uiT += dt;
  if (uiT > 0.1) { uiT = 0; updateTop(); if (dirty || structKey() !== rowsKey) { dirty = false; buildRows(); } else updateRows(); }
}

/* ------------------------------------------------------------------ Android */
window.__back = () => {
  if (!$('menu').classList.contains('hide')) { $('menu').classList.add('hide'); return true; }
  if (!$('mailOv').classList.contains('hide')) { $('mNo').click(); return true; }
  if (tab !== 'staff') { document.querySelector('.tab[data-t="staff"]').click(); return true; }
  return false;
};
window.__pause = () => { save(); paused = true; };
window.__resume = () => { if (paused) { paused = false; offline(); lastT = performance.now(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.__pause(); else window.__resume(); });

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
    setTimeout(() => { $('intro').classList.add('hide'); phase = 'play'; resize(); if (G.s.ex === 'ask') offerExploit(); }, 450);
  });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
