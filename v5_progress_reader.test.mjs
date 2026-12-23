import assert from 'node:assert/strict';
import { readExistingProgress } from './v5_progress_reader.js';

function createReadOnlyMockStorage(initial) {
  const map = new Map(Object.entries(initial));
  let writes = 0;
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem() { writes += 1; throw new Error('READ-ONLY violation: setItem called!'); },
    removeItem() { writes += 1; throw new Error('READ-ONLY violation: removeItem called!'); },
    clear() { writes += 1; throw new Error('READ-ONLY violation: clear called!'); },
    get writes() { return writes; },
  };
}

const mock = createReadOnlyMockStorage({
  chanak_done_proj_01: '1',
  chanak_done_mod1_s1: 'done',
  chanak_done_mod1_s2: '0',
  chanak_cap_super_g6: 'done',
  chanak_cap_empatia_g6: '1',
  chanak_ls_weekly_goals: JSON.stringify(['W07', 'W16']),
  chanak_tracker_days: JSON.stringify([true, true, true, false, true]),
  chanak_habit_name: 'Daily reading 10 min',
  chanak_riasec_answers: JSON.stringify({ q1: 4, q2: 5, q3: 3 }),
  chanak_riasec_result: JSON.stringify({ code: 'IA', title: 'Investigador Creativo' }),
  chanak_coat_fe: 'Cristo es mi roca',
  chanak_coat_raices: 'Familia',
  chanak_coat_talentos: 'Escritura',
  chanak_coat_sueno: 'Servir',
  chanak_coins: '140',
});

const snap = readExistingProgress(mock);
assert.equal(mock.writes, 0, 'Must perform zero writes');
assert.deepEqual(snap.doneKeys, ['chanak_done_mod1_s1', 'chanak_done_proj_01']);
assert.deepEqual(snap.capsuleKeys, ['chanak_cap_empatia_g6', 'chanak_cap_super_g6']);
assert.deepEqual(snap.weeklyGoals, ['W07', 'W16']);
assert.equal(snap.trackerDoneCount, 4);
assert.equal(snap.habitName, 'Daily reading 10 min');
assert.equal(snap.riasecAnswersCount, 3);
assert.equal(snap.riasecResult?.code, 'IA');
assert.equal(snap.coat.fe, 'Cristo es mi roca');
assert.equal(snap.coat.raices, 'Familia');
assert.equal(snap.coat.talentos, 'Escritura');
assert.equal(snap.coat.sueno, 'Servir');
assert.equal(snap.savedCoins, 140);

console.log('PASS v5_progress_reader: all legacy localStorage keys read accurately with 0 writes.');
