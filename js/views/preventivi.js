// Preventivi (soci)
import { h, icon, quando, euro, numero, esc, dataGG } from '../util.js';
import { S, changed, azienda, salvaPreventivo, eliminaPreventivo, salvaAzienda } from '../store.js';
import { screen, sec, chip, empty, toast, field, input, pill } from '../ui.js';
import { go, form, back } from '../router.js';
import { TIPI, FORMULE, DURATE } from '../data.js';

const nMac = (p) => (p.q ? (p.q.caffe || 0) + (p.q.snack || 0) + (p.q.bevande || 0) : 0);
const righe = (p) => TIPI.filter((t) => p.q && p.q[t.id]).map((t) => p.q[t.id] + ' × ' + t.nome);
const formula = (id) => (FORMULE.find((f) => f.id === id) || FORMULE[0]).nome;
function totali(p) {
  const c = numero(p.canone), n = nMac(p);
  if (c == null || !n) return null;
  if (p.formula === 'vendita') return { testo: 'Totale vendita: ' + euro(c * n), tot: c * n };
  return { testo: 'Totale mensile: ' + euro(c * n) + ' · per ' + p.durata + ' mesi: ' + euro(c * n * parseInt(p.durata, 10)), mese: c * n, tot: c * n * parseInt(p.durata, 10) };
}

export function preventivi() {
  const f = form({ stato: '' });
  const r = () => changed();
  const lista = S.preventivi.filter((p) => !f.stato || p.stato === f.stato);
  return screen({ title: 'Preventivi', back: 'altro', tab: 'altro' },
    h('button', { class: 'btn primary', onclick: () => go('prevForm') }, icon('plus', 18, 'currentColor', 2.4), 'Nuovo preventivo'),
    h('div', { class: 'wrap' }, [['', 'Tutti'], ['bozza', 'Bozze'], ['inviato', 'Inviati'], ['accettato', 'Accettati'], ['rifiutato', 'Rifiutati']].map((x) => chip(x[1], f.stato === x[0], () => { f.stato = x[0]; r(); }, 'sm'))),
    lista.length ? lista.map((p) => h('button', { class: 'card clickable', onclick: () => go('preventivo', { id: p.id }) },
      h('div', { class: 'row' }, h('span', { class: 'b grow', style: 'font-size:15px' }, p.cliente || 'Cliente'), pill(p.stato)),
      h('div', { class: 'small muted' }, righe(p).join(', ') + ' · ' + formula(p.formula).toLowerCase() + ' · ' + p.durata + ' mesi'),
      h('div', { class: 'xs muted' }, 'Creato ' + quando(p.creatoIl) + (totali(p) ? ' · ' + totali(p).testo : '')))) : empty('Nessun preventivo.'));
}

