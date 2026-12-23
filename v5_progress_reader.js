// Strictly READ-ONLY reader for existing Chanak Life Skills localStorage keys.
// NEVER writes, renames, or deletes any key.

function safeJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Reads existing student progress from a Storage-compatible object (read-only).
 * Supports: chanak_done_*, chanak_cap_*, chanak_ls_weekly_goals,
 * chanak_tracker_days, chanak_habit_name, chanak_riasec_*, chanak_coat_*, chanak_coins.
 */
export function readExistingProgress(storage) {
  if (!storage || typeof storage.length !== 'number') {
    return {
      doneKeys: [],
      capsuleKeys: [],
      weeklyGoals: [],
      trackerDays: [],
      trackerDoneCount: 0,
      habitName: '',
      riasecResult: null,
      riasecAnswersCount: 0,
      coat: { fe: '', raices: '', talentos: '', sueno: '' },
      savedCoins: null,
    };
  }

  const doneKeys = [];
  const capsuleKeys = [];

  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key) continue;
    const val = storage.getItem(key);
    if (key.startsWith('chanak_done_') && (val === 'done' || val === '1' || val === 'true')) {
      doneKeys.push(key);
    } else if (key.startsWith('chanak_cap_') && (val === 'done' || val === '1' || val === 'true')) {
      capsuleKeys.push(key);
    }
  }

  const weeklyGoalsRaw = safeJson(storage.getItem('chanak_ls_weekly_goals'), []);
  const weeklyGoals = Array.isArray(weeklyGoalsRaw) ? weeklyGoalsRaw : [];

  const trackerRaw = safeJson(storage.getItem('chanak_tracker_days'), []);
  const trackerDays = Array.isArray(trackerRaw) ? trackerRaw.map(Boolean) : [];
  const trackerDoneCount = trackerDays.filter(Boolean).length;

  const habitName = storage.getItem('chanak_habit_name') || '';

  const riasecResult = safeJson(storage.getItem('chanak_riasec_result'), null);
  const riasecAnswers = safeJson(storage.getItem('chanak_riasec_answers'), {});
  const riasecAnswersCount = riasecAnswers && typeof riasecAnswers === 'object'
    ? Object.keys(riasecAnswers).length
    : 0;

  const coat = {
    fe: storage.getItem('chanak_coat_fe') || '',
    raices: storage.getItem('chanak_coat_raices') || '',
    talentos: storage.getItem('chanak_coat_talentos') || '',
    sueno: storage.getItem('chanak_coat_sueno') || '',
  };

  const coinsRaw = storage.getItem('chanak_coins');
  const parsedCoins = coinsRaw !== null && coinsRaw !== '' ? Number(coinsRaw) : NaN;
  const savedCoins = Number.isFinite(parsedCoins) ? parsedCoins : null;

  return {
    doneKeys: doneKeys.sort(),
    capsuleKeys: capsuleKeys.sort(),
    weeklyGoals,
    trackerDays,
    trackerDoneCount,
    habitName,
    riasecResult,
    riasecAnswersCount,
    coat,
    savedCoins,
  };
}
