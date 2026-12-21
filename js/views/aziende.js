// Aziende clienti, aree, macchine e storico
import { h, icon, mapsLink, dataGG, uid, geocode, posizioneAttuale } from '../util.js';
import { S, changed, azienda as getAz, macchina as getMac, isSocio, salvaAzienda, eliminaAzienda, salvaAree, nomeDi, ordinaCompiti, aperti } from '../store.js';
import { screen, sec, chip, empty, toast, field, input, compitoCard } from '../ui.js';
import { go, form, back } from '../router.js';
import { TIPI, tipoNome } from '../data.js';

const storicoDi = (filtro) => S.compiti.filter((c) => c.stato === 'eseguito' && filtro(c)).sort((a, b) => (b.eseguitoIl || 0) - (a.eseguitoIl || 0));
const nMacchine = (a) => (a.aree || []).reduce((n, ar) => n + (ar.macchine || []).length, 0);

export function aziende() {
  const f = form({ q: '' });
  const q = f.q.trim().toLowerCase();
  const lista = S.aziende.filter((a) => !q || (a.nome + ' ' + (a.citta || '') + ' ' + (a.indirizzo || '')).toLowerCase().indexOf(q) >= 0);
  const cerca = input(f, 'q', { placeholder: 'Cerca azienda o città', type: 'search', 'aria-label': 'Cerca azienda' });
  // aggiorna la lista mentre si scrive senza perdere la tastiera
  cerca.addEventListener('input', () => {
    const qq = cerca.value.trim().toLowerCase();
    document.querySelectorAll('[data-az]').forEach((el) => { el.style.display = !qq || el.getAttribute('data-az').indexOf(qq) >= 0 ? '' : 'none'; });
  });
  return screen({ title: 'Aziende', tab: 'aziende' },
    isSocio() ? h('button', { class: 'btn dashed', onclick: () => go('aziendaForm') }, icon('plus', 18, 'currentColor', 2.4), 'Aggiungi nuova azienda') : null,
    cerca,
    S.aziende.length ? S.aziende.map((a) => h('button', { class: 'card clickable', 'data-az': (a.nome + ' ' + (a.citta || '') + ' ' + (a.indirizzo || '')).toLowerCase(), style: lista.indexOf(a) < 0 ? 'display:none' : '', onclick: () => go('azienda', { id: a.id }) },
      h('div', { class: 'row' },
        h('div', { style: 'width:40px;height:40px;border-radius:10px;background:#F5EFE0;color:#111;display:flex;align-items:center;justify-content:center;flex-shrink:0' }, icon('bld', 20)),
        h('div', { class: 'col grow' }, h('span', { class: 'b', style: 'font-size:15px' }, a.nome), h('span', { class: 'small muted' }, [a.indirizzo, a.citta].filter(Boolean).join(', ') || '—'),
          h('span', { class: 'xs muted' }, (a.aree || []).length + ((a.aree || []).length === 1 ? ' area · ' : ' aree · ') + nMacchine(a) + ' macchine')),
        icon('chev', 18, '#4B5563')))) : empty('Nessuna azienda. Aggiungi la prima con il pulsante qui sopra.'));
}

