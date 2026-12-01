/* ============================================================
   Il mio Hub — app personale (PWA)
   Tutto il codice è in questo file. Nessun costo, nessun server.
   I dati restano nel telefono (salvataggio locale) + backup in file.
   ============================================================ */
'use strict';

/* ---------- Utilità ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pdate = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (s, n) => { const d = pdate(s); d.setDate(d.getDate() + n); return dstr(d); };
const diffDays = (a, b) => Math.round((pdate(a) - pdate(b)) / 864e5);
const today = () => dstr(new Date());
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const MESI_S = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const DOW = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const DOWL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const slotLabel = i => pad(i * 2) + '–' + pad(i * 2 + 2);
function slotsOf(it) { return it.slots && it.slots.length ? it.slots.map(Number).sort((a, b) => a - b) : (it.slot != null && it.slot !== '' ? [+it.slot] : []); }
function slotRanges(it) { const r = []; slotsOf(it).forEach(x => { const l = r[r.length - 1]; if (l && x === l[1] + 1) l[1] = x; else if (!l || x > l[1]) r.push([x, x]); }); return r; }
const rangeLabel = r => pad(r[0] * 2) + '–' + pad(r[1] * 2 + 2);
const fmtDay = d => { const x = pdate(d); return DOW[x.getDay()] + ' ' + x.getDate() + ' ' + MESI_S[x.getMonth()]; };
const fmtDayLong = d => { const x = pdate(d); return DOWL[x.getDay()] + ' ' + x.getDate() + ' ' + MESI[x.getMonth()]; };
const hm = ts => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function dueLabel(d, t) { t = t || today(); const n = diffDays(d, t); if (n === 0) return 'oggi'; if (n === 1) return 'domani'; if (n === -1) return 'ieri'; return fmtDay(d); }
const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return 'Europe/Rome'; } })();
const CATN = { routine: 'Routine', casa: 'Casa', lavoro: 'Lavoro' };

/* ---------- Regole meteo di partenza ---------- */
const nul = null;
function R(sky, text, icon, o) { return Object.assign({ id: uid(), on: true, when: 'day', lmin: nul, lmax: nul, sky, tmin: nul, tmax: nul, rmin: nul, rmax: nul, wmin: nul, wmax: nul, day: 'any', icon, text }, o || {}); }
function defaultRules() {
  return [
    R('temporale', 'Giornata da dedicare a casa e progetti', 'cloud-storm'),
    R('neve', 'Giornata da dedicare a casa e progetti', 'snowflake'),
    R('any', 'Giornata da dedicare a casa e progetti', 'wind', { wmin: 40 }),
    R('any', 'Giornata ideale per montare un video al chiuso', 'cloud-rain', { rmin: 50 }),
    R('nebbia', 'Atmosfera perfetta per foto suggestive', 'cloud-fog'),
    R('any', 'Meglio uscire presto: giro in bici all\'alba', 'sun', { tmin: 30 }),
    R('sereno', 'Meteo ideale per esplorare un paese vicino', 'map-pin', { tmin: 12, tmax: 27, day: 'weekend' }),
    R('sereno', 'Giornata perfetta per un giro in bici', 'bike', { tmin: 12, tmax: 27, day: 'feriale' }),
    R('nuvoloso', 'Luce morbida, perfetta per un giro fotografico', 'camera', { tmin: 8, tmax: 25, rmax: 30 }),
    R('sereno', 'Aria tersa: ottima per foto e video', 'video', { tmax: 5 }),
    R('any', 'Giornata tranquilla: scegli tu cosa fare', 'mood-smile')
  ].concat(nightRules());
}
function nightRules() {
  const N = (sky, text, icon, o) => R(sky, text, icon, Object.assign({ when: 'night' }, o || {}));
  return [
    N('temporale', 'Stanotte resta a casa: temporale in arrivo', 'cloud-storm'),
    N('neve', 'Neve di notte: luce suggestiva, esci per qualche foto vicino casa', 'snowflake'),
    N('pioggia', 'Pioggia stanotte: resta a casa, ottimo momento per montare', 'cloud-rain'),
    N('nebbia', 'Nebbia nella notte: atmosfera perfetta per video e foto cinematografiche', 'cloud-fog'),
    N('any', 'Vento forte stanotte: meglio restare al chiuso', 'wind', { wmin: 35 }),
    N('any', 'Gelo: metti i guanti e fai solo un giro breve', 'snowflake', { tmax: 2 }),
    N('sereno', 'Luna quasi piena e cielo limpido: ottima luce per foto notturne', 'camera', { lmin: 70 }),
    N('sereno', 'Cielo buio e sereno: perfetto per stelle e lunghe esposizioni', 'camera', { lmax: 25 }),
    N('sereno', 'Serata serena con luna a metà: bella luce per un giro', 'map-pin', { lmin: 26, lmax: 69 }),
    N('nuvoloso', 'Freddo e cielo coperto: giro breve con i guanti', 'wind', { tmax: 8 }),
    N('nuvoloso', 'Luna coperta dalle nuvole: serata da video al chiuso', 'video'),
    N('any', 'Notte tranquilla: scegli tu cosa fare', 'mood-smile')
  ];
}

/* ---------- Stato e salvataggio ---------- */
const KEY = 'hub-personale-v1';
function defaultNotes() { return { lists: [{ id: uid(), title: 'Idee', cards: [] }, { id: uid(), title: 'Da fare', cards: [] }, { id: uid(), title: 'Fatto', cards: [] }] }; }
function defaults() {
  return {
    v: 1, seeded: false,
    settings: { dark: false, hue: 210, sound: true, vol: 80, pitch: 100, mid: false, city: null, gclient: '', lastBackup: null },
    items: [], events: [], done: {}, skip: {}, notes: defaultNotes(), astate: {}, fired: {}, rules: defaultRules(), nightRules: true,
    wx: null, gev: [], gdel: [], glast: null
  };
}
let S = load();
function load() {
  const d = defaults();
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (r) { Object.assign(d, r); d.settings = Object.assign(defaults().settings, r.settings || {}); if (!r.nightRules) { d.rules = (d.rules || []).concat(nightRules()); d.nightRules = true; } }
  } catch (e) { }
  return d;
}
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 120); }
function saveNow() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Memoria piena: esporta un backup'); }
}
function mkItem(type, title, rec, extra) {
  return Object.assign({ id: uid(), type, title, rec, due: null, slot: null, rem: [0], prio: 'media', room: '', created: today(), doneAt: null }, extra || {});
}
function seed() {
  if (S.seeded) return;
  S.items.push(
    mkItem('routine', 'Stretching del mattino', { k: 'daily' }, { slot: 4 }),
    mkItem('routine', 'Colazione e agenda', { k: 'daily' }, { slot: 4 }),
    mkItem('routine', 'Bere acqua', { k: 'daily' }),
    mkItem('routine', 'Rivedere la giornata', { k: 'daily' }, { slot: 10 }),
    mkItem('casa', 'Lavare i piatti', { k: 'daily' }, { slot: 9, room: 'cucina' }),
    mkItem('casa', 'Buttare l\'umido', { k: 'daily' }, { slot: 10, room: 'cucina' }),
    mkItem('casa', 'Passare l\'aspirapolvere', { k: 'week', days: [1, 4] }, { room: 'soggiorno' }),
    mkItem('casa', 'Fare il bucato', { k: 'week', days: [3] }),
    mkItem('casa', 'Pulire il bagno', { k: 'week', days: [6] }, { room: 'bagno' })
  );
  S.seeded = true; S.settings.lastBackup = today(); saveNow();
}

/* ---------- Stato dell'interfaccia ---------- */
const ACT = {}, INP = {}, CHG = {}, SCR = {};
const V = { tab: 'oggi', rtMode: 'oggi', casaMode: 'oggi', lavMode: 'open', calY: new Date().getFullYear(), calM: new Date().getMonth(), calSel: today(), stRange: 7, stSel: null, regTab: 'due', wxDay: null, day: today(), wxLast: 0, wxBusy: false, rng: null, nCard: null, openAfter: null };
const TABS = [['note', 'Note', 'layout-kanban'], ['oggi', 'Oggi', 'layout-dashboard'], ['casa', 'Casa', 'home'], ['lavoro', 'Lavoro', 'briefcase'], ['agenda', 'Agenda', 'calendar'], ['storico', 'Storico', 'chart-bar']];

/* ---------- Tema ---------- */
/* colore automatico: dipende da ora del giorno e meteo di oggi */
function autoHue() {
  const hr = new Date().getHours(), cur = S.wx && S.wx.data && S.wx.data.current, c = cur ? cur.weather_code : null;
  const night = cur && cur.is_day === 0 ? true : (hr >= 21 || hr < 6);
  if (night) return 250;
  if (c != null) {
    if (c >= 95) return 275;
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 185;
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 230;
    if (c === 45 || c === 48 || c === 3) return 215;
    if (c === 2) return 195;
  }
  if (hr < 9 || hr >= 18) return 18;
  return 42;
}
const curHue = () => S.settings.hueAuto === false ? S.settings.hue : autoHue();
function applyTheme() {
  const s = S.settings, d = s.dark, h = curHue(), b = document.body;
  b.classList.toggle('d', !!d);
  b.style.setProperty('--a', 'hsl(' + h + ',70%,' + (d ? 58 : 50) + '%)');
  const l = d ? 'hsl(' + h + ',80%,78%)' : 'hsl(' + h + ',75%,22%)';
  b.style.setProperty('--lb', l);
  b.style.setProperty('--nv', d ? l : '#0d121b');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? '#0d121b' : '#e8edf4';
}

/* ---------- Suoni: colpo di legno pieno e grave (generati nel telefono) ---------- */
let AC = null;
function actx() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function thock(o) {
  try {
    const a = actx(), t = a.currentTime + (o.t0 || 0), k = (S.settings.pitch || 100) / 100, v = S.settings.vol / 100;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cut || 1500; lp.Q.value = .4;
    const mg = a.createGain(); mg.gain.value = Math.min(1, v * 1.15); lp.connect(mg); mg.connect(a.destination);
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = o.wave || 'sine'; osc.frequency.setValueAtTime(o.f0 * k, t); osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1 * k), t + o.d * .8);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g, t + (o.att || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d);
    osc.connect(g); g.connect(lp); osc.start(t); osc.stop(t + o.d + .03);
    if (o.h) {
      const o2 = a.createOscillator(), g2 = a.createGain(); o2.type = 'sine';
      o2.frequency.setValueAtTime(o.f0 * k * o.h, t); o2.frequency.exponentialRampToValueAtTime(Math.max(40, o.f1 * k * o.h), t + o.d * .6);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(o.g * .45, t + .003); g2.gain.exponentialRampToValueAtTime(.0001, t + o.d * .55);
      o2.connect(g2); g2.connect(lp); o2.start(t); o2.stop(t + o.d + .03);
    }
    if (o.n) {
      const nd = Math.floor(a.sampleRate * .03), b = a.createBuffer(1, nd, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < nd; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd, 3);
      const sr = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain();
      sr.buffer = b; nf.type = 'lowpass'; nf.frequency.value = o.nf || 800; ng.gain.value = o.n; sr.connect(nf); nf.connect(ng); ng.connect(lp); sr.start(t);
    }
  } catch (e) { }
}
const T1 = () => thock({ f0: 190, f1: 70, d: .085, g: .9, h: 2, n: .5, nf: 700, cut: 1400 });               /* 1 Legno pieno */
const T4 = () => thock({ f0: 175, f1: 75, d: .075, g: .95, h: 2, att: .006, cut: 1000 });                   /* 4 Tasto morbido */
const T7 = () => { thock({ f0: 185, f1: 70, d: .08, g: .9, h: 2, n: .5, nf: 700, cut: 1300 }); thock({ f0: 150, f1: 58, d: .1, g: .95, h: 2, n: .4, nf: 600, cut: 1200, t0: .09 }); };   /* 7 Doppio tonfo: spunta tolta */
const T8 = () => { thock({ f0: 160, f1: 62, d: .08, g: .9, h: 2, n: .45, nf: 650, cut: 1300 }); thock({ f0: 215, f1: 82, d: .085, g: .9, h: 2, n: .45, nf: 700, cut: 1400, t0: .085 }); };   /* 8 Doppio salita: spunta messa */
const SND = { nav: T1, click: T1, routine: T1, casa: T1, lavoro: T1, meteo: T1, tick: T4, sw: T4, on: T8, off: T7 };
function play(n) { if (S.settings.sound && SND[n]) SND[n](); }
document.addEventListener('pointerdown', () => { try { actx(); } catch (e) { } }, { passive: true });

