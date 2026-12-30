// ============================================================
//  CONFIGURAZIONE — l'unico file da modificare per pubblicare
// ============================================================

// 1) Incolla qui la configurazione del progetto Firebase
//    (Console Firebase → Impostazioni progetto → Le tue app → SDK config).
//    Finché resta null, l'app gira in MODALITÀ DEMO con dati di esempio
//    salvati solo sul telefono.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB6kjsBkBllF3Zf_q6n595mvhPWL3_h6wI",
  authDomain: "md-bevande-69736.firebaseapp.com",
  projectId: "md-bevande-69736",
  storageBucket: "md-bevande-69736.firebasestorage.app",
  messagingSenderId: "138864168699",
  appId: "1:138864168699:web:1a746d26d210fbfdbfaa5e"
};
/* Esempio:
export const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "md-bevande.firebaseapp.com",
  projectId: "md-bevande",
  storageBucket: "md-bevande.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
*/

// 2) Gli indirizzi Gmail dei due soci (in minuscolo).
//    Al primo accesso diventano automaticamente "Socio".
//    Gli stessi indirizzi vanno scritti anche in firestore.rules.
export const SOCI = [
  'edoardomdbevande@gmail.com',
  'federicomdbevandemdbevande@gmail.com'
];

// Persone abilitate fin dal primo accesso di un socio (poi si gestiscono da Altro → Persone)
export const PERSONE_INIZIALI = [
  { nome: 'Edoardo', email: 'edoardomdbevande@gmail.com', ruolo: 'socio' },
  { nome: 'Federico', email: 'federicomdbevandemdbevande@gmail.com', ruolo: 'socio' },
  { nome: 'Alessio Rigon', email: 'alessiorigonmdbevande@gmail.com', ruolo: 'dipendente' },
  { nome: 'Alessio Peron', email: 'alessioperonmdbevande@gmail.com', ruolo: 'dipendente' }
];

// 3) Sede (punto di partenza dei giri). Si può cambiare anche dall'app:
//    Altro → Impostazioni.
export const SEDE_DEFAULT = { indirizzo: 'Padova', lat: 45.4064, lng: 11.8768 };
