// Dipendenti: il mio giro, la mia settimana, segnala un problema
import { h, icon, isoDay, oggiKey, giornoDellaSettimana, dataBreve, fmtKm, mapsLink, mapsGiro } from '../util.js';
import { S, changed, tappeDi, compitiDel, sede, passati, togglePassaggio, titoloCompito, inRitardo, azienda, creaCompito, ordinaCompiti, aperti } from '../store.js';
import { screen, sec, chip, opt, empty, toast, field, input, urgTag } from '../ui.js';
import { go, form } from '../router.js';
import { GIORNI, problemiPer, tipoNome } from '../data.js';
import { permessoNotifiche } from './soci.js';

const ritTag = () => h('span', { class: 'urg-tag', style: 'background:#FEF3C7;color:#92400E' }, 'DA IERI');

export function giro() {
  const me = S.me.email, oggi = isoDay(), g = oggiKey();
  const tappe = g === 'dom' ? [] : tappeDi(me, g, oggi);
  const fatte = passati();
  const tot = tappe.reduce((n, x) => n + x.km, 0);
  const senzaAzienda = ordinaCompiti(compitiDel(me, oggi).filter((c) => !c.aziendaId));
  const link = mapsGiro(sede(), tappe.filter((x) => fatte.indexOf(x.a.id) < 0));
  const miaSegn = aperti().filter((c) => c.stato === 'segnalato' && c.creatoDa === me);
  const d = new Date();
  return screen({ title: 'Oggi · ' + ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'][d.getDay()] + ' ' + d.getDate(), tab: 'giro' },
    permessoNotifiche(),
    h('div', { class: 'card' },
      h('div', { class: 'col' }, h('span', { class: 'b', style: 'font-size:15px' }, 'Il mio giro di oggi'), h('span', { class: 'small muted' }, tappe.length ? tappe.length + (tappe.length === 1 ? ' tappa' : ' tappe') + ' · circa ' + fmtKm(tot) + ' km dalla sede · ' + fatte.filter((id) => tappe.some((x) => x.a.id === id)).length + ' fatte' : 'Nessuna tappa in programma')),
      h('div', { class: 'xs muted' }, 'Ordine: prima le urgenze, poi ogni volta la tappa più vicina, per fare meno chilometri.'),
      link ? h('a', { class: 'btn dark', style: 'height:46px;font-size:15px', href: link, target: '_blank', rel: 'noopener' }, icon('nav', 18), 'Apri il percorso in Google Maps') : null),
    tappe.length ? tappe.map((x, i) => {
      const ok = fatte.indexOf(x.a.id) >= 0;
      return h('div', { class: 'card' + (x.urg && !ok ? ' urgline' : '') },
        h('div', { class: 'row' },
          h('span', { class: 'num' + (ok ? ' ok' : x.urg ? ' urg' : '') }, ok ? '✓' : i + 1),
          h('button', { class: 'col grow', style: 'border:0;background:transparent;text-align:left;padding:0', onclick: () => go('azienda', { id: x.a.id }) },
            h('span', { class: 'row', style: 'gap:6px' }, h('span', { class: 'b', style: 'font-size:15px' }, x.a.nome), x.urg ? urgTag() : null),
            h('span', { class: 'xs muted' }, (x.a.citta || '') + ' · +' + fmtKm(x.km) + ' km')),
          h('button', { class: 'mini' + (ok ? ' ok' : ''), onclick: () => togglePassaggio(x.a.id) }, ok ? 'Passato' : 'Segna passaggio')),
        x.compiti.map((c) => h('button', { class: 'row', style: 'width:100%;text-align:left;background:#F7F5EF;border:0;border-radius:10px;padding:10px 12px;min-height:44px;color:#1A2230', onclick: () => go('compito', { id: c.id }) },
          h('span', { class: 'col grow' }, h('span', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, inRitardo(c) ? ritTag() : null, c.urgente ? urgTag() : null, h('span', { class: 'b', style: 'font-size:14px' }, titoloCompito(c))),
            h('span', { class: 'xs muted' }, [c.areaNome, c.macchinaNome].filter(Boolean).join(' → ') || 'Apri per i dettagli')),
          icon('chev', 16, '#4B5563'))),
        !x.compiti.length ? h('div', { class: 'xs muted', style: 'padding-left:38px' }, 'Passaggio di giro: rifornimento e controllo') : null,
        h('a', { class: 'xs b', style: 'padding-left:38px', href: mapsLink(x.a), target: '_blank', rel: 'noopener' }, 'Naviga fin qui →'));
    }) : empty(g === 'dom' ? 'Oggi è domenica: buon riposo!' : 'Nessuna tappa: se arrivano urgenze le vedrai qui.'),
    senzaAzienda.length ? [sec('Altri compiti di oggi'), senzaAzienda.map((c) => h('button', { class: 'card clickable', onclick: () => go('compito', { id: c.id }) }, h('div', { class: 'row' }, inRitardo(c) ? ritTag() : null, c.urgente ? urgTag() : null, h('span', { class: 'b grow' }, titoloCompito(c)))))] : null,
    miaSegn.length ? [sec('Le mie segnalazioni in attesa'), miaSegn.map((c) => h('button', { class: 'card clickable', onclick: () => go('compito', { id: c.id }) }, h('span', { class: 'b' }, titoloCompito(c)), h('span', { class: 'xs muted' }, (c.aziendaNome || '') + ' · in attesa che un socio la assegni')))] : null);
}

export function settimana() {
  const me = S.me.email, oggi = isoDay();
  const f = form({ w: 0 });
  const r = () => changed();
  const base = new Date(); base.setDate(base.getDate() + f.w * 7);
  const giorni = GIORNI.map((g, i) => { const d = giornoDellaSettimana(i, base); return Object.assign({ d: d, iso: isoDay(d) }, g); });
  return screen({ title: 'La mia settimana', tab: 'settimana' },
    h('div', { class: 'row' },
      h('button', { class: 'mini', 'aria-label': 'Settimana precedente', onclick: () => { f.w--; r(); } }, '‹'),
      h('div', { class: 'grow b', style: 'text-align:center' }, dataBreve(giorni[0].d) + ' – ' + dataBreve(giorni[5].d)),
      h('button', { class: 'mini', 'aria-label': 'Settimana successiva', onclick: () => { f.w++; r(); } }, '›')),
    h('div', { class: 'xs muted' }, 'Il planning lo preparano i soci. Le urgenze si aggiungono in testa al giro del giorno.'),
    giorni.map((g) => {
      const t = tappeDi(me, g.id, g.iso);
      const comp = compitiDel(me, g.iso);
      const isOggi = g.iso === oggi;
      return h('div', { class: 'card', style: isOggi ? 'border:2px solid #C9A54C' : (g.iso < oggi ? 'opacity:.75' : '') },
        h('div', { class: 'row' }, h('span', { class: 'bb', style: 'font-size:16px' }, g.nome), h('span', { class: 'small muted grow' }, dataBreve(g.d)), isOggi ? h('span', { class: 'today-tag' }, 'OGGI') : null),
        h('div', { class: 'xs muted' }, t.length ? t.length + (t.length === 1 ? ' tappa' : ' tappe') + ' · circa ' + fmtKm(t.reduce((n, x) => n + x.km, 0)) + ' km' : 'Nessuna tappa'),
        t.map((x, i) => h('div', { class: 'row' }, h('span', { class: 'num soft' + (x.urg ? ' urg' : '') }, i + 1), h('span', { class: 'b', style: 'font-size:14px' }, x.a.nome), h('span', { class: 'xs muted grow', style: 'text-align:right' }, x.a.citta || ''))),
        comp.length ? h('div', { class: 'col', style: 'gap:4px;background:#F7F5EF;border-radius:10px;padding:8px 10px' }, h('span', { class: 'xs bb muted' }, 'COMPITI DEL GIORNO'),
          comp.map((c) => h('button', { style: 'border:0;background:transparent;text-align:left;padding:2px 0;font-size:13px;' + (c.urgente || inRitardo(c) ? 'color:#9A3412;font-weight:600' : 'color:#1A2230'), onclick: () => go('compito', { id: c.id }) }, titoloCompito(c) + (c.aziendaNome ? ' · ' + c.aziendaNome : '') + (inRitardo(c) ? ' (da ieri)' : '')))) : null,
        isOggi ? h('button', { class: 'btn dark', style: 'height:42px;font-size:14px', onclick: () => go('giro', null, true) }, 'Apri il giro di oggi') : null);
    }));
}

export function segnala(p) {
  const f = form(() => ({ az: p.az || '', m: p.m || '', probs: [], urg: false, note: '' }));
  const r = () => changed();
  const a = f.az ? azienda(f.az) : null;
  const macchine = a ? [].concat(...(a.aree || []).map((ar) => (ar.macchine || []).map((m) => ({ ar: ar, m: m })))) : [];
  const sel = macchine.find((x) => x.m.id === f.m);
  const ok = !!(sel && f.probs.length);
  const invia = () => {
    if (!ok) return;
    creaCompito({ tipo: 'macchina', aziendaId: a.id, aziendaNome: a.nome, areaId: sel.ar.id, areaNome: sel.ar.nome, macchinaId: sel.m.id, macchinaTipo: sel.m.tipo, macchinaNome: tipoNome(sel.m.tipo), problemi: f.probs.slice(), urgente: f.urg, note: f.note.trim(), assegnatoA: null, stato: 'segnalato' });
    toast('Segnalazione inviata ai soci');
    go('giro', null, true);
  };
  return screen({ title: 'Segnala problema', tab: 'segnala' },
    h('div', { class: 'small muted' }, 'Hai trovato un problema durante il giro? Segnalalo ai soci: lo vedranno subito e potranno assegnarlo.'),
    sec('Azienda'),
    h('select', { class: 'in', 'aria-label': 'Azienda', onchange: (e) => { f.az = e.target.value; f.m = ''; f.probs = []; r(); } },
      h('option', { value: '' }, '— Scegli l\'azienda —'),
      S.aziende.map((x) => h('option', { value: x.id, selected: x.id === f.az }, x.nome + (x.citta ? ' · ' + x.citta : '')))),
    a ? [sec('Area e macchina'), macchine.length ? macchine.map((x) => opt(tipoNome(x.m.tipo), f.m === x.m.id, () => { f.m = x.m.id; f.probs = []; r(); }, x.ar.nome)) : h('div', { class: 'info' }, 'Questa azienda non ha macchine registrate: avvisa un socio.')] : null,
    sel ? [sec('Problema'), problemiPer(sel.m.tipo).map((pr) => opt(pr, f.probs.indexOf(pr) >= 0, () => { const i = f.probs.indexOf(pr); if (i >= 0) f.probs.splice(i, 1); else f.probs.push(pr); r(); })),
      h('div', { class: 'wrap' }, chip('Può aspettare', !f.urg, () => { f.urg = false; r(); }), chip('Urgente', f.urg, () => { f.urg = true; r(); }, 'urg')),
      field('Note (facoltative)', input(f, 'note', { multiline: true, placeholder: 'Es. codice errore sul display' })),
      h('button', { class: 'btn primary', disabled: !ok, onclick: invia }, 'Invia ai soci')] : null);
}