/* ---------- Avviso a comparsa ---------- */
let toastT = null;
function toast(m) {
  const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ---------- Schermate sovrapposte (pagine e fogli) ---------- */
const LAY = [];
function openLayer(kind, fn, after) {
  const el = document.createElement('div'); el.className = 'lay l-' + kind; $('#layer').appendChild(el);
  const L = { el, fn, kind, after, noRepaint: false }; LAY.push(L); paintLayer(L);
  try { history.pushState({ l: LAY.length }, ''); } catch (e) { }
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return L;
}
function paintLayer(L) {
  const sc = L.el.querySelector('.scroll'), y = sc ? sc.scrollTop : 0;
  L.el.innerHTML = L.fn();
  const n = L.el.querySelector('.scroll'); if (n) n.scrollTop = y;
  syncForms(L.el); if (L.after) L.after(L.el);
}
function popLayer() { const L = LAY.pop(); if (!L) return; if (L.onClose) { try { L.onClose(); } catch (e) { } } L.el.classList.remove('on'); setTimeout(() => L.el.remove(), 380); }
function closeLayer() { if (!LAY.length) return; let ok = false; try { history.back(); ok = true; } catch (e) { } if (!ok) popLayer(); }
window.addEventListener('popstate', () => { if (LAY.length) popLayer(); });
function repaint() { LAY.filter(L => !L.noRepaint).forEach(paintLayer); render(true); }
const sheetHtml = inner => '<div class="back" data-a="close"></div><div class="sheet scroll">' + inner + '</div>';
const pageHtml = inner => '<div class="page scroll">' + inner + '</div>';

/* ---------- Mattoncini grafici ---------- */
const icb = (a, ic, label, extra) => '<button class="ic" data-a="' + a + '" aria-label="' + label + '" ' + (extra || '') + '><i class="ti ti-' + ic + '"></i></button>';
const chip = (a, on, label, extra) => '<button class="chip' + (on ? ' on' : '') + '" data-a="' + a + '" ' + (extra || '') + '>' + label + '</button>';
const hdr = (sm, t, right) => '<div class="h"><div><small>' + sm + '</small><b>' + t + '</b></div><div class="hr">' + (right || '') + '</div></div>';
const opts = (list, sel) => list.map(o => '<option value="' + o[0] + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + o[1] + '</option>').join('');
const val = (f, n) => n === 'slot' ? (checked(f, 'slots')[0] === undefined ? '' : checked(f, 'slots').map(Number).sort((a, b) => a - b)[0] + '') : (f.elements[n] ? f.elements[n].value : '');
const checked = (f, n) => $$('[name="' + n + '"]:checked', f).map(x => x.value);
function syncForms(root) {
  $$('[data-when]', root).forEach(el => {
    const f = el.closest('form'); if (!f) return;
    const ok = el.dataset.when.split(';').every(c => { const p = c.split('='); const v = val(f, p[0]); return p[1] === '*' ? v !== '' : p[1].split('|').indexOf(v) > -1; });
    el.classList.toggle('hide', !ok);
  });
}

/* ---------- Gestione dei tocchi ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = ACT[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el && INP[el.dataset.i]) INP[el.dataset.i](el, e); });
document.addEventListener('change', e => {
  const el = e.target, lay = el.closest('.lay'); if (lay && el.closest('form')) syncForms(lay);
  const x = el.closest('[data-c]'); if (x && CHG[x.dataset.c]) CHG[x.dataset.c](x, e);
});
ACT.close = () => { play('nav'); closeLayer(); };

/* ============================================================
   RICORRENZE, COMPLETAMENTI, AVVISI
   ============================================================ */
function ruleText(r) {
  if (!r) return 'una volta';
  if (r.k === 'daily') return 'ogni giorno';
  if (r.k === 'week') return r.days.length === 7 ? 'ogni giorno' : r.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DOW[d]).join(' · ');
  if (r.k === 'every') return 'ogni ' + r.n + ' giorni';
  if (r.k === 'month') return 'il ' + r.day + ' del mese';
  return '';
}
function monthOcc(day, ref) {
  let y = ref.getFullYear(), m = ref.getMonth();
  const mk = (yy, mm) => { const last = new Date(yy, mm + 1, 0).getDate(); return dstr(new Date(yy, mm, Math.min(day, last))); };
  let o = mk(y, m); if (o > dstr(ref)) { m--; if (m < 0) { m = 11; y--; } o = mk(y, m); } return o;
}
function lastDoneOn(it, upTo) {
  let best = null; for (const d in S.done) if (S.done[d][it.id] && d <= upTo && (!best || d > best)) best = d;
  if (it.doneAt && it.doneAt <= upTo && (!best || it.doneAt > best)) best = it.doneAt;
  for (const d in S.skip) if (S.skip[d][it.id] && d <= upTo && (!best || d > best)) best = d;
  return best;
}
function doneBetween(it, a, b) { for (const d in S.done) if (d >= a && d <= b && S.done[d][it.id]) return true; for (const d in S.skip) if (d >= a && d <= b && S.skip[d][it.id]) return true; return false; }
/* stato di un'attività in un certo giorno: {show, done, late, since} */
function stat(it, date) {
  const r = it.rec, no = { show: false, done: false, late: false }, SK = { show: true, done: false, skipped: true, late: false };
  if (date < it.created) return no;
  if (!r) {
    if (it.doneAt) return it.doneAt === date ? { show: true, done: true, late: false } : no;
    if (it.skipAt) return it.skipAt === date ? SK : no;
    if (!it.due) return { show: true, done: false, late: false };
    if (it.due > date) return no;
    return { show: true, done: false, late: it.due < date, since: it.due };
  }
  if (S.skip[date] && S.skip[date][it.id]) return SK;
  if (r.k === 'daily') return { show: true, done: !!(S.done[date] && S.done[date][it.id]), late: false };
  let occ = null;
  if (r.k === 'week') {
    for (let i = 0; i < 7; i++) { const d = addDays(date, -i); if (r.days.indexOf(pdate(d).getDay()) > -1 && d >= it.created) { occ = d; break; } }
    if (!occ) return no;
  } else if (r.k === 'month') {
    occ = monthOcc(r.day, pdate(date)); if (occ < it.created) return no;
  } else if (r.k === 'every') {
    const ld = lastDoneOn(it, date);
    occ = ld ? addDays(ld, r.n) : it.created;
    if (S.done[date] && S.done[date][it.id]) return { show: true, done: true, late: false };
    if (occ > date) return no;
    return { show: true, done: false, late: occ < date, since: occ };
  }
  if (S.done[date] && S.done[date][it.id]) return { show: true, done: true, late: false };
  if (doneBetween(it, occ, date)) return no;
  return { show: true, done: false, late: occ < date, since: occ };
}
/* Il compito era previsto in quel giorno? (per Storico e Agenda) */
function planned(it, D) {
  if (D < it.created) return false; const r = it.rec;
  if (!r) return it.due === D || it.doneAt === D || it.skipAt === D || (!it.due && it.created === D);
  if (r.k === 'daily') return true;
  if (r.k === 'week') return r.days.indexOf(pdate(D).getDay()) > -1;
  if (r.k === 'month') { const last = new Date(pdate(D).getFullYear(), pdate(D).getMonth() + 1, 0).getDate(); return pdate(D).getDate() === Math.min(r.day, last); }
  if (r.k === 'every') return diffDays(D, it.created) % r.n === 0;
  return false;
}
function isDone(it, date) { if (!it.rec) return it.doneAt === date; return !!(S.done[date] && S.done[date][it.id]); }
function isSkip(it, date) { if (!it.rec) return it.skipAt === date; return !!(S.skip[date] && S.skip[date][it.id]); }
function toggleDone(id, date) {
  const it = S.items.find(x => x.id === id); if (!it) return false; let now;
  if (!it.rec) { now = !it.doneAt; it.doneAt = now ? date : null; it.skipAt = null; if (it.type === 'lavoro') it.status = now ? 'done' : 'todo'; }
  else { S.done[date] = S.done[date] || {}; now = !S.done[date][id]; if (now) { S.done[date][id] = true; if (S.skip[date]) delete S.skip[date][id]; } else delete S.done[date][id]; }
  if (now) { clearNotices(id); }
  gTouchItem(it);
  save(); return now;
}
/* "Saltata": la mansione non conta né come fatta né come mancata (bollino giallo nello Storico) */
function toggleSkip(id, date) {
  const it = S.items.find(x => x.id === id); if (!it) return false; let now;
  if (!it.rec) { now = !it.skipAt; it.skipAt = now ? date : null; if (now) { it.doneAt = null; } if (it.type === 'lavoro') it.status = now ? 'skip' : 'todo'; }
  else { S.skip[date] = S.skip[date] || {}; now = !S.skip[date][id]; if (now) { S.skip[date][id] = true; if (S.done[date]) delete S.done[date][id]; } else delete S.skip[date][id]; }
  if (now) clearNotices(id);
  gTouchItem(it); save(); return now;
}
function clearNotices(id) { for (const k in S.astate) if (k.indexOf(id + '@') === 0) S.astate[k] = { s: 'done' }; }
function todayItems(type, date) {
  const out = S.items.filter(i => i.type === type).map(i => ({ it: i, st: stat(i, date) })).filter(x => x.st.show);
  const ord = x => (x.st.skipped ? 3 : x.st.done ? 2 : 0) + (x.st.late ? -1 : 0);
  out.sort((a, b) => ord(a) - ord(b) || (a.it.slot == null ? 99 : a.it.slot) - (b.it.slot == null ? 99 : b.it.slot) || a.it.title.localeCompare(b.it.title));
  return out;
}
function evOn(e, D) {
  if (!e.rep || e.rep === 'none') return e.date === D;
  if (D < e.date) return false;
  const a = pdate(e.date), b = pdate(D);
  if (e.rep === 'daily') return true;
  if (e.rep === 'weekly') return a.getDay() === b.getDay();
  if (e.rep === 'monthly') return a.getDate() === b.getDate();
  if (e.rep === 'yearly') return a.getDate() === b.getDate() && a.getMonth() === b.getMonth();
  return false;
}
function eventsOn(D) { return S.events.filter(e => evOn(e, D)).sort((a, b) => (a.time || '').localeCompare(b.time || '')); }

/* ---------- Avvisi (calcolati dalle regole, mai persi) ---------- */
function slotStart(slot) { return S.settings.mid ? slot * 2 + 1 : slot * 2; }
function atTs(d, h, m) { const x = pdate(d); x.setHours(h, m || 0, 0, 0); return x.getTime(); }
function computeNotices(fromD, toD) {
  const out = [], seen = {};
  const push = (key, title, at, type, id, extra) => { if (seen[key]) return; seen[key] = 1; out.push(Object.assign({ key, title, at, type, id }, extra || {})); };
  for (const it of S.items) {
    const rngs = slotRanges(it); if (!rngs.length) continue;
    const rem = (it.rem && it.rem.length) ? it.rem : [0], freq = it.freq || 0;
    for (let D = addDays(fromD, -8); D <= addDays(toD, 8); D = addDays(D, 1)) {
      if (!planned(it, D) && !(it.rec && stat(it, D).late && D === today())) continue;
      for (const r of rem) {
        const fd = addDays(D, -r); if (fd < fromD || fd > toD) continue;
        rngs.forEach((rg, ri) => {
          const s0 = slotStart(rg[0]), end = (rg[1] + 1) * 2, n = freq ? Math.max(2, end - s0) : 1;
          for (let k = 0; k < (freq ? n : 1); k++) {
            push(it.id + '@' + D + '#' + r + '.' + k + (ri ? 'r' + ri : ''), it.title, atTs(fd, s0 + (freq ? k * freq : 0), 0), it.type, it.id, { occ: D, r: r });
          }
        });
      }
    }
  }
  for (const e of S.events) {
    const rem = (e.rem && e.rem.length) ? e.rem : [];
    if (!rem.length) continue;
    for (let D = addDays(fromD, -2); D <= addDays(toD, 8); D = addDays(D, 1)) {
      if (!evOn(e, D)) continue;
      const base = e.time ? atTs(D, +e.time.slice(0, 2), +e.time.slice(3, 5)) : atTs(D, 9, 0);
      for (const r of rem) { const at = base - r * 60000; const dd = dstr(new Date(at)); if (dd < fromD || dd > toD) continue; push(e.id + '@' + D + '#m' + r, e.title, at, 'evento', e.id, { occ: D }); }
    }
  }
  out.sort((a, b) => a.at - b.at); return out;
}
function noticeState(n) {
  const s = S.astate[n.key]; if (s && s.s === 'done') return 'done'; if (s && s.s === 'skip') return 'skip';
  if (n.type !== 'evento') { const it = S.items.find(x => x.id === n.id); if (it) { const st = stat(it, n.occ); if (st.done || st.skipped) return 'done'; } }
  const now = Date.now(); const at = (s && s.s === 'snooze') ? s.until : n.at;
  return at <= now ? 'due' : 'soon';
}

/* ============================================================
   SCHEDE PRINCIPALI
   ============================================================ */
