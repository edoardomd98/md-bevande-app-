// Stato dell'app e azioni (creare compiti, assegnare, chiudere, notificare…)
import { SOCI, SEDE_DEFAULT, PERSONE_INIZIALI } from './config.js';
import { isoDay, oggiKey, ordinaGiro } from './util.js';

export const S = {
  db: null, user: null, me: null, denied: false, loading: true,
  persone: [], aziende: [], compiti: [], planning: {}, passaggi: [], notifiche: [], preventivi: [], imp: null
};
const subs = [];
export const onChange = (fn) => subs.push(fn);
let pending = false;
export function changed() { if (pending) return; pending = true; setTimeout(() => { pending = false; subs.forEach((f) => f()); }, 0); }

let unsub = [];
export function stopSession() { unsub.forEach((u) => { try { u(); } catch (e) { /* */ } }); unsub = []; Object.assign(S, { _seeded: false, me: null, denied: false, persone: [], aziende: [], compiti: [], planning: {}, passaggi: [], notifiche: [], preventivi: [], imp: null }); }

export function startSession(user, onNewNotifica) {
  stopSession();
  S.user = user; S.loading = true; changed();
  const db = S.db;
  let started = false;
  unsub.push(db.watchDoc('persone', user.email, (p, err) => {
    if (err || !p) {
      if (!err && SOCI.indexOf(user.email) >= 0) { const ini = (PERSONE_INIZIALI || []).find((x) => x.email === user.email); db.set('persone', user.email, { nome: (ini && ini.nome) || user.nome || 'Socio', email: user.email, ruolo: 'socio', creato: Date.now() }).catch(() => {}); return; }
      S.denied = true; S.loading = false; changed(); return;
    }
    S.me = p; S.denied = false;
    if (!started) { started = true; startData(onNewNotifica); }
    changed();
  }));
}

function startData(onNewNotifica) {
  const db = S.db, me = S.me;
  const w = (c, key, map, where) => unsub.push(db.watch(c, (docs) => { S[key] = map ? map(docs) : docs; S.loading = false; changed(); }, where));
  unsub.push(db.watch('persone', (docs) => {
    S.persone = docs; S.loading = false; changed();
    // al primo accesso di un socio abilita le persone iniziali che mancano
    if (me.ruolo === 'socio' && !db.demo && !S._seeded) {
      S._seeded = true;
      (PERSONE_INIZIALI || []).filter((x) => !docs.some((d) => d.id === x.email)).forEach((x) => db.set('persone', x.email, { nome: x.nome, email: x.email, ruolo: x.ruolo, creato: Date.now() }).catch(() => {}));
    }
  }));
  w('aziende', 'aziende', (d) => d.sort((a, b) => a.nome.localeCompare(b.nome, 'it')));
  w('compiti', 'compiti');
  w('planning', 'planning', (d) => { const o = {}; d.forEach((x) => { o[x.id] = x; }); return o; });
  w('passaggi', 'passaggi', null, ['giorno', isoDay()]);
  w('impostazioni', 'imp', (d) => d.find((x) => x.id === 'generali') || null);
  let primo = true; const visti = {};
  unsub.push(db.watch('notifiche', (docs) => {
    docs.sort((a, b) => b.creatoIl - a.creatoIl);
    if (!primo) docs.filter((n) => !n.letta && !visti[n.id]).forEach((n) => onNewNotifica && onNewNotifica(n));
    docs.forEach((n) => { visti[n.id] = 1; });
    primo = false; S.notifiche = docs; changed();
  }, ['per', me.email]));
  if (me.ruolo === 'socio') w('preventivi', 'preventivi', (d) => d.sort((a, b) => b.creatoIl - a.creatoIl));
}

