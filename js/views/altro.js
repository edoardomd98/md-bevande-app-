// Altro: statistiche, persone, impostazioni; e per tutti: notifiche, profilo
import { h, icon, quando, geocode, posizioneAttuale, corto } from '../util.js';
import { S, changed, isSocio, nomeDi, squadra, leggiNotifica, leggiTutte, salvaPersona, eliminaPersona, salvaImpostazioni, sede, trovaMacchina } from '../store.js';
import { screen, sec, chip, toast, field, input } from '../ui.js';
import { go, form } from '../router.js';
import { SOCI } from '../config.js';
import { tipoNome } from '../data.js';

const voce = (ic, titolo, sotto, onclick) => h('button', { class: 'card clickable', onclick: onclick },
  h('div', { class: 'row' }, h('div', { style: 'width:44px;height:44px;border-radius:12px;background:#F5EFE0;color:#111;display:flex;align-items:center;justify-content:center;flex-shrink:0' }, icon(ic, 22)),
    h('div', { class: 'col grow' }, h('span', { class: 'b', style: 'font-size:16px' }, titolo), h('span', { class: 'small muted' }, sotto)), icon('chev', 18, '#4B5563')));

export function altro() {
  const inAttesa = S.preventivi.filter((p) => p.stato === 'inviato').length;
  return screen({ title: 'Altro', tab: 'altro' },
    voce('doc', 'Preventivi', inAttesa + ' in attesa di risposta', () => go('preventivi')),
    voce('chart', 'Statistiche', 'Guasti per macchina, azienda e problema', () => go('statistiche')),
    voce('users', 'Persone', 'Chi può usare l\'app e con quale ruolo', () => go('persone')),
    voce('gear', 'Impostazioni', 'Sede, dati aziendali per i preventivi', () => go('impostazioni')));
}

export function statistiche() {
  const f = form({ mesi: 6 });
  const r = () => changed();
  const da = Date.now() - f.mesi * 30.4 * 86400000;
  const fatti = S.compiti.filter((c) => c.stato === 'eseguito' && (c.eseguitoIl || 0) >= da);
  const conta = (key) => { const m = {}; fatti.forEach((c) => { key(c).forEach((k) => { if (k) m[k] = (m[k] || 0) + 1; }); }); return Object.keys(m).map((k) => ({ k: k, n: m[k] })).sort((a, b) => b.n - a.n).slice(0, 6); };
  const etMacchina = (id) => { const x = trovaMacchina(id); return x ? tipoNome(x.m.tipo) + ' · ' + corto(x.a.nome) + ' (' + x.ar.nome + ')' : null; };
  const topM = conta((c) => [c.macchinaId]);
  const barre = (titolo, lista, lab) => h('div', { class: 'card' }, h('div', { class: 'b', style: 'font-size:15px' }, titolo),
    lista.length ? lista.map((x) => h('div', { class: 'col', style: 'gap:4px' }, h('div', { class: 'row small' }, h('span', { class: 'grow' }, lab ? lab(x.k) || x.k : x.k), h('span', { class: 'bb' }, x.n)),
      h('div', { class: 'bar-bg' }, h('div', { class: 'bar', style: 'width:' + Math.round(x.n / lista[0].n * 100) + '%' })))) : h('div', { class: 'small muted' }, 'Nessun dato nel periodo.'));
  const tempi = fatti.filter((c) => c.creatoIl && c.eseguitoIl && c.tipo !== 'altro').map((c) => (c.eseguitoIl - c.creatoIl) / 3600000);
  const medio = tempi.length ? tempi.reduce((a, b) => a + b, 0) / tempi.length : null;
  const consiglio = topM.length && topM[0].n >= 5 ? etMacchina(topM[0].k) : null;
  return screen({ title: 'Statistiche', back: 'altro', tab: 'altro' },
    h('div', { class: 'wrap' }, [3, 6, 12].map((m) => chip('Ultimi ' + m + ' mesi', f.mesi === m, () => { f.mesi = m; r(); }))),
    h('div', { class: 'grid2' },
      h('div', { class: 'stat' }, h('div', { class: 'n' }, fatti.length), h('div', { class: 'xs muted' }, 'Interventi eseguiti')),
      h('div', { class: 'stat' }, h('div', { class: 'n' }, medio == null ? '—' : (medio < 24 ? Math.round(medio) + ' h' : (medio / 24).toFixed(1).replace('.', ',') + ' gg')), h('div', { class: 'xs muted' }, 'Tempo medio dalla richiesta alla soluzione'))),
    consiglio ? h('div', { class: 'warn' }, icon('warn', 20), h('span', null, consiglio + ': ' + topM[0].n + ' interventi. Valuta se conviene sostituirla invece di continuare a ripararla.')) : null,
    barre('Macchine con più interventi', topM, etMacchina),
    barre('Aziende con più interventi', conta((c) => [c.aziendaNome])),
    barre('Problemi più frequenti', conta((c) => (c.problemi || []))),
    barre('Interventi per persona', conta((c) => [c.eseguitoDa]), (e) => nomeDi(e)));
}