function wxHeroHtml() {
  const w = S.wx;
  if (!S.settings.city) return '<div class="g wx" data-a="wxOpen"><i class="ti ti-map-pin big"></i><div><b>Imposta la tua città</b><small>Tocca per attivare il meteo e gli spunti</small></div></div>';
  if (!w || !w.data) return '<div class="g wx" data-a="wxOpen"><i class="ti ti-cloud big"></i><div><b>Meteo in caricamento…</b><small>' + esc(S.settings.city.name) + ' · tocca per aprire</small></div></div>';
  return wxNowCard(w.data, ' data-a="wxOpen"');
}
function rowHtml(x, cat, date, sub) {
  const it = x.it, st = x.st; const tag = [];
  if (st.skipped) tag.push('<span class="tg sk">saltata</span>');
  else if (st.late) tag.push('<span class="tg late">in ritardo</span>');
  else if (it.type === 'lavoro' && it.due) tag.push('<span class="tg">' + dueLabel(it.due, date) + '</span>');
  else if (it.rec && it.rec.k !== 'daily') tag.push('<span class="tg">' + esc(ruleText(it.rec)) + '</span>');
  if (it.type !== 'lavoro' && slotRanges(it).length) tag.push('<span class="tg">' + slotRanges(it).map(rangeLabel).join(' · ') + '</span>');
  if (it.type === 'lavoro') tag.push('<span class="tg p-' + it.prio + '">' + it.prio + '</span>');
  const sb = it.room ? '<small>' + esc(it.room) + '</small>' : '';
  const skBtn = st.done ? '' : '<button class="mini" data-a="skip" data-id="' + it.id + '" data-d="' + date + '" aria-label="' + (st.skipped ? 'Annulla salto' : 'Salta') + '"><i class="ti ti-' + (st.skipped ? 'arrow-back-up' : 'player-skip-forward') + '"></i></button>';
  return '<div class="row' + (st.done ? ' done' : '') + (st.skipped ? ' skipped' : '') + '" data-a="tg" data-id="' + it.id + '" data-d="' + date + '" data-cat="' + cat + '"><div class="ck"><i class="ti ti-' + (st.skipped ? 'player-skip-forward' : 'check') + '"></i></div><div class="tt"><span class="tl">' + esc(it.title) + '</span>' + sb + '<div class="tgs">' + tag.join('') + '</div></div>' + skBtn + '<button class="mini" data-a="editItem" data-id="' + it.id + '" aria-label="Modifica"><i class="ti ti-dots"></i></button></div>';
}
function listHtml(arr, cat, date, empty) {
  if (!arr.length) return '<div class="empty">' + empty + '</div>';
  return arr.map(x => rowHtml(x, cat, date)).join('');
}
function bar(n, t) { return '<div class="bar"><i style="width:' + (t ? Math.round(n / t * 100) : 0) + '%"></i></div>'; }
function weekRoutines(D) {
  const dw = pdate(D).getDay(), mon = addDays(D, -((dw + 6) % 7)); let h = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i), arr = todayItems('routine', d);
    h += '<div class="wkd' + (d === D ? ' now' : '') + '">' + fmtDayLong(d) + (d === D ? ' · oggi' : '') + '</div>' + (arr.length ? listHtml(arr, 'routine', d, '') : '<div class="empty sm">Nessuna routine</div>');
  }
  return h;
}
ACT.rtMode = el => { V.rtMode = el.dataset.m; play('nav'); render(true); };
function viewOggi() {
  const D = V.day, rt = todayItems('routine', D), ca = todayItems('casa', D), la = todayItems('lavoro', D).filter(x => x.st.done ? true : (x.it.due ? x.it.due <= D : true) || x.it.status === 'doing');
  const c = a => a.filter(x => x.st.done).length, nt = a => a.filter(x => !x.st.skipped).length;
  const late = ca.filter(x => x.st.late && !x.st.done).length + la.filter(x => x.st.late && !x.st.done).length;
  const n = noticeCounts();
  const d = pdate(D), g = new Date().getHours(); const sal = g < 6 ? 'Buonanotte' : g < 13 ? 'Buongiorno' : g < 18 ? 'Buon pomeriggio' : 'Buonasera';
  return '<div class="scr-in">' + hdr(fmtDayLong(D), sal, icb('settings', 'settings', 'Impostazioni')) +
    wxHeroHtml() +
    '<div class="sec">' + (V.rtMode === 'sett' ? 'Routine della settimana' : 'Routine di oggi') + '</div><div class="chips">' + chip('rtMode', V.rtMode !== 'sett', 'Oggi', 'data-m="oggi"') + chip('rtMode', V.rtMode === 'sett', 'Settimana', 'data-m="sett"') + '</div><div class="g">' + (V.rtMode === 'sett' ? weekRoutines(D) : listHtml(rt, 'routine', D, 'Nessuna routine. Aggiungila con + qui sotto.')) + '<button class="add" data-a="newItem" data-t="routine"><i class="ti ti-plus"></i> Nuova routine</button></div>' +
    '<div class="two"><div class="g mini-c" data-a="goto" data-t="casa"><small>Casa</small><div class="big2">' + c(ca) + '/' + nt(ca) + '</div>' + bar(c(ca), nt(ca)) + (late ? '<small class="lt">' + late + ' in ritardo</small>' : '') + '</div>' +
    '<div class="g mini-c" data-a="goto" data-t="lavoro"><small>Lavoro</small><div class="big2">' + c(la) + '/' + nt(la) + '</div>' + bar(c(la), nt(la)) + '</div></div>' +
    '<div class="g row" data-a="regOpen"><i class="ti ti-bell big3"></i><div class="tt">Registro avvisi<small>' + (n.due ? n.due + ' da gestire' : 'niente da gestire') + ' · ' + n.soon + ' in arrivo</small></div><i class="ti ti-chevron-right"></i></div>' +
    (S.settings.city ? '' : '') + '</div>';
}
function noticeCounts() {
  const t = today(), ns = computeNotices(addDays(t, -2), addDays(t, 2)); let due = 0, soon = 0;
  ns.forEach(n => { const s = noticeState(n); if (s === 'due' && n.at > Date.now() - 2 * 864e5) due++; else if (s === 'soon' && dstr(new Date(n.at)) === t) soon++; });
  return { due, soon };
}
function viewCasa() {
  const D = V.day, all = todayItems('casa', D); let arr;
  if (V.casaMode === 'oggi') arr = all; else arr = S.items.filter(i => i.type === 'casa').map(i => ({ it: i, st: Object.assign(stat(i, D), { show: true }) })).sort((a, b) => a.it.title.localeCompare(b.it.title));
  const d = all.filter(x => x.st.done).length, nn = all.filter(x => !x.st.skipped).length, p = nn ? Math.round(d / nn * 100) : 0;
  let body;
  if (V.casaMode === 'oggi') {
    const late = arr.filter(x => x.st.late && !x.st.done), rest = arr.filter(x => !(x.st.late && !x.st.done));
    body = (late.length ? '<div class="sec lt">In ritardo</div><div class="g">' + late.map(x => rowHtml(x, 'casa', D)).join('') + '</div>' : '') +
      '<div class="g">' + listHtml(rest, 'casa', D, 'Niente da fare oggi. Ottimo!') + '</div>';
  } else {
    body = '<div class="g">' + (arr.length ? arr.map(x => '<div class="row" data-a="editItem" data-id="' + x.it.id + '"><div class="ic2"><i class="ti ti-' + (x.it.rec ? 'repeat' : 'point') + '"></i></div><div class="tt">' + esc(x.it.title) + '<small>' + esc(ruleText(x.it.rec)) + (x.it.room ? ' · ' + esc(x.it.room) : '') + '</small></div><i class="ti ti-chevron-right"></i></div>').join('') : '<div class="empty">Nessun compito di casa.</div>') + '</div>';
  }
  return '<div class="scr-in">' + hdr('Compiti di casa', 'Casa', icb('newItem', 'plus', 'Aggiungi', 'data-t="casa"')) +
    '<div class="chips">' + chip('casaMode', V.casaMode === 'oggi', 'Oggi', 'data-m="oggi"') + chip('casaMode', V.casaMode === 'tutti', 'Tutti i compiti', 'data-m="tutti"') + '</div>' +
    (V.casaMode === 'oggi' ? '<div class="g"><div class="prow"><span class="lb">Progresso di oggi</span><b>' + d + '/' + nn + ' · ' + p + '%</b></div>' + bar(d, nn) + '</div>' : '') + body + '</div>';
}
function viewLavoro() {
  const D = V.day; const open = S.items.filter(i => i.type === 'lavoro' && !i.doneAt && !i.skipAt), closed = S.items.filter(i => i.type === 'lavoro' && (i.doneAt || i.skipAt));
  const po = { alta: 0, media: 1, bassa: 2 };
  open.sort((a, b) => ((a.due || '9999') > (b.due || '9999') ? 1 : -1) || po[a.prio] - po[b.prio]);
  closed.sort((a, b) => (b.doneAt || b.skipAt).localeCompare(a.doneAt || a.skipAt));
  const list = V.lavMode === 'open' ? open : closed;
  const rows = list.map(i => {
    const x = { it: i, st: i.doneAt ? { show: true, done: true, late: false } : i.skipAt ? { show: true, done: false, skipped: true, late: false } : Object.assign({}, stat(i, D), { show: true }) };
    return rowHtml(x, 'lavoro', D);
  }).join('');
  return '<div class="scr-in">' + hdr('Impegni e scadenze', 'Lavoro', icb('newItem', 'plus', 'Aggiungi', 'data-t="lavoro"')) +
    '<div class="chips">' + chip('lavMode', V.lavMode === 'open', 'Da fare (' + open.length + ')', 'data-m="open"') + chip('lavMode', V.lavMode === 'done', 'Chiusi (' + closed.length + ')', 'data-m="done"') + '</div>' +
    '<div class="g">' + (rows || '<div class="empty">' + (V.lavMode === 'open' ? 'Nessun impegno aperto.' : 'Ancora nulla di completato o saltato.') + '</div>') + '</div></div>';
}
function viewAgenda() {
  const y = V.calY, m = V.calM, first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), t = today();
  let cells = ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => '<span class="w">' + x + '</span>').join('');
  for (let i = 0; i < startDow; i++) cells += '<span class="w"></span>';
  for (let d = 1; d <= dim; d++) {
    const ds = y + '-' + pad(m + 1) + '-' + pad(d);
    const has = S.events.some(e => evOn(e, ds)) || S.items.some(i => !i.rec && i.due === ds);
    cells += '<span data-a="calDay" data-d="' + ds + '" class="' + (ds === t ? 't ' : '') + (ds === V.calSel ? 's ' : '') + (has ? 'dt' : '') + '">' + d + '</span>';
  }
  const sel = V.calSel, evs = eventsOn(sel), its = S.items.filter(i => !i.rec && i.due === sel && (i.type !== 'routine'));
  const rows = evs.map(e => '<div class="row" data-a="editEvent" data-id="' + e.id + '"><i class="ti ti-point cat-' + e.cat + '"></i><div class="tt">' + esc(e.title) + '<small>' + (e.time ? esc(e.time) + ' · ' : '') + CAT_EV[e.cat] + (e.rep && e.rep !== 'none' ? ' · ripetuto' : '') + '</small></div><i class="ti ti-chevron-right"></i></div>').join('') +
    its.map(i => rowHtml({ it: i, st: Object.assign(stat(i, i.doneAt || i.skipAt || sel), { show: true, done: !!i.doneAt, skipped: !!i.skipAt }) }, i.type, sel)).join('');
  return '<div class="scr-in">' + hdr(y, MESI[m].charAt(0).toUpperCase() + MESI[m].slice(1), icb('newEvent', 'plus', 'Nuovo evento', 'data-d="' + sel + '"')) +
    '<div class="g"><div class="calnav">' + icb('calPrev', 'chevron-left', 'Mese precedente') + '<button class="chip" data-a="calToday">Oggi</button>' + icb('calNext', 'chevron-right', 'Mese successivo') + '</div><div class="cal">' + cells + '</div></div>' +
    '<div class="sec">' + fmtDayLong(sel) + '</div><div class="g">' + (rows || '<div class="empty">Nessun evento o scadenza.</div>') + '<button class="add" data-a="newEvent" data-d="' + sel + '"><i class="ti ti-plus"></i> Evento in questo giorno</button></div>' +
    '<div class="g row" data-a="gOpen"><i class="ti ti-brand-google big3"></i><div class="tt">Google Calendar e Tasks<small>' + (S.settings.gclient ? (gTok ? 'collegato' : 'tocca per collegare') : 'non ancora configurato') + '</small></div><i class="ti ti-chevron-right"></i></div></div>';
}
const CAT_EV = { personale: 'Personale', casa: 'Casa', lavoro: 'Lavoro' };
function dayStats(D) {
  const act = S.items.filter(i => planned(i, D) || isDone(i, D) || isSkip(i, D));
  const cats = { routine: [0, 0, 0], casa: [0, 0, 0], lavoro: [0, 0, 0] }; const list = [];
  act.forEach(i => { const sk = isSkip(i, D), dn = !sk && isDone(i, D); if (sk) cats[i.type][2]++; else { cats[i.type][1]++; if (dn) cats[i.type][0]++; } list.push({ it: i, done: dn, skip: sk }); });
  const n = list.filter(x => !x.skip).length, d = list.filter(x => x.done).length;
  return { cats, list, n, d, sk: list.length - n, pct: n ? Math.round(d / n * 100) : null };
}
const LEG = '<div class="leg"><span><i class="ti ti-circle-check ok"></i> fatta</span><span><i class="ti ti-circle-x no"></i> non fatta</span><span><span class="bol"><i class="ti ti-player-skip-forward"></i></span> saltata</span></div>';
function viewStorico() {
  const t = today(), days = V.stRange === 'm' ? 30 : 7, arr = [];
  for (let i = days - 1; i >= 0; i--) { const D = addDays(t, -i); arr.push({ D, s: dayStats(D) }); }
  const sel = V.stSel || t, ds = dayStats(sel);
  const tot = arr.reduce((a, x) => (a[0] += x.s.d, a[1] += x.s.n, a[2] += x.s.sk, a), [0, 0, 0]);
  let streak = 0; for (let i = 0; i < 365; i++) { const s = dayStats(addDays(t, -i)); if (i === 0 && (s.n === 0 || s.pct < 100)) { if (s.n && s.pct < 100 && s.d === 0) continue; } if (s.n && s.pct >= 80) streak++; else if (i === 0) continue; else break; }
  const bars = arr.map(x => { const h = x.s.pct == null ? 4 : Math.max(5, x.s.pct); const lbl = days === 7 ? DOW[pdate(x.D).getDay()].charAt(0).toUpperCase() : (pdate(x.D).getDate() % 5 === 0 ? pdate(x.D).getDate() : ''); return '<div class="bcol' + (x.D === sel ? ' on' : '') + '" data-a="stSel" data-d="' + x.D + '"><div class="bb" style="height:' + h + '%"></div><em>' + lbl + '</em></div>'; }).join('');
  const lst = ds.list.map(x => '<div class="row ro">' + (x.skip ? '<span class="bol"><i class="ti ti-player-skip-forward"></i></span>' : '<i class="ti ti-' + (x.done ? 'circle-check ok' : 'circle-x no') + '"></i>') + '<div class="tt">' + esc(x.it.title) + '<small>' + CATN[x.it.type] + (x.skip ? ' · saltata' : '') + '</small></div></div>').join('');
  const catRow = k => '<div class="cr"><span>' + CATN[k] + '</span><b>' + ds.cats[k][0] + '/' + ds.cats[k][1] + '</b>' + (ds.cats[k][2] ? '<em class="skn">' + ds.cats[k][2] + (ds.cats[k][2] === 1 ? ' saltata' : ' saltate') + '</em>' : '') + '</div>';
  return '<div class="scr-in">' + hdr(days === 7 ? 'Ultimi 7 giorni' : 'Ultimi 30 giorni', 'Storico') +
    '<div class="chips">' + chip('stRange', V.stRange === 7, '7 giorni', 'data-r="7"') + chip('stRange', V.stRange === 'm', '30 giorni', 'data-r="m"') + '</div>' +
    '<div class="g"><div class="bars">' + bars + '</div><div class="stsum"><span>Completati ' + (sel === t ? 'oggi' : DOW[pdate(sel).getDay()] + ' ' + pdate(sel).getDate()) + ': ' + ds.d + ' su ' + ds.n + (ds.sk ? ' · ' + ds.sk + (ds.sk === 1 ? ' saltata' : ' saltate') : '') + '</span><span>Serie: ' + streak + ' g</span></div></div>' +
    '<div class="g"><div class="prow"><span class="lb">' + fmtDayLong(sel) + '</span><b>' + (ds.pct == null ? '—' : ds.pct + '%') + '</b></div>' +
    '<div class="crs">' + catRow('routine') + catRow('casa') + catRow('lavoro') + '</div>' +
    '<div class="stepper">' + icb('stStep', 'chevron-left', 'Giorno prima', 'data-n="-1"') + '<button class="chip" data-a="stStep" data-n="0">Oggi</button>' + icb('stStep', 'chevron-right', 'Giorno dopo', 'data-n="1"') + '</div></div>' +
    '<div class="g">' + (lst || '<div class="empty">Niente in programma quel giorno.</div>') + (lst ? LEG : '') + '</div></div>';
}

/* ---------- Disegno dell'app ---------- */
let curTab = null;
function render(keep) {
  const v = $('#view'); if (!v) return;
  const f = { note: viewNote, oggi: viewOggi, casa: viewCasa, lavoro: viewLavoro, agenda: viewAgenda, storico: viewStorico }[V.tab];
  const y = v.scrollTop, bd = $('#board'), bx = bd ? bd.scrollLeft : 0; v.innerHTML = f(); v.scrollTop = keep ? y : 0;
  if (keep && V.tab === 'note') { const nb = $('#board'); if (nb) nb.scrollLeft = bx; }
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === V.tab));
  curTab = V.tab;
}
function buildTabs() {
  $('#tabs').innerHTML = TABS.map(t => '<button class="tab' + (t[0] === V.tab ? ' on' : '') + '" data-a="tab" data-t="' + t[0] + '"><i class="ti ti-' + t[2] + '"></i><span>' + t[1] + '</span></button>').join('');
}
ACT.tab = el => { V.tab = el.dataset.t; V.day = today(); play('nav'); render(false); };
ACT.goto = el => { V.tab = el.dataset.t; play('nav'); render(false); };
ACT.casaMode = el => { V.casaMode = el.dataset.m; play('nav'); render(true); };
ACT.lavMode = el => { V.lavMode = el.dataset.m; play('nav'); render(true); };
ACT.stRange = el => { V.stRange = el.dataset.r === 'm' ? 'm' : 7; play('tick'); render(true); };
ACT.stSel = el => { V.stSel = el.dataset.d; play('tick'); render(true); };
ACT.stStep = el => { const n = +el.dataset.n; V.stSel = n === 0 ? today() : addDays(V.stSel || today(), n); if (V.stSel > today()) V.stSel = today(); play('tick'); render(true); };
ACT.calPrev = () => { V.calM--; if (V.calM < 0) { V.calM = 11; V.calY--; } play('tick'); render(true); };
ACT.calNext = () => { V.calM++; if (V.calM > 11) { V.calM = 0; V.calY++; } play('tick'); render(true); };
ACT.calToday = () => { const n = new Date(); V.calY = n.getFullYear(); V.calM = n.getMonth(); V.calSel = today(); play('tick'); render(true); };
ACT.calDay = el => { V.calSel = el.dataset.d; play('tick'); render(true); };
ACT.tg = (el, e) => {
  if (e.target.closest('.mini')) return;
  const id = el.dataset.id, d = el.dataset.d || today();
  if (el.classList.contains('skipped')) { toggleSkip(id, d); play('off'); el.classList.remove('skipped'); setTimeout(() => repaint(), 260); return; }
  const on = toggleDone(id, d); play(on ? 'on' : 'off'); if (on && navigator.vibrate) { try { navigator.vibrate(12); } catch (x) { } }
  el.classList.toggle('done', on); el.classList.add('pop'); setTimeout(() => { repaint(); }, 280);
};
ACT.skip = el => {
  const on = toggleSkip(el.dataset.id, el.dataset.d || today()); play(on ? 'tick' : 'off');
  const r = el.closest('.row'); if (r) r.classList.toggle('skipped', on); setTimeout(() => repaint(), 260);
};

/* ============================================================
   MODULI DI INSERIMENTO
   ============================================================ */