export function prevForm(p) {
  const old = p.id ? S.preventivi.find((x) => x.id === p.id) : null;
  const f = form(() => old ? JSON.parse(JSON.stringify(old)) : { aziendaId: p.az || '', cliente: '', nuovo: !p.az, q: { caffe: 0, snack: 0, bevande: 0 }, formula: 'comodato', durata: '36', canone: '', prezzo: '', inst: true, note: '' });
  const r = () => changed();
  if (f.aziendaId && !f.cliente) { const a = azienda(f.aziendaId); if (a) f.cliente = a.nome; }
  const ok = !!(f.aziendaId || !f.aziendaId) && nMac(f) > 0;
  const salva = (stato) => {
    if (!(f.aziendaId || f.cliente.trim()) || nMac(f) === 0) { toast('Scegli il cliente e almeno una macchina', true); return; }
    const a = f.aziendaId ? azienda(f.aziendaId) : null;
    const dati = { aziendaId: f.aziendaId || null, cliente: a ? a.nome : f.cliente.trim(), q: f.q, formula: f.formula, durata: f.durata, canone: f.canone, prezzo: f.prezzo, inst: f.inst, note: f.note.trim(), stato: stato };
    const id = salvaPreventivo(old ? old.id : null, dati);
    toast(stato === 'bozza' ? 'Bozza salvata' : 'Preventivo salvato');
    go('preventivo', { id: id }, true);
  };
  const tot = totali(f);
  const totEl = h('span', { class: 'bb', style: 'font-size:17px' }, tot ? tot.testo : 'Inserisci il prezzo per vedere il totale');
  const aggTot = () => { const t = totali(f); totEl.textContent = t ? t.testo : 'Inserisci il prezzo per vedere il totale'; };
  return screen({ title: old ? 'Modifica preventivo' : 'Nuovo preventivo', back: 'preventivi', tab: 'altro' },
    sec('Cliente'),
    h('select', { class: 'in', 'aria-label': 'Cliente', onchange: (e) => { f.aziendaId = e.target.value; f.nuovo = !e.target.value; f.cliente = ''; r(); } },
      h('option', { value: '' }, '+ Nuovo cliente (non ancora in elenco)'),
      S.aziende.map((a) => h('option', { value: a.id, selected: a.id === f.aziendaId }, a.nome))),
    !f.aziendaId ? field('Ragione sociale del nuovo cliente', input(f, 'cliente', { placeholder: 'Es. Studio Bianchi Srl' })) : null,
    sec('Macchine'),
    h('div', { class: 'card tight' }, TIPI.map((t) => h('div', { class: 'list-item' },
      h('span', { class: 'grow', style: 'font-size:15px' }, t.nome),
      h('button', { class: 'mini', style: 'width:42px;padding:0;font-size:20px', 'aria-label': 'Meno ' + t.nome, onclick: () => { f.q[t.id] = Math.max(0, (f.q[t.id] || 0) - 1); r(); } }, '−'),
      h('span', { class: 'bb', style: 'width:28px;text-align:center;font-size:16px' }, f.q[t.id] || 0),
      h('button', { class: 'mini dark', style: 'width:42px;padding:0;font-size:20px', 'aria-label': 'Più ' + t.nome, onclick: () => { f.q[t.id] = (f.q[t.id] || 0) + 1; r(); } }, '+')))),
    sec('Formula'),
    h('div', { class: 'wrap' }, FORMULE.map((x) => chip(x.nome, f.formula === x.id, () => { f.formula = x.id; r(); }))),
    sec('Durata'),
    h('div', { class: 'wrap' }, DURATE.map((d) => chip(d + ' mesi', f.durata === d, () => { f.durata = d; r(); }))),
    h('div', { class: 'card' },
      field(f.formula === 'vendita' ? 'Prezzo di vendita per macchina (€)' : f.formula === 'noleggio' ? 'Canone mensile per macchina (€)' : 'Canone mensile per macchina (€, se previsto)', input(f, 'canone', { inputmode: 'decimal', placeholder: '€', onchange: aggTot })),
      field('Prezzo al pubblico del caffè (€)', input(f, 'prezzo', { inputmode: 'decimal', placeholder: '€' })),
      chip(f.inst ? 'Installazione inclusa' : 'Installazione a parte', f.inst, () => { f.inst = !f.inst; r(); }),
      field('Note e condizioni', input(f, 'note', { multiline: true, placeholder: 'Es. assistenza e rifornimento inclusi' }))),
    h('div', { class: 'card', style: 'background:#111;color:#fff;border-color:#111' },
      h('span', { class: 'small', style: 'color:#D9C99A' }, nMac(f) + (nMac(f) === 1 ? ' macchina' : ' macchine') + ' · ' + formula(f.formula) + ' · ' + f.durata + ' mesi'), totEl),
    h('button', { class: 'btn primary', disabled: !ok, onclick: () => salva(old && old.stato !== 'bozza' ? old.stato : 'inviato') }, old && old.stato !== 'bozza' ? 'Salva modifiche' : 'Salva come pronto da inviare'),
    h('button', { class: 'btn outline', style: 'height:46px', onclick: () => salva('bozza') }, 'Salva come bozza'));
}