export function persone() {
  const f = form({ email: '', nome: '', ruolo: 'dipendente' });
  const r = () => changed();
  const aggiungi = () => {
    const email = f.email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !f.nome.trim()) { toast('Scrivi nome e indirizzo Gmail corretti', true); return; }
    salvaPersona(email, { nome: f.nome.trim(), ruolo: f.ruolo, creato: Date.now() });
    toast(f.nome.trim() + ' ora può accedere');
    f.email = ''; f.nome = ''; r();
  };
  return screen({ title: 'Persone', back: 'altro', tab: 'altro' },
    h('div', { class: 'info' }, 'Solo le persone in questo elenco possono entrare nell\'app, con il proprio account Google. I soci vedono e gestiscono tutto; i dipendenti vedono il loro giro, i loro compiti e possono segnalare problemi.'),
    squadra().map((p) => h('div', { class: 'card' },
      h('div', { class: 'row' }, h('div', { class: 'avatar sm' }, (p.nome || '?').slice(0, 2).toUpperCase()),
        h('div', { class: 'col grow' }, h('span', { class: 'b' }, p.nome + (p.email === S.me.email ? ' (tu)' : '')), h('span', { class: 'xs muted' }, p.email)),
        h('span', { class: 'pill ' + (p.ruolo === 'socio' ? 'p-assegnato' : 'p-bozza') }, p.ruolo === 'socio' ? 'Socio' : 'Dipendente')),
      p.email !== S.me.email && SOCI.indexOf(p.email) < 0 ? h('div', { class: 'row' },
        h('button', { class: 'mini', onclick: () => { salvaPersona(p.email, { ruolo: p.ruolo === 'socio' ? 'dipendente' : 'socio' }); toast('Ruolo aggiornato'); } }, p.ruolo === 'socio' ? 'Rendi dipendente' : 'Rendi socio'),
        h('button', { class: 'mini', style: 'border-color:#C2410C;color:#C2410C', onclick: () => { if (confirm('Togliere l\'accesso a ' + p.nome + '?')) { eliminaPersona(p.email); toast('Accesso tolto'); } } }, 'Togli accesso')) : null)),
    sec('Aggiungi una persona'),
    h('div', { class: 'card' },
      field('Nome', input(f, 'nome', { placeholder: 'Es. Marco' })),
      field('Indirizzo Gmail', input(f, 'email', { placeholder: 'nome@gmail.com', type: 'email', autocapitalize: 'none', inputmode: 'email' })),
      h('label', { class: 'lbl' }, 'Ruolo'),
      h('div', { class: 'wrap' }, chip('Dipendente', f.ruolo === 'dipendente', () => { f.ruolo = 'dipendente'; r(); }), chip('Socio', f.ruolo === 'socio', () => { f.ruolo = 'socio'; r(); })),
      h('button', { class: 'btn dark', style: 'height:46px', onclick: aggiungi }, 'Aggiungi')));
}

export function impostazioni() {
  const imp = S.imp || {};
  const s0 = sede();
  const f = form(() => ({ sedeInd: (imp.sede && imp.sede.indirizzo) || '', lat: s0.lat, lng: s0.lng, ragioneSociale: imp.ragioneSociale || 'MD Bevande', indirizzo: imp.indirizzo || '', telefono: imp.telefono || '', email: imp.email || '', piva: imp.piva || '', stato: '' }));
  const r = () => changed();
  const salva = async () => {
    let pos = { lat: f.lat, lng: f.lng };
    const cambiato = !imp.sede || imp.sede.indirizzo !== f.sedeInd;
    if (cambiato && f.sedeInd.trim() && !f._pos) { f.stato = 'Cerco la sede sulla mappa…'; r(); const g = await geocode(f.sedeInd); if (g) pos = g; else toast('Indirizzo della sede non trovato sulla mappa', true); }
    salvaImpostazioni({ sede: { indirizzo: f.sedeInd.trim(), lat: pos.lat, lng: pos.lng }, ragioneSociale: f.ragioneSociale.trim(), indirizzo: f.indirizzo.trim(), telefono: f.telefono.trim(), email: f.email.trim(), piva: f.piva.trim() });
    f.stato = ''; toast('Impostazioni salvate'); r();
  };
  return screen({ title: 'Impostazioni', back: 'altro', tab: 'altro' },
    sec('Sede (partenza dei giri)'),
    h('div', { class: 'card' },
      field('Indirizzo della sede', input(f, 'sedeInd', { placeholder: 'Via, numero, città' })),
      h('button', { class: 'btn outline', style: 'height:44px;font-size:14px', onclick: async () => { const p = await posizioneAttuale(); if (p) { Object.assign(f, p, { _pos: true }); toast('Posizione della sede presa dal telefono'); } else toast('Posizione non disponibile', true); r(); } }, icon('pin', 16), 'Sono in sede: usa la mia posizione')),
    sec('Dati per i preventivi'),
    h('div', { class: 'card' },
      field('Ragione sociale', input(f, 'ragioneSociale')),
      field('Indirizzo', input(f, 'indirizzo')),
      field('Telefono', input(f, 'telefono', { type: 'tel' })),
      field('Email', input(f, 'email', { type: 'email' })),
      field('Partita IVA', input(f, 'piva'))),
    f.stato ? h('div', { class: 'info' }, f.stato) : null,
    h('button', { class: 'btn dark', onclick: salva }, 'Salva impostazioni'));
}

