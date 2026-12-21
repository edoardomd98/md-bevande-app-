// Componenti grafici riutilizzati dalle schermate
import { h, icon, iniziali, quando } from './util.js';
import { S, isSocio, nonLette, nomeDi, titoloCompito, giornoLeggibile, inRitardo } from './store.js';
import { go, back } from './router.js';

export function toast(msg, isErr) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'show' + (isErr ? ' err' : '');
  clearTimeout(t._h); t._h = setTimeout(() => { t.className = ''; }, isErr ? 5000 : 2600);
}
window.__toast = toast;

export function screen(opts, ...body) {
  const socio = isSocio();
  const n = nonLette();
  const top = h('div', { class: 'top' },
    opts.back ? h('button', { class: 'iconbtn', 'aria-label': 'Indietro', onclick: () => back(opts.back) }, icon('back', 20, '#fff', 2.2)) : null,
    h('div', { class: 'ttl' },
      h('div', { class: 'sub' }, opts.sub || ('MD Bevande · ' + (S.me ? S.me.nome : ''))),
      h('h1', null, opts.title)),
    opts.right || null,
    h('button', { class: 'iconbtn', 'aria-label': 'Notifiche' + (n ? ' (' + n + ' nuove)' : ''), onclick: () => go('notifiche') }, icon('bell', 20, '#fff'), n ? h('span', { class: 'badge' }, n > 9 ? '9+' : n) : null),
    h('button', { class: 'avatar', 'aria-label': 'Profilo', onclick: () => go('profilo') }, iniziali(S.me ? S.me.nome : '?'))
  );
  const tabs = socio
    ? [['home', 'home', 'Oggi'], ['planning', 'cal', 'Planning'], ['compiti', 'list', 'Compiti'], ['aziende', 'bld', 'Aziende'], ['altro', 'dots', 'Altro']]
    : [['giro', 'home', 'Il mio giro'], ['settimana', 'cal', 'Settimana'], ['segnala', 'warn', 'Segnala'], ['aziende', 'bld', 'Aziende']];
  const bar = h('nav', { class: 'tabs', 'aria-label': 'Sezioni' }, tabs.map((t) =>
    h('button', { class: 'tab' + (opts.tab === t[0] ? ' on' : ''), onclick: () => go(t[0], null, true) }, icon(t[1], 22), t[2])));
  return [S.db && S.db.demo ? h('div', { class: 'demo-banner' }, 'Modalità demo · dati di esempio salvati solo su questo telefono') : null,
    top, h('main', null, body), bar];
}

export const sec = (t) => h('div', { class: 'sec' }, t);
export const chip = (label, on, onclick, extra) => h('button', { class: 'chip' + (on ? (extra === 'urg' ? ' urg' : ' on') : '') + (extra === 'sm' ? ' sm' : ''), onclick: onclick, 'aria-pressed': on ? 'true' : 'false' }, label);
export function opt(label, on, onclick, sub) {
  return h('button', { class: 'opt' + (on ? ' on' : ''), onclick: onclick, 'aria-pressed': on ? 'true' : 'false' },
    h('span', { class: 'box' }, on ? icon('check', 14, '#fff', 3) : null),
    sub ? h('span', { class: 'col' }, h('span', { class: 'b' }, label), h('span', { class: 'small muted' }, sub)) : h('span', null, label));
}
export const urgTag = () => h('span', { class: 'urg-tag' }, 'URGENTE');
export const pill = (stato) => h('span', { class: 'pill p-' + stato }, { assegnato: 'Assegnato', segnalato: 'Da assegnare', eseguito: 'Eseguito', bozza: 'Bozza', inviato: 'Inviato', accettato: 'Accettato', rifiutato: 'Rifiutato' }[stato] || stato);
export const empty = (t) => h('div', { class: 'empty' }, t);
export function field(label, input) { return h('div', { class: 'field' }, h('label', { class: 'lbl', for: input.id }, label), input); }
let fid = 0;
export function input(form, key, attrs) {
  const id = 'f' + (++fid);
  const tag = attrs && attrs.multiline ? 'textarea' : 'input';
  const a = Object.assign({ id: id, class: 'in', value: form[key] == null ? '' : form[key], oninput: (e) => { form[key] = e.target.value; attrs && attrs.onchange && attrs.onchange(e.target.value); } }, attrs || {});
  delete a.multiline; delete a.onchange;
  return h(tag, a);
}

export function compitoCard(c, opts) {
  opts = opts || {};
  return h('button', { class: 'card clickable' + (opts.accent ? ' accent' : ''), onclick: () => go('compito', { id: c.id }) },
    h('div', { class: 'row' }, inRitardo(c) ? h('span', { class: 'urg-tag', style: 'background:#FEF3C7;color:#92400E' }, 'NON ESEGUITO') : null, c.urgente && c.stato !== 'eseguito' ? urgTag() : null, h('span', { class: 'b grow', style: 'font-size:15px' }, titoloCompito(c)), pill(c.stato)),
    c.aziendaNome ? h('div', { class: 'small' }, c.aziendaNome) : null,
    c.macchinaId || c.areaNome ? h('div', { class: 'small muted' }, [c.areaNome, c.macchinaNome || null].filter(Boolean).join(' · ')) : null,
    h('div', { class: 'xs muted' }, infoCompito(c)));
}
export function infoCompito(c) {
  if (c.stato === 'eseguito') return 'Eseguito da ' + nomeDi(c.eseguitoDa) + ' · ' + quando(c.eseguitoIl);
  if (c.stato === 'segnalato') return 'Segnalato da ' + nomeDi(c.creatoDa) + ' · ' + quando(c.creatoIl);
  return (inRitardo(c) ? 'Era per ' : 'Per ') + giornoLeggibile(c.giorno) + ' · ' + (c.assegnatoA === (S.me && S.me.email) ? 'tuo' : nomeDi(c.assegnatoA)) + (c.creatoDa && c.creatoDa !== c.assegnatoA ? ' · da ' + nomeDi(c.creatoDa) : '');
}

// Scelta del giorno: Oggi, Domani, prossimi giorni lavorativi e "Altra data"
import { isoDay as _iso } from './util.js';
export function prossimiGiorni(n) {
  const out = []; const d = new Date(); const G = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
  let i = 0;
  while (out.length < n) {
    const x = new Date(d); x.setDate(d.getDate() + i); i++;
    if (x.getDay() === 0) continue; // domenica chiuso
    const iso = _iso(x);
    out.push({ iso: iso, lbl: i === 1 ? 'Oggi' : (i === 2 ? 'Domani' : G[x.getDay()] + ' ' + x.getDate()) });
  }
  return out;
}
export function sceltaGiorno(form, key, rerender) {
  const giorni = prossimiGiorni(6);
  const fuori = form[key] && !giorni.some((g) => g.iso === form[key]);
  const id = 'd' + Math.random().toString(36).slice(2, 7);
  return h('div', { class: 'col', style: 'gap:8px' },
    h('div', { class: 'wrap' }, giorni.map((g) => chip(g.lbl, form[key] === g.iso, () => { form[key] = g.iso; rerender(); }))),
    h('div', { class: 'row' }, h('label', { class: 'lbl', for: id, style: 'white-space:nowrap' }, 'Altra data'),
      h('input', { id: id, type: 'date', class: 'in', style: 'max-width:200px' + (fuori ? ';border-color:#111;border-width:2px' : ''), min: _iso(), value: fuori ? form[key] : '', onchange: (e) => { if (e.target.value) { form[key] = e.target.value; rerender(); } } })));
}
