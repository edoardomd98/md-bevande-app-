// Planning settimanale (soci): griglia della settimana e giorno per giorno
import { h, icon, isoDay, giornoDellaSettimana, dataBreve, fmtKm, corto, iniziali, oggiKey } from '../util.js';
import { S, changed, squadra, tappeDi, salvaPlanning, notifica, titoloCompito } from '../store.js';
import { screen, sec, chip, empty, toast } from '../ui.js';
import { go, form } from '../router.js';
import { GIORNI } from '../data.js';

export function planning() {
  const oggiIdx = Math.max(0, GIORNI.findIndex((g) => g.id === oggiKey()));
  const f = form(() => ({ vista: 'settimana', w: 0, g: oggiIdx, add: null }));
  const r = () => changed();
  const base = new Date(); base.setDate(base.getDate() + f.w * 7);
  const giorni = GIORNI.map((g, i) => { const d = giornoDellaSettimana(i, base); return Object.assign({ d: d, iso: isoDay(d) }, g); });
  const oggi = isoDay();
  const persone = squadra();
  const titoloSett = 'Settimana ' + dataBreve(giorni[0].d) + ' – ' + dataBreve(giorni[giorni.length - 1].d);

  const nav = h('div', { class: 'row' },
    h('button', { class: 'mini', 'aria-label': 'Settimana precedente', onclick: () => { f.w--; r(); } }, '‹'),
    h('div', { class: 'grow b', style: 'text-align:center;font-size:15px' }, titoloSett, f.w === 0 ? '' : h('div', { class: 'xs muted' }, f.w > 0 ? 'settimana prossima' + (f.w > 1 ? ' +' + (f.w - 1) : '') : 'settimana passata')),
    h('button', { class: 'mini', 'aria-label': 'Settimana successiva', onclick: () => { f.w++; r(); } }, '›'));

  let corpo;
  if (f.vista === 'settimana') {
    corpo = [
      h('div', { class: 'wk' }, h('div', { class: 'wk-in' },
        h('div', { class: 'wk-row wk-head' }, h('div', { class: 'wk-name' }), giorni.map((g) => h('div', { class: 'wk-cell' + (g.iso === oggi ? ' today' : '') }, g.corto + ' ' + g.d.getDate()))),
        persone.map((p) => h('div', { class: 'wk-row' },
          h('div', { class: 'wk-name' }, h('span', { class: 'avatar sm' }, iniziali(p.nome)), h('span', { class: 'xs b' }, p.email === S.me.email ? 'Io' : p.nome)),
          giorni.map((g, i) => {
            const t = tappeDi(p.email, g.id, g.iso);
            return h('button', { class: 'wk-cell' + (g.iso === oggi ? ' today' : ''), onclick: () => { f.vista = 'giorno'; f.g = i; r(); } },
              t.slice(0, 4).map((x) => h('span', { class: x.urg || x.compiti.some((c) => c.giorno < oggi) ? 'u' : '' }, corto(x.a.nome))),
              t.length > 4 ? h('span', { class: 'muted' }, '+' + (t.length - 4) + ' altre') : null,
              !t.length ? h('span', { style: 'color:#9AA4B2' }, '—') : null);
          }))))),
      h('div', { class: 'xs muted' }, 'Scorri di lato per vedere tutta la settimana. Tocca una casella per modificare quel giorno. In rosso urgenze e compiti rimasti indietro.')];
  } else {
    const g = giorni[f.g];
    corpo = [
      h('div', { style: 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px' },
        giorni.map((x, i) => h('button', { class: 'chip' + (i === f.g ? ' on' : ''), style: 'padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:0;min-height:52px' + (x.iso === oggi && i !== f.g ? ';border-color:#C9A54C' : ''), onclick: () => { f.g = i; f.add = null; r(); } }, h('span', { class: 'xs' }, x.corto), h('span', { class: 'bb' }, x.d.getDate())))),
      h('div', { class: 'xs muted' }, 'Ordine del giro: prima le urgenze, poi ogni volta l\'azienda più vicina. Le aziende fisse valgono per ogni ' + g.nome.toLowerCase() + '; i compiti solo per la loro data.'),
      persone.map((p) => {
        const tappe = tappeDi(p.email, g.id, g.iso);
        const fisse = ((S.planning[p.email] || {})[g.id]) || [];
        const tot = tappe.reduce((n, x) => n + x.km, 0);
        const aperto = f.add === p.email;
        return h('div', { class: 'card' },
          h('div', { class: 'row' }, h('span', { class: 'avatar sm' }, iniziali(p.nome)),
            h('div', { class: 'col grow' }, h('span', { class: 'b' }, p.email === S.me.email ? 'Io (' + p.nome + ')' : p.nome), h('span', { class: 'xs muted' }, tappe.length ? tappe.length + (tappe.length === 1 ? ' tappa' : ' tappe') + ' · circa ' + fmtKm(tot) + ' km dalla sede' : 'Nessuna tappa'))),
          tappe.map((x, i) => h('div', { class: 'list-item' },
            h('span', { class: 'num' + (x.urg ? ' urg' : '') }, i + 1),
            h('div', { class: 'col grow' }, h('span', { class: 'b', style: 'font-size:14px' }, x.a.nome),
              h('span', { class: 'xs muted' }, (x.compiti.length ? x.compiti.map((c) => (c.giorno < oggi ? 'Rimasto indietro: ' : (c.urgente ? 'Urgenza: ' : 'Compito: ')) + titoloCompito(c)).join(' · ') : (x.a.citta || '')) + ' · +' + fmtKm(x.km) + ' km')),
            x.fisso ? h('button', { class: 'x', 'aria-label': 'Togli ' + x.a.nome + ' dal ' + g.nome, onclick: () => { salvaPlanning(p.email, g.id, fisse.filter((id) => id !== x.a.id)); } }, icon('x', 16)) : null)),
          aperto ? h('select', { class: 'in', 'aria-label': 'Aggiungi azienda', onchange: (e) => { if (e.target.value) { salvaPlanning(p.email, g.id, fisse.concat([e.target.value])); f.add = null; toast('Aggiunta al ' + g.nome.toLowerCase() + ' di ' + p.nome); } } },
            h('option', { value: '' }, '— Scegli l\'azienda da aggiungere —'),
            S.aziende.filter((a) => fisse.indexOf(a.id) < 0).map((a) => h('option', { value: a.id }, a.nome + (a.citta ? ' · ' + a.citta : '')))) : null,
          h('button', { class: 'btn dashed', onclick: () => { f.add = aperto ? null : p.email; r(); } }, aperto ? 'Chiudi' : '+ Aggiungi azienda fissa'));
      })];
  }
  return screen({ title: 'Planning', tab: 'planning' },
    h('div', { class: 'grid2' }, chip('Settimana intera', f.vista === 'settimana', () => { f.vista = 'settimana'; r(); }), chip('Giorno per giorno', f.vista === 'giorno', () => { f.vista = 'giorno'; r(); })),
    nav, corpo,
    h('button', { class: 'btn primary', onclick: () => { notifica(persone.map((p) => p.email), 'Planning della settimana aggiornato: controlla il tuo giro.'); toast('Avviso inviato a tutta la squadra'); } }, 'Avvisa la squadra del planning'));
}
