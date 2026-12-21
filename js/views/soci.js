// Soci: Oggi, Compiti, Nuovo compito
import { h, icon, isoDay, quando } from '../util.js';
import { S, changed, aperti, ordinaCompiti, inRitardo, titoloCompito, nomeDi, squadra, azienda, creaCompito, assegna, leggiNotifica, giornoLeggibile } from '../store.js';
import { screen, sec, chip, opt, compitoCard, empty, toast, sceltaGiorno, urgTag, field, input } from '../ui.js';
import { go, form } from '../router.js';
import { TIPI, problemiPer, tipoNome } from '../data.js';

export function permessoNotifiche() {
  if (!('Notification' in window) || Notification.permission !== 'default') return null;
  return h('div', { class: 'card accent' },
    h('div', { class: 'row' }, icon('bell', 20, '#111'), h('div', { class: 'col grow' }, h('span', { class: 'b' }, 'Attiva le notifiche'), h('span', { class: 'small muted' }, 'Per sapere subito quando arriva o viene eseguito un compito.'))),
    h('button', { class: 'btn dark', onclick: () => Notification.requestPermission().then(() => changed()) }, 'Attiva'));
}

export function home() {
  const me = S.me, oggi = isoDay();
  const ap = aperti();
  const rit = ordinaCompiti(ap.filter(inRitardo));
  const segn = ordinaCompiti(ap.filter((c) => c.stato === 'segnalato'));
  const miei = ordinaCompiti(ap.filter((c) => c.assegnatoA === me.email && c.stato === 'assegnato' && !inRitardo(c) && (c.giorno || oggi) <= oggi));
  const squadraOggi = ordinaCompiti(ap.filter((c) => c.stato === 'assegnato' && c.assegnatoA !== me.email && !inRitardo(c) && (c.giorno || oggi) === oggi));
  const fattiOggi = S.compiti.filter((c) => c.stato === 'eseguito' && c.eseguitoIl && isoDay(new Date(c.eseguitoIl)) === oggi);
  const nuove = S.notifiche.filter((n) => !n.letta).slice(0, 3);
  const d = new Date();
  const titolo = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][d.getDay()] + ' ' + d.getDate();

  return screen({ title: 'Oggi · ' + titolo, tab: 'home' },
    permessoNotifiche(),
    nuove.map((n) => h('div', { class: 'card okline' },
      h('div', { class: 'row', style: 'align-items:flex-start' },
        h('div', { style: 'width:36px;height:36px;border-radius:18px;background:#DCFCE7;color:#166534;display:flex;align-items:center;justify-content:center;flex-shrink:0' }, icon('bell', 18)),
        h('button', { class: 'col grow', style: 'border:0;background:transparent;text-align:left;padding:0', onclick: () => { leggiNotifica(n); if (n.compitoId) go('compito', { id: n.compitoId }); } },
          h('span', { class: 'b', style: 'font-size:14px' }, n.testo), h('span', { class: 'xs muted' }, quando(n.creatoIl))),
        h('button', { class: 'x', 'aria-label': 'Segna come letta', onclick: () => leggiNotifica(n) }, icon('x', 16))))),
    h('div', { class: 'grid3' },
      h('button', { class: 'stat', onclick: () => go('compiti', { filtro: 'urgenti' }) }, h('div', { class: 'n', style: 'color:#C2410C' }, ap.filter((c) => c.urgente).length), h('div', { class: 'xs muted' }, 'Urgenze aperte ›')),
      h('button', { class: 'stat', onclick: () => go('compiti', { filtro: 'oggi' }) }, h('div', { class: 'n' }, miei.length + squadraOggi.length + rit.length), h('div', { class: 'xs muted' }, 'Da fare oggi ›')),
      h('button', { class: 'stat', onclick: () => go('compiti', { filtro: 'fattiOggi' }) }, h('div', { class: 'n', style: 'color:#166534' }, fattiOggi.length), h('div', { class: 'xs muted' }, 'Eseguiti oggi ›'))),
    h('button', { class: 'btn primary', onclick: () => go('nuovo') }, icon('plus', 20, 'currentColor', 2.4), 'Nuovo compito o urgenza'),
    rit.length ? [h('div', { class: 'sec', style: 'color:#92400E' }, 'Non eseguiti · da riprogrammare'), rit.map(ritardoCard)] : null,
    segn.length ? [sec('Segnalati · da assegnare'), segn.map((c) => compitoCard(c))] : null,
    miei.length ? [sec('Assegnati a me'), miei.map((c) => compitoCard(c, { accent: true }))] : null,
    sec('Oggi · squadra'),
    squadraOggi.length ? squadraOggi.map((c) => compitoCard(c)) : empty('Nessun altro compito per oggi.'));
}