// ---------- letture comode ----------
export const isSocio = () => S.me && S.me.ruolo === 'socio';
export const sede = () => (S.imp && S.imp.sede && S.imp.sede.lat != null) ? S.imp.sede : SEDE_DEFAULT;
export const persona = (email) => S.persone.find((p) => p.email === email) || (email ? { nome: email.split('@')[0], email: email } : null);
export const nomeDi = (email) => { if (!email) return 'nessuno'; if (S.me && email === S.me.email) return 'te'; const p = persona(email); return p ? p.nome : email; };
export const sociEmails = () => { const s = S.persone.filter((p) => p.ruolo === 'socio').map((p) => p.email); SOCI.forEach((e) => { if (s.indexOf(e) < 0) s.push(e); }); return s; };
export const azienda = (id) => S.aziende.find((a) => a.id === id);
export function macchina(aziendaId, mId) {
  const a = azienda(aziendaId); if (!a) return null;
  for (const ar of (a.aree || [])) for (const m of (ar.macchine || [])) if (m.id === mId) return { a: a, ar: ar, m: m };
  return null;
}
export function trovaMacchina(mId) {
  for (const a of S.aziende) for (const ar of (a.aree || [])) for (const m of (ar.macchine || [])) if (m.id === mId) return { a: a, ar: ar, m: m };
  return null;
}
export const compito = (id) => S.compiti.find((c) => c.id === id);
export const aperti = () => S.compiti.filter((c) => c.stato !== 'eseguito');
export const ordinaCompiti = (l) => l.slice().sort((a, b) => (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0) || (b.creatoIl || 0) - (a.creatoIl || 0));
export const titoloCompito = (c) => c.tipo === 'altro' ? (c.testo || 'Compito') : (c.problemi || []).join(', ') || 'Intervento';
export const nonLette = () => S.notifiche.filter((n) => !n.letta).length;
// un compito assegnato con una data già passata e non ancora eseguito
export const inRitardo = (c) => c.stato === 'assegnato' && c.giorno && c.giorno < isoDay();
// compiti di una persona per una data (oggi include anche quelli rimasti indietro)
export function compitiDel(email, iso) {
  const oggi = iso === isoDay();
  return aperti().filter((c) => c.assegnatoA === email && c.stato === 'assegnato' && ((c.giorno || isoDay()) === iso || (oggi && inRitardo(c))));
}

// Persone che compaiono in planning e assegnazioni: prima i soci, poi i dipendenti
export function squadra() {
  return S.persone.slice().sort((a, b) => (a.ruolo === b.ruolo ? a.nome.localeCompare(b.nome, 'it') : a.ruolo === 'socio' ? -1 : 1));
}

// Tappe di un giorno per una persona: prima le urgenze, poi planning fisso e compiti del giorno,
// in ordine di vicinanza. giorno = 'lun'…'sab' (planning fisso), iso = data 'AAAA-MM-GG'
export function tappeDi(email, giorno, iso) {
  const seen = {}, stops = [];
  const comp = compitiDel(email, iso);
  const add = (aid, urg) => { const a = azienda(aid); if (!a) return; if (seen[aid]) { if (urg) seen[aid].urg = true; return; } const s = { a: a, urg: !!urg, fisso: false }; seen[aid] = s; stops.push(s); };
  comp.filter((c) => c.urgente && c.aziendaId).forEach((c) => add(c.aziendaId, true));
  (((S.planning[email] || {})[giorno]) || []).forEach((aid) => { add(aid, false); if (seen[aid]) seen[aid].fisso = true; });
  comp.filter((c) => c.aziendaId).forEach((c) => add(c.aziendaId, false));
  return ordinaGiro(stops, sede()).map((x) => Object.assign(x, { compiti: ordinaCompiti(comp.filter((c) => c.aziendaId === x.a.id)) }));
}

// ---------- azioni ----------
function err(e) { console.error(e); window.__toast && window.__toast('Errore: ' + (e && e.message ? e.message : e), true); }
const run = (p) => { Promise.resolve(p).catch(err); };

export function notifica(per, testo, compitoId) {
  const lista = (Array.isArray(per) ? per : [per]).filter((e) => e && e !== S.me.email);
  lista.forEach((e) => { const r = S.db.add('notifiche', { per: e, testo: testo, compitoId: compitoId || null, da: S.me.email, creatoIl: Date.now(), letta: false }); run(r.done); });
}
export function leggiNotifica(n) { if (!n.letta) run(S.db.update('notifiche', n.id, { letta: true })); }
export function leggiTutte() { S.notifiche.filter((n) => !n.letta).forEach(leggiNotifica); }