const SLOT_OPTS = [['', 'Nessuna fascia']].concat(Array.from({ length: 12 }, (_, i) => [i, slotLabel(i)]));
const DAYBOX = [1, 2, 3, 4, 5, 6, 0];
function itemForm(it, type) {
  const r = it.rec || null; const rk = r ? r.k : 'none';
  const isL = type === 'lavoro';
  const rec = isL
    ? '<label>Ripetizione<select name="rk">' + opts([['none', 'Una volta'], ['week', 'Giorni della settimana'], ['every', 'Ogni N giorni']], rk) + '</select></label>'
    : '<label>Ripetizione<select name="rk">' + opts([['daily', 'Ogni giorno'], ['week', 'Giorni della settimana'], ['every', 'Ogni N giorni'], ['month', 'Ogni mese'], ['none', 'Una volta']], rk === 'none' && !it.id ? 'daily' : rk) + '</select></label>';
  const rem = it.rem || [0];
  return '<form data-f="item" data-id="' + (it.id || '') + '" data-type="' + type + '"><div class="sh-h"><b>' + (it.id ? 'Modifica' : 'Nuova') + ' ' + (type === 'routine' ? 'routine' : type === 'casa' ? 'attività di casa' : 'attività di lavoro') + '</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
    '<label>Titolo<input name="title" value="' + esc(it.title || '') + '" maxlength="80" placeholder="Es. ' + (type === 'casa' ? 'Pulire il bagno' : type === 'lavoro' ? 'Inviare il report' : 'Stretching') + '" autocomplete="off"></label>' + rec +
    '<div class="field" data-when="rk=week"><span class="fl">Giorni</span><div class="days">' + DAYBOX.map(d => '<label class="dbx"><input type="checkbox" name="days" value="' + d + '"' + (r && r.k === 'week' && r.days.indexOf(d) > -1 ? ' checked' : '') + '><span>' + DOW[d].charAt(0).toUpperCase() + '</span></label>').join('') + '</div></div>' +
    '<label data-when="rk=every">Ogni quanti giorni<input name="n" type="number" min="2" max="365" value="' + (r && r.k === 'every' ? r.n : 3) + '"></label>' +
    '<label data-when="rk=month">Giorno del mese<input name="mday" type="number" min="1" max="31" value="' + (r && r.k === 'month' ? r.day : 1) + '"></label>' +
    (isL ? '<label data-when="rk=none">Scadenza<input name="due" type="date" value="' + (it.due || '') + '"></label>' +
      '<label>Priorità<select name="prio">' + opts([['alta', 'Alta'], ['media', 'Media'], ['bassa', 'Bassa']], it.prio || 'media') + '</select></label>' +
      '<label>Stato<select name="status">' + opts([['todo', 'Da fare'], ['doing', 'In corso']], it.status === 'doing' ? 'doing' : 'todo') + '</select></label>' : '') +
    (type === 'casa' ? '<label>Stanza o zona (facoltativo)<input name="room" value="' + esc(it.room || '') + '" maxlength="30" placeholder="Es. cucina"></label>' : '') +
    (!isL ? '' : '') +
    (type !== 'casa' && !isL ? '' : '') +
    '<div class="field"><span class="fl">Fasce orarie dell\'avviso (puoi sceglierne più di una: quelle vicine si uniscono)</span><div class="days wrap">' + Array.from({ length: 12 }, (_, i) => '<label class="dbx w"><input type="checkbox" name="slots" value="' + i + '"' + (slotsOf(it).indexOf(i) > -1 ? ' checked' : '') + '><span>' + slotLabel(i) + '</span></label>').join('') + '</div></div>' +
    '<div class="field" data-when="slot=*"><span class="fl">Quando avvisarmi</span><div class="days wrap">' + [[0, 'Il giorno stesso'], [1, '1 giorno prima'], [2, '2 giorni prima'], [7, '1 settimana prima']].map(o => '<label class="dbx w"><input type="checkbox" name="rem" value="' + o[0] + '"' + (rem.indexOf(o[0]) > -1 ? ' checked' : '') + '><span>' + o[1] + '</span></label>').join('') + '</div></div>' +
    '<label data-when="slot=*">Frequenza dentro la fascia<select name="freq">' + opts([[0, 'Una volta sola'], [1, 'Ogni ora'], ['2', 'Una sola volta (fascia di 2 ore)']].slice(0, 2), it.freq || 0) + '</select></label>' +
    '<div class="btns">' + (it.id ? '<button type="button" class="btn danger" data-a="delItem" data-id="' + it.id + '"><i class="ti ti-trash"></i> Elimina</button>' : '') + '<button type="submit" class="btn pri"><i class="ti ti-check"></i> Salva</button></div></form>';
}
ACT.newItem = el => { const type = el.dataset.t; play('click'); openLayer('sheet', () => sheetHtml(itemForm(draft.it || {}, type)), null).noRepaint = true; draft.it = null; };
const draft = {};
ACT.editItem = (el, e) => { e && e.stopPropagation(); const it = S.items.find(x => x.id === el.dataset.id); if (!it) return; play('click'); openLayer('sheet', () => sheetHtml(itemForm(it, it.type))).noRepaint = true; };
ACT.delItem = el => { if (!confirm('Eliminare questa attività? La sua storia resta nello Storico solo se già completata.')) return; const id = el.dataset.id; const it = S.items.find(x => x.id === id); if (it && it.gid) S.gdel.push({ k: 't', gid: it.gid }); S.items = S.items.filter(x => x.id !== id); for (const d in S.done) delete S.done[d][id]; for (const d in S.skip) delete S.skip[d][id]; clearNotices(id); save(); play('nav'); closeLayer(); setTimeout(() => repaint(), 60); };
function saveItem(f) {
  const id = f.dataset.id, type = f.dataset.type, title = val(f, 'title').trim(); if (!title) { toast('Scrivi un titolo'); return false; }
  const rk = val(f, 'rk'); let rec = null;
  if (rk === 'daily') rec = { k: 'daily' };
  else if (rk === 'week') { const ds = checked(f, 'days').map(Number); if (!ds.length) { toast('Scegli almeno un giorno'); return false; } rec = { k: 'week', days: ds }; }
  else if (rk === 'every') rec = { k: 'every', n: Math.max(2, +val(f, 'n') || 2) };
  else if (rk === 'month') rec = { k: 'month', day: Math.min(31, Math.max(1, +val(f, 'mday') || 1)) };
  const slots = checked(f, 'slots').map(Number).sort((a, b) => a - b), slot = slots.length ? slots[0] : null;
  const rem = checked(f, 'rem').map(Number); const data = { title, rec, slot, slots, rem: slot == null ? [0] : (rem.length ? rem : [0]), freq: +val(f, 'freq') || 0 };
  if (type === 'lavoro') { data.due = rec ? null : (val(f, 'due') || null); data.prio = val(f, 'prio') || 'media'; data.status = val(f, 'status') || 'todo'; }
  if (type === 'casa') data.room = val(f, 'room').trim();
  let it; if (id) { it = S.items.find(x => x.id === id); Object.assign(it, data); if (it.rec) it.doneAt = null; } else { it = mkItem(type, title, rec, data); S.items.push(it); }
  gTouchItem(it); save(); return true;
}
function eventForm(e, d) {
  const rem = e.rem || [10];
  return '<form data-f="event" data-id="' + (e.id || '') + '"><div class="sh-h"><b>' + (e.id ? 'Modifica evento' : 'Nuovo evento') + '</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
    '<label>Titolo<input name="title" value="' + esc(e.title || '') + '" maxlength="80" placeholder="Es. Revisione auto" autocomplete="off"></label>' +
    '<label>Data<input name="date" type="date" value="' + (e.date || d || today()) + '"></label>' +
    '<label>Ora (facoltativa)<input name="time" type="time" value="' + (e.time || '') + '"></label>' +
    '<label>Categoria<select name="cat">' + opts([['personale', 'Personale'], ['casa', 'Casa'], ['lavoro', 'Lavoro']], e.cat || 'personale') + '</select></label>' +
    '<label>Ripetizione<select name="rep">' + opts([['none', 'Nessuna'], ['daily', 'Ogni giorno'], ['weekly', 'Ogni settimana'], ['monthly', 'Ogni mese'], ['yearly', 'Ogni anno']], e.rep || 'none') + '</select></label>' +
    '<div class="field"><span class="fl">Avvisi prima</span><div class="days wrap">' + [[0, 'All\'ora'], [10, '10 min'], [30, '30 min'], [60, '1 ora'], [180, '3 ore'], [1440, '1 giorno'], [2880, '2 giorni'], [10080, '1 settimana']].map(o => '<label class="dbx w"><input type="checkbox" name="rem" value="' + o[0] + '"' + (rem.indexOf(o[0]) > -1 ? ' checked' : '') + '><span>' + o[1] + '</span></label>').join('') + '</div></div>' +
    '<div class="btns">' + (e.id ? '<button type="button" class="btn danger" data-a="delEvent" data-id="' + e.id + '"><i class="ti ti-trash"></i> Elimina</button>' : '') + '<button type="submit" class="btn pri"><i class="ti ti-check"></i> Salva</button></div></form>';
}
ACT.newEvent = el => { play('click'); const d = el.dataset.d || V.calSel || today(); openLayer('sheet', () => sheetHtml(eventForm({}, d))).noRepaint = true; };
ACT.editEvent = el => { const e = S.events.find(x => x.id === el.dataset.id); if (!e) return; play('click'); openLayer('sheet', () => sheetHtml(eventForm(e))).noRepaint = true; };
ACT.delEvent = el => { if (!confirm('Eliminare questo evento?')) return; const e = S.events.find(x => x.id === el.dataset.id); if (e && e.gid) S.gdel.push({ k: 'e', gid: e.gid }); S.events = S.events.filter(x => x.id !== el.dataset.id); save(); play('nav'); closeLayer(); setTimeout(repaint, 60); };
function saveEvent(f) {
  const id = f.dataset.id, title = val(f, 'title').trim(); if (!title) { toast('Scrivi un titolo'); return false; } if (!val(f, 'date')) { toast('Scegli la data'); return false; }
  const data = { title, date: val(f, 'date'), time: val(f, 'time') || '', cat: val(f, 'cat'), rep: val(f, 'rep'), rem: checked(f, 'rem').map(Number) };
  let e; if (id) { e = S.events.find(x => x.id === id); Object.assign(e, data); } else { e = Object.assign({ id: uid() }, data); S.events.push(e); }
  V.calSel = e.date; const dd = pdate(e.date); V.calY = dd.getFullYear(); V.calM = dd.getMonth(); gTouchEvent(e); save(); return true;
}
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault();
  const kind = f.dataset.f; let ok = false;
  if (kind === 'item') ok = saveItem(f); else if (kind === 'event') ok = saveEvent(f); else if (kind === 'rule') ok = saveRule(f); else if (kind === 'list') ok = saveList(f); else if (kind === 'ncard') ok = saveNewCard(f); else if (kind === 'city') { citySearch(val(f, 'q')); return; }
  if (ok) { play('lavoro'); closeLayer(); setTimeout(repaint, 60); if (V.openAfter) { const o = V.openAfter; V.openAfter = null; setTimeout(() => openCard(o.l, o.c), 480); } }
});

/* ============================================================
   REGISTRO AVVISI
   ============================================================ */
function regHtml() {
  const t = today(), ns = computeNotices(addDays(t, -2), addDays(t, 3));
  const rows = { due: [], soon: [], done: [] };
  ns.forEach(n => { const s = noticeState(n); if (s === 'due') { if (n.at > Date.now() - 2 * 864e5) rows.due.push(n); } else if (s === 'soon') rows.soon.push(n); else rows.done.push(n); });
  rows.done = rows.done.filter(n => n.at > Date.now() - 2 * 864e5).reverse();
  const L = rows[V.regTab];
  const nrow = n => { const s = S.astate[n.key]; const ts = (s && s.s === 'snooze') ? s.until : n.at; const dd = dstr(new Date(ts)); const ico = n.type === 'evento' ? 'calendar' : n.type === 'casa' ? 'home' : n.type === 'lavoro' ? 'briefcase' : 'repeat';
    return '<div class="row ro"><i class="ti ti-' + ico + ' ic-c"></i><div class="tt">' + esc(n.title) + '<small>' + dueLabel(dd) + ' · ' + hm(ts) + (n.occ && n.occ !== dd ? ' · per ' + fmtDay(n.occ) : '') + '</small></div>' +
      (V.regTab === 'done' ? '' : '<button class="mini t" data-a="ntDone" data-k="' + esc(n.key) + '" aria-label="Fatto"><i class="ti ti-check"></i></button><button class="mini t" data-a="ntSnz" data-k="' + esc(n.key) + '" aria-label="Rimanda"><i class="ti ti-clock-pause"></i></button><button class="mini t" data-a="ntSkip" data-k="' + esc(n.key) + '" aria-label="Salta"><i class="ti ti-x"></i></button>') + '</div>'; };
  const body = L.length ? L.map(nrow).join('') : '<div class="empty">Niente qui.</div>';
  return pageHtml(hdr('Avvisi', 'Registro', icb('close', 'x', 'Chiudi')) +
    '<div class="chips c3">' + chip('regTab', V.regTab === 'due', 'Da gestire (' + rows.due.length + ')', 'data-m="due"') + chip('regTab', V.regTab === 'soon', 'In arrivo (' + rows.soon.length + ')', 'data-m="soon"') + chip('regTab', V.regTab === 'done', 'Fatti', 'data-m="done"') + '</div>' +
    '<div class="g">' + body + '</div><p class="note">Gli avvisi restano qui anche se li togli dalla tendina del telefono, finché non li segni fatti.</p>');
}
ACT.regOpen = () => { play('click'); V.regTab = 'due'; openLayer('page', regHtml); };
ACT.regTab = el => { V.regTab = el.dataset.m; play('click'); repaint(); };
ACT.ntDone = el => { const n = findNotice(el.dataset.k); S.astate[el.dataset.k] = { s: 'done' }; if (n && n.type !== 'evento') { const it = S.items.find(x => x.id === n.id); if (it && !isDone(it, n.occ) && confirm('Segno anche "' + it.title + '" come completata?')) toggleDone(it.id, today()); } play('click'); save(); repaint(); };
ACT.ntSkip = el => { S.astate[el.dataset.k] = { s: 'skip' }; play('tick'); save(); repaint(); };
ACT.ntSnz = el => { play('click'); openLayer('sheet', () => sheetHtml('<div class="sh-h"><b>Rimanda l\'avviso</b>' + icb('close', 'x', 'Chiudi') + '</div><div class="btns col">' + [['1h', 'Tra un\'ora'], ['slot', 'Alla prossima fascia (2 ore)'], ['tom', 'Domani mattina']].map(o => '<button class="btn" data-a="snz" data-w="' + o[0] + '" data-k="' + esc(el.dataset.k) + '">' + o[1] + '</button>').join('') + '</div>')).noRepaint = true; };
ACT.snz = el => { const w = el.dataset.w, n = new Date(); let until; if (w === '1h') until = Date.now() + 36e5; else if (w === 'slot') { const h = Math.floor(n.getHours() / 2) * 2 + 2; until = atTs(today(), h, 0); } else until = atTs(addDays(today(), 1), 8, 0); S.astate[el.dataset.k] = { s: 'snooze', until }; delete S.fired[el.dataset.k]; save(); play('tick'); closeLayer(); setTimeout(repaint, 60); };
function findNotice(k) { const t = today(); return computeNotices(addDays(t, -3), addDays(t, 4)).find(n => n.key === k); }

/* ============================================================
   METEO (Open-Meteo, gratuito, senza chiave)
   ============================================================ */
