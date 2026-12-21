// Navigazione tra le schermate (funziona anche con il tasto indietro del telefono)
const forms = {};
let onRoute = null;
export function setOnRoute(f) {
  onRoute = f;
  if (!history.state || history.state.i == null) history.replaceState({ i: 0 }, '', location.hash || '#/');
  window.addEventListener('popstate', () => onRoute && onRoute(false));
}

export function parse() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [name, qs] = hash.split('?');
  const params = {};
  (qs || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
  return { name: name || '', params: params, key: hash };
}
const hashOf = (name, params) => '#/' + name + (params && Object.keys(params).filter((k) => params[k] != null).length ? '?' + Object.keys(params).filter((k) => params[k] != null).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&') : '');

export function go(name, params, replace) {
  const hash = hashOf(name, params);
  delete forms[hash.replace(/^#\/?/, '')];
  const i = (history.state && history.state.i) || 0;
  if (replace) history.replaceState({ i: i }, '', hash);
  else history.pushState({ i: i + 1 }, '', hash);
  onRoute && onRoute(true);
}
export function back(fallback) {
  if (history.state && history.state.i > 0) history.back();
  else go(typeof fallback === 'string' ? fallback : '', null, true);
}
// stato dei moduli che resta mentre si scrive
export function form(init) {
  const k = parse().key;
  if (!forms[k]) forms[k] = typeof init === 'function' ? init() : (init || {});
  return forms[k];
}
export function resetForm() { delete forms[parse().key]; }