export function azienda(p) {
  const a = azienda_(p.id);
  if (!a) return screen({ title: 'Azienda', back: 'aziende', tab: 'aziende' }, empty('Azienda non trovata.'));
  const socio = isSocio();
  const f = form(() => ({ area: false, nome: '', tipi: [] }));
  const r = () => changed();
  const aree = a.aree || [];
  const apertiQui = ordinaCompiti(aperti().filter((c) => c.aziendaId === a.id));
  const storico = storicoDi((c) => c.aziendaId === a.id).slice(0, 30);
  const salvaArea = () => {
    if (!f.nome.trim()) { toast('Scrivi il nome dell\'area', true); return; }
    const nuova = { id: uid(), nome: f.nome.trim(), macchine: f.tipi.map((t) => ({ id: uid(), tipo: t, marca: '', modello: '', matricola: '', inst: '', nota: '' })) };
    salvaAree(a, aree.concat([nuova])); f.area = false; f.nome = ''; f.tipi = []; toast('Area aggiunta'); r();
  };
  const aggiungiMacchina = (ar, tipo) => { salvaAree(a, aree.map((x) => x.id === ar.id ? Object.assign({}, x, { macchine: (x.macchine || []).concat([{ id: uid(), tipo: tipo, marca: '', modello: '', matricola: '', inst: '', nota: '' }]) }) : x)); toast(tipoNome(tipo) + ' aggiunta in ' + ar.nome); };
  return screen({ title: a.nome, back: 'aziende', tab: 'aziende' },
    h('div', { class: 'card' },
      h('div', { class: 'small' }, [a.indirizzo, a.citta].filter(Boolean).join(', ') || 'Indirizzo non inserito'),
      a.referente || a.telefono ? h('div', { class: 'small muted' }, 'Referente: ' + [a.referente, a.telefono].filter(Boolean).join(' · ')) : null,
      a.note ? h('div', { class: 'note' }, a.note) : null,
      a.lat == null ? h('div', { class: 'xs', style: 'color:#92400E' }, 'Posizione sulla mappa mancante: il giro non può calcolare la distanza. Modifica l\'azienda per aggiungerla.') : null,
      h('div', { class: 'grid2' },
        h('a', { class: 'btn outline', style: 'height:44px;font-size:14px', href: mapsLink(a), target: '_blank', rel: 'noopener' }, icon('nav', 16), 'Naviga'),
        a.telefono ? h('a', { class: 'btn outline', style: 'height:44px;font-size:14px', href: 'tel:' + a.telefono.replace(/\s/g, '') }, icon('phone', 16), 'Chiama') : (socio ? h('button', { class: 'btn outline', style: 'height:44px;font-size:14px', onclick: () => go('aziendaForm', { id: a.id }) }, 'Modifica') : h('div'))),
      socio && a.telefono ? h('button', { class: 'btn outline', style: 'height:44px;font-size:14px', onclick: () => go('aziendaForm', { id: a.id }) }, 'Modifica dati azienda') : null),
    socio ? h('button', { class: 'btn primary', onclick: () => go('nuovo', { az: a.id }) }, icon('plus', 18, 'currentColor', 2.4), 'Nuovo compito per questa azienda')
      : h('button', { class: 'btn primary', onclick: () => go('segnala', { az: a.id }) }, 'Segnala un problema qui'),
    sec('Aree e macchine'),
    aree.length ? aree.map((ar) => h('div', { class: 'card' },
      h('div', { class: 'row b', style: 'font-size:15px' }, icon('pin', 18, '#C9A54C', 2.2), h('span', { class: 'grow' }, ar.nome),
        socio && !(ar.macchine || []).length ? h('button', { class: 'x', 'aria-label': 'Elimina area', onclick: () => { if (confirm('Eliminare l\'area "' + ar.nome + '"?')) salvaAree(a, aree.filter((x) => x.id !== ar.id)); } }, icon('x', 16)) : null),
      (ar.macchine || []).map((m) => h('button', { class: 'list-item clickable', style: 'padding:10px 0', onclick: () => go('macchina', { a: a.id, m: m.id }) },
        h('div', { class: 'col grow' }, h('span', { class: 'b', style: 'font-size:14px' }, tipoNome(m.tipo)),
          h('span', { class: 'xs muted' }, [[m.marca, m.modello].filter(Boolean).join(' '), m.matricola].filter(Boolean).join(' · ') || 'Dati macchina da completare')),
        icon('chev', 16, '#4B5563'))),
      socio ? h('div', { class: 'wrap', style: 'padding-top:4px' }, TIPI.map((t) => h('button', { class: 'chip sm', onclick: () => aggiungiMacchina(ar, t.id) }, '+ ' + t.nome))) : null))
      : empty('Nessuna area. ' + (socio ? 'Aggiungi la prima (es. Mensa, Piano terra).' : '')),
    socio ? (f.area
      ? h('div', { class: 'card', style: 'border:1.5px solid #111' },
        field('Nome dell\'area', input(f, 'nome', { placeholder: 'Es. Mensa, Piano terra, Magazzino' })),
        h('label', { class: 'lbl' }, 'Macchine presenti (puoi aggiungerle anche dopo)'),
        h('div', { class: 'wrap' }, TIPI.map((t) => chip(t.nome + (f.tipi.filter((x) => x === t.id).length > 1 ? ' ×' + f.tipi.filter((x) => x === t.id).length : ''), f.tipi.indexOf(t.id) >= 0, () => { const i = f.tipi.indexOf(t.id); if (i >= 0) f.tipi.splice(i, 1); else f.tipi.push(t.id); r(); }))),
        h('div', { class: 'grid2' }, h('button', { class: 'btn outline', style: 'height:46px', onclick: () => { f.area = false; r(); } }, 'Annulla'), h('button', { class: 'btn dark', style: 'height:46px', onclick: salvaArea }, 'Salva area')))
      : h('button', { class: 'btn dashed', onclick: () => { f.area = true; r(); } }, '+ Aggiungi area')) : null,
    apertiQui.length ? [sec('Compiti aperti'), apertiQui.map((c) => compitoCard(c))] : null,
    sec('Storico problemi e interventi'),
    storico.length ? h('div', { class: 'card tight' }, storico.map((c) => h('button', { class: 'list-item clickable', onclick: () => go('compito', { id: c.id }) },
      h('span', { class: 'small b', style: 'width:44px;flex-shrink:0' }, dataGG(c.eseguitoIl)),
      h('div', { class: 'col grow' }, h('span', { style: 'font-size:14px' }, ((c.esito && c.esito.length ? c.esito : c.problemi) || []).join(', ') || c.testo || 'Intervento'), h('span', { class: 'xs muted' }, [c.areaNome, c.macchinaNome].filter(Boolean).join(' · ') + ' · ' + nomeDi(c.eseguitoDa))))))
      : empty('Nessun intervento registrato.'));
}
const azienda_ = (id) => getAz(id);