function ritardoCard(c) {
  const dom = new Date(); dom.setDate(dom.getDate() + (dom.getDay() === 6 ? 2 : 1));
  return h('div', { class: 'card', style: 'border:1.5px solid #F4D58D' },
    h('button', { class: 'col', style: 'border:0;background:transparent;text-align:left;padding:0;gap:4px', onclick: () => go('compito', { id: c.id }) },
      h('span', { class: 'b', style: 'font-size:15px' }, titoloCompito(c)),
      c.aziendaNome ? h('span', { class: 'small' }, c.aziendaNome) : null,
      h('span', { class: 'xs muted' }, 'Era per ' + giornoLeggibile(c.giorno) + ' · ' + nomeDi(c.assegnatoA))),
    h('div', { class: 'row' },
      h('button', { class: 'mini dark', style: 'flex:1', onclick: () => { assegna(c, c.assegnatoA, isoDay()); toast('Spostato a oggi'); } }, 'Oggi'),
      h('button', { class: 'mini', style: 'flex:1', onclick: () => { assegna(c, c.assegnatoA, isoDay(dom)); toast('Spostato a ' + giornoLeggibile(isoDay(dom))); } }, 'Domani'),
      h('button', { class: 'mini', style: 'flex:1.4', onclick: () => go('compito', { id: c.id, sposta: 1 }) }, 'Altro giorno…')));
}

export function compiti(p) {
  const f = form({ filtro: p.filtro || 'aperti', chi: '' });
  const r = () => changed();
  let lista;
  const oggi = isoDay();
  if (f.filtro === 'urgenti') lista = ordinaCompiti(aperti().filter((c) => c.urgente));
  else if (f.filtro === 'oggi') lista = ordinaCompiti(aperti().filter((c) => c.stato === 'assegnato' && (c.giorno || oggi) <= oggi));
  else if (f.filtro === 'fattiOggi') lista = S.compiti.filter((c) => c.stato === 'eseguito' && c.eseguitoIl && isoDay(new Date(c.eseguitoIl)) === oggi).sort((a, b) => b.eseguitoIl - a.eseguitoIl);
  else if (f.filtro === 'aperti') lista = ordinaCompiti(aperti().filter((c) => c.stato === 'assegnato'));
  else if (f.filtro === 'segnalati') lista = ordinaCompiti(aperti().filter((c) => c.stato === 'segnalato'));
  else if (f.filtro === 'ritardo') lista = ordinaCompiti(aperti().filter(inRitardo));
  else lista = S.compiti.filter((c) => c.stato === 'eseguito').sort((a, b) => (b.eseguitoIl || 0) - (a.eseguitoIl || 0)).slice(0, 150);
  if (f.chi) lista = lista.filter((c) => (f.filtro === 'eseguiti' || f.filtro === 'fattiOggi' ? c.eseguitoDa : c.assegnatoA) === f.chi);
  if (f.filtro === 'aperti') lista.sort((a, b) => (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0) || String(a.giorno || '').localeCompare(String(b.giorno || '')));
  const nSeg = aperti().filter((c) => c.stato === 'segnalato').length, nRit = aperti().filter(inRitardo).length;
  const titoli = { oggi: 'Da fare oggi', urgenti: 'Urgenze aperte', fattiOggi: 'Eseguiti oggi' };
  return screen({ title: titoli[f.filtro] || 'Compiti', tab: 'compiti', back: p.filtro ? 'home' : null },
    h('button', { class: 'btn primary', onclick: () => go('nuovo') }, icon('plus', 20, 'currentColor', 2.4), 'Assegna nuovo compito'),
    h('div', { class: 'wrap' },
      chip('Oggi', f.filtro === 'oggi', () => { f.filtro = 'oggi'; r(); }),
      chip('Urgenze', f.filtro === 'urgenti', () => { f.filtro = 'urgenti'; r(); }),
      chip('Tutti da fare', f.filtro === 'aperti', () => { f.filtro = 'aperti'; r(); }),
      chip('Da assegnare' + (nSeg ? ' (' + nSeg + ')' : ''), f.filtro === 'segnalati', () => { f.filtro = 'segnalati'; r(); }),
      chip('Non eseguiti' + (nRit ? ' (' + nRit + ')' : ''), f.filtro === 'ritardo', () => { f.filtro = 'ritardo'; r(); }),
      chip('Eseguiti oggi', f.filtro === 'fattiOggi', () => { f.filtro = 'fattiOggi'; r(); }),
      chip('Tutti gli eseguiti', f.filtro === 'eseguiti', () => { f.filtro = 'eseguiti'; r(); })),
    f.filtro !== 'segnalati' && f.filtro !== 'urgenti' ? h('div', { class: 'wrap' }, chip('Tutti', !f.chi, () => { f.chi = ''; r(); }, 'sm'), squadra().map((q) => chip(q.email === S.me.email ? 'Io' : q.nome, f.chi === q.email, () => { f.chi = q.email; r(); }, 'sm'))) : null,
    lista.length ? lista.map((c) => compitoCard(c)) : empty('Nessun compito in questo elenco.'));
}

