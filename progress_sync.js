// Guardado del progreso en Supabase (antes todo vivía solo en el navegador, claves «chanak_*»).
// ADITIVO y a prueba de pérdidas: nunca borra nada local ni del servidor. Solo funciona con la sesión firmada del SIS
// (parámetro «token» en la URL); sin ella (modo demostración) no hace nada.
//  · Al abrir: trae lo guardado y completa lo que falte en este equipo. Si el servidor tiene algo más nuevo que lo local, guarda
//    el valor local anterior en «chanak_sync_conflicts» antes de reemplazarlo.
//  · Al trabajar: cada cambio en una clave chanak_* se envía unos segundos después (clave por clave, gana el más reciente).
//  · No se sincronizan: monedas (las lleva el servidor), idioma, audiencia ni las claves propias de esta función.
export const PREFIX = 'chanak_';
export const EXCLUDED = new Set(['chanak_coins', 'chanak_lang', 'chanak_audience', 'chanak_sync_meta', 'chanak_sync_conflicts']);
export const META_KEY = 'chanak_sync_meta';
export const CONFLICT_KEY = 'chanak_sync_conflicts';

export const isSyncKey = (k) => typeof k === 'string' && k.startsWith(PREFIX) && !EXCLUDED.has(k);

const readJson = (storage, key, fallback) => { try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; } };

export const readMeta = (storage) => readJson(storage, META_KEY, {});

/** Lista las claves chanak_* sincronizables del almacenamiento. */
export function syncKeys(storage) {
  const out = [];
  for (let i = 0; i < storage.length; i += 1) { const k = storage.key(i); if (isSyncKey(k)) out.push(k); }
  return out;
}

/** Aplica lo guardado en el servidor sobre el almacenamiento local. Devuelve cuántas claves cambió. */
export function mergeServerIntoLocal(storage, serverItems = {}, now = Date.now()) {
  const meta = readMeta(storage);
  const conflicts = readJson(storage, CONFLICT_KEY, {});
  let applied = 0;
  for (const [key, item] of Object.entries(serverItems || {})) {
    if (!isSyncKey(key) || !item || typeof item.v !== 'string') continue;
    const local = storage.getItem(key);
    const serverTs = Number(item.ts) || 0;
    if (local === null) {
      storage.setItem(key, item.v); meta[key] = serverTs; applied += 1; continue;
    }
    if (local === item.v) { meta[key] = Math.max(Number(meta[key]) || 0, serverTs); continue; }
    const localTs = Number(meta[key]) || 0;
    if (serverTs > localTs) {
      const list = Array.isArray(conflicts[key]) ? conflicts[key] : [];
      list.push({ v: local, ts: localTs, replacedAt: now });
      conflicts[key] = list.slice(-3);
      storage.setItem(key, item.v); meta[key] = serverTs; applied += 1;
    }
  }
  storage.setItem(META_KEY, JSON.stringify(meta));
  if (Object.keys(conflicts).length) storage.setItem(CONFLICT_KEY, JSON.stringify(conflicts));
  return applied;
}

/** Cambios locales que el servidor aún no tiene (o tiene más viejos). Formato de save_life_skills_progress. */
export function collectPending(storage, serverItems = {}, now = Date.now()) {
  const meta = readMeta(storage);
  const items = {};
  for (const key of syncKeys(storage)) {
    const value = storage.getItem(key);
    const srv = serverItems && serverItems[key];
    if (srv && srv.v === value) continue;
    const ts = Number(meta[key]) || now; // trabajo anterior sin marca: se sube con la hora actual
    if (srv && Number(srv.ts) >= ts) continue;
    items[key] = { v: value, ts };
  }
  return items;
}

/** Marca una clave como modificada ahora. */
export function markChanged(storage, key, now = Date.now()) {
  if (!isSyncKey(key)) return false;
  const meta = readMeta(storage);
  meta[key] = now;
  storage.setItem(META_KEY, JSON.stringify(meta));
  return true;
}

// ───────────── Conexión con Supabase y con el navegador ─────────────
const SUPABASE_URL = 'https://gepsbesbhsxfyxymemim.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdlcHNiZXNiaHN4Znl4eW1lbWltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxNjg1MjgsImV4cCI6MjA4Mzc0NDUyOH0.VQ6q4ex-tWp2Nr2YK-Sd7PPGCZgcQvQUmTGNNjZtp5Q';

async function rpc(name, body, keepalive = false) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST', keepalive,
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
    body: JSON.stringify(body),
  });
  return res.json();
}

function badge(text, ok) {
  if (typeof document === 'undefined' || document.documentElement.classList.contains('is-embed')) return;
  let el = document.getElementById('chanak-sync-badge');
  if (!el) {
    el = document.createElement('div'); el.id = 'chanak-sync-badge';
    el.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:60;font:600 12px system-ui,sans-serif;padding:5px 10px;border-radius:999px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.18);opacity:.9';
    document.body.appendChild(el);
  }
  el.textContent = text; el.style.color = ok ? '#0f766e' : '#b45309';
}

export function startProgressSync({ storage = localStorage, params = new URLSearchParams(location.search) } = {}) {
  const token = params.get('token');
  if (!token || !params.get('student_id')) return null; // modo demostración: no se guarda en el servidor
  const lang = params.get('lang') === 'en' ? 'en' : 'es';
  const T = lang === 'en'
    ? { saved: '☁ Saved', saving: '☁ Saving…', off: '☁ Not saved — check your connection' }
    : { saved: '☁ Guardado', saving: '☁ Guardando…', off: '☁ Sin guardar — revisa tu conexión' };

  let serverItems = {};
  let timer = null;
  const origSet = Storage.prototype.setItem;

  const push = async (keepalive = false) => {
    const items = collectPending(storage, serverItems);
    if (!Object.keys(items).length) { badge(T.saved, true); return; }
    badge(T.saving, true);
    try {
      const r = await rpc('save_life_skills_progress', { p_token: token, p_items: items }, keepalive);
      if (r && r.success) { Object.entries(items).forEach(([k, v]) => { serverItems[k] = v; }); badge(T.saved, true); }
      else badge(T.off, false);
    } catch { badge(T.off, false); }
  };
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => push(false), 4000); };

  Storage.prototype.setItem = function patched(key, value) {
    origSet.call(this, key, value);
    if (this === storage && isSyncKey(key) && markChanged(storage, key)) schedule();
  };

  (async () => {
    try {
      const r = await rpc('get_life_skills_progress', { p_token: token });
      if (!r || !r.success) { badge(T.off, false); return; }
      serverItems = r.items || {};
      const raw = { get length() { return storage.length; }, key: (i) => storage.key(i), getItem: (k) => storage.getItem(k), setItem: (k, v) => origSet.call(storage, k, v) };
      const applied = mergeServerIntoLocal(raw, serverItems); // sin pasar por el vigilante de cambios
      if (applied > 0 && !sessionStorage.getItem('chanak_sync_reloaded')) {
        sessionStorage.setItem('chanak_sync_reloaded', '1'); location.reload(); return; // la app lee el progreso al cargar
      }
      await push(false);
    } catch { badge(T.off, false); }
  })();

  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true); });
  addEventListener('pagehide', () => push(true));
  return { push };
}

if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  try { startProgressSync(); } catch { /* nunca debe romper la app */ }
}