export function preventivo(p) {
  const v = S.preventivi.find((x) => x.id === p.id);
  if (!v) return screen({ title: 'Preventivo', back: 'preventivi', tab: 'altro' }, empty('Preventivo non trovato.'));
  const tot = totali(v);
  const setStato = (s, msg) => { salvaPreventivo(v.id, { stato: s }); toast(msg); };
  const testoWA = 'Gentile ' + v.cliente + ', le inviamo la nostra proposta: ' + righe(v).join(', ') + ' in ' + formula(v.formula).toLowerCase() + ' per ' + v.durata + ' mesi' + (tot ? '. ' + tot.testo : '') + (v.inst ? '. Installazione inclusa' : '') + '. Restiamo a disposizione. ' + ((S.imp && S.imp.ragioneSociale) || 'MD Bevande');
  return screen({ title: 'Preventivo', back: 'preventivi', tab: 'altro' },
    h('div', { class: 'card' },
      h('div', { class: 'row' }, h('span', { class: 'bb grow', style: 'font-size:18px' }, v.cliente), pill(v.stato)),
      h('div', { class: 'small' }, righe(v).join(', ')),
      h('div', { class: 'small muted' }, formula(v.formula) + ' · ' + v.durata + ' mesi · ' + (v.inst ? 'installazione inclusa' : 'installazione a parte')),
      v.canone ? h('div', { class: 'small muted' }, (v.formula === 'vendita' ? 'Prezzo per macchina: ' : 'Canone per macchina: ') + euro(numero(v.canone) || 0)) : null,
      v.prezzo ? h('div', { class: 'small muted' }, 'Prezzo caffè: ' + euro(numero(v.prezzo) || 0)) : null,
      tot ? h('div', { class: 'b' }, tot.testo) : null,
      v.note ? h('div', { class: 'note' }, v.note) : null,
      h('div', { class: 'xs muted' }, 'Creato ' + quando(v.creatoIl))),
    h('div', { class: 'grid2' },
      h('button', { class: 'btn dark', style: 'height:46px;font-size:15px', onclick: () => stampa(v) }, icon('doc', 18), 'PDF / Stampa'),
      h('a', { class: 'btn outline', style: 'height:46px;font-size:15px', href: 'https://wa.me/?text=' + encodeURIComponent(testoWA), target: '_blank', rel: 'noopener', onclick: () => { if (v.stato === 'bozza') setStato('inviato', 'Segnato come inviato'); } }, 'WhatsApp')),
    sec('Stato'),
    h('div', { class: 'wrap' },
      chip('Bozza', v.stato === 'bozza', () => setStato('bozza', 'Stato: bozza')),
      chip('Inviato', v.stato === 'inviato', () => setStato('inviato', 'Stato: inviato')),
      chip('Accettato', v.stato === 'accettato', () => setStato('accettato', 'Preventivo accettato')),
      chip('Rifiutato', v.stato === 'rifiutato', () => setStato('rifiutato', 'Stato: rifiutato'))),
    v.stato === 'accettato' && !v.aziendaId ? h('button', { class: 'btn primary', onclick: () => { const id = salvaAzienda(null, { nome: v.cliente, indirizzo: '', citta: '', referente: '', telefono: '', note: '', lat: null, lng: null }); salvaPreventivo(v.id, { aziendaId: id }); toast('Cliente creato: completa indirizzo e aree'); go('aziendaForm', { id: id }); } }, 'Crea il cliente nell\'elenco aziende') : null,
    h('button', { class: 'btn outline', style: 'height:46px', onclick: () => go('prevForm', { id: v.id }) }, 'Modifica'),
    h('button', { class: 'btn danger', onclick: () => { if (confirm('Eliminare questo preventivo?')) { eliminaPreventivo(v.id); toast('Preventivo eliminato'); back('preventivi'); } } }, 'Elimina'));
}

