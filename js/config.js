// ============================================================
//  CONFIGURAZIONE — l'unico file da modificare per pubblicare
// ============================================================

// 1) Incolla qui la configurazione del progetto Firebase
//    (Console Firebase → Impostazioni progetto → Le tue app → SDK config).
//    Finché resta null, l'app gira in MODALITÀ DEMO con dati di esempio
//    salvati solo sul telefono.
export const FIREBASE_CONFIG = null;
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
  'socio1@example.com',
  'socio2@example.com'
];

// 3) Sede (punto di partenza dei giri). Si può cambiare anche dall'app:
//    Altro → Impostazioni.
export const SEDE_DEFAULT = { indirizzo: 'Padova', lat: 45.4064, lng: 11.8768 };