const SKIES = [['any', 'Qualsiasi'], ['sereno', 'Sereno'], ['nuvoloso', 'Nuvoloso'], ['nebbia', 'Nebbia'], ['pioggia', 'Pioggia'], ['neve', 'Neve'], ['temporale', 'Temporale']];
const SEV = { sereno: 0, nuvoloso: 1, nebbia: 2, pioggia: 3, neve: 4, temporale: 5 };
const SEVN = ['sereno', 'nuvoloso', 'nebbia', 'pioggia', 'neve', 'temporale'];
function skyOf(c) {
  if (c <= 1) return 'sereno'; if (c <= 3) return 'nuvoloso'; if (c === 45 || c === 48) return 'nebbia';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'pioggia'; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'neve'; if (c >= 95) return 'temporale'; return 'nuvoloso';
}
function wIcon(c, night) {
  const s = skyOf(c); if (s === 'sereno') return c === 0 || c === 1 ? (night ? 'moon' : 'sun') : 'sun'; if (s === 'nuvoloso') return c === 2 ? (night ? 'cloud' : 'cloud') : 'cloud'; if (s === 'nebbia') return 'cloud-fog'; if (s === 'pioggia') return 'cloud-rain'; if (s === 'neve') return 'snowflake'; return 'cloud-storm';
}
const WTXT = { sereno: 'Sereno', nuvoloso: 'Nuvoloso', nebbia: 'Nebbia', pioggia: 'Pioggia', neve: 'Neve', temporale: 'Temporale' };
const ICONS = [['bike', 'Bici'], ['camera', 'Foto'], ['video', 'Video'], ['map-pin', 'Esplorare'], ['home', 'Casa'], ['sun', 'Sole'], ['cloud-rain', 'Pioggia'], ['cloud-fog', 'Nebbia'], ['wind', 'Vento'], ['snowflake', 'Neve'], ['mood-smile', 'Relax'], ['mountain', 'Montagna']];
function hoursOf(w, D) { const out = []; const H = w.hourly; for (let i = 0; i < H.time.length; i++) if (H.time[i].slice(0, 10) === D) out.push({ h: +H.time[i].slice(11, 13), t: H.temperature_2m[i], p: H.precipitation_probability[i] || 0, c: H.weather_code[i], w: H.wind_speed_10m[i] || 0 }); return out; }
function daySummary(w, D) {
  const di = w.daily.time.indexOf(D); if (di < 0) return null; const isT = D === today(); let hrs = hoursOf(w, D);
  let sky = skyOf(w.daily.weather_code[di]), t = w.daily.temperature_2m_max[di], rain = w.daily.precipitation_probability_max[di] || 0, wind = w.daily.wind_speed_10m_max[di] || 0, label = isT ? 'Oggi' : (D === addDays(today(), 1) ? 'Domani' : fmtDay(D));
  if (isT) {
    const nowH = new Date().getHours(); const rest = hrs.filter(x => x.h >= nowH && x.h <= 20);
    if (nowH >= 20 || !rest.length) { const tm = addDays(D, 1), ds = daySummary(w, tm); if (ds) { ds.label = 'Domani'; return ds; } }
    else { sky = SEVN[Math.max.apply(null, rest.map(x => SEV[skyOf(x.c)]))]; t = Math.max.apply(null, rest.map(x => x.t)); rain = Math.max.apply(null, rest.map(x => x.p)); wind = Math.max.apply(null, rest.map(x => x.w)); }
  }
  return { date: D, sky, t, rain, wind, label, tmin: w.daily.temperature_2m_min[di], tmax: w.daily.temperature_2m_max[di], code: w.daily.weather_code[di], dow: pdate(D).getDay() };
}
const isNightH = h => h >= 20 || h < 8;
function moonInfo(d) {
  const jd = d.getTime() / 86400000 + 2440587.5, ph = (((jd - 2451550.1) / 29.530588853) % 1 + 1) % 1, ill = Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100);
  return { ill, name: ['Luna nuova', 'Luna crescente', 'Primo quarto', 'Gibbosa crescente', 'Luna piena', 'Gibbosa calante', 'Ultimo quarto', 'Luna calante'][Math.round(ph * 8) % 8] };
}
function nightHours(w) {
  const h = new Date().getHours(), D = today(), out = [];
  if (h >= 20) { hoursOf(w, D).filter(x => x.h >= h).forEach(x => out.push(Object.assign({ h2: x.h }, x))); hoursOf(w, addDays(D, 1)).filter(x => x.h < 8).forEach(x => out.push(Object.assign({ h2: x.h + 24 }, x))); }
  else hoursOf(w, D).filter(x => x.h >= h && x.h < 8).forEach(x => out.push(Object.assign({ h2: x.h + 24 }, x)));
  return out;
}
function nightSummary(w) {
  const hs = nightHours(w); if (!hs.length) return null; const m = moonInfo(new Date());
  return { night: true, label: 'Stanotte', sky: SEVN[Math.max.apply(null, hs.map(x => SEV[skyOf(x.c)]))], t: Math.min.apply(null, hs.map(x => x.t)), rain: Math.max.apply(null, hs.map(x => x.p)), wind: Math.max.apply(null, hs.map(x => x.w)), dow: new Date().getDay(), moon: m.ill, moonName: m.name };
}
const curSummary = w => (isNightH(new Date().getHours()) && nightSummary(w)) || daySummary(w, today());
function bestNight(w) {
  const hs = nightHours(w); let best = null;
  for (let h = 20; h < 32; h += 2) { const a = hs.filter(x => x.h2 >= h && x.h2 < h + 2); if (!a.length) continue;
    const p = Math.max.apply(null, a.map(x => x.p)), t = a.reduce((q, x) => q + x.t, 0) / a.length, wd = Math.max.apply(null, a.map(x => x.w)), sv = Math.max.apply(null, a.map(x => SEV[skyOf(x.c)]));
    const sc = p * 1.2 + wd * .4 + Math.abs(t - 8) * 2.5 + sv * 8; if (!best || sc < best.sc) best = { sc, h: h % 24, p, t }; }
  return best;
}
function ruleMatch(r, s) {
  if (!r.on) return false; const wh = r.when || 'day'; if (wh !== 'any' && wh !== (s.night ? 'night' : 'day')) return false;
  if (r.lmin != null && (s.moon == null || s.moon < r.lmin)) return false; if (r.lmax != null && s.moon != null && s.moon > r.lmax) return false;
  if (r.sky !== 'any' && r.sky !== s.sky) return false;
  if (r.tmin != null && s.t < r.tmin) return false; if (r.tmax != null && s.t > r.tmax) return false;
  if (r.rmin != null && s.rain < r.rmin) return false; if (r.rmax != null && s.rain > r.rmax) return false;
  if (r.wmin != null && s.wind < r.wmin) return false; if (r.wmax != null && s.wind > r.wmax) return false;
  const we = s.dow === 0 || s.dow === 6; if (r.day === 'weekend' && !we) return false; if (r.day === 'feriale' && we) return false;
  return true;
}
function phraseFor(s) { for (let i = 0; i < S.rules.length; i++) if (ruleMatch(S.rules[i], s)) return { text: S.rules[i].text, icon: S.rules[i].icon, idx: i }; return { text: s.night ? 'Notte tranquilla: scegli tu cosa fare' : 'Giornata tranquilla: scegli tu cosa fare', icon: 'mood-smile', idx: -1 }; }
function wxPhrase(w, day) { const s = curSummary(w) || {}; const p = phraseFor(s); p.label = s.label || 'Oggi'; return p; }
/* La scheda "Adesso": identica in Oggi e nella pagina Meteo */
function wxNowCard(w, attrs) {
  const cur = w.current, cs = curSummary(w) || {}, ph = phraseFor(cs);
  return '<div class="g now"' + (attrs || '') + '><div class="nw"><i class="ti ti-' + wIcon(cur.weather_code, !cur.is_day) + ' huge"></i><div><div class="deg">' + Math.round(cur.temperature_2m) + '°</div><small>' + WTXT[skyOf(cur.weather_code)] + ' · percepita ' + Math.round(cur.apparent_temperature) + '°</small></div></div>' +
    '<div class="ph"><i class="ti ti-' + ph.icon + '"></i><span>' + esc(ph.text) + '</span></div><small class="sub">Vento ' + Math.round(cur.wind_speed_10m) + ' km/h · umidità ' + cur.relative_humidity_2m + '%' + (cs.night ? ' · ' + cs.moonName + ' ' + cs.moon + '%' : '') + '</small></div>';
}
async function fetchWx(force) {
  const c = S.settings.city; if (!c || V.wxBusy) return; if (!force && S.wx && Date.now() - S.wx.at < 30 * 60000) return;
  V.wxBusy = true; if (LAY.length && V.wxOpen) repaint();
  try {
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&timezone=auto&forecast_days=7';
    const r = await fetch(u); if (!r.ok) throw 0; S.wx = { at: Date.now(), data: await r.json() }; save(); V.wxErr = false;
  } catch (e) { V.wxErr = true; if (force) toast('Meteo non raggiungibile: mostro l\'ultimo salvato'); }
  V.wxBusy = false; if (S.settings.hueAuto !== false) applyTheme(); repaint();
}
function bestSlot(w, D) {
  const hs = hoursOf(w, D); let best = null;
  for (let h = 8; h <= 18; h += 2) { const a = hs.filter(x => x.h >= h && x.h < h + 2); if (!a.length) continue; if (D === today() && h + 2 <= new Date().getHours()) continue;
    const p = Math.max.apply(null, a.map(x => x.p)), t = a.reduce((s, x) => s + x.t, 0) / a.length, wd = Math.max.apply(null, a.map(x => x.w)); const sc = p * 1.2 + Math.abs(t - 20) * 3 + wd * .4;
    if (!best || sc < best.sc) best = { sc, h, p, t }; }
  return best;
}
function wxHtml() {
  const c = S.settings.city, w = S.wx && S.wx.data;
  let body = '';
  if (!c) body = '<div class="g"><p class="note">Scegli la tua città per vedere il meteo e gli spunti.</p></div>';
  else if (!w) body = '<div class="g"><div class="empty">' + (V.wxBusy ? 'Caricamento…' : 'Nessun dato. Controlla la connessione e tocca Aggiorna.') + '</div></div>';
  else {
    const cur = w.current, today0 = today(), s = curSummary(w), ph = phraseFor(s), nowH = new Date().getHours();
    const strip = []; const H = w.hourly; const start = H.time.findIndex(x => x.slice(0, 10) === today0 && +x.slice(11, 13) === nowH);
    for (let i = Math.max(0, start); i < Math.min(H.time.length, Math.max(0, start) + 24); i++) strip.push('<div class="hc"><small>' + H.time[i].slice(11, 13) + '</small><i class="ti ti-' + wIcon(H.weather_code[i], +H.time[i].slice(11, 13) >= 20 || +H.time[i].slice(11, 13) < 6) + '"></i><b>' + Math.round(H.temperature_2m[i]) + '°</b><small>' + (H.precipitation_probability[i] || 0) + '%</small></div>');
    const nightNow = isNightH(nowH) && nightSummary(w), best = nightNow ? bestNight(w) : bestSlot(w, today0);
    const days = w.daily.time.map((D, i) => '<div class="row" data-a="wxDay" data-d="' + D + '"><i class="ti ti-' + wIcon(w.daily.weather_code[i]) + ' ic-c big3"></i><div class="tt">' + (D === today0 ? 'Oggi' : D === addDays(today0, 1) ? 'Domani' : DOWL[pdate(D).getDay()]) + '<small>' + fmtDay(D) + ' · pioggia ' + (w.daily.precipitation_probability_max[i] || 0) + '% · vento ' + Math.round(w.daily.wind_speed_10m_max[i]) + ' km/h</small></div><b class="tmm">' + Math.round(w.daily.temperature_2m_min[i]) + '° <span>/</span> ' + Math.round(w.daily.temperature_2m_max[i]) + '°</b></div>').join('');
    body = wxNowCard(w) +
      (best ? '<div class="g row ro"><i class="ti ti-clock-heart ic-c big3"></i><div class="tt">' + (nightNow ? 'Finestra migliore di stanotte' : 'Finestra migliore di oggi') + '<small>' + pad(best.h) + '–' + pad((best.h + 2) % 24) + ' · ' + Math.round(best.t) + '° · pioggia ' + best.p + '%' + (nightNow ? ' · ' + nightNow.moonName + ' ' + nightNow.moon + '%' : '') + '</small></div></div>' : '') +
      '<div class="sec">Prossime 24 ore</div><div class="g"><div class="strip">' + strip.join('') + '</div></div><div class="sec">Prossimi giorni</div><div class="g">' + days + '</div>';
  }
  return pageHtml(hdr(c ? esc(c.name) : 'Meteo', 'Meteo', icb('wxRef', 'refresh', 'Aggiorna') + icb('close', 'x', 'Chiudi')) +
    (w ? '<small class="upd">Aggiornato alle ' + hm(S.wx.at) + (V.wxErr ? ' · offline, dati salvati' : '') + '</small>' : '') + body +
    '<div class="g"><div class="btns col"><button class="btn" data-a="cityOpen"><i class="ti ti-map-pin"></i> Cambia città o posizione</button><button class="btn" data-a="rulesOpen"><i class="ti ti-adjustments"></i> Frasi e regole del meteo</button></div></div>');
}
ACT.wxOpen = () => { play('meteo'); V.wxOpen = true; const L = openLayer('page', wxHtml); L.base = 'wx'; fetchWx(false); };
ACT.wxRef = () => { play('tick'); fetchWx(true); };
ACT.wxDay = el => {
  const D = el.dataset.d, w = S.wx && S.wx.data; if (!w) return; play('click');
  openLayer('sheet', () => {
    const s = daySummary(w, D), di = w.daily.time.indexOf(D); if (!s) return sheetHtml('<div class="empty">Nessun dato</div>');
    const full = Object.assign({}, s); const ph = phraseFor((D === today() ? Object.assign({}, s) : s)); const hs = hoursOf(w, D), best = bestSlot(w, D);
    const rows = hs.filter(x => x.h % 2 === 0 || true).filter((x, i) => x.h % 3 === 0).map(x => '<div class="row ro"><b class="hh">' + pad(x.h) + ':00</b><i class="ti ti-' + wIcon(x.c, x.h >= 20 || x.h < 6) + ' ic-c"></i><div class="tt">' + Math.round(x.t) + '°<small>pioggia ' + x.p + '% · vento ' + Math.round(x.w) + ' km/h</small></div></div>').join('');
    return sheetHtml('<div class="sh-h"><b>' + fmtDayLong(D) + '</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
      '<div class="ph big"><i class="ti ti-' + ph.icon + '"></i><span>' + esc(ph.text) + '</span></div>' +
      '<div class="kv"><div><small>Minima</small><b>' + Math.round(w.daily.temperature_2m_min[di]) + '°</b></div><div><small>Massima</small><b>' + Math.round(w.daily.temperature_2m_max[di]) + '°</b></div><div><small>Pioggia</small><b>' + (w.daily.precipitation_probability_max[di] || 0) + '%</b></div><div><small>Vento</small><b>' + Math.round(w.daily.wind_speed_10m_max[di]) + '</b></div></div>' +
      '<div class="kv two2"><div><small>Alba</small><b>' + w.daily.sunrise[di].slice(11, 16) + '</b></div><div><small>Tramonto</small><b>' + w.daily.sunset[di].slice(11, 16) + '</b></div></div>' +
      (best ? '<p class="note">Finestra migliore: ' + pad(best.h) + '–' + pad(best.h + 2) + '</p>' : '') + '<div class="g inner">' + rows + '</div>');
  }).noRepaint = true;
};
/* città */
function cityHtml(res, msg) {
  return sheetHtml('<form data-f="city"><div class="sh-h"><b>La tua città</b>' + icb('close', 'x', 'Chiudi') + '</div><label>Cerca<input name="q" placeholder="Es. Verona" autocomplete="off" value="' + esc(V.cityQ || '') + '"></label><div class="btns"><button type="submit" class="btn pri"><i class="ti ti-search"></i> Cerca</button><button type="button" class="btn" data-a="gps"><i class="ti ti-current-location"></i> Usa il GPS</button></div></form>' +
    (msg ? '<p class="note">' + msg + '</p>' : '') + (res || []).map((r, i) => '<div class="row" data-a="cityPick" data-i="' + i + '"><i class="ti ti-map-pin ic-c"></i><div class="tt">' + esc(r.name) + '<small>' + esc([r.admin1, r.country].filter(Boolean).join(', ')) + '</small></div></div>').join(''));
}
let cityRes = [], cityLay = null;
ACT.cityOpen = () => { play('click'); cityRes = []; cityLay = openLayer('sheet', () => cityHtml(cityRes, V.cityMsg)); cityLay.noRepaint = true; };
async function citySearch(q) {
  q = (q || '').trim(); if (q.length < 2) { toast('Scrivi il nome della città'); return; } V.cityQ = q; V.cityMsg = 'Cerco…'; if (cityLay) paintLayer(cityLay);
  try { const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=6&language=it'); const j = await r.json(); cityRes = j.results || []; V.cityMsg = cityRes.length ? '' : 'Nessun risultato'; } catch (e) { V.cityMsg = 'Nessuna connessione'; }
  if (cityLay) paintLayer(cityLay);
}
ACT.cityPick = el => { const r = cityRes[+el.dataset.i]; if (!r) return; S.settings.city = { name: r.name, lat: r.latitude, lon: r.longitude }; S.wx = null; save(); play('lavoro'); closeLayer(); setTimeout(() => { fetchWx(true); }, 100); };
ACT.gps = () => {
  if (!navigator.geolocation) { toast('GPS non disponibile'); return; } V.cityMsg = 'Cerco la posizione…'; if (cityLay) paintLayer(cityLay);
  navigator.geolocation.getCurrentPosition(p => { S.settings.city = { name: 'La mia posizione', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }; S.wx = null; save(); play('lavoro'); closeLayer(); setTimeout(() => fetchWx(true), 100); }, () => { V.cityMsg = 'Posizione negata: cerca la città a mano'; if (cityLay) paintLayer(cityLay); }, { timeout: 12000 });
};
/* frasi e regole */
function ruleDesc(r) {
  const p = []; if (r.sky !== 'any') p.push(WTXT[r.sky] || r.sky);
  if (r.tmin != null || r.tmax != null) p.push('temp ' + (r.tmin != null ? r.tmin : '…') + '–' + (r.tmax != null ? r.tmax : '…') + '°');
  if (r.rmin != null || r.rmax != null) p.push('pioggia ' + (r.rmin != null ? '≥' + r.rmin : '') + (r.rmax != null ? ' ≤' + r.rmax : '') + '%');
  if (r.wmin != null || r.wmax != null) p.push('vento ' + (r.wmin != null ? '≥' + r.wmin : '') + (r.wmax != null ? ' ≤' + r.wmax : '') + ' km/h');
  if (r.lmin != null || r.lmax != null) p.push('luna ' + (r.lmin != null ? '≥' + r.lmin : '') + (r.lmax != null ? ' ≤' + r.lmax : '') + '%');
  if (r.day !== 'any') p.push(r.day === 'weekend' ? 'weekend' : 'feriali');
  const wh = r.when || 'day'; return (wh === 'night' ? 'NOTTE 20–08 · ' : wh === 'any' ? 'GIORNO E NOTTE · ' : '') + (p.length ? p.join(' · ') : 'sempre');
}
function rulesHtml() {
  const rows = S.rules.map((r, i) => '<div class="row ro' + (r.on ? '' : ' off') + '"><div class="ic2"><i class="ti ti-' + r.icon + '"></i></div><div class="tt">' + esc(r.text) + '<small>' + (i + 1) + '. ' + esc(ruleDesc(r)) + '</small></div>' +
    '<button class="mini t" data-a="ruleUp" data-i="' + i + '" aria-label="Su"><i class="ti ti-arrow-up"></i></button><button class="mini t" data-a="ruleDn" data-i="' + i + '" aria-label="Giù"><i class="ti ti-arrow-down"></i></button><button class="mini t" data-a="ruleEdit" data-i="' + i + '" aria-label="Modifica"><i class="ti ti-pencil"></i></button></div>').join('');
  return pageHtml(hdr('Come scelgo la frase', 'Regole meteo', icb('ruleNew', 'plus', 'Nuova regola') + icb('close', 'x', 'Chiudi')) +
    '<p class="note">L\'app scorre la lista dall\'alto e usa la <b>prima regola che combacia</b> col meteo. Sposta le regole con le frecce per cambiare la priorità.</p><div class="g">' + rows + '</div>' +
    '<div class="g"><div class="btns col"><button class="btn" data-a="ruleReset"><i class="ti ti-restore"></i> Ripristina le regole di partenza</button></div></div>');
}
ACT.rulesOpen = () => { play('click'); openLayer('page', rulesHtml); };
ACT.ruleUp = el => { const i = +el.dataset.i; if (i > 0) { const t = S.rules[i]; S.rules[i] = S.rules[i - 1]; S.rules[i - 1] = t; save(); play('tick'); repaint(); } };
ACT.ruleDn = el => { const i = +el.dataset.i; if (i < S.rules.length - 1) { const t = S.rules[i]; S.rules[i] = S.rules[i + 1]; S.rules[i + 1] = t; save(); play('tick'); repaint(); } };
ACT.ruleReset = () => { if (!confirm('Ripristinare le regole di partenza? Le tue modifiche andranno perse.')) return; S.rules = defaultRules(); save(); play('nav'); repaint(); };
function ruleForm(r, i) {
  const n = v => v == null ? '' : v;
  return '<form data-f="rule" data-i="' + (i == null ? '' : i) + '"><div class="sh-h"><b>' + (i == null ? 'Nuova regola' : 'Modifica regola') + '</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
    '<label>Frase<input name="text" value="' + esc(r.text || '') + '" maxlength="80" placeholder="Es. Giornata perfetta per un giro in bici" autocomplete="off"></label>' +
    '<label>Quando<select name="when">' + opts([['day', 'Di giorno (08–20)'], ['night', 'Di notte (20–08)'], ['any', 'Sempre']], r.when || 'day') + '</select></label>' +
    '<label>Cielo<select name="sky">' + opts(SKIES, r.sky || 'any') + '</select></label>' +
    '<div class="two3"><label>Temp. da (°)<input name="tmin" type="number" inputmode="decimal" value="' + n(r.tmin) + '"></label><label>a (°)<input name="tmax" type="number" inputmode="decimal" value="' + n(r.tmax) + '"></label></div>' +
    '<div class="two3"><label>Pioggia da (%)<input name="rmin" type="number" min="0" max="100" value="' + n(r.rmin) + '"></label><label>a (%)<input name="rmax" type="number" min="0" max="100" value="' + n(r.rmax) + '"></label></div>' +
    '<div class="two3"><label>Vento da (km/h)<input name="wmin" type="number" min="0" value="' + n(r.wmin) + '"></label><label>a (km/h)<input name="wmax" type="number" min="0" value="' + n(r.wmax) + '"></label></div>' +
    '<div class="two3"><label>Luna da (% luce)<input name="lmin" type="number" min="0" max="100" value="' + n(r.lmin) + '"></label><label>a (%)<input name="lmax" type="number" min="0" max="100" value="' + n(r.lmax) + '"></label></div>' +
    '<label>Giorno<select name="day">' + opts([['any', 'Tutti'], ['feriale', 'Solo feriali'], ['weekend', 'Solo weekend']], r.day || 'any') + '</select></label>' +
    '<label>Icona<select name="icon">' + opts(ICONS, r.icon || 'mood-smile') + '</select></label>' +
    '<label class="ckl"><input type="checkbox" name="on" value="1"' + (r.on === false ? '' : ' checked') + '> Regola attiva</label>' +
    '<p class="note">Lascia vuoti i campi che non ti servono. La luna vale solo di notte: 0% = nuova, 100% = piena. La temperatura di notte è la minima prevista.</p>' +
    '<div class="btns">' + (i != null ? '<button type="button" class="btn danger" data-a="ruleDel" data-i="' + i + '"><i class="ti ti-trash"></i> Elimina</button>' : '') + '<button type="submit" class="btn pri"><i class="ti ti-check"></i> Salva</button></div></form>';
}
ACT.ruleNew = () => { play('click'); openLayer('sheet', () => sheetHtml(ruleForm({}, null))).noRepaint = true; };
ACT.ruleEdit = el => { const i = +el.dataset.i; play('click'); openLayer('sheet', () => sheetHtml(ruleForm(S.rules[i], i))).noRepaint = true; };
ACT.ruleDel = el => { if (!confirm('Eliminare questa regola?')) return; S.rules.splice(+el.dataset.i, 1); save(); play('nav'); closeLayer(); setTimeout(repaint, 60); };
function saveRule(f) {
  const text = val(f, 'text').trim(); if (!text) { toast('Scrivi la frase'); return false; }
  const num = n => { const v = val(f, n); return v === '' ? null : +v; };
  const r = { id: uid(), on: checked(f, 'on').length > 0, sky: val(f, 'sky'), tmin: num('tmin'), tmax: num('tmax'), rmin: num('rmin'), rmax: num('rmax'), wmin: num('wmin'), wmax: num('wmax'), lmin: num('lmin'), lmax: num('lmax'), when: val(f, 'when') || 'day', day: val(f, 'day'), icon: val(f, 'icon'), text };
  if (f.dataset.i === '') S.rules.splice(Math.max(0, S.rules.length - 1), 0, r); else { r.id = S.rules[+f.dataset.i].id; S.rules[+f.dataset.i] = r; } save(); return true;
}

/* ============================================================
   NOTE: bacheca a liste e schede (stile Trello) con editor formattato
   ============================================================ */
const HCOL = ['', '#ffffff', '#fde047', '#fda4af', '#86efac', '#7dd3fc', '#c4b5fd'];
const okCol = c => /^(#[0-9a-f]{3,8}|hsl\(\d{1,3},\d{1,3}%,\d{1,3}%\))$/i.test(c || '');
const hueOf = (c, d) => { const m = /^hsl\((\d+),/.exec(c || ''); return m ? +m[1] : d; };
const TXC = h => 'hsl(' + h + ',85%,42%)', CDC = h => 'hsl(' + h + ',90%,85%)';
function nb() { if (!S.notes || !Array.isArray(S.notes.lists)) S.notes = defaultNotes(); return S.notes; }
function findCard(l, c) { const L = nb().lists.find(x => x.id === l); if (!L) return null; const i = L.cards.findIndex(x => x.id === c); return i < 0 ? null : { L, i, c: L.cards[i] }; }
function cleanHtml(h) {
  const OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, FONT: 1, SPAN: 1, DIV: 1, BR: 1, P: 1, UL: 1, OL: 1, LI: 1, H2: 1, H3: 1, BLOCKQUOTE: 1, SUB: 1, SUP: 1 };
  const t = document.createElement('template'); t.innerHTML = String(h || '');
  (function walk(n) {
    Array.from(n.childNodes).forEach(c => {
      if (c.nodeType === 3) return;
      if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && /^(SCRIPT|STYLE)$/.test(c.tagName)) { c.remove(); return; } while (c.firstChild) n.insertBefore(c.firstChild, c); c.remove(); return; }
      Array.from(c.attributes).forEach(a => {
        if (a.name === 'size' && /^[1-7]$/.test(a.value)) return;
        if (c.tagName === 'DIV' && a.name === 'class' && a.value === 'ck-line') return;
        if (c.tagName === 'DIV' && a.name === 'data-ck' && /^[01]$/.test(a.value)) return;
        if (a.name === 'color' && /^#?[0-9a-f]{3,8}$/i.test(a.value)) return;
        if (a.name === 'style') { const keep = a.value.split(';').map(x => x.trim()).filter(x => /^(color|background-color|font-size|font-weight|font-style|text-decoration(-line)?|text-align)\s*:\s*[#a-z0-9(),.\s%-]+$/i.test(x) && !/url|expression/i.test(x)); if (keep.length) c.setAttribute('style', keep.join(';')); else c.removeAttribute('style'); return; }
        c.removeAttribute(a.name);
      });
      walk(c);
    });
  })(t.content);
  return t.innerHTML;
}
function plainOf(h) { const d = document.createElement('div'); d.innerHTML = cleanHtml(h).replace(/<\/(div|p|li|h2|h3|blockquote)>|<br>/gi, ' '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
function viewNote() {
  const N = nb();
  const cols = N.lists.map((L, li) => {
    const cards = L.cards.map(c => {
      const pv = plainOf(c.html);
      return '<div class="ncard' + (c.done ? ' dn' : '') + '" data-a="cardOpen" data-l="' + L.id + '" data-c="' + c.id + '"' + (okCol(c.color) ? ' style="--cc:' + c.color + '"' : '') + '>' + '<button type="button" class="nck' + (c.done ? ' on' : '') + '" data-a="cardTick" data-l="' + L.id + '" data-c="' + c.id + '" aria-label="Spunta scheda"><i class="ti ti-check"></i></button><b' + (c.tcol && okCol(c.tcol) ? ' style="color:' + c.tcol + '"' : '') + '>' + esc(c.title || 'Senza titolo') + '</b>' + (pv ? '<p>' + esc(pv.slice(0, 110)) + (pv.length > 110 ? '…' : '') + '</p>' : '') + '</div>';
    }).join('');
    return '<section class="ncol"><div class="nch"><b>' + esc(L.title) + '</b><span class="cnt">' + L.cards.length + '</span><button class="mini" data-a="listEdit" data-l="' + L.id + '" aria-label="Modifica lista"><i class="ti ti-dots"></i></button></div>' +
      '<div class="ncs">' + (cards || '<div class="empty">Nessuna scheda</div>') + '</div>' +
      '<button class="nadd" data-a="cardNew" data-l="' + L.id + '"><i class="ti ti-plus"></i> Aggiungi scheda</button></section>';
  }).join('');
  return '<div class="scr-in">' + hdr('Bacheca', 'Note', icb('listNew', 'plus', 'Nuova lista')) + '</div><div class="board" id="board">' + cols +
    '<button class="ncol newl" data-a="listNew"><i class="ti ti-plus"></i> Nuova lista</button></div>';
}
function listForm(L) {
  return '<form data-f="list" data-l="' + (L ? L.id : '') + '"><div class="sh-h"><b>' + (L ? 'Modifica lista' : 'Nuova lista') + '</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
    '<label>Nome<input name="title" value="' + esc(L ? L.title : '') + '" maxlength="40" placeholder="Es. Idee" autocomplete="off"></label>' +
    '<div class="btns">' + (L ? '<button type="button" class="btn" data-a="listMove" data-l="' + L.id + '" data-s="-1" aria-label="Sposta a sinistra"><i class="ti ti-arrow-left"></i></button><button type="button" class="btn" data-a="listMove" data-l="' + L.id + '" data-s="1" aria-label="Sposta a destra"><i class="ti ti-arrow-right"></i></button><button type="button" class="btn danger" data-a="listDel" data-l="' + L.id + '"><i class="ti ti-trash"></i></button>' : '') + '<button type="submit" class="btn pri"><i class="ti ti-check"></i> Salva</button></div></form>';
}
function saveList(f) {
  const t = val(f, 'title').trim(); if (!t) { toast('Scrivi il nome'); return false; }
  const N = nb(), id = f.dataset.l;
  if (id) { const L = N.lists.find(x => x.id === id); if (L) L.title = t; } else N.lists.push({ id: uid(), title: t, cards: [] });
  save(); return true;
}
ACT.listNew = () => { play('click'); openLayer('sheet', () => sheetHtml(listForm(null))).noRepaint = true; };
ACT.listEdit = el => { const L = nb().lists.find(x => x.id === el.dataset.l); if (!L) return; play('click'); openLayer('sheet', () => sheetHtml(listForm(L))).noRepaint = true; };
ACT.listMove = el => {
  const N = nb(), i = N.lists.findIndex(x => x.id === el.dataset.l), j = i + +el.dataset.s; if (i < 0 || j < 0 || j >= N.lists.length) return;
  const t = N.lists[i]; N.lists[i] = N.lists[j]; N.lists[j] = t; save(); play('tick'); render(true);
};
ACT.listDel = el => {
  const N = nb(), L = N.lists.find(x => x.id === el.dataset.l); if (!L) return;
  if (!confirm('Eliminare la lista "' + L.title + '"' + (L.cards.length ? ' e le sue ' + L.cards.length + ' schede' : '') + '?')) return;
  N.lists = N.lists.filter(x => x !== L); save(); play('off'); closeLayer(); setTimeout(() => render(true), 60);
};
ACT.cardNew = el => {
  const l = el.dataset.l; play('click');
  openLayer('sheet', () => sheetHtml('<form data-f="ncard" data-l="' + l + '"><div class="sh-h"><b>Nuova scheda</b>' + icb('close', 'x', 'Chiudi') + '</div><label>Titolo<input name="title" maxlength="80" placeholder="Es. Idea per il weekend" autocomplete="off"></label><div class="btns"><button type="submit" class="btn pri"><i class="ti ti-check"></i> Crea e scrivi</button></div></form>')).noRepaint = true;
};
function saveNewCard(f) {
  const t = val(f, 'title').trim(); if (!t) { toast('Scrivi il titolo'); return false; }
  const L = nb().lists.find(x => x.id === f.dataset.l); if (!L) return false;
  const c = { id: uid(), title: t, html: '', color: '', upd: Date.now() }; L.cards.push(c); save(); V.openAfter = { l: L.id, c: c.id }; return true;
}
/* ---- editor della scheda ---- */
let nSel = null;
function curPt() { const ed = $('#ced'); if (!ed) return 12; let n = nSel ? nSel.startContainer : null; if (!n || !ed.contains(n)) n = ed; if (n.nodeType === 3) n = n.parentElement; return Math.round(parseFloat(getComputedStyle(n).fontSize) * 0.75); }
let pend = null;   /* dimensione scelta senza testo selezionato: vale per quello che scrivi dopo */
function showPt() { const v = $('#fsv'); if (v) v.textContent = pend != null ? pend : curPt(); }
document.addEventListener('selectionchange', () => { const ed = $('#ced'); const s = window.getSelection(); if (ed && s.rangeCount && ed.contains(s.anchorNode)) { nSel = s.getRangeAt(0).cloneRange(); showPt(); } });
document.addEventListener('mousedown', e => { if (e.target.closest('.fmt button')) e.preventDefault(); });
function cardPage(l, c) {
  const f = findCard(l, c); if (!f) return pageHtml('<p class="empty">Scheda non trovata</p>');
  const k = f.c, B = (cmd, ic, lab, extra) => '<button type="button" class="fb" data-a="fmt" data-cmd="' + cmd + '" ' + (extra || '') + ' aria-label="' + lab + '"><i class="ti ti-' + ic + '"></i></button>';
  const ids = 'data-l="' + l + '" data-c="' + c + '"';
  return pageHtml('<div class="h"><div><small>Scheda</small></div><div class="hr">' + icb('cardDel', 'trash', 'Elimina scheda', ids) + icb('close', 'check', 'Fatto') + '</div></div>' +
    '<input class="ctitle" id="ctitle" data-i="ctitle"' + (k.tcol && okCol(k.tcol) ? ' style="color:' + k.tcol + '"' : '') + ' value="' + esc(k.title) + '" maxlength="80" placeholder="Titolo" autocomplete="off">' +
    '<div class="fmt">' +
    '<div class="fr">' + B('bold', 'bold', 'Grassetto') + B('italic', 'italic', 'Corsivo') + B('underline', 'underline', 'Sottolineato') + B('strikeThrough', 'strikethrough', 'Barrato') + B('superscript', 'superscript', 'Apice') + B('subscript', 'subscript', 'Pedice') + B('removeFormat', 'clear-formatting', 'Pulisci formato') + B('undo', 'arrow-back-up', 'Annulla') + B('redo', 'arrow-forward-up', 'Ripeti') + '</div>' +
    '<div class="fr nov"><span class="fl">Dimensione</span><span class="fsw"><button type="button" class="fsv" data-a="fszList" aria-label="Scegli la dimensione"><b id="fsv">12</b> pt <i class="ti ti-chevron-down"></i></button></span></div>' +
    '<div class="fr">' + B('formatBlock', 'h-2', 'Titolo grande', 'data-v="H2"') + B('formatBlock', 'h-3', 'Titolo medio', 'data-v="H3"') + B('formatBlock', 'blockquote', 'Citazione', 'data-v="BLOCKQUOTE"') + B('formatBlock', 'text-size', 'Testo normale', 'data-v="DIV"') + B('insertUnorderedList', 'list', 'Elenco puntato') + B('insertOrderedList', 'list-numbers', 'Elenco numerato') + '<button type="button" class="fb" data-a="ckList" aria-label="Caselle da spuntare"><i class="ti ti-checkbox"></i></button>' + B('indent', 'indent-increase', 'Rientro') + B('outdent', 'indent-decrease', 'Riduci rientro') + '</div>' +
    '<div class="fr">' + B('justifyLeft', 'align-left', 'A sinistra') + B('justifyCenter', 'align-center', 'Centrato') + B('justifyRight', 'align-right', 'A destra') + B('justifyFull', 'align-justified', 'Giustificato') + '</div>' +
    '<div class="fr"><span class="fl">Colore di</span><button type="button" class="fb tx cltg on" data-a="colTarget" data-v="testo">Testo</button><button type="button" class="fb tx cltg" data-a="colTarget" data-v="titolo">Titolo</button></div>' +
    '<div class="fr"><span class="pvc" style="background:' + TXC(220) + '"></span><input type="range" class="hs ht" min="0" max="359" value="220" data-i="tcol" data-c="tcol" aria-label="Colore testo"><button type="button" class="fb tx" data-a="fmt" data-cmd="foreColor" data-v="auto">Auto</button></div>' +
    '<div class="fr"><span class="fl">Evidenzia</span>' + HCOL.map(x => '<button type="button" class="sw2' + (x ? '' : ' none') + '" style="background:' + (x || 'transparent') + '" data-a="fmt" data-cmd="hiliteColor" data-v="' + (x || 'transparent') + '" aria-label="Evidenziatore ' + (x || 'nessuno') + '"></button>').join('') + '</div>' +
    '</div>' +
    '<div class="ced" id="ced" data-i="ced" contenteditable="true" role="textbox" aria-multiline="true" data-ph="Scrivi qui…">' + cleanHtml(k.html) + '</div>' +
    '<div class="cmeta"><div class="lblx">Colore scheda</div><div class="srow"><span class="pvc" style="background:' + (okCol(k.color) ? k.color : 'transparent') + '"></span><input type="range" class="hs hp" min="0" max="359" value="' + hueOf(k.color, 50) + '" data-i="ccol" data-c="ccol" aria-label="Colore scheda"><button type="button" class="btn sm" data-a="cardColor" ' + ids + ' data-v="">Nessuno</button></div>' +
    '<label>Sposta nella lista<select data-c="cardTo" data-l="' + l + '" data-cid="' + c + '">' + nb().lists.map(L => '<option value="' + L.id + '"' + (L.id === l ? ' selected' : '') + '>' + esc(L.title) + '</option>').join('') + '</select></label>' +
    '<div class="btns"><button type="button" class="btn" data-a="cardUp" ' + ids + ' data-s="-1"><i class="ti ti-arrow-up"></i> Su</button><button type="button" class="btn" data-a="cardUp" ' + ids + ' data-s="1"><i class="ti ti-arrow-down"></i> Giù</button></div></div>');
}
function openCard(l, c) {
  play('click');
  const L = openLayer('page', () => cardPage(l, c), null); L.noRepaint = true; L.card = { l, c };
  L.onClose = () => { flushCard(L.card); render(true); };
  try { document.execCommand('styleWithCSS', false, true); } catch (e) { }
}
ACT.cardOpen = el => { V.colT = 'testo'; openCard(el.dataset.l, el.dataset.c); };
ACT.cardTick = el => { const f = findCard(el.dataset.l, el.dataset.c); if (!f) return; f.c.done = !f.c.done; f.c.upd = Date.now(); save(); play(f.c.done ? 'on' : 'off'); render(true); };
ACT.colTarget = el => { V.colT = el.dataset.v; $$('.cltg').forEach(b => b.classList.toggle('on', b.dataset.v === V.colT)); const r = $('.ht'), l = curCard(); if (r && l && V.colT === 'titolo') { const f = findCard(l.l, l.c); const m = f && /hsl\((\d+)/.exec(f.c.tcol || ''); if (m) { r.value = m[1]; INP.tcol(r); } } play('tick'); };
function flushCard(r) {
  const f = findCard(r.l, r.c); if (!f) return; const ed = $('#ced'), ti = $('#ctitle');
  if (ed) f.c.html = cleanHtml(ed.innerHTML); if (ti) f.c.title = ti.value.trim() || 'Senza titolo'; f.c.upd = Date.now(); saveNow();
}
function curCard() { const L = LAY[LAY.length - 1]; return L && L.card; }
INP.ced = () => { const r = curCard(); if (!r) return; const f = findCard(r.l, r.c); if (f) { f.c.html = cleanHtml($('#ced').innerHTML); save(); } };
INP.ctitle = el => { const r = curCard(); if (!r) return; const f = findCard(r.l, r.c); if (f) { f.c.title = el.value; save(); } };
/* i tasti della barra non tolgono il focus né spostano lo scorrimento */
function keepScroll() {
  const ed = $('#ced'); if (!ed) return; const els = [];
  for (let n = ed.parentNode; n; n = n.parentNode) if (n.nodeType === 1 && n.scrollHeight > n.clientHeight) els.push([n, n.scrollTop]);
  const se = document.scrollingElement; if (se && !els.some(x => x[0] === se)) els.push([se, se.scrollTop]);
  [0, 30, 90, 200, 400].forEach(ms => setTimeout(() => els.forEach(x => { if (x[0].scrollTop !== x[1]) x[0].scrollTop = x[1]; }), ms));
}
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.fmt button, .ptl button')) keepScroll(); }, true);
document.addEventListener('mousedown', e => { const ed = $('#ced'); if (ed && document.activeElement === ed && e.target.closest && e.target.closest('.fmt button, .ptl button')) e.preventDefault(); }, true);
/* copia/taglia: includi puntini, numeri e caselle */
function copyText(frag) {
  const box = document.createElement('div'); box.appendChild(frag);
  box.querySelectorAll('ul,ol').forEach(l => { let i = 0; Array.from(l.children).forEach(li => { if (li.tagName !== 'LI') return; i++; li.insertBefore(document.createTextNode(l.tagName === 'OL' ? i + '. ' : '• '), li.firstChild); }); });
  box.querySelectorAll('[data-ck]').forEach(b => b.insertBefore(document.createTextNode(b.getAttribute('data-ck') === '1' ? '☑ ' : '☐ '), b.firstChild));
  const hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-9999px;top:0;white-space:pre-wrap;width:600px'; hold.appendChild(box); document.body.appendChild(hold);
  const t = hold.innerText.replace(/\u200b/g, ''); hold.remove(); return t;
}
['copy', 'cut'].forEach(ev => document.addEventListener(ev, e => {
  const ed = $('#ced'), s = window.getSelection(); if (!ed || !s.rangeCount || s.isCollapsed || !ed.contains(s.anchorNode) || !e.clipboardData) return;
  const t = copyText(s.getRangeAt(0).cloneContents()); e.clipboardData.setData('text/plain', t); e.preventDefault();
  if (ev === 'cut') { document.execCommand('delete'); INP.ced(); }
}));
/* ripristina la selezione SENZA dare il focus: così la tastiera non si apre */
function restoreSel(ed) { if (document.activeElement !== ed) ed.setAttribute('inputmode', 'none'); if (nSel && ed.contains(nSel.startContainer)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(nSel); } }
ACT.fmt = el => {
  const ed = $('#ced'); if (!ed) return;
  if (el.dataset.cmd === 'foreColor' && el.dataset.v === 'auto' && V.colT === 'titolo') { setTitleCol(''); play('tick'); return; }
  restoreSel(ed);
  let v = el.dataset.v || null; if (v === 'auto') v = getComputedStyle(ed).color;
  try { document.execCommand('styleWithCSS', false, true); document.execCommand(el.dataset.cmd, false, v); } catch (e) { }
  play('tick'); INP.ced();
};
/* dimensione in punti (come Samsung Notes) */
function setPt(ed, pt) {
  const s = window.getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0);
  if (r.collapsed) {
    const sp = document.createElement('span'); sp.style.fontSize = pt + 'pt'; sp.textContent = '​'; r.insertNode(sp);
    const nr = document.createRange(); nr.setStart(sp.firstChild, 1); nr.collapse(true); s.removeAllRanges(); s.addRange(nr); nSel = nr.cloneRange(); return;
  }
  document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7'); document.execCommand('styleWithCSS', false, true);
  const fs = Array.from(ed.querySelectorAll('font[size="7"]')); if (!fs.length) return; let first = null, last = null;
  fs.forEach(f => {
    const sp = document.createElement('span'); sp.style.fontSize = pt + 'pt'; while (f.firstChild) sp.appendChild(f.firstChild); f.parentNode.replaceChild(sp, f);
    sp.querySelectorAll('[style]').forEach(x => { x.style.fontSize = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); });
    first = first || sp; last = sp;
  });
  const nr = document.createRange(); nr.setStart(first, 0); nr.setEnd(last, last.childNodes.length); s.removeAllRanges(); s.addRange(nr); nSel = nr.cloneRange();
}
function applySize(pt) {
  const ed = $('#ced'); if (!ed) return; pt = Math.max(6, Math.min(96, Math.round(pt)));
  if (nSel && !nSel.collapsed && ed.contains(nSel.startContainer)) { restoreSel(ed); setPt(ed, pt); pend = null; INP.ced(); }
  else pend = pt;
  showPt();
}
const noKb = fn => (el, e) => { const ed = $('#ced'), had = ed && document.activeElement === ed; fn(el, e); if (ed && !had) { ed.setAttribute('inputmode', 'none'); [0, 60, 200].forEach(ms => setTimeout(() => { if (document.activeElement === ed) ed.blur(); }, ms)); } };
ACT.fsz = noKb(el => { const ed = $('#ced'); if (!ed) return; applySize((pend != null ? pend : curPt()) + (+el.dataset.s)); play('tick'); });
function closePtl() { const o = $('.ptl'); if (o) o.remove(); }
ACT.fszList = el => {
  if ($('.ptl')) { closePtl(); return; }
  const cur = pend != null ? pend : curPt(), w = el.parentNode; let h = '';
  for (let p = 6; p <= 96; p++) h += '<button type="button" class="po' + (p === cur ? ' on' : '') + '" data-a="fszSet" data-v="' + p + '">' + p + (p === cur ? '<i class="ti ti-check"></i>' : '') + '</button>';
  const d = document.createElement('div'); d.className = 'ptl'; d.innerHTML = h; w.appendChild(d);
  const on = d.querySelector('.on'); if (on) d.scrollTop = on.offsetTop - d.clientHeight / 2 + 20; play('click');
};
ACT.fszSet = noKb(el => { applySize(+el.dataset.v); closePtl(); play('tick'); });
document.addEventListener('click', e => { if (!e.target.closest('.fsw')) closePtl(); });
function startPend() {
  if (pend == null) return; const ed = $('#ced'), s = window.getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.anchorNode)) return;
  const r = s.getRangeAt(0); if (!r.collapsed) return; nSel = r.cloneRange();
  if (curPt() === pend) { pend = null; return; }
  const sp = document.createElement('span'); sp.style.fontSize = pend + 'pt'; sp.textContent = '​'; r.insertNode(sp);
  const nr = document.createRange(); nr.setStart(sp.firstChild, 1); nr.collapse(true); s.removeAllRanges(); s.addRange(nr); nSel = nr.cloneRange(); pend = null;
}
document.addEventListener('beforeinput', e => { if (pend != null && /^insert(Text|Replacement|Composition|FromComposition)/.test(e.inputType)) startPend(); });
document.addEventListener('compositionstart', () => startPend());
/* caselle quadrate da spuntare */
function topBlock(ed) { const s = window.getSelection(); let n = s.anchorNode; if (!n || !ed.contains(n)) return null; if (n.nodeType === 3) n = n.parentNode; while (n && n !== ed && n.parentNode !== ed) n = n.parentNode; return n && n !== ed ? n : null; }
ACT.ckList = () => {
  const ed = $('#ced'); if (!ed) return; restoreSel(ed);
  try { document.execCommand('formatBlock', false, 'div'); } catch (e) { }
  const s = window.getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0);
  let bl = Array.from(ed.children).filter(x => x.tagName === 'DIV' && r.intersectsNode(x));
  if (!bl.length) { const b = topBlock(ed); if (b && b.tagName === 'DIV') bl = [b]; }
  if (!bl.length) return;
  const on = !bl[0].classList.contains('ck-line');
  bl.forEach(b => { if (on) { b.classList.add('ck-line'); b.setAttribute('data-ck', '0'); } else { b.classList.remove('ck-line'); b.removeAttribute('data-ck'); if (!b.getAttribute('class')) b.removeAttribute('class'); } });
  play('tick'); INP.ced();
};
document.addEventListener('click', e => {
  const ln = e.target.closest && e.target.closest('#ced .ck-line'); if (!ln) return;
  if (e.clientX - ln.getBoundingClientRect().left > 34) return;
  e.preventDefault(); const on = ln.getAttribute('data-ck') !== '1'; ln.setAttribute('data-ck', on ? '1' : '0'); play(on ? 'on' : 'off'); INP.ced();
});
document.addEventListener('pointerdown', e => { const ed = e.target.closest && e.target.closest('#ced'); if (ed) ed.removeAttribute('inputmode'); }, true);
document.addEventListener('beforeinput', e => {
  const ed = $('#ced'); if (!ed || e.inputType !== 'insertParagraph') return; const b = topBlock(ed);
  if (!b || !b.classList || !b.classList.contains('ck-line')) return;
  if (!b.textContent.replace(/​/g, '').trim()) { e.preventDefault(); b.classList.remove('ck-line'); b.removeAttribute('data-ck'); INP.ced(); }
  else setTimeout(() => { const n = topBlock(ed); if (n && n !== b && n.classList.contains('ck-line')) { n.setAttribute('data-ck', '0'); INP.ced(); } }, 0);
});
INP.tcol = el => { const p = el.parentNode.querySelector('.pvc'); if (p) p.style.background = TXC(el.value); };
function setTitleCol(v) { const l = curCard(); if (!l) return; const f = findCard(l.l, l.c); if (!f) return; f.c.tcol = v; const t = $('#ctitle'); if (t) t.style.color = v || ''; save(); }
CHG.tcol = el => {
  if (V.colT === 'titolo') { setTitleCol(TXC(el.value)); play('tick'); return; }
  const ed = $('#ced'); if (!ed) return; restoreSel(ed);
  try { document.execCommand('styleWithCSS', false, true); document.execCommand('foreColor', false, TXC(el.value)); } catch (e) { }
  play('tick'); INP.ced();
};
INP.ccol = el => { const p = el.parentNode.querySelector('.pvc'); if (p) p.style.background = CDC(el.value); };
CHG.ccol = el => { const r = curCard(); if (!r) return; const f = findCard(r.l, r.c); if (!f) return; f.c.color = CDC(el.value); save(); play('tick'); INP.ccol(el); };
ACT.cardColor = el => {
  const f = findCard(el.dataset.l, el.dataset.c); if (!f) return; f.c.color = el.dataset.v; save(); play('tick');
  const p = $('.cmeta .pvc'); if (p) p.style.background = 'transparent';
};
ACT.cardUp = el => {
  const f = findCard(el.dataset.l, el.dataset.c); if (!f) return; const j = f.i + +el.dataset.s; if (j < 0 || j >= f.L.cards.length) return;
  const a = f.L.cards; const t = a[f.i]; a[f.i] = a[j]; a[j] = t; save(); play('tick'); toast(+el.dataset.s < 0 ? 'Spostata su' : 'Spostata giù');
};
CHG.cardTo = el => {
  const f = findCard(el.dataset.l, el.dataset.cid), to = nb().lists.find(x => x.id === el.value); if (!f || !to || to === f.L) return;
  const r = curCard(); if (r) flushCard(r);
  f.L.cards.splice(f.i, 1); to.cards.push(f.c); save(); if (r) { r.l = to.id; el.dataset.l = to.id; $$('[data-a="cardUp"],[data-a="cardColor"],[data-a="cardDel"]').forEach(b => b.dataset.l = to.id); }
  play('tick'); toast('Spostata in "' + to.title + '"');
};
ACT.cardDel = el => {
  const f = findCard(el.dataset.l, el.dataset.c); if (!f) return; if (!confirm('Eliminare questa scheda?')) return;
  const L = LAY[LAY.length - 1]; if (L) L.card = null; f.L.cards.splice(f.i, 1); save(); play('off'); closeLayer(); setTimeout(() => render(true), 60);
};
document.addEventListener('paste', e => {
  const ed = e.target.closest && e.target.closest('#ced'); if (!ed) return;
  e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t);
});

/* ============================================================
   GOOGLE CALENDAR E TASKS (facoltativo)
   ============================================================ */
let gTok = null, gExp = 0, gTc = null, gBusy = false;
const GS = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/tasks';
function gReady() { return !!(gTok && Date.now() < gExp); }
function gLoadLib() { return new Promise((ok, no) => { if (window.google && google.accounts && google.accounts.oauth2) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => no(new Error('lib')); document.head.appendChild(s); }); }
async function gAuth(interactive) {
  if (gReady()) return true; if (!S.settings.gclient) return false;
  try { await gLoadLib(); } catch (e) { toast('Google non raggiungibile'); return false; }
  return new Promise(res => {
    gTc = google.accounts.oauth2.initTokenClient({ client_id: S.settings.gclient.trim(), scope: GS, callback: r => { if (r && r.access_token) { gTok = r.access_token; gExp = Date.now() + (r.expires_in - 60) * 1000; res(true); } else res(false); }, error_callback: () => res(false) });
    gTc.requestAccessToken({ prompt: interactive ? 'consent' : '' });
  });
}
async function gapi(method, url, body) {
  const r = await fetch(url, { method, headers: { Authorization: 'Bearer ' + gTok, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 204) return {}; if (r.status === 404 || r.status === 410) return { _gone: true }; if (!r.ok) throw new Error('g' + r.status); return r.json();
}
const CAL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events', TSK = 'https://tasks.googleapis.com/tasks/v1/lists/@default/tasks';
function gTouchItem(it) { it.gdirty = true; }
function gTouchEvent(e) { e.gdirty = true; }
function evBody(e) {
  const b = { summary: e.title, extendedProperties: { private: { hub: e.id } } };
  if (e.time) { const st = new Date(e.date + 'T' + e.time + ':00'), en = new Date(st.getTime() + 36e5); b.start = { dateTime: st.toISOString(), timeZone: TZ }; b.end = { dateTime: en.toISOString(), timeZone: TZ }; } else { b.start = { date: e.date }; b.end = { date: addDays(e.date, 1) }; }
  const rr = { daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY' }[e.rep]; if (rr) b.recurrence = ['RRULE:FREQ=' + rr];
  b.reminders = { useDefault: false, overrides: (e.rem || []).slice(0, 5).map(m => ({ method: 'popup', minutes: Math.min(m, 40320) })) };
  return b;
}
async function gSync(interactive) {
  if (gBusy) return; if (!S.settings.gclient) { if (interactive) toast('Prima inserisci l\'ID cliente Google'); return; }
  if (!(await gAuth(interactive))) { if (interactive) toast('Accesso a Google non riuscito'); return; }
  gBusy = true; V.gMsg = 'Sincronizzo…'; if (V.gOpen) repaint();
  try {
    for (const d of S.gdel.splice(0)) { await gapi('DELETE', (d.k === 'e' ? CAL : TSK) + '/' + d.gid); }
    for (const e of S.events) if (e.gdirty || !e.gid) { const b = evBody(e); const r = e.gid ? await gapi('PATCH', CAL + '/' + e.gid, b) : await gapi('POST', CAL, b); if (r._gone) { const n = await gapi('POST', CAL, b); e.gid = n.id; } else if (r.id) e.gid = r.id; e.gdirty = false; }
    for (const it of S.items) {
      if (it.type === 'routine' || it.rec || !it.due) continue;
      if (it.gdirty || !it.gid) { const b = { title: it.title, due: it.due + 'T00:00:00.000Z', status: it.doneAt ? 'completed' : 'needsAction', notes: 'Il mio Hub · ' + CATN[it.type] }; if (!it.doneAt) b.completed = null; const r = it.gid ? await gapi('PATCH', TSK + '/' + it.gid, b) : await gapi('POST', TSK, b); if (r._gone) { const n = await gapi('POST', TSK, b); it.gid = n.id; } else if (r.id) it.gid = r.id; it.gdirty = false; }
    }
    const tl = await gapi('GET', TSK + '?showCompleted=true&showHidden=true&maxResults=100');
    (tl.items || []).forEach(t => { const it = S.items.find(x => x.gid === t.id); if (!it) return; if (t.status === 'completed' && !it.doneAt) { it.doneAt = (t.completed || today()).slice(0, 10); if (it.type === 'lavoro') it.status = 'done'; clearNotices(it.id); } else if (t.status !== 'completed' && it.doneAt) { it.doneAt = null; } });
    const tmin = new Date(Date.now() - 30 * 864e5).toISOString(), tmax = new Date(Date.now() + 180 * 864e5).toISOString();
    const el = await gapi('GET', CAL + '?singleEvents=false&maxResults=250&timeMin=' + encodeURIComponent(tmin) + '&timeMax=' + encodeURIComponent(tmax));
    const seen = {};
    (el.items || []).forEach(g => {
      if (g.status === 'cancelled') return; seen[g.id] = 1; const hid = g.extendedProperties && g.extendedProperties.private && g.extendedProperties.private.hub;
      let e = S.events.find(x => x.gid === g.id || (hid && x.id === hid)); const st = g.start || {}; const date = (st.dateTime || st.date || '').slice(0, 10); if (!date) return;
      const time = st.dateTime ? hm(new Date(st.dateTime).getTime()) : '';
      const rem = g.reminders && g.reminders.overrides ? g.reminders.overrides.map(o => o.minutes) : (e ? e.rem : [10]);
      if (e) { if (!e.gdirty) { e.title = g.summary || e.title; e.date = date; e.time = time; e.rem = rem; e.gid = g.id; } } else S.events.push({ id: uid(), gid: g.id, title: g.summary || '(senza titolo)', date, time, cat: 'personale', rep: g.recurrence ? ((g.recurrence[0] || '').indexOf('WEEKLY') > -1 ? 'weekly' : (g.recurrence[0] || '').indexOf('MONTHLY') > -1 ? 'monthly' : (g.recurrence[0] || '').indexOf('YEARLY') > -1 ? 'yearly' : (g.recurrence[0] || '').indexOf('DAILY') > -1 ? 'daily' : 'none') : 'none', rem });
    });
    S.events = S.events.filter(e => !e.gid || seen[e.gid] || e.date < dstr(new Date(Date.now() - 30 * 864e5)) || e.date > dstr(new Date(Date.now() + 180 * 864e5)));
    S.glast = Date.now(); V.gMsg = 'Sincronizzato alle ' + hm(S.glast); save();
  } catch (e) { V.gMsg = 'Errore di sincronizzazione (' + (e.message || '?') + '). Riprova.'; gTok = null; }
  gBusy = false; repaint();
}
function gHtml() {
  return pageHtml(hdr('Calendario e compiti', 'Google', icb('close', 'x', 'Chiudi')) +
    '<div class="g"><label>ID cliente Google<input data-i="gclient" value="' + esc(S.settings.gclient || '') + '" placeholder="123456-abc.apps.googleusercontent.com" autocomplete="off" autocapitalize="off"></label>' +
    '<p class="note">Si crea gratis una volta sola: ti guido nella guida passo passo. Senza, l\'app funziona lo stesso.</p>' +
    '<div class="btns col"><button class="btn pri" data-a="gGo"><i class="ti ti-refresh"></i> ' + (gReady() ? 'Sincronizza ora' : 'Collega e sincronizza') + '</button></div><small class="upd">' + esc(V.gMsg || (S.glast ? 'Ultima sincronizzazione alle ' + hm(S.glast) : 'Mai sincronizzato')) + '</small></div>' +
    '<div class="g"><p class="note"><b>Cosa passa a Google:</b> gli eventi dell\'Agenda (nel calendario principale) e le attività di Casa e Lavoro con scadenza (in Google Tasks, con spunta). Le routine e le ricorrenze di casa restano solo nell\'app.</p></div>' +
    '<div class="g"><div class="btns col"><button class="btn" data-a="icsExport"><i class="ti ti-calendar-down"></i> Esporta eventi in un file .ics</button></div></div>');
}
ACT.gOpen = () => { play('click'); V.gOpen = true; openLayer('page', gHtml); };
ACT.gGo = () => { play('click'); gSync(true); };
INP.gclient = el => { S.settings.gclient = el.value.trim(); save(); };
ACT.icsExport = () => {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hub personale//IT']; const z = s => s.replace(/[-:]/g, '');
  S.events.forEach(e => { L.push('BEGIN:VEVENT', 'UID:' + e.id + '@hub', 'DTSTAMP:' + new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z', 'SUMMARY:' + e.title.replace(/[,;]/g, ' '));
    if (e.time) { L.push('DTSTART:' + e.date.replace(/-/g, '') + 'T' + e.time.replace(':', '') + '00'); L.push('DTEND:' + e.date.replace(/-/g, '') + 'T' + pad((+e.time.slice(0, 2) + 1) % 24) + e.time.slice(3, 5) + '00'); } else { L.push('DTSTART;VALUE=DATE:' + e.date.replace(/-/g, '')); L.push('DTEND;VALUE=DATE:' + addDays(e.date, 1).replace(/-/g, '')); }
    const rr = { daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY' }[e.rep]; if (rr) L.push('RRULE:FREQ=' + rr);
    (e.rem || []).slice(0, 5).forEach(m => L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e.title.replace(/[,;]/g, ' '), 'TRIGGER:-PT' + m + 'M', 'END:VALARM')); L.push('END:VEVENT'); });
  L.push('END:VCALENDAR'); download('eventi-hub.ics', L.join('\r\n'), 'text/calendar');
};
function download(name, text, type) { const b = new Blob([text], { type: type || 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

/* ============================================================
   IMPOSTAZIONI E BACKUP
   ============================================================ */
const sw = (a, on, label, extra) => '<div class="sr"><span>' + label + '</span><div class="sw' + (on ? ' on' : '') + '" role="switch" tabindex="0" aria-checked="' + !!on + '" data-a="' + a + '" ' + (extra || '') + '></div></div>';
function settingsHtml() {
  const s = S.settings, days = s.lastBackup ? diffDays(today(), s.lastBackup) : null;
  return sheetHtml('<div class="sh-h"><b>Impostazioni</b>' + icb('close', 'x', 'Chiudi') + '</div>' +
    sw('setDark', s.dark, 'Tema scuro') + sw('setSound', s.sound, 'Suoni al tocco') +
    '<div class="sr"><span>Volume</span><input type="range" min="0" max="100" value="' + s.vol + '" data-i="vol" id="vol" aria-label="Volume"></div>' +
    '<div class="sr"><span>Gravità suoni</span><input type="range" min="60" max="150" value="' + (s.pitch || 100) + '" data-i="pitch" data-c="pitch" aria-label="Gravità suoni"></div>' +
    '<div class="sr"><span>Colore</span><input type="range" min="0" max="360" value="' + curHue() + '" data-i="hue" id="hue" aria-label="Colore"><button class="btn sm' + (s.hueAuto === false ? '' : ' pri') + '" data-a="hueAuto" id="hueAuto" title="Torna al colore automatico di ora e meteo"><i class="ti ti-refresh"></i> Auto</button></div>' +
    '<div class="sec">Avvisi</div>' + sw('setMid', s.mid, 'Avviso a metà fascia (non all\'inizio)') +
    '<div class="sr"><span>Notifiche del telefono</span><button class="btn sm" data-a="notifAsk">' + notifLabel() + '</button></div>' +
    '<div class="sr"><span>Insisti mentre l\'app è aperta</span><select data-c="nag">' + opts([[0, 'Mai'], [10, 'Ogni 10 min'], [30, 'Ogni 30 min'], [60, 'Ogni ora']], s.nag == null ? 30 : s.nag) + '</select></div>' +
    '<div class="sec">Meteo</div><div class="sr"><span>Città</span><button class="btn sm" data-a="cityOpen">' + esc(s.city ? s.city.name : 'Scegli') + '</button></div>' +
    '<div class="sr"><span>Frasi e regole</span><button class="btn sm" data-a="rulesOpen">Modifica</button></div>' +
    '<div class="sec">Prova i suoni</div><div class="snd">' + [['nav', 'Legno pieno'], ['tick', 'Tasto morbido'], ['on', 'Spunta messa'], ['off', 'Spunta tolta']].map(x => '<button class="btn sm" data-a="snd" data-s="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
    '<div class="sec">Dati e backup</div><div class="btns col"><button class="btn" data-a="bkExport"><i class="ti ti-download"></i> Esporta backup</button><button class="btn" data-a="bkImport"><i class="ti ti-upload"></i> Ripristina da backup</button><button class="btn" data-a="gOpen"><i class="ti ti-brand-google"></i> Google Calendar e Tasks</button></div>' +
    '<p class="note">' + (days == null ? 'Nessun backup fatto.' : days === 0 ? 'Ultimo backup: oggi.' : 'Ultimo backup: ' + days + ' giorni fa.') + ' I dati stanno solo su questo telefono: salva un backup ogni tanto.</p>' +
    '<input type="file" id="bkfile" accept=".json,application/json" hidden>');
}
function notifLabel() { if (!('Notification' in window)) return 'Non disponibili'; return Notification.permission === 'granted' ? 'Attive' : Notification.permission === 'denied' ? 'Bloccate' : 'Attiva'; }
ACT.settings = () => { play('click'); openLayer('sheet', settingsHtml, el => { const f = $('#bkfile', el); if (f) f.onchange = bkRead; }); };
ACT.setDark = () => { S.settings.dark = !S.settings.dark; applyTheme(); save(); play('sw'); LAY.forEach(paintLayer); };
ACT.setSound = () => { S.settings.sound = !S.settings.sound; save(); play('sw'); LAY.forEach(paintLayer); };
ACT.setMid = () => { S.settings.mid = !S.settings.mid; save(); play('sw'); LAY.forEach(paintLayer); };
ACT.snd = el => play(el.dataset.s);
INP.vol = el => { S.settings.vol = +el.value; save(); };
INP.pitch = el => { S.settings.pitch = +el.value; save(); };
CHG.pitch = () => play('nav');
INP.hue = el => { S.settings.hue = +el.value; S.settings.hueAuto = false; applyTheme(); const b = $('#hueAuto'); if (b) b.classList.remove('pri'); save(); };
ACT.hueAuto = () => { S.settings.hueAuto = true; applyTheme(); const r = $('#hue'); if (r) r.value = autoHue(); const b = $('#hueAuto'); if (b) b.classList.add('pri'); save(); play('tick'); toast('Colore automatico: ora e meteo'); };
setInterval(() => { if (S.settings.hueAuto !== false) applyTheme(); }, 600000);
CHG.nag = el => { S.settings.nag = +el.value; save(); };
ACT.notifAsk = async () => { if (!('Notification' in window)) { toast('Questo telefono non le permette qui'); return; } try { await Notification.requestPermission(); } catch (e) { } LAY.forEach(paintLayer); };
ACT.bkExport = () => { const o = JSON.parse(JSON.stringify(S)); delete o.wx; o.settings.gclient = S.settings.gclient; download('hub-backup-' + today() + '.json', JSON.stringify(o)); S.settings.lastBackup = today(); save(); toast('Backup salvato nei Download'); LAY.forEach(paintLayer); };
ACT.bkImport = () => { const f = $('#bkfile'); if (f) f.click(); };
function bkRead(e) {
  const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const o = JSON.parse(r.result); if (!o || !Array.isArray(o.items)) throw 0; if (!confirm('Sostituire tutti i dati attuali con quelli del backup?')) return; S = Object.assign(defaults(), o); S.settings = Object.assign(defaults().settings, o.settings || {}); S.wx = null; saveNow(); applyTheme(); toast('Backup ripristinato'); while (LAY.length) popLayer(); render(false); } catch (x) { toast('File non valido'); } };
  r.readAsText(f);
}
function backupReminder() { const d = S.settings.lastBackup; if (S.seeded && d && diffDays(today(), d) >= 7 && S.items.length) { toast('Sono passati ' + diffDays(today(), d) + ' giorni dall\'ultimo backup: salvane uno dalle impostazioni'); } }

/* ============================================================
   PROMEMORIA MENTRE L'APP È APERTA
   ============================================================ */
async function sysNotify(title, body, tag) {
  try { if ('Notification' in window && Notification.permission === 'granted') { const reg = await navigator.serviceWorker.getRegistration(); if (reg) return reg.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [120, 60, 120] }); } } catch (e) { }
}
function tick() {
  const t = today(), now = Date.now(), nag = (S.settings.nag == null ? 30 : S.settings.nag) * 60000; let rang = false, shown = 0;
  computeNotices(addDays(t, -1), addDays(t, 1)).forEach(n => {
    const st = noticeState(n); if (st !== 'due') return; const f = S.fired[n.key];
    if (!f) { if (now - n.at > 3 * 36e5) { S.fired[n.key] = now; return; } S.fired[n.key] = now; rang = true; shown++; toast('🔔 ' + n.title); sysNotify('Il mio Hub', n.title, n.key); }
    else if (nag && now - f >= nag && now - n.at < 24 * 36e5) { S.fired[n.key] = now; rang = true; toast('🔔 ancora da fare: ' + n.title); sysNotify('Ancora da fare', n.title, n.key); }
  });
  if (rang) { play('click'); if (navigator.vibrate) try { navigator.vibrate([80, 50, 80]); } catch (e) { } save(); if (V.tab === 'oggi') render(true); }
  for (const k in S.fired) if (now - S.fired[k] > 4 * 864e5) delete S.fired[k];
  if (V.day !== t) { V.day = t; render(true); }
}

/* ============================================================
   AVVIO
   ============================================================ */
function init() {
  seed(); applyTheme(); buildTabs(); render(false);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.sw[data-a]')) { e.preventDefault(); e.target.click(); } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  fetchWx(false); setTimeout(backupReminder, 2500);
  tick(); setInterval(tick, 30000);
  let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); return; } if (hiddenAt && Date.now() - hiddenAt > 90000 && !LAY.length) { V.tab = 'oggi'; V.rtMode = 'oggi'; } if (!document.hidden) { applyTheme(); V.day = today(); tick(); fetchWx(false); render(true); if (S.settings.gclient && gReady()) gSync(false); } });
  window.addEventListener('beforeunload', saveNow);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
