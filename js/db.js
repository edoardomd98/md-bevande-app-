// Accesso ai dati: Firebase (versione vera) oppure modalità demo (dati sul telefono)
import { FIREBASE_CONFIG, SOCI } from './config.js';
import { seedDemo } from './demo.js';

const V = '10.12.2';

export async function openDb() {
  if (FIREBASE_CONFIG) return firebaseDb(FIREBASE_CONFIG);
  return demoDb();
}

async function firebaseDb(cfg) {
  const base = 'https://www.gstatic.com/firebasejs/' + V + '/';
  const [{ initializeApp }, au, fs] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
  ]);
  const app = initializeApp(cfg);
  const auth = au.getAuth(app);
  let db;
  try { db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) }); }
  catch (e) { db = fs.getFirestore(app); }
  au.getRedirectResult(auth).catch(() => {});
  const snapDocs = (snap) => snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
  return {
    demo: false,
    onAuth(cb) {
      return au.onAuthStateChanged(auth, (u) => cb(u ? { email: (u.email || '').toLowerCase(), nome: u.displayName || '' } : null));
    },
    async login() {
      const p = new au.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      try { await au.signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'].indexOf(e.code) >= 0) await au.signInWithRedirect(auth, p);
        else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') throw e;
      }
    },
    logout() { return au.signOut(auth); },
    watch(coll, cb, where) {
      let q = fs.collection(db, coll);
      if (where) q = fs.query(q, fs.where(where[0], '==', where[1]));
      return fs.onSnapshot(q, (s) => cb(snapDocs(s)), (err) => { console.warn(coll, err); cb([], err); });
    },
    watchDoc(coll, id, cb) {
      return fs.onSnapshot(fs.doc(db, coll, id), (d) => cb(d.exists() ? Object.assign({ id: d.id }, d.data()) : null), (err) => { console.warn(coll, err); cb(null, err); });
    },
    add(coll, data) { const ref = fs.doc(fs.collection(db, coll)); const p = fs.setDoc(ref, data); return { id: ref.id, done: p }; },
    set(coll, id, data, merge) { return fs.setDoc(fs.doc(db, coll, id), data, merge ? { merge: true } : {}); },
    update(coll, id, patch) { return fs.updateDoc(fs.doc(db, coll, id), patch); },
    remove(coll, id) { return fs.deleteDoc(fs.doc(db, coll, id)); }
  };
}

// ---------- Modalità demo: tutto salvato nel browser ----------
function demoDb() {
  const KEY = 'mdb-demo-v1', UKEY = 'mdb-demo-user';
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
  if (!data) { data = seedDemo(); save(); }
  const watchers = []; let authCb = null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* spazio pieno */ } }
  function coll(c) { return data[c] || (data[c] = {}); }
  function list(c) { return Object.keys(coll(c)).map((id) => Object.assign({ id: id }, coll(c)[id])); }
  function notify(c) { save(); setTimeout(() => watchers.filter((w) => w.c === c).forEach(fire), 0); }
  function fire(w) {
    if (w.id) { const d = coll(w.c)[w.id]; w.cb(d ? Object.assign({ id: w.id }, d) : null); }
    else w.cb(list(w.c).filter((d) => !w.where || d[w.where[0]] === w.where[1]));
  }
  function sub(w) { watchers.push(w); setTimeout(() => fire(w), 0); return () => { const i = watchers.indexOf(w); if (i >= 0) watchers.splice(i, 1); }; }
  const user = () => { try { return JSON.parse(localStorage.getItem(UKEY)); } catch (e) { return null; } };
  return {
    demo: true,
    demoAccounts() { return list('persone').sort((a, b) => (a.ruolo === b.ruolo ? 0 : a.ruolo === 'socio' ? -1 : 1)); },
    onAuth(cb) { authCb = cb; setTimeout(() => cb(user()), 0); return () => { authCb = null; }; },
    async login(email) { const p = coll('persone')[email] || {}; localStorage.setItem(UKEY, JSON.stringify({ email: email, nome: p.nome || '' })); authCb && authCb(user()); },
    async logout() { localStorage.removeItem(UKEY); authCb && authCb(null); },
    resetDemo() { localStorage.removeItem(KEY); location.reload(); },
    watch(c, cb, where) { return sub({ c: c, cb: cb, where: where }); },
    watchDoc(c, id, cb) { return sub({ c: c, id: id, cb: cb }); },
    add(c, d) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); coll(c)[id] = JSON.parse(JSON.stringify(d)); notify(c); return { id: id, done: Promise.resolve() }; },
    async set(c, id, d, merge) { coll(c)[id] = merge ? Object.assign({}, coll(c)[id] || {}, JSON.parse(JSON.stringify(d))) : JSON.parse(JSON.stringify(d)); notify(c); },
    async update(c, id, patch) { if (!coll(c)[id]) throw new Error('Documento non trovato'); Object.assign(coll(c)[id], JSON.parse(JSON.stringify(patch))); notify(c); },
    async remove(c, id) { delete coll(c)[id]; notify(c); }
  };
}

export const isSocioEmail = (e) => SOCI.indexOf(String(e || '').toLowerCase()) >= 0;
