import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeServerIntoLocal, collectPending, markChanged, isSyncKey, syncKeys, META_KEY, CONFLICT_KEY } from './progress_sync.js';

const fakeStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
};

test('solo sincroniza claves chanak_* de progreso (no coins, idioma, audiencia ni las propias)', () => {
  for (const k of ['chanak_coins', 'chanak_lang', 'chanak_audience', META_KEY, CONFLICT_KEY, 'otra']) assert.equal(isSyncKey(k), false, k);
  for (const k of ['chanak_done_w1', 'chanak_tracker_days', 'chanak_v5_open', 'chanak_coat_fe']) assert.equal(isSyncKey(k), true, k);
});

test('equipo nuevo: completa lo que falta con lo del servidor', () => {
  const s = fakeStorage();
  const n = mergeServerIntoLocal(s, { chanak_done_w1: { v: 'true', ts: 100 }, chanak_coins: { v: '999', ts: 1 }, otra: { v: 'x', ts: 1 } });
  assert.equal(n, 1);
  assert.equal(s.getItem('chanak_done_w1'), 'true');
  assert.equal(s.getItem('chanak_coins'), null);
  assert.equal(s.getItem('otra'), null);
});

test('no pisa lo local si es más nuevo', () => {
  const s = fakeStorage({ chanak_done_w1: 'local', [META_KEY]: JSON.stringify({ chanak_done_w1: 500 }) });
  assert.equal(mergeServerIntoLocal(s, { chanak_done_w1: { v: 'viejo', ts: 100 } }), 0);
  assert.equal(s.getItem('chanak_done_w1'), 'local');
});

test('si el servidor es más nuevo, reemplaza pero guarda el valor local anterior', () => {
  const s = fakeStorage({ chanak_done_w1: 'local', [META_KEY]: JSON.stringify({ chanak_done_w1: 100 }) });
  assert.equal(mergeServerIntoLocal(s, { chanak_done_w1: { v: 'servidor', ts: 900 } }, 1234), 1);
  assert.equal(s.getItem('chanak_done_w1'), 'servidor');
  const c = JSON.parse(s.getItem(CONFLICT_KEY));
  assert.equal(c.chanak_done_w1[0].v, 'local');
});

test('trabajo antiguo sin marca: si el servidor tiene otra cosa, no se pierde (queda en conflictos)', () => {
  const s = fakeStorage({ chanak_cap_a: 'mi-trabajo-viejo' });
  mergeServerIntoLocal(s, { chanak_cap_a: { v: 'otro', ts: 50 } });
  assert.equal(JSON.parse(s.getItem(CONFLICT_KEY)).chanak_cap_a[0].v, 'mi-trabajo-viejo');
});

test('subida inicial: el trabajo local sin marca sube y el servidor vacío lo recibe', () => {
  const s = fakeStorage({ chanak_done_w1: 'true', chanak_coins: '40', chanak_lang: 'es' });
  const p = collectPending(s, {}, 777);
  assert.deepEqual(Object.keys(p), ['chanak_done_w1']);
  assert.equal(p.chanak_done_w1.ts, 777);
});

test('no vuelve a subir lo que el servidor ya tiene igual o más nuevo', () => {
  const s = fakeStorage({ chanak_a: '1', chanak_b: '2', [META_KEY]: JSON.stringify({ chanak_a: 10, chanak_b: 10 }) });
  const p = collectPending(s, { chanak_a: { v: '1', ts: 10 }, chanak_b: { v: 'otro', ts: 50 } });
  assert.deepEqual(p, {});
});

test('markChanged marca solo claves de progreso y nunca borra nada', () => {
  const s = fakeStorage({ chanak_a: '1' });
  assert.equal(markChanged(s, 'chanak_a', 5), true);
  assert.equal(markChanged(s, 'chanak_coins', 5), false);
  assert.equal(JSON.parse(s.getItem(META_KEY)).chanak_a, 5);
  assert.deepEqual(syncKeys(s), ['chanak_a']);
  assert.equal(s.getItem('chanak_a'), '1');
});
