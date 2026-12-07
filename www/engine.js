/* STRAORDINARI — motore economico.
   Tutte le quantità sono salvate come log10 (così i numeri possono arrivare a 10^(10^6) e oltre).
   NEG = zero. */
(function (root) {
'use strict';
const NEG = -Infinity;
const L10 = Math.log10;

function lsum(a, b) {
  if (a === NEG) return b; if (b === NEG) return a;
  const m = a > b ? a : b, n = a > b ? b : a;
  const d = n - m; if (d < -17) return m;
  return m + L10(1 + Math.pow(10, d));
}
function lsub(a, b) { // a - b, con a >= b
  if (b === NEG) return a; if (b >= a) return NEG;
  const d = b - a; if (d < -17) return a;
  return a + L10(1 - Math.pow(10, d));
}
const lg = v => (v <= 0 ? NEG : L10(v));

/* ------------------------------------------------------------------ livelli */
const LAYERS = [
  { role: 'Stagista', unit: 'Fogli', one: 'Foglio', verb: 'FOTOCOPIA', art: 'copier', hue: 50,
    gens: ['Stagista', 'Tutor', 'Coordinatore stage', 'Ufficio HR'],
    ex: { type: 'rep', tier: 1, r: 0.07, need: 8,
      from: 'Stagista #7', title: 'Domanda veloce',
      body: 'È finita la carta. Però la fotocopiatrice è libera... e io sono abbastanza piatto. Posso fotocopiare me stesso?',
      yes: 'Fotocopia lo stagista', no: 'Meglio di no',
      done: 'Lo stagista ha fotocopiato un altro stagista. Che ha fotocopiato un altro stagista.' } },
  { role: 'Impiegato', unit: 'Pratiche', one: 'Pratica', verb: 'TIMBRA', art: 'stamp', hue: 345,
    gens: ['Collega', 'Caposquadra', 'Capo reparto', 'Vicedirettore'],
    ex: { type: 'pow', p: 1.22, need: 8,
      from: 'Ufficio Protocollo', title: 'Modulo 27/B',
      body: 'Per approvare una pratica serve una pratica di approvazione. Che va approvata con una pratica. Procediamo?',
      yes: 'Pratica per approvare pratiche', no: 'Lascia stare',
      done: 'Le pratiche ora si approvano da sole. Il protocollo non risponde più.' } },
  { role: 'Capufficio', unit: 'Scrivanie', one: 'Scrivania', verb: 'ASSEGNA', art: 'desks', hue: 190,
    gens: ['Impiegato', 'Team leader', 'Project manager', 'Area manager'],
    ex: { type: 'rep', tier: 2, r: 0.14, need: 6,
      from: 'Calendario', title: 'Invito: Riunione per pianificare riunioni',
      body: 'Ordine del giorno: decidere quando fare la riunione in cui decidiamo le riunioni. Accetti?',
      yes: 'Accetta la riunione', no: 'Rifiuta',
      done: 'Le riunioni hanno iniziato a generare riunioni. Il calendario è pieno fino al 2091.' } },
  { role: 'Responsabile', unit: 'Uffici', one: 'Ufficio', verb: 'ORGANIZZA', art: 'office', hue: 140,
    gens: ['Capufficio', 'Coordinatore', 'Dirigente', 'Direttore generale'],
    ex: { type: 'pow', p: 1.35, need: 6,
      from: 'IT Support', title: 'Macro sospetta',
      body: 'Ho trovato una macro di Excel che lancia un\'altra macro di Excel. Che ne lancia due. La blocco?',
      yes: 'Lasciala girare', no: 'Bloccala',
      done: 'Excel ha smesso di rispondere. Ma i numeri continuano a salire.' } },
  { role: 'Dirigente', unit: 'Piani', one: 'Piano', verb: 'COSTRUISCI', art: 'tower', hue: 265,
    gens: ['Facility manager', 'Architetto', 'Costruttore', 'Immobiliarista'],
    ex: { type: 'cas', r: 0.07, need: 6,
      from: 'La tua segretaria', title: 'Delega',
      body: 'Mi ha delegato di delegare. Posso delegare la delega a chi delega?',
      yes: 'Delega la delega', no: 'Faccio io',
      done: 'Nessuno lavora più. Tutto viene fatto. Nessuno sa da chi.' } },
  { role: 'Direttore', unit: 'Sedi', one: 'Sede', verb: 'INAUGURA', art: 'tower2', hue: 20,
    gens: ['Filiale', 'Franchising', 'Rete regionale', 'Direzione nazionale'],
    ex: { type: 'mix', tier: 1, r: 0.18, p: 1.15, need: 6,
      from: 'McKenna & Partners', title: 'Proposta di consulenza',
      body: 'Possiamo fornirvi un consulente per scegliere quale consulente assumere per assumere consulenti.',
      yes: 'Assumi il consulente', no: 'No grazie',
      done: 'I consulenti si assumono a vicenda. La fattura è un numero negativo.' } },
  { role: 'Amministratore Delegato', unit: 'Aziende', one: 'Azienda', verb: 'ACQUISISCI', art: 'city', hue: 210,
    gens: ['Startup', 'Fondo di investimento', 'Multinazionale', 'Conglomerato'],
    ex: { type: 'pow', p: 1.55, need: 6,
      from: 'Ufficio Legale', title: 'Offerta di acquisto ostile',
      body: 'Un\'azienda vuole comprarci. Quell\'azienda siamo noi. Possiamo comprarla prima che ci compri?',
      yes: 'Compra chi ti compra', no: 'Rifiuta',
      done: 'Ti sei comprato. Due volte. Il bilancio si è piegato su sé stesso.' } },
  { role: 'Presidente', unit: 'Holding', one: 'Holding', verb: 'FONDI', art: 'city2', hue: 45,
    gens: ['Consiglio di amministrazione', 'Banca d\'affari', 'Lobby', 'Cartello'],
    ex: { type: 'cas', r: 0.13, need: 6,
      from: 'Notaio', title: 'Fusione',
      body: 'Tutte le holding sono sue. Potrebbe fonderle con sé stesso. È legale? Non lo sa nessuno.',
      yes: 'Fonditi con te stesso', no: 'Aspetta',
      done: 'Sei diventato una persona giuridica. E fisica. E anche un po\' chimica.' } },
  { role: 'Ministro', unit: 'Nazioni', one: 'Nazione', verb: 'GOVERNA', art: 'globe', hue: 160,
    gens: ['Ministero', 'Governo', 'Unione', 'Assemblea mondiale'],
    ex: { type: 'pow', p: 1.75, need: 6,
      from: 'Gazzetta Ufficiale', title: 'Decreto n. 1',
      body: 'Il primo decreto potrebbe autorizzare decreti che firmano decreti. Firmi?',
      yes: 'Firma il decreto', no: 'Non firmare',
      done: 'La burocrazia è diventata autosufficiente. Il PIL ha cambiato unità di misura.' } },
  { role: 'Governatore Planetario', unit: 'Pianeti', one: 'Pianeta', verb: 'COLONIZZA', art: 'planets', hue: 290,
    gens: ['Colonia', 'Astronave cargo', 'Federazione', 'Impero stellare'],
    ex: { type: 'cas', r: 0.2, need: 6,
      from: 'Logistica Orbitale', title: 'Spedizione',
      body: 'Per terraformare un pianeta servono materiali. I materiali migliori sono... pianeti.',
      yes: 'Terraforma coi pianeti', no: 'Annulla',
      done: 'I pianeti costruiscono pianeti. Il cielo è diventato un open space.' } },
  { role: 'Imperatore Galattico', unit: 'Galassie', one: 'Galassia', verb: 'ACCENDI', art: 'galaxy', hue: 230,
    gens: ['Ammasso stellare', 'Buco nero aziendale', 'Filamento cosmico', 'Supervuoto'],
    ex: { type: 'pow', p: 2.0, need: 6,
      from: 'Posta Interna', title: 'Pacco',
      body: 'Qualcuno ha imbustato una galassia per posta interna. Destinatario: la galassia stessa.',
      yes: 'Spedisci', no: 'Rimanda al mittente',
      done: 'La galassia ha ricevuto sé stessa. L\'universo ha firmato per ricevuta.' } },
  { role: 'Entità Aziendale', unit: 'Universi', one: 'Universo', verb: 'CREA', art: 'galaxy2', hue: 0,
    gens: ['Big Bang', 'Costante cosmologica', 'Multiverso', 'Ufficio Centrale'],
    ex: { type: 'mix', tier: 1, r: 0.25, p: 1.8, need: 6,
      from: '???', title: 'Cartellino',
      body: 'Prima del Big Bang qualcuno doveva timbrare. Forse eri tu.',
      yes: 'Timbra il Big Bang', no: 'Non ricordo',
      done: 'Hai timbrato prima dell\'inizio del tempo. Ti pagano gli straordinari retroattivi.' } }
];
const EXTRA_UNITS = ['Multiversi', 'Omniversi', 'Iperversi', 'Concetti', 'Idee', 'Assiomi', 'Paradossi', 'Silenzi', 'Nulla'];
const ROMAN = n => { const r = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of r) while (n >= v) { s += c; n -= v; } return s; };

function layerDef(L) { // L parte da 1
  if (L <= LAYERS.length) return LAYERS[L - 1];
  const i = L - LAYERS.length - 1;
  const base = LAYERS[LAYERS.length - 1];
  const cyc = Math.floor(i / EXTRA_UNITS.length);
  const unit = EXTRA_UNITS[i % EXTRA_UNITS.length] + (cyc ? ' ' + ROMAN(cyc + 1) : '');
  const t = i % 2 === 0 ? { type: 'mix', tier: 1, r: 0.25 + 0.02 * i, p: 1.8 + 0.1 * i } : { type: 'cas', r: 0.22 + 0.01 * i };
  return { role: 'Straordinario ' + ROMAN(Math.min(i + 1, 39)), unit, one: unit, verb: 'ESISTI', art: i % 2 ? 'galaxy' : 'galaxy2',
    hue: (i * 47) % 360, gens: base.gens.map(g => g + ' ' + ROMAN(Math.min(i + 2, 39))),
    ex: Object.assign({ need: 6, from: 'Te stesso', title: 'Ancora',
      body: 'Non c\'è più niente sopra di te. Solo un altro livello. Vuoi rompere anche questo?',
      yes: 'Rompilo', no: 'Respira',
      done: 'Rotto. Di nuovo. Sopra c\'è altro.' }, t) };
}
// soglia (log10) di unità che "rompe" il livello
function threshold(L) { return 12 + 2 * Math.min(L - 1, 11) + 3 * Math.max(0, L - 12); }
// quante unità del livello precedente vale una unità di questo livello (log10)
function convLog(L) { return L <= 1 ? 0 : threshold(L - 1) * Math.pow(1.8, L - 2); }
function baseLog(L) { let s = 0; for (let j = 2; j <= L; j++) s += convLog(j); return s; } // 1 unità del livello L in fogli

/* ------------------------------------------------------------------ economia */
const RATE = [1, 0.25, 0.12, 0.06];
const C0 = [1, 2.6, 4.8, 7.6];
const G = [0.16, 0.27, 0.4, 0.55];
const UPG = [ // costo log10, effetto
  { c: 1.3, k: 'tap', v: 4 },
  { c: 2.9, k: 'all', v: 2 },
  { c: 4.6, k: 'tapPct', v: 0.08 },
  { c: 6.5, k: 't1', v: 5 },
  { c: 8.6, k: 'all', v: 3 },
  { c: 10.6, k: 'tapPct', v: 0.15 }
];
const UPG_NAMES = {
  tap: ['Toner turbo', 'Timbro autoinchiostrante', 'Smart working', 'Dito di ferro', 'Tastiera meccanica'],
  all: ['Caffè della macchinetta', 'Team building', 'Pausa pranzo strategica', 'Aria condizionata a 18°', 'Buoni pasto', 'Cena aziendale', 'Venerdì casual'],
  tapPct: ['Straordinari non pagati', 'Badge magnetico', 'KPI motivazionali', 'Riunione delle 18:59'],
  t1: ['Sedia con le rotelle', 'Open space', 'Ufficio d\'angolo', 'Pianta finta']
};
function upgName(L, i) { const pool = UPG_NAMES[UPG[i].k]; return pool[(L - 1 + i) % pool.length]; }
function upgDesc(i) {
  const u = UPG[i];
  if (u.k === 'tap') return 'Il tocco vale ×' + u.v;
  if (u.k === 'all') return 'Tutto il personale ×' + u.v;
  if (u.k === 't1') return 'Il primo ruolo rende ×' + u.v;
  const n = Math.round(u.v * 100); return 'Ogni tocco aggiunge ' + (n === 8 || n === 11 ? 'l\'' : 'il ') + n + '% della produzione/s';
}

/* ------------------------------------------------------------------ carriera permanente (dimissioni) */
const PERM = [
  { id: 'prod', name: 'Aumento di stipendio', desc: 'Tutta la produzione ×1,6 per livello', base: 1, grow: 2, max: 60 },
  { id: 'tap', name: 'Dito d\'oro', desc: 'Il tocco vale ×2 per livello', base: 1, grow: 2, max: 60 },
  { id: 'start', name: 'Raccomandazione', desc: 'Ricominci con 10 stagisti in più e il primo tutor', base: 2, grow: 3, max: 5 },
  { id: 'ex', name: 'Intuito', desc: 'L\'idea strana arriva prima', base: 3, grow: 2, max: 4 },
  { id: 'gold', name: 'Macchinetta nuova', desc: 'Tazzine d\'oro più frequenti e bonus più lunghi', base: 2, grow: 2, max: 4 },
  { id: 'combo', name: 'Adrenalina', desc: 'La febbre scende più piano e arriva a ×1 in più', base: 2, grow: 2, max: 4 },
  { id: 'crit', name: 'Lampo di genio', desc: '+2% di colpi geniali, che valgono anche di più', base: 2, grow: 2, max: 5 },
  { id: 'off', name: 'Smart working', desc: '+4 ore di lavoro mentre sei via', base: 3, grow: 2, max: 4 },
  { id: 'auto', name: 'Segretaria', desc: 'Assume il personale da sola (si può spegnere)', base: 5, grow: 1, max: 1 }
];
const plv = (st, id) => (st.perm && st.perm[id]) || 0;
function permCost(st, id) { const p = PERM.find(x => x.id === id); return Math.round(p.base * Math.pow(p.grow, plv(st, id))); }
function buyPerm(st, id) {
  const p = PERM.find(x => x.id === id); if (plv(st, id) >= p.max) return false;
  const c = permCost(st, id); if (st.tfr < c) return false;
  st.tfr -= c; st.perm[id] = plv(st, id) + 1; return true;
}
function achCount(st) { return st.ach ? Object.keys(st.ach).length : 0; }
function bonusLog(st) { return L10(1 + 0.1 * (st.tfrTot || 0)) + plv(st, 'prod') * L10(1.6) + achCount(st) * L10(1.03); }
function tfrGain(st) { const L = st.L; if (L < 3) return 0; return Math.floor(Math.pow(2.2, L - 1) * (0.5 + progress(st))); }
function prestige(st) {
  const g = tfrGain(st); if (g <= 0) return 0;
  st.tfr += g; st.tfrTot += g; st.prest++; st.L = 1; st.s = newLayerState(1); st.runStart = Date.now();
  applyStart(st); return g;
}
function applyStart(st) {
  const n = 10 * plv(st, 'start'); if (!n) return;
  st.s.gens[0].b = n; st.s.gens[0].a = L10(n); st.s.gens[1].b = 1; st.s.gens[1].a = 0; st.s.u = 1.5;
}

function newLayerState(L) {
  return { L, u: NEG, best: NEG, gens: [0, 1, 2, 3].map(() => ({ a: NEG, b: 0 })), upg: [false, false, false, false, false, false],
    ex: 'no', exT: 0, mail: [], t: 0, taps: 0 };
}
function extras() { return { tfr: 0, tfrTot: 0, perm: {}, ach: {}, prest: 0, st: { crit: 0, gold: 0, decl: 0, s7: 0, chip: 0 }, day: { d: '', streak: 0, until: 0 }, auto: true, runStart: Date.now() }; }
function migrate(st) { const e = extras(); for (const k in e) if (st[k] === undefined) st[k] = e[k]; for (const k in e.st) if (st.st[k] === undefined) st.st[k] = 0; return st; }
function newGame() {
  return { v: 1, L: 1, s: newLayerState(1), done: 0, totalTaps: 0, start: Date.now(), last: Date.now(), sound: true, haptic: true, seen: {}, ...extras() };
}

function expLog(L) { return (L - 1) * L10(2); }
let BONUS = 0; // calcolato una volta per frame            // bonus esperienza dai livelli completati
function tileLog(L) { return L <= 1 ? NEG : L10(0.5) + (L - 2) * L10(1.6); } // il livello precedente lavora da solo

function multLog(st, k) { // k = 0..3
  const s = st.s; let m = expLog(s.L) + bonusLog(st) + Math.floor(s.gens[k].b / 10) * L10(2);
  for (let i = 0; i < UPG.length; i++) if (s.upg[i]) {
    if (UPG[i].k === 'all') m += L10(UPG[i].v);
    if (UPG[i].k === 't1' && k === 0) m += L10(UPG[i].v);
  }
  return m;
}
function exDef(st) { return layerDef(st.s.L).ex; }
function exOn(st) { return st.s.ex === 'on'; }

// produzione di unità al secondo (log10), senza tocchi
function unitRate(st) {
  const s = st.s; let p = s.gens[0].a === NEG ? NEG : s.gens[0].a + L10(RATE[0]) + multLog(st, 0);
  if (exOn(st)) { const e = exDef(st); if ((e.type === 'pow' || e.type === 'mix') && p > 0) p = p * (1 + (e.p - 1) * Math.min(1, st.s.exT / 75)); }
  const fx = st.fx || {};
  return lsum(p, tileLog(s.L)) + (fx.prod || 0);
}
function tapLog(st) {
  const s = st.s; let t = expLog(s.L) + bonusLog(st) + plv(st, 'tap') * L10(2);
  for (let i = 0; i < UPG.length; i++) if (s.upg[i]) {
    if (UPG[i].k === 'tap') t += L10(UPG[i].v);
  }
  let pct = 0; for (let i = 0; i < UPG.length; i++) if (s.upg[i] && UPG[i].k === 'tapPct') pct += UPG[i].v;
  pct += 0.03; // ogni tocco vale sempre almeno il 3% della produzione al secondo
  t = lsum(t, unitRate(st) + L10(pct));
  const fx = st.fx || {};
  return t + (fx.tap || 0) + (fx.combo || 0);
}
function cf(L) { return 1 + 0.12 * (L - 1); }   // i livelli alti costano di più
function genCost(st, k, n) { // costo log10 per comprare n unità del generatore k
  const f = cf(st.s.L), b = st.s.gens[k].b, g = G[k] * f, c = C0[k] * f + b * g;
  if (n === 1) return c;
  // somma geometrica: 10^c * (10^(g n) - 1)/(10^g - 1)
  return c + L10((Math.pow(10, g * n) - 1) / (Math.pow(10, g) - 1));
}
function maxBuy(st, k) {
  const u = st.s.u; if (u === NEG) return 0;
  const f = cf(st.s.L), b = st.s.gens[k].b, g = G[k] * f, c = C0[k] * f + b * g;
  if (u < c) return 0;
  // n = floor(log10(1 + 10^(u-c)*(10^g-1)) / g)
  const x = u - c + L10(Math.pow(10, g) - 1);
  const n = Math.floor((x > 15 ? x : L10(1 + Math.pow(10, x))) / g);
  return Math.max(0, Math.min(n, 1e6));
}
function buyGen(st, k, n) {
  if (n <= 0) return false;
  const c = genCost(st, k, n); if (st.s.u < c) return false;
  st.s.u = lsub(st.s.u, c);
  const gg = st.s.gens[k]; gg.b += n; gg.a = lsum(gg.a, L10(n));
  return true;
}
function upgCost(st, i) { return UPG[i].c * cf(st.s.L); }
function buyUpg(st, i) {
  if (st.s.upg[i]) return false; const c = upgCost(st, i); if (st.s.u < c) return false;
  st.s.u = lsub(st.s.u, c); st.s.upg[i] = true; return true;
}
function tap(st, extra) { const t = tapLog(st) + (extra || 0); st.s.u = lsum(st.s.u, t); st.s.taps++; st.totalTaps++; return t; }

function tick(st, dt) {
  const s = st.s; s.t += dt;
  const ld = L10(dt);
  const prod = [];
  for (let k = 0; k < 4; k++) prod[k] = s.gens[k].a === NEG ? NEG : s.gens[k].a + L10(RATE[k]) + multLog(st, k) + ld;
  // unità
  s.u = lsum(s.u, unitRate(st) + ld);
  for (let k = 1; k < 4; k++) s.gens[k - 1].a = lsum(s.gens[k - 1].a, prod[k]);
  if (exOn(st)) {
    const e = exDef(st); s.exT += dt;
    const rep = (k, r) => { const a = s.gens[k].a; if (a !== NEG) s.gens[k].a = lsum(a, a + L10(r * dt)); };
    if (e.type === 'rep') rep(e.tier - 1, e.r);
    if (e.type === 'mix') rep(e.tier - 1, e.r);
    if (e.type === 'cas') for (let k = 0; k < 4; k++) rep(k, e.r);
  }
  if (s.u > s.best) s.best = s.u;
}
function exReady(st) { const s = st.s; return s.ex === 'no' && s.gens[0].b >= exDef(st).need && s.best >= threshold(s.L) * (0.3 - 0.045 * plv(st, 'ex')); }
function progress(st) { const T = threshold(st.s.L); return st.s.u === NEG ? 0 : Math.max(0, Math.min(1, st.s.u / T)); }
function broken(st) { return st.s.u >= threshold(st.s.L); }
function promote(st) { st.done = Math.max(st.done, st.s.L); st.L = st.s.L + 1; st.s = newLayerState(st.L); }

/* ------------------------------------------------------------------ formattazione */
const SUF = ['', ' mila', ' Mln', ' Mld', ' Bln', ' Bld', ' Trl', ' Trd', ' Qdl', ' Qdd', ' Qnl', ' Qnd'];
function dec(v, d) { return v.toFixed(d).replace('.', ','); }
function fmt(l, opt) {
  opt = opt || {};
  if (l === NEG || !isFinite(l) && l < 0) return '0';
  if (l < 3) {
    const v = Math.pow(10, l);
    if (opt.frac && v < 100) return dec(v, v < 10 ? 2 : 1).replace(/,?0+$/, '') || '0';
    return String(Math.floor(v + 1e-9));
  }
  if (l < 36) {
    const g = Math.floor(l / 3), m = Math.pow(10, l - g * 3);
    if (g === 1) return Math.floor(Math.pow(10, l) + 1e-6).toLocaleString('it-IT');
    return dec(m, m < 10 ? 2 : m < 100 ? 1 : 0) + SUF[g];
  }
  if (l < 1e6) { const e = Math.floor(l), m = Math.pow(10, l - e); return dec(m, 2) + 'e' + e.toLocaleString('it-IT'); }
  return 'e' + fmt(L10(l));
}

const api = { NEG, lsum, lsub, lg, LAYERS, layerDef, threshold, convLog, baseLog, RATE, C0, G, UPG, upgName, upgDesc,
  newGame, newLayerState, PERM, plv, permCost, buyPerm, achCount, bonusLog, tfrGain, prestige, migrate, applyStart, multLog, unitRate, tapLog, genCost, maxBuy, buyGen, upgCost, buyUpg, tap, tick,
  exReady, exDef, exOn, progress, broken, promote, fmt, tileLog, expLog };
if (typeof module !== 'undefined') module.exports = api; else root.ENG = api;
})(this);