export function nuovo(p) {
  const f = form(() => ({ tipo: 'macchina', testo: '', az: p.az || '', m: p.m || '', probs: [], note: '', urg: false, chi: '', giorno: isoDay() }));
  const r = () => changed();
  const altro = f.tipo === 'altro';
  const a = f.az ? azienda(f.az) : null;
  const macchine = a ? [].concat(...(a.aree || []).map((ar) => (ar.macchine || []).map((m) => ({ ar: ar, m: m })))) : [];
  const sel = macchine.find((x) => x.m.id === f.m);
  const ok = altro ? !!f.chi : !!(a && sel && f.probs.length && f.chi);
  const invia = () => {
    if (!ok) return;
    if (altro && !f.testo.trim()) { toast('Scrivi cosa c\'è da fare', true); return; }
    const d = { tipo: f.tipo, urgente: f.urg, note: f.note.trim(), assegnatoA: f.chi, giorno: f.giorno, stato: 'assegnato' };
    if (a) Object.assign(d, { aziendaId: a.id, aziendaNome: a.nome });
    if (altro) d.testo = f.testo.trim();
    else Object.assign(d, { problemi: f.probs.slice(), areaId: sel.ar.id, areaNome: sel.ar.nome, macchinaId: sel.m.id, macchinaTipo: sel.m.tipo, macchinaNome: tipoNome(sel.m.tipo) });
    creaCompito(d);
    toast(f.chi === S.me.email ? 'Aggiunto ai tuoi compiti per ' + giornoLeggibile(f.giorno) : 'Notifica inviata a ' + nomeDi(f.chi) + ' · per ' + giornoLeggibile(f.giorno));
    go('home', null, true);
  };
  return screen({ title: 'Nuovo compito', back: 'home', tab: 'home' },
    h('div', { class: 'grid2' }, chip('Intervento su macchina', !altro, () => { f.tipo = 'macchina'; r(); }), chip('Altro compito', altro, () => { f.tipo = 'altro'; r(); })),
    altro ? field('Cosa c\'è da fare', input(f, 'testo', { multiline: true, placeholder: 'Es. portare un preventivo, installare un distributore, passare in magazzino' })) : null,
    sec(altro ? 'Azienda (facoltativa)' : 'Azienda'),
    h('select', { class: 'in', 'aria-label': 'Azienda', onchange: (e) => { f.az = e.target.value; f.m = ''; f.probs = []; r(); } },
      h('option', { value: '' }, altro ? '— Nessuna —' : '— Scegli l\'azienda —'),
      S.aziende.map((x) => h('option', { value: x.id, selected: x.id === f.az }, x.nome + (x.citta ? ' · ' + x.citta : '')))),
    !altro && a ? [sec('Area e macchina'),
      macchine.length ? macchine.map((x) => opt(tipoNome(x.m.tipo), f.m === x.m.id, () => { f.m = x.m.id; f.probs = []; r(); }, x.ar.nome)) : h('div', { class: 'info' }, 'Questa azienda non ha ancora macchine. Aggiungile dalla scheda azienda.')] : null,
    !altro && sel ? [sec('Problema (spunta uno o più)'),
      problemiPer(sel.m.tipo).map((pr) => opt(pr, f.probs.indexOf(pr) >= 0, () => { const i = f.probs.indexOf(pr); if (i >= 0) f.probs.splice(i, 1); else f.probs.push(pr); r(); }))] : null,
    (altro || sel) ? [
      !altro ? field('Note (facoltative)', input(f, 'note', { multiline: true, placeholder: 'Es. il cliente ha perso 2 €, rimborso a Paolo' })) : null,
      sec('Priorità'),
      h('div', { class: 'wrap' }, chip('Normale', !f.urg, () => { f.urg = false; r(); }), chip('Urgente', f.urg, () => { f.urg = true; r(); }, 'urg')),
      sec('Assegna a'),
      h('div', { class: 'wrap' }, squadra().map((q) => chip(q.email === S.me.email ? 'Io' : q.nome, f.chi === q.email, () => { f.chi = q.email; r(); }))),
      sec('Quando'),
      sceltaGiorno(f, 'giorno', r),
      h('button', { class: 'btn primary', disabled: !ok, onclick: invia }, 'Assegna e invia notifica'),
      h('div', { class: 'xs muted', style: 'text-align:center' }, 'Quando sarà eseguito, la notifica arriva ai soci.')] : null);
}
