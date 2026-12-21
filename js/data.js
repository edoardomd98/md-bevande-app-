// Liste e costanti dell'app

export const TIPI = [
  { id: 'caffe', nome: 'Macchinetta caffè' },
  { id: 'snack', nome: 'Distributore snack' },
  { id: 'bevande', nome: 'Distributore bevande' }
];
export const tipoNome = (id) => (TIPI.find((t) => t.id === id) || { nome: 'Macchina' }).nome;

// Problemi da spuntare (segnalazione / creazione compito)
export const PROBLEMI = {
  caffe: [
    'Caffè finito', 'Latte / cioccolata finiti', 'Bicchieri finiti', 'Palette / zucchero finiti',
    'Non eroga', 'Perde acqua', 'Errore sul display', 'Tanica vuota (errore 1)', 'Errore secchio pieno',
    'Macinino rotto', 'Gruppo da cambiare', 'Cambio guarnizione gruppo', 'Pompa da cambiare (errore 5)',
    'Moneta incastrata', 'Non dà il resto', 'Pulizia', 'Macchina fuori servizio'
  ],
  dist: [
    'Prodotti finiti', 'Spirale bloccata', 'Non raffredda', 'Non eroga', 'Moneta incastrata',
    'Non dà il resto', 'Non accetta chiavetta / carta', 'Errore sul display', 'Pulizia', 'Macchina fuori servizio'
  ]
};
export const problemiPer = (tipo) => PROBLEMI[tipo === 'caffe' ? 'caffe' : 'dist'];

// Alla chiusura alcune voci cambiano nome (quello che è stato fatto)
const CHIUSURA = { 'Pompa da cambiare (errore 5)': 'Pompa cambiata (errore 5)', 'Gruppo da cambiare': 'Gruppo cambiato' };
export const vociChiusura = (tipo) => {
  const base = problemiPer(tipo).map((p) => CHIUSURA[p] || p);
  return base.concat(['Rifornimento', 'Altro (scrivi nelle note)']).filter((v, i, a) => a.indexOf(v) === i);
};
export const voceChiusura = (p) => CHIUSURA[p] || p;

// Giorni lavorativi (servizio anche il sabato mattina)
export const GIORNI = [
  { id: 'lun', nome: 'Lunedì', corto: 'Lun' },
  { id: 'mar', nome: 'Martedì', corto: 'Mar' },
  { id: 'mer', nome: 'Mercoledì', corto: 'Mer' },
  { id: 'gio', nome: 'Giovedì', corto: 'Gio' },
  { id: 'ven', nome: 'Venerdì', corto: 'Ven' },
  { id: 'sab', nome: 'Sabato', corto: 'Sab' }
];

export const FORMULE = [
  { id: 'comodato', nome: 'Comodato d’uso' },
  { id: 'noleggio', nome: 'Noleggio' },
  { id: 'vendita', nome: 'Vendita' }
];
export const DURATE = ['12', '24', '36', '48'];
export const STATI_PREV = ['bozza', 'inviato', 'accettato', 'rifiutato'];