export function notifiche() {
  const lista = S.notifiche.slice(0, 80);
  return screen({ title: 'Notifiche', back: isSocio() ? 'home' : 'giro' },
    lista.some((n) => !n.letta) ? h('button', { class: 'btn outline', style: 'height:44px;font-size:14px', onclick: () => leggiTutte() }, 'Segna tutte come lette') : null,
    lista.length ? lista.map((n) => h('button', { class: 'card clickable', style: n.letta ? 'opacity:.7' : 'border:1.5px solid #C9A54C', onclick: () => { leggiNotifica(n); if (n.compitoId) go('compito', { id: n.compitoId }); } },
      h('div', { class: 'row', style: 'align-items:flex-start' }, !n.letta ? h('span', { style: 'width:10px;height:10px;border-radius:5px;background:#C9A54C;margin-top:5px;flex-shrink:0' }) : null,
        h('div', { class: 'col grow' }, h('span', { class: n.letta ? '' : 'b', style: 'font-size:14px' }, n.testo), h('span', { class: 'xs muted' }, quando(n.creatoIl) + (n.da ? ' · da ' + nomeDi(n.da) : '')))))) : h('div', { class: 'empty' }, 'Nessuna notifica.'));
}

export function profilo() {
  const me = S.me;
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const installata = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  return screen({ title: 'Profilo', back: isSocio() ? 'home' : 'giro' },
    h('div', { class: 'card' },
      h('div', { class: 'row' }, h('div', { class: 'avatar' }, (me.nome || '?').slice(0, 2).toUpperCase()), h('div', { class: 'col grow' }, h('span', { class: 'b', style: 'font-size:17px' }, me.nome), h('span', { class: 'small muted' }, me.email), h('span', { class: 'xs muted' }, me.ruolo === 'socio' ? 'Socio' : 'Dipendente')))),
    sec('Notifiche'),
    h('div', { class: 'card' },
      perm === 'granted' ? h('div', { class: 'small' }, 'Notifiche attive su questo telefono ✓')
        : perm === 'denied' ? h('div', { class: 'small' }, 'Le notifiche sono bloccate: riattivale dalle impostazioni del browser per questo sito.')
          : perm === 'unsupported' ? h('div', { class: 'small' }, ios ? 'Su iPhone le notifiche funzionano dopo aver aggiunto l\'app alla schermata Home (vedi sotto).' : 'Questo browser non supporta le notifiche.')
            : h('button', { class: 'btn dark', style: 'height:46px', onclick: () => Notification.requestPermission().then(() => changed()) }, 'Attiva le notifiche'),
      h('div', { class: 'xs muted' }, 'Le notifiche arrivano quando l\'app è aperta o in secondo piano.')),
    !installata ? [sec('Installa sul telefono'), h('div', { class: 'card small', style: 'line-height:1.5' },
      ios ? 'iPhone: apri questa pagina con Safari, tocca il pulsante Condividi (quadrato con la freccia) e poi "Aggiungi alla schermata Home".'
        : 'Android: tocca il menu ⋮ di Chrome in alto a destra e poi "Installa app" (o "Aggiungi a schermata Home").')] : null,
    S.db.demo ? [sec('Modalità demo'), h('button', { class: 'btn outline', style: 'height:46px', onclick: () => { if (confirm('Cancellare le modifiche e tornare ai dati di esempio?')) S.db.resetDemo(); } }, 'Ripristina dati di esempio')] : null,
    h('button', { class: 'btn danger', onclick: () => S.db.logout() }, icon('logout', 18), S.db.demo ? 'Cambia account' : 'Esci'));
}
