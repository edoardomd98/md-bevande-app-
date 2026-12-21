// Dati di esempio per la modalità demo (finché Firebase non è collegato)
import { SOCI, SEDE_DEFAULT } from './config.js';

const iso = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

export function seedDemo() {
  const now = Date.now(), G = 86400000;
  const s1 = SOCI[0] || 'socio1@demo.it', s2 = SOCI[1] || 'socio2@demo.it';
  const marco = 'marco.demo@gmail.com', luca = 'luca.demo@gmail.com';
  const persone = {};
  persone[s1] = { nome: 'Socio 1', email: s1, ruolo: 'socio' };
  persone[s2] = { nome: 'Socio 2', email: s2, ruolo: 'socio' };
  persone[marco] = { nome: 'Marco', email: marco, ruolo: 'dipendente' };
  persone[luca] = { nome: 'Luca', email: luca, ruolo: 'dipendente' };

  const M = (id, tipo, extra) => Object.assign({ id: id, tipo: tipo, marca: '', modello: '', matricola: '', inst: '', nota: '' }, extra || {});
  const aziende = {
    a1: { nome: 'Studio Rossi Srl', indirizzo: 'Via Venezia 12', citta: 'Padova', referente: 'Giulia', telefono: '049 123 4567', lat: 45.4127, lng: 11.9030, note: '', aree: [
      { id: 'ar1', nome: 'Piano terra – ingresso', macchine: [M('m1', 'caffe', { marca: 'Necta', modello: 'Krea', matricola: 'NK-204871', inst: '2021-03-15', nota: 'Chiave nel cassetto della reception' })] },
      { id: 'ar2', nome: 'Mensa', macchine: [M('m2', 'snack', { marca: 'Bianchi', modello: 'BVM 972', matricola: 'BI-55102', inst: '2022-09-01' }), M('m3', 'bevande')] }] },
    a2: { nome: 'Officine Bassi Srl', indirizzo: 'Zona industriale', citta: 'Padova', referente: 'Paolo', telefono: '049 765 4321', lat: 45.3920, lng: 11.9300, note: '', aree: [
      { id: 'ar3', nome: 'Reparto produzione', macchine: [M('m4', 'snack'), M('m5', 'caffe')] },
      { id: 'ar4', nome: 'Uffici – 1° piano', macchine: [M('m6', 'caffe')] }] },
    a3: { nome: 'Hotel Plaza', indirizzo: '', citta: 'Abano Terme', referente: 'Reception', telefono: '', lat: 45.3600, lng: 11.7880, note: '', aree: [{ id: 'ar5', nome: 'Hall', macchine: [M('m7', 'bevande')] }] },
    a4: { nome: 'Farmacia Centrale', indirizzo: '', citta: 'Padova', referente: '', telefono: '', lat: 45.4078, lng: 11.8760, note: '', aree: [{ id: 'ar6', nome: 'Retro', macchine: [M('m8', 'caffe')] }] },
    a5: { nome: 'Autofficina Zanon', indirizzo: '', citta: 'Vigonza', referente: '', telefono: '', lat: 45.4430, lng: 11.9850, note: '', aree: [{ id: 'ar7', nome: 'Sala attesa', macchine: [M('m9', 'bevande'), M('m10', 'caffe')] }] },
    a6: { nome: 'Palestra FitUp', indirizzo: '', citta: 'Cadoneghe', referente: '', telefono: '', lat: 45.4420, lng: 11.9270, note: '', aree: [{ id: 'ar8', nome: 'Ingresso', macchine: [M('m11', 'bevande'), M('m12', 'snack')] }] },
    a7: { nome: 'Comune – sede B', indirizzo: '', citta: 'Selvazzano Dentro', referente: 'Portineria', telefono: '', lat: 45.3930, lng: 11.7860, note: 'Chiedere la chiave al portiere', aree: [{ id: 'ar9', nome: 'Piano terra', macchine: [M('m13', 'caffe')] }] }
  };
  const where = {};
  Object.keys(aziende).forEach((aid) => aziende[aid].aree.forEach((ar) => ar.macchine.forEach((m) => { where[m.id] = { aziendaId: aid, aziendaNome: aziende[aid].nome, areaId: ar.id, areaNome: ar.nome, macchinaId: m.id, macchinaTipo: m.tipo }; })));

  const compiti = {}; let n = 1;
  const T = (mId, problemi, chi, extra) => { compiti['c' + (n++)] = Object.assign({ tipo: 'macchina', problemi: problemi, testo: '', note: '', urgente: false, assegnatoA: chi, creatoDa: s1, stato: 'assegnato', creatoIl: now - G, esito: [], notaChiusura: '' }, where[mId], extra || {}); };
  const H = (mId, p, chi, giorni) => T(mId, [p], chi, { stato: 'eseguito', creatoIl: now - giorni * G - 3 * 3600000, eseguitoIl: now - giorni * G, eseguitoDa: chi, esito: [p] });
  [['m1', 'Errore secchio pieno', marco, 29], ['m1', 'Perde acqua', marco, 50], ['m1', 'Gruppo da cambiare', luca, 69], ['m1', 'Pompa da cambiare (errore 5)', marco, 94], ['m1', 'Tanica vuota (errore 1)', luca, 137],
    ['m2', 'Moneta incastrata', luca, 35], ['m2', 'Spirale bloccata', luca, 88], ['m3', 'Non raffredda', marco, 73], ['m4', 'Spirale bloccata', luca, 27], ['m4', 'Moneta incastrata', marco, 48],
    ['m4', 'Spirale bloccata', luca, 105], ['m4', 'Non dà il resto', marco, 128], ['m5', 'Macinino rotto', marco, 32], ['m5', 'Cambio guarnizione gruppo', marco, 86], ['m6', 'Caffè finito', luca, 71],
    ['m7', 'Non raffredda', luca, 22], ['m7', 'Errore sul display', luca, 62], ['m10', 'Errore secchio pieno', marco, 37], ['m11', 'Non eroga', luca, 28]].forEach((x) => H(x[0], x[1], x[2], x[3]));
  T('m4', ['Moneta incastrata'], marco, { giorno: iso(0), urgente: true, note: 'Moneta da 2 € incastrata. Rimborso a Paolo (magazzino).', creatoIl: now - 2 * 3600000 });
  T('m7', ['Non raffredda'], luca, { giorno: iso(0), creatoIl: now - 5 * 3600000 });
  T('m13', ['Pulizia'], luca, { giorno: iso(new Date().getDay() === 1 ? -2 : -1), note: 'Pulizia e decalcificazione', creatoIl: now - 2 * G });
  T('m5', ['Errore secchio pieno'], marco, { giorno: iso(2), creatoIl: now - 3600000 });
  T('m2', ['Spirale bloccata'], null, { stato: 'segnalato', creatoDa: luca, creatoIl: now - 3 * 3600000 });
  T('m1', ['Caffè finito'], marco, { stato: 'eseguito', eseguitoIl: now - 3600000, eseguitoDa: marco, esito: ['Caffè finito', 'Rifornimento'], creatoIl: now - 4 * 3600000 });
  compiti['c' + (n++)] = { tipo: 'altro', giorno: iso(1), testo: 'Portare il preventivo per il secondo distributore', aziendaId: 'a6', aziendaNome: 'Palestra FitUp', problemi: [], note: '', urgente: false, assegnatoA: s1, creatoDa: s2, stato: 'assegnato', creatoIl: now - G, esito: [], notaChiusura: '' };

  const planning = {};
  planning[s1] = { lun: ['a2'], mar: ['a3'], mer: [], gio: ['a6'], ven: [], sab: [] };
  planning[s2] = { lun: [], mar: ['a5'], mer: ['a1'], gio: [], ven: ['a2', 'a7'], sab: [] };
  planning[marco] = { lun: ['a1', 'a4', 'a6'], mar: ['a4', 'a1', 'a5', 'a6'], mer: ['a2', 'a5'], gio: ['a4', 'a6', 'a1'], ven: ['a2', 'a5', 'a6'], sab: ['a4'] };
  planning[luca] = { lun: ['a3', 'a7'], mar: ['a3', 'a7'], mer: ['a1', 'a3'], gio: ['a7', 'a3'], ven: ['a4', 'a1'], sab: [] };

  const preventivi = {
    p1: { cliente: 'Palestra FitUp', aziendaId: 'a6', q: { caffe: 0, snack: 1, bevande: 0 }, formula: 'comodato', durata: '36', canone: '', prezzo: '', inst: true, note: '', stato: 'inviato', creatoIl: now - 2 * G, creatoDa: s1 },
    p2: { cliente: 'Hotel Plaza', aziendaId: 'a3', q: { caffe: 1, snack: 0, bevande: 0 }, formula: 'noleggio', durata: '24', canone: '', prezzo: '', inst: true, note: '', stato: 'accettato', creatoIl: now - 9 * G, creatoDa: s2 },
    p3: { cliente: 'Studio Bianchi', aziendaId: null, q: { caffe: 1, snack: 0, bevande: 1 }, formula: 'comodato', durata: '36', canone: '', prezzo: '', inst: true, note: '', stato: 'bozza', creatoIl: now - 13 * G, creatoDa: s1 }
  };
  const notifiche = {};
  notifiche.n1 = { per: s1, testo: 'Marco ha eseguito: Caffè finito · Studio Rossi Srl', compitoId: 'c25', da: marco, creatoIl: now - 3600000, letta: false };
  notifiche.n2 = { per: marco, testo: 'Nuova urgenza: Moneta incastrata · Officine Bassi Srl', compitoId: 'c20', da: s1, creatoIl: now - 2 * 3600000, letta: false };

  return { persone: persone, aziende: aziende, compiti: compiti, planning: planning, preventivi: preventivi, notifiche: notifiche, passaggi: {},
    impostazioni: { generali: { sede: SEDE_DEFAULT, ragioneSociale: 'MD Bevande', telefono: '', email: '', piva: '', indirizzo: '' } } };
}