// Documento stampabile (da "Stampa" si salva come PDF)
function stampa(v) {
  const imp = S.imp || {};
  const tot = totali(v);
  const d = new Date(v.creatoIl || Date.now());
  const num = d.getFullYear() + '/' + String(v.id).slice(-5).toUpperCase();
  const rig = TIPI.filter((t) => v.q && v.q[t.id]).map((t) => '<tr><td>' + esc(t.nome) + '</td><td class="c">' + v.q[t.id] + '</td><td class="r">' + (v.canone ? esc(euro(numero(v.canone) || 0)) + (v.formula === 'vendita' ? '' : ' / mese') : '—') + '</td></tr>').join('');
  const html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Preventivo ' + esc(v.cliente) + '</title><style>' +
    'body{font-family:Helvetica,Arial,sans-serif;color:#111;margin:0;padding:32px;font-size:12pt;line-height:1.45}h1{font-size:20pt;margin:0}' +
    '.head{display:flex;justify-content:space-between;border-bottom:3px solid #C9A54C;padding-bottom:14px;margin-bottom:22px}.logo{width:54px;height:54px;border-radius:12px;background:#111;color:#C9A54C;font-weight:700;font-size:20pt;display:flex;align-items:center;justify-content:center;margin-bottom:8px}' +
    '.muted{color:#555;font-size:10.5pt}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border-bottom:1px solid #ddd;padding:8px 6px;text-align:left}th{background:#F5EFE0}.c{text-align:center}.r{text-align:right}' +
    '.tot{background:#111;color:#fff;padding:12px 14px;border-radius:8px;font-weight:700;margin:10px 0}.firme{display:flex;gap:40px;margin-top:60px}.firme div{flex:1;border-top:1px solid #111;padding-top:6px;font-size:10.5pt}' +
    '@media print{body{padding:18mm}.noprint{display:none}}</style></head><body>' +
    '<div class="noprint" style="margin-bottom:16px"><button onclick="print()" style="font-size:16px;padding:10px 18px;border-radius:10px;border:0;background:#111;color:#fff">Stampa / Salva PDF</button></div>' +
    '<div class="head"><div><div class="logo">MD</div><h1>' + esc(imp.ragioneSociale || 'MD Bevande') + '</h1><div class="muted">Dal 1989 · Amore per la qualità</div></div>' +
    '<div class="muted" style="text-align:right">' + [imp.indirizzo, imp.telefono, imp.email, imp.piva ? 'P. IVA ' + imp.piva : ''].filter(Boolean).map(esc).join('<br>') + '</div></div>' +
    '<p><b>Preventivo n. ' + esc(num) + '</b> del ' + d.toLocaleDateString('it-IT') + '</p><p>Spett.le<br><b>' + esc(v.cliente) + '</b></p>' +
    '<p>Con la presente le sottoponiamo la nostra proposta per la fornitura del servizio di distribuzione automatica:</p>' +
    '<table><thead><tr><th>Macchina</th><th class="c">Quantità</th><th class="r">' + (v.formula === 'vendita' ? 'Prezzo cad.' : 'Canone cad.') + '</th></tr></thead><tbody>' + rig + '</tbody></table>' +
    '<p>Formula: <b>' + esc(formula(v.formula)) + '</b> · Durata: <b>' + esc(v.durata) + ' mesi</b> · Installazione: <b>' + (v.inst ? 'inclusa' : 'a parte') + '</b>' + (v.prezzo ? ' · Prezzo caffè: <b>' + esc(euro(numero(v.prezzo) || 0)) + '</b>' : '') + '</p>' +
    (tot ? '<div class="tot">' + esc(tot.testo) + '</div>' : '') +
    (v.note ? '<p>' + esc(v.note).replace(/\n/g, '<br>') + '</p>' : '') +
    '<p class="muted">Prezzi IVA esclusa salvo diversa indicazione. Offerta valida 30 giorni.</p>' +
    '<div class="firme"><div>' + esc(imp.ragioneSociale || 'MD Bevande') + '</div><div>Per accettazione (timbro e firma)</div></div></body></html>';
  const w = window.open('', '_blank');
  if (!w) { toast('Il browser ha bloccato la nuova finestra: consentila e riprova', true); return; }
  w.document.open(); w.document.write(html); w.document.close();
}
