// Dettaglio di un compito: info, assegna/sposta (soci), chiusura (chi lo esegue)
import { h, icon, mapsLink, dataGG, isoDay, quando } from '../util.js';
import { S, changed, compito as getCompito, isSocio, azienda, macchina, titoloCompito, nomeDi, squadra, assegna, aggiornaCompito, eliminaCompito, chiudiCompito, riapriCompito, inRitardo, giornoLeggibile } from '../store.js';
import { screen, sec, chip, opt, pill, urgTag, toast, field, input, sceltaGiorno, empty } from '../ui.js';
import { go, form, back } from '../router.js';
import { vociChiusura, voceChiusura, tipoNome } from '../data.js';

export function compito(p) {
  const c = getCompito(p.id);
  const socio = isSocio();
  const indietro = socio ? 'home' : 'giro';
  if (!c) return screen({ title: 'Compito', back: indietro }, empty('Compito non trovato: forse è stato eliminato.'));
  const me = S.me.email;
  const a = c.aziendaId ? azienda(c.aziendaId) : null;
  const mm = c.aziendaId && c.macchinaId ? macchina(c.aziendaId, c.macchinaId) : null;
  const aperto = c.stato !== 'eseguito';
  const mio = c.assegnatoA === me;
  const f = form(() => ({ chi: c.assegnatoA || '', giorno: c.giorno && c.giorno >= isoDay() ? c.giorno : isoDay(), esito: (c.problemi || []).map(voceChiusura), nota: '', apriSposta: !!p.sposta }));
  const r = () => changed();
  const storico = c.macchinaId ? S.compiti.filter((x) => x.macchinaId === c.macchinaId && x.stato === 'eseguito' && x.id !== c.id).sort((x, y) => (y.eseguitoIl || 0) - (x.eseguitoIl || 0)).slice(0, 5) : [];

  const blocchi = [];
  // intestazione
  blocchi.push(h('div', { class: 'card' },
    h('div', { class: 'row', style: 'flex-wrap:wrap' },
      inRitardo(c) ? h('span', { class: 'urg-tag', style: 'background:#FEF3C7;color:#92400E' }, 'NON ESEGUITO') : null,
      c.urgente && aperto ? urgTag() : null, pill(c.stato)),
    h('div', { class: 'bb', style: 'font-size:19px' }, titoloCompito(c)),
    c.note ? h('div', { class: 'note' }, c.note) : null,
    h('div', { class: 'xs muted' },
      c.stato === 'segnalato' ? 'Segnalato da ' + nomeDi(c.creatoDa) + ' · ' + quando(c.creatoIl)
        : c.stato === 'assegnato' ? 'Per ' + giornoLeggibile(c.giorno) + ' · assegnato a ' + nomeDi(c.assegnatoA) + (c.creatoDa ? ' da ' + nomeDi(c.creatoDa) : '')
          : 'Eseguito da ' + nomeDi(c.eseguitoDa) + ' · ' + quando(c.eseguitoIl))));

  // dove
  if (a) {
    blocchi.push(h('div', { class: 'card' },
      h('button', { class: 'col', style: 'border:0;background:transparent;text-align:left;padding:0', onclick: () => go('azienda', { id: a.id }) },
        h('span', { class: 'b', style: 'font-size:15px' }, a.nome), h('span', { class: 'small muted' }, [a.indirizzo, a.citta].filter(Boolean).join(', '))),
      c.areaNome || mm ? h('div', { class: 'where' }, icon('pin', 18, '#C2410C', 2.2), h('span', null, h('b', null, c.areaNome || ''), mm ? ' → ' + tipoNome(mm.m.tipo) : '')) : null,
      mm && mm.m.nota ? h('div', { class: 'small muted' }, mm.m.nota) : null,
      a.note ? h('div', { class: 'small muted' }, a.note) : null,
      h('div', { class: 'grid2' },
        h('a', { class: 'btn outline', style: 'height:46px;font-size:15px', href: mapsLink(a), target: '_blank', rel: 'noopener' }, icon('nav', 18), 'Naviga'),
        a.telefono ? h('a', { class: 'btn outline', style: 'height:46px;font-size:15px', href: 'tel:' + a.telefono.replace(/\s/g, '') }, icon('phone', 18), 'Chiama') : h('div'))));
  }

  // soci: assegna / sposta
  if (socio && aperto) {
    const ok = !!f.chi;
    if (f.apriSposta || c.stato === 'segnalato') {
      blocchi.push(sec(c.stato === 'segnalato' ? 'Assegna' : 'Sposta o riassegna'),
        h('div', { class: 'card' },
          h('label', { class: 'lbl' }, 'A chi'),
          h('div', { class: 'wrap' }, squadra().map((q) => chip(q.email === me ? 'Io' : q.nome, f.chi === q.email, () => { f.chi = q.email; r(); }))),
          h('label', { class: 'lbl' }, 'Quando'),
          sceltaGiorno(f, 'giorno', r),
          h('button', { class: 'btn primary', disabled: !ok, onclick: () => { assegna(c, f.chi, f.giorno); toast((f.chi === me ? 'Compito tuo per ' : 'Notifica inviata a ' + nomeDi(f.chi) + ' · per ') + giornoLeggibile(f.giorno)); f.apriSposta = false; r(); } }, 'Conferma e avvisa')));
    } else {
      blocchi.push(h('div', { class: 'grid2' },
        h('button', { class: 'btn outline', style: 'height:46px;font-size:15px', onclick: () => { f.apriSposta = true; r(); } }, 'Sposta / riassegna'),
        h('button', { class: 'btn outline', style: 'height:46px;font-size:15px', onclick: () => { aggiornaCompito(c, { urgente: !c.urgente }); } }, c.urgente ? 'Togli urgenza' : 'Segna urgente')));
    }
  }

  // chiusura
  if (aperto && c.stato === 'assegnato' && (mio || socio)) {
    const voci = c.tipo === 'altro' ? [] : vociChiusura(c.macchinaTipo || (mm && mm.m.tipo));
    const puo = c.tipo === 'altro' || f.esito.length > 0;
    blocchi.push(sec(mio ? 'Cosa hai trovato e sistemato' : 'Chiudi il compito'),
      voci.map((v) => opt(v, f.esito.indexOf(v) >= 0, () => { const i = f.esito.indexOf(v); if (i >= 0) f.esito.splice(i, 1); else f.esito.push(v); r(); })),
      field('Note per i soci', input(f, 'nota', { multiline: true, placeholder: 'Es. gettoniera da sostituire al prossimo passaggio' })),
      h('button', { class: 'btn primary', disabled: !puo, onclick: () => { chiudiCompito(c, c.tipo === 'altro' ? [] : f.esito.slice(), f.nota.trim()); toast('Compito eseguito · notifica inviata ai soci'); back(indietro); } }, 'Segna come eseguito'),
      h('div', { class: 'xs muted', style: 'text-align:center' }, 'L\'intervento finisce nello storico della macchina.'));
  }
  if (c.stato === 'segnalato' && !socio) blocchi.push(h('div', { class: 'info' }, 'Segnalazione inviata: un socio la assegnerà e la programmerà.'));

  // esito
  if (!aperto) {
    blocchi.push(sec('Esito'), h('div', { class: 'card' },
      (c.esito || []).length ? h('div', { class: 'wrap' }, c.esito.map((e) => h('span', { class: 'pill p-eseguito' }, e))) : null,
      c.notaChiusura ? h('div', { class: 'note' }, c.notaChiusura) : null,
      h('div', { class: 'xs muted' }, 'Eseguito da ' + nomeDi(c.eseguitoDa) + ' · ' + quando(c.eseguitoIl))));
    if (socio) blocchi.push(h('button', { class: 'btn outline', style: 'height:46px;font-size:15px', onclick: () => { riapriCompito(c); toast('Compito riaperto'); } }, 'Riapri il compito'));
  }

  // storico macchina
  if (storico.length) blocchi.push(sec('Ultimi interventi su questa macchina'), h('div', { class: 'card tight' },
    storico.map((x) => h('div', { class: 'list-item' }, h('span', { class: 'small b', style: 'width:44px' }, dataGG(x.eseguitoIl)), h('span', { class: 'grow', style: 'font-size:14px' }, (x.esito && x.esito.length ? x.esito : x.problemi).join(', ')), h('span', { class: 'xs muted' }, nomeDi(x.eseguitoDa))))));

  if (socio) blocchi.push(h('button', { class: 'btn danger', onclick: () => { if (confirm('Eliminare questo compito?')) { eliminaCompito(c); toast('Compito eliminato'); back(indietro); } } }, 'Elimina compito'));

  return screen({ title: 'Compito', back: indietro, tab: socio ? 'compiti' : 'giro' }, blocchi);
}
