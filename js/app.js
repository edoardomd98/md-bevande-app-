// Avvio dell'app
import { openDb } from './db.js';
import { S, onChange, startSession, stopSession, isSocio, changed } from './store.js';
import { setOnRoute, parse, go } from './router.js';
import { h, icon } from './util.js';
import { toast } from './ui.js';
import * as soci from './views/soci.js';
import * as planning from './views/planning.js';
import * as az from './views/aziende.js';
import * as comp from './views/compito.js';
import * as altro from './views/altro.js';
import * as prev from './views/preventivi.js';
import * as dip from './views/dipendente.js';

const ROUTES = {
  // soci
  home: [soci.home, 's'], compiti: [soci.compiti, 's'], nuovo: [soci.nuovo, 's'], planning: [planning.planning, 's'],
  altro: [altro.altro, 's'], statistiche: [altro.statistiche, 's'], persone: [altro.persone, 's'], impostazioni: [altro.impostazioni, 's'],
  preventivi: [prev.preventivi, 's'], preventivo: [prev.preventivo, 's'], prevForm: [prev.prevForm, 's'], aziendaForm: [az.aziendaForm, 's'],
  // dipendenti
  giro: [dip.giro, 'd'], settimana: [dip.settimana, 'd'], segnala: [dip.segnala, 'd'],
  // tutti
  aziende: [az.aziende], azienda: [az.azienda], macchina: [az.macchina], compito: [comp.compito],
  notifiche: [altro.notifiche], profilo: [altro.profilo]
};

const root = document.getElementById('app');
let pendingRender = false;
const typing = () => { const a = document.activeElement; return a && root.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox'; };
root.addEventListener('focusout', () => { if (pendingRender) setTimeout(() => { if (!typing() && pendingRender) render(false); }, 350); });

function render(routeChanged) {
  if (!routeChanged && typing()) { pendingRender = true; return; }
  pendingRender = false;
  const y = routeChanged ? 0 : window.scrollY;
  let nodes;
  if (!S.db) nodes = splash('Caricamento…');
  else if (!S.user) nodes = login();
  else if (S.denied) nodes = denied();
  else if (!S.me || S.loading) nodes = splash('Caricamento dati…');
  else {
    const r = parse(); const def = ROUTES[r.name];
    const ruolo = isSocio() ? 's' : 'd';
    if (!def || (def[1] && def[1] !== ruolo)) { go(isSocio() ? 'home' : 'giro', null, true); return; }
    try { nodes = def[0](r.params || {}); }
    catch (e) { console.error(e); nodes = [h('main', null, h('div', { class: 'warn' }, 'Si è verificato un errore: ' + e.message), h('button', { class: 'btn dark', onclick: () => go(isSocio() ? 'home' : 'giro', null, true) }, 'Torna all\'inizio'))]; }
  }
  root.replaceChildren(...[].concat(nodes).filter(Boolean));
  window.scrollTo(0, y);
}

function splash(t) { return h('div', { class: 'splash' }, h('div', { class: 'logo' }, 'MD'), h('div', null, t)); }

function login() {
  const demo = S.db.demo;
  return h('div', { class: 'login' },
    h('div', { class: 'hero' }, h('div', { class: 'logo' }, 'MD'), h('h1', null, 'MD Bevande', h('br'), 'Organizzazione'),
      h('div', { style: 'font-size:15px;line-height:1.45;color:#C9D6E3' }, 'Compiti, urgenze, giri e storico dei distributori, per i soci e per i collaboratori.')),
    h('div', { class: 'sheet' },
      demo
        ? [h('div', { class: 'b', style: 'font-size:17px' }, 'Modalità demo: scegli un account'),
           h('div', { class: 'small muted' }, 'Firebase non è ancora collegato: i dati sono di esempio e restano su questo telefono.'),
           S.db.demoAccounts().map((p) => h('button', { class: 'card clickable', onclick: () => S.db.login(p.email) },
             h('div', { class: 'row' }, h('div', { class: 'avatar' }, (p.nome || '?').slice(0, 2).toUpperCase()),
               h('div', { class: 'col grow' }, h('span', { class: 'b' }, p.nome), h('span', { class: 'small muted' }, p.email + ' · ' + (p.ruolo === 'socio' ? 'Socio' : 'Dipendente'))), icon('chev', 18, '#4B5563'))))]
        : [h('div', { class: 'b', style: 'font-size:17px' }, 'Accedi con il tuo account Google'),
           h('div', { class: 'small muted' }, 'Usa il tuo indirizzo Gmail personale di MD Bevande. L\'accesso lo abilitano i soci.'),
           h('button', { class: 'gbtn', onclick: () => S.db.login().catch((e) => toast('Accesso non riuscito: ' + e.message, true)) },
             h('span', { style: 'font-weight:700;color:#4285F4;font-size:20px' }, 'G'), 'Accedi con Google')]));
}

function denied() {
  return h('div', { class: 'login' },
    h('div', { class: 'hero' }, h('div', { class: 'logo' }, 'MD'), h('h1', null, 'Accesso non abilitato')),
    h('div', { class: 'sheet' },
      h('div', { class: 'small' }, 'L\'indirizzo ', h('b', null, S.user.email), ' non è ancora abilitato.'),
      h('div', { class: 'small muted' }, 'Chiedi a uno dei soci di aggiungerti in Altro → Persone, poi riapri l\'app.'),
      h('button', { class: 'btn outline', onclick: () => S.db.logout() }, 'Esci e usa un altro account')));
}

function nuovaNotifica(n) {
  toast(n.testo);
  try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) { /* */ }
  if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
    navigator.serviceWorker.ready.then((r) => r.showNotification('MD Bevande', { body: n.testo, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.id, data: { url: n.compitoId ? '#/compito?id=' + n.compitoId : '#/notifiche' } })).catch(() => {});
  }
}

async function main() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  setOnRoute((routeChanged) => render(routeChanged));
  onChange(() => render(false));
  try { S.db = await openDb(); }
  catch (e) { root.replaceChildren(h('main', null, h('div', { class: 'warn' }, 'Impossibile avviare l\'app: ' + e.message + '. Controlla la connessione e riprova.'))); return; }
  S.db.onAuth((user) => {
    if (!user) { stopSession(); S.user = null; history.replaceState({ i: 0 }, '', '#/'); render(true); return; }
    if (S.user && S.user.email === user.email && S.me) return;
    if (S.user && S.user.email !== user.email) history.replaceState({ i: 0 }, '', '#/');
    startSession(user, nuovaNotifica);
  });
  changed();
}
main();