export function aziendaForm(p) {
  const a = p.id ? getAz(p.id) : null;
  const f = form(() => ({ nome: a ? a.nome : '', indirizzo: a ? a.indirizzo || '' : '', citta: a ? a.citta || '' : '', referente: a ? a.referente || '' : '', telefono: a ? a.telefono || '' : '', note: a ? a.note || '' : '', lat: a ? a.lat : null, lng: a ? a.lng : null, stato: '', posManuale: false }));
  const r = () => changed();
  const salva = async () => {
    if (!f.nome.trim()) { toast('Scrivi il nome dell\'azienda', true); return; }
    let pos = f.posManuale && f.lat != null ? { lat: f.lat, lng: f.lng } : null;
    const indirizzoCambiato = !a || a.indirizzo !== f.indirizzo || a.citta !== f.citta;
    if (!pos && (indirizzoCambiato || a.lat == null) && (f.indirizzo || f.citta)) {
      f.stato = 'Cerco la posizione sulla mappa…'; r();
      pos = await geocode([f.indirizzo, f.citta].filter(Boolean).join(', '));
      if (!pos) toast('Indirizzo non trovato sulla mappa: potrai usare "Posizione attuale" quando sei dal cliente.', true);
    }
    const dati = { nome: f.nome.trim(), indirizzo: f.indirizzo.trim(), citta: f.citta.trim(), referente: f.referente.trim(), telefono: f.telefono.trim(), note: f.note.trim() };
    if (pos) Object.assign(dati, pos); else if (!a) Object.assign(dati, { lat: null, lng: null });
    const id = salvaAzienda(a ? a.id : null, dati);
    toast(a ? 'Azienda aggiornata' : 'Azienda salvata: ora aggiungi le aree e le macchine');
    go('azienda', { id: id }, true);
  };
  return screen({ title: a ? 'Modifica azienda' : 'Nuova azienda', back: a ? 'aziende' : 'aziende', tab: 'aziende' },
    h('div', { class: 'card' },
      field('Ragione sociale', input(f, 'nome', { placeholder: 'Es. Studio Bianchi Srl' })),
      field('Indirizzo', input(f, 'indirizzo', { placeholder: 'Via e numero civico' })),
      field('Città', input(f, 'citta', { placeholder: 'Es. Padova' })),
      field('Referente', input(f, 'referente', { placeholder: 'Nome del referente' })),
      field('Telefono', input(f, 'telefono', { placeholder: 'Es. 049 123 4567', type: 'tel', inputmode: 'tel' })),
      field('Note (accesso, orari, chiavi)', input(f, 'note', { multiline: true, placeholder: 'Es. chiedere la chiave al portiere' }))),
    h('div', { class: 'card' },
      h('div', { class: 'b' }, 'Posizione sulla mappa'),
      h('div', { class: 'small muted' }, f.posManuale ? 'Posizione presa dal telefono ✓' : (a && a.lat != null ? 'Posizione salvata ✓ (si aggiorna se cambi l\'indirizzo)' : 'Viene cercata dall\'indirizzo quando salvi.')),
      h('button', { class: 'btn outline', style: 'height:44px;font-size:14px', onclick: async () => { f.stato = 'Leggo la posizione…'; r(); const pos = await posizioneAttuale(); if (pos) { Object.assign(f, pos, { posManuale: true }); toast('Posizione presa'); } else toast('Posizione non disponibile: controlla i permessi del telefono', true); f.stato = ''; r(); } }, icon('pin', 16), 'Usa la mia posizione attuale'),
      h('div', { class: 'xs muted' }, 'Utile quando sei dal cliente: la distanza nei giri sarà più precisa.')),
    f.stato ? h('div', { class: 'info' }, f.stato) : null,
    h('button', { class: 'btn dark', onclick: salva }, a ? 'Salva modifiche' : 'Salva azienda'),
    a ? h('button', { class: 'btn danger', onclick: () => { if (confirm('Eliminare l\'azienda "' + a.nome + '" con tutte le sue aree e macchine? Lo storico dei compiti resta.')) { eliminaAzienda(a.id); toast('Azienda eliminata'); go('aziende', null, true); } } }, 'Elimina azienda') : null);
}