export function creaCompito(d) {
  const c = Object.assign({ tipo: 'macchina', problemi: [], testo: '', note: '', urgente: false, assegnatoA: null, giorno: isoDay(), stato: d.assegnatoA ? 'assegnato' : 'segnalato', esito: [], notaChiusura: '' }, d, { creatoDa: S.me.email, creatoIl: Date.now() });
  const r = S.db.add('compiti', c); run(r.done);
  const dove = c.aziendaNome ? ' · ' + c.aziendaNome : '';
  if (c.stato === 'segnalato') notifica(sociEmails(), S.me.nome + ' segnala: ' + titoloCompito(c) + dove + (c.urgente ? ' (URGENTE)' : ''), r.id);
  else if (c.assegnatoA !== S.me.email) notifica(c.assegnatoA, (c.urgente ? 'Nuova urgenza per ' : 'Nuovo compito per ') + giornoLeggibile(c.giorno) + ': ' + titoloCompito(c) + dove, r.id);
  return r.id;
}
export function assegna(c, email, giorno) {
  const g = giorno || c.giorno || isoDay();
  run(S.db.update('compiti', c.id, { assegnatoA: email, giorno: g, stato: 'assegnato', assegnatoIl: Date.now(), assegnatoDa: S.me.email }));
  const cambio = c.assegnatoA === email ? 'Compito spostato a ' : (c.urgente ? 'Urgenza assegnata a te per ' : 'Compito assegnato a te per ');
  notifica(email, cambio + giornoLeggibile(g) + ': ' + titoloCompito(c) + (c.aziendaNome ? ' · ' + c.aziendaNome : ''), c.id);
}
export function giornoLeggibile(iso) {
  if (!iso) return 'oggi';
  const oggi = isoDay(); const d = new Date(iso + 'T12:00:00');
  const dom = new Date(); dom.setDate(dom.getDate() + 1);
  if (iso === oggi) return 'oggi';
  if (iso === isoDay(dom)) return 'domani';
  const G = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const M = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  return G[d.getDay()] + ' ' + d.getDate() + ' ' + M[d.getMonth()];
}
export function aggiornaCompito(c, patch) { run(S.db.update('compiti', c.id, patch)); }
export function eliminaCompito(c) { run(S.db.remove('compiti', c.id)); }
export function chiudiCompito(c, esito, nota) {
  run(S.db.update('compiti', c.id, { stato: 'eseguito', esito: esito, notaChiusura: nota || '', eseguitoIl: Date.now(), eseguitoDa: S.me.email }));
  const chi = S.me.nome;
  const dest = sociEmails().concat(c.creatoDa ? [c.creatoDa] : []).filter((e, i, a) => a.indexOf(e) === i);
  notifica(dest, chi + ' ha eseguito: ' + (esito.length ? esito.join(', ') : titoloCompito(c)) + (c.aziendaNome ? ' · ' + c.aziendaNome : '') + (c.areaNome ? ', ' + c.areaNome : ''), c.id);
}
export function riapriCompito(c) { run(S.db.update('compiti', c.id, { stato: c.assegnatoA ? 'assegnato' : 'segnalato', eseguitoIl: null, eseguitoDa: null })); }

export function salvaAzienda(id, dati) {
  if (id) { run(S.db.update('aziende', id, dati)); return id; }
  const r = S.db.add('aziende', Object.assign({ aree: [], creatoIl: Date.now() }, dati)); run(r.done); return r.id;
}
export function eliminaAzienda(id) { run(S.db.remove('aziende', id)); }
export function salvaAree(a, aree) { run(S.db.update('aziende', a.id, { aree: aree })); }

export function salvaPlanning(email, giorno, lista) {
  const p = Object.assign({ lun: [], mar: [], mer: [], gio: [], ven: [], sab: [] }, S.planning[email] || {});
  delete p.id; p[giorno] = lista;
  run(S.db.set('planning', email, p));
}
export function togglePassaggio(aid) {
  const id = isoDay() + '_' + S.me.email.replace(/[^a-z0-9]/gi, '_');
  const cur = S.passaggi.find((p) => p.id === id);
  const fatte = cur ? (cur.fatte || []).slice() : [];
  const i = fatte.indexOf(aid); if (i >= 0) fatte.splice(i, 1); else fatte.push(aid);
  run(S.db.set('passaggi', id, { giorno: isoDay(), email: S.me.email, fatte: fatte }));
}
export function passati() { const p = S.passaggi.find((x) => x.email === S.me.email); return p ? (p.fatte || []) : []; }

export function salvaPreventivo(id, dati) {
  if (id) { run(S.db.update('preventivi', id, dati)); return id; }
  const r = S.db.add('preventivi', Object.assign({ creatoIl: Date.now(), creatoDa: S.me.email }, dati)); run(r.done); return r.id;
}
export function eliminaPreventivo(id) { run(S.db.remove('preventivi', id)); }

export function salvaPersona(email, dati) { run(S.db.set('persone', email, Object.assign({ email: email }, dati), true)); }
export function eliminaPersona(email) { run(S.db.remove('persone', email)); }
export function salvaImpostazioni(dati) { run(S.db.set('impostazioni', 'generali', dati, true)); }
