# MD Bevande · App interna di organizzazione

App web installabile sul telefono, in due versioni:

- **Soci**: oggi, planning settimanale, compiti, aziende, preventivi, statistiche, persone, impostazioni.
- **Dipendenti**: il mio giro, la mia settimana, segnala un problema.

Finché Firebase non è collegato, l'app funziona in **modalità demo**, con dati di esempio salvati solo sul telefono.

## Come è fatta

- File statici (HTML, CSS, JavaScript), senza installazioni: si pubblica con GitHub Pages.
- **Firebase Authentication** per l'accesso con Google e **Cloud Firestore** come database condiviso, che funziona anche senza campo.
- Le coordinate delle aziende si cercano con OpenStreetMap; il percorso si apre in Google Maps.

## Collegare Firebase

1. Nella console Firebase apri il progetto, poi *Panoramica progetto* → icona **</>** (app web). Come nome scrivi **md-bevande-web**, poi tocca *Registra app*.
2. Copia l'oggetto `firebaseConfig` e incollalo in `js/config.js` al posto di `null`.
3. Apri *Authentication* → *Inizia* → *Google* → *Attiva* → *Salva*.
4. In *Authentication* → *Impostazioni* → *Domini autorizzati*, aggiungi l'indirizzo di GitHub Pages (es. `nomeutente.github.io`).
5. Apri *Firestore Database* → *Crea database* → località **europe-west** → *Modalità produzione*.
6. Sempre in Firestore, apri *Regole*: incolla il contenuto di `firestore.rules` con gli indirizzi dei soci, poi tocca *Pubblica*.
7. In `js/config.js` scrivi i Gmail dei due soci nella lista `SOCI`.

Al primo accesso i soci entrano in automatico. I dipendenti li aggiungono i soci da **Altro → Persone**.

## Notifiche

Le notifiche arrivano quando l'app è aperta o in secondo piano. Per riceverle anche ad app chiusa serve una Cloud Function di Firebase, che richiede il piano a consumo. Si può aggiungere in un secondo momento.