export function macchina(p) {
  const x = macchina_(p.a, p.m);
  if (!x) return screen({ title: 'Macchina', back: 'aziende', tab: 'aziende' }, empty('Macchina non trovata.'));
  const socio = isSocio();
  const { a, ar, m } = x;
  const f = form(() => ({ marca: m.marca || '', modello: m.modello || '', matricola: m.matricola || '', inst: m.inst || '', nota: m.nota || '' }));
  const storico = storicoDi((c) => c.macchinaId === m.id);
  const anno = Date.now() - 365 * 86400000;
  const nAnno = storico.filter((c) => (c.eseguitoIl || 0) >= anno).length;
  const salva = () => {
    const aree = (a.aree || []).map((y) => y.id !== ar.id ? y : Object.assign({}, y, { macchine: y.macchine.map((z) => z.id !== m.id ? z : Object.assign({}, z, { marca: f.marca.trim(), modello: f.modello.trim(), matricola: f.matricola.trim(), inst: f.inst, nota: f.nota.trim() })) }));
    salvaAree(a, aree); toast('Dati macchina salvati');
  };
  const campo = (lbl, key, attrs) => socio ? field(lbl, input(f, key, attrs || {})) : h('div', { class: 'col' }, h('span', { class: 'lbl' }, lbl), h('span', { style: 'font-size:15px' }, m[key] || '—'));
  return screen({ title: tipoNome(m.tipo), sub: a.nome + ' · ' + ar.nome, back: 'aziende', tab: 'aziende' },
    h('div', { class: 'card' },
      h('div', { class: 'small muted' }, a.nome + ' · ' + ar.nome),
      h('div', { class: 'b' }, storico.length + ' interventi registrati · ' + nAnno + ' negli ultimi 12 mesi'),
      nAnno >= 5 ? h('div', { class: 'warn' }, icon('warn', 18), h('span', null, 'Molti interventi nell\'ultimo anno: valuta se conviene sostituirla invece di continuare a ripararla.')) : null),
    sec('Dati macchina'),
    h('div', { class: 'card' },
      h('div', { class: 'grid2' }, campo('Marca', 'marca', { placeholder: 'Es. Necta' }), campo('Modello', 'modello', { placeholder: 'Modello' })),
      h('div', { class: 'grid2' }, campo('Matricola', 'matricola', { placeholder: 'N. di serie' }), campo('Installata il', 'inst', { type: 'date' })),
      campo('Note (accesso, chiavi, ricambi)', 'nota', { placeholder: 'Es. chiave al portiere' }),
      socio ? h('button', { class: 'btn dark', style: 'height:46px', onclick: salva }, 'Salva dati') : null),
    h('button', { class: 'btn primary', onclick: () => socio ? go('nuovo', { az: a.id, m: m.id }) : go('segnala', { az: a.id, m: m.id }) }, socio ? '+ Nuovo compito su questa macchina' : 'Segnala un problema su questa macchina'),
    sec('Storico di questa macchina'),
    storico.length ? h('div', { class: 'card tight' }, storico.map((c) => h('button', { class: 'list-item clickable', onclick: () => go('compito', { id: c.id }) },
      h('span', { class: 'small b', style: 'width:44px;flex-shrink:0' }, dataGG(c.eseguitoIl)),
      h('span', { class: 'grow', style: 'font-size:14px' }, ((c.esito && c.esito.length ? c.esito : c.problemi) || []).join(', ')),
      h('span', { class: 'xs muted' }, nomeDi(c.eseguitoDa))))) : empty('Nessun intervento registrato.'),
    socio ? h('button', { class: 'btn danger', onclick: () => { if (confirm('Eliminare questa macchina? Lo storico dei compiti resta.')) { salvaAree(a, (a.aree || []).map((y) => y.id !== ar.id ? y : Object.assign({}, y, { macchine: y.macchine.filter((z) => z.id !== m.id) }))); toast('Macchina eliminata'); go('azienda', { id: a.id }, true); } } }, 'Elimina macchina') : null);
}
const macchina_ = (a, m) => getMac(a, m);
