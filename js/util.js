// Piccoli strumenti condivisi

// Crea elementi DOM: h('div', {class:'card', onclick}, figli...)
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style') el.setAttribute('style', v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
      else if (k === 'html') el.innerHTML = v; // solo per SVG statici dell'app
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const c of kids) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) add(el, c);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
}

// Icone SVG (tratto)
const P = {
  back: '<path d="M15 6l-6 6 6 6"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  bell: '<path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  bld: '<path d="M4 21V5l8-3v19M12 9h8v12"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
  warn: '<path d="M12 9v4M12 17v.01M10.3 3.9L2 18a2 2 0 001.7 3h16.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 010 7M18 14c2.5.7 4 2.8 4 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>'
};
export function icon(name, size = 20, stroke = 'currentColor', sw = 2) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', stroke); s.setAttribute('stroke-width', sw);
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = P[name] || '';
  return s;
}

// Date
export const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
export const oggiKey = (d = new Date()) => GG[d.getDay()];
export const isoDay = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function lunedi(d = new Date()) { const x = new Date(d); const g = (x.getDay() + 6) % 7; x.setDate(x.getDate() - g); x.setHours(0, 0, 0, 0); return x; }
export function giornoDellaSettimana(idx, base = new Date()) { const x = lunedi(base); x.setDate(x.getDate() + idx); return x; }
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
export const dataBreve = (d) => d.getDate() + ' ' + MESI[d.getMonth()];
export function quando(ms) {
  if (!ms) return '';
  const d = new Date(ms), now = new Date();
  const hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  if (isoDay(d) === isoDay(now)) return 'oggi ' + hh;
  const ieri = new Date(now); ieri.setDate(now.getDate() - 1);
  if (isoDay(d) === isoDay(ieri)) return 'ieri ' + hh;
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + (d.getFullYear() !== now.getFullYear() ? '/' + d.getFullYear() : '');
}
export const dataGG = (ms) => { const d = new Date(ms); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };

// Distanze e ordine del giro
export function km(p, q) {
  if (!p || !q || p.lat == null || q.lat == null) return 0;
  const r = Math.PI / 180, dLa = (q.lat - p.lat) * r, dLo = (q.lng - p.lng) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(x)) * 1.3; // 1.3 = stima strada vs linea d'aria
}
// stops: [{a: azienda, urg: bool, ...}] → prima le urgenze, poi sempre la tappa più vicina
export function ordinaGiro(stops, sede) {
  let pos = sede; const out = [];
  const run = (pool) => {
    pool = pool.slice();
    while (pool.length) {
      let bi = 0, bd = Infinity;
      pool.forEach((x, i) => { const d = km(pos, x.a); if (d < bd) { bd = d; bi = i; } });
      const x = pool.splice(bi, 1)[0];
      out.push(Object.assign({}, x, { km: bd === Infinity ? 0 : bd }));
      if (x.a.lat != null) pos = x.a;
    }
  };
  run(stops.filter((x) => x.urg)); run(stops.filter((x) => !x.urg));
  return out;
}
export const fmtKm = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
export const euro = (x) => '€ ' + (Math.round(x * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const numero = (s) => { const n = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? null : n; };

export function mapsLink(a) {
  if (a && a.lat != null) return 'https://www.google.com/maps/search/?api=1&query=' + a.lat + ',' + a.lng;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(((a && a.indirizzo) || '') + ' ' + ((a && a.citta) || ''));
}
export function mapsGiro(sede, tappe) {
  const pt = (a) => a.lat != null ? a.lat + ',' + a.lng : encodeURIComponent((a.indirizzo || '') + ' ' + (a.citta || ''));
  const t = tappe.map((x) => x.a);
  if (!t.length) return null;
  let u = 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + pt(t[t.length - 1]);
  if (sede && sede.lat != null) u += '&origin=' + sede.lat + ',' + sede.lng;
  if (t.length > 1) u += '&waypoints=' + t.slice(0, -1).map(pt).join('%7C');
  return u;
}

// Cerca le coordinate di un indirizzo (OpenStreetMap)
export async function geocode(q) {
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=it&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'it' } });
    const j = await r.json();
    if (j && j[0]) return { lat: parseFloat(j[0].lat), lng: parseFloat(j[0].lon) };
  } catch (e) { /* offline o servizio non raggiungibile */ }
  return null;
}
export function posizioneAttuale() {
  return new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }), () => res(null), { enableHighAccuracy: true, timeout: 15000 });
  });
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const iniziali = (nome) => { const p = String(nome || '?').trim().split(/\s+/); if (/^socio\s*\d$/i.test(nome)) return 'S' + nome.slice(-1); return ((p[0] || '')[0] + ((p[1] || '')[0] || (p[0] || '')[1] || '')).toUpperCase(); };
export const corto = (n) => String(n || '').replace(/\s+(s\.?r\.?l\.?s?|s\.?p\.?a\.?|s\.?n\.?c\.?|s\.?a\.?s\.?)$/i, '');
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
