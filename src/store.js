import { DAYS, STAGES, REVIEW_STAGE_IDS } from '../data/curriculum.js';
import { COSTUMES } from '../data/rewards.js';

// Progress lives in this device's browser only. Every access is guarded because
// storage can be unavailable (private windows, blocked site data); in that case
// progress is kept in memory for the current visit.
const KEY = 'english-progress';
const PROFILES_KEY = 'english-profiles';

export function defaultProgress() {
  return {
    needsWork: [],
    completed: [],
    current: null,
    rewarded: [],
    stickers: [],
    streak: { count: 0, last: null },
    review: {},
    mascot: { character: 'dog', name: '', costumes: {}, background: 'meadow' },
    speech: { normalRate: 1, slowRate: 0.45, showZhAudio: true },
    uiTheme: 'dark',
    uiAccent: '#f472b6',
    weeklyQuizCount: 10,
    weeklyStars: 0,
    weeklyMistakes: {},
    dailyStats: {},
    garden: {
      theme: 'apple',
      orchardId: 'all',
      seeds: 50,
      lastSeedClaim: null,
      fruits: 0,
      harvestedOn: {},
      turtles: [],
      fedOn: {},
      lastGameDate: {},
      checkIns: [],
      bestStreak: 0,
      tutorialSeen: false,
      plots: {},
    },
  };
}

const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isCount = (v) => Number.isInteger(v) && v >= 0;
const strings = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string'))] : []);
const clampRate = (v, min, max, fallback) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(max, Math.max(min, v)) * 100) / 100 : fallback);
const clampQuizCount = (v, fallback) => (Number.isInteger(v) ? Math.min(50, Math.max(1, v)) : fallback);

// Anything that comes from outside (browser storage, an imported backup) is untrusted:
// keep what is well-formed and drop the rest, so a bad file can never break the app.
export function normalizeProgress(raw) {
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object') return base;

  const lessons = new Map(DAYS.map((d) => [d.day, d]));
  const completed = Array.isArray(raw.completed) ? [...new Set(raw.completed.filter((d) => lessons.has(d)))] : [];

  const review = {};
  if (raw.review && typeof raw.review === 'object' && !Array.isArray(raw.review)) {
    for (const [word, item] of Object.entries(raw.review)) {
      if (item && isCount(item.stage) && (item.due === null || isDate(item.due))) review[word] = { stage: item.stage, due: item.due };
    }
  }

  const streak = raw.streak && isCount(raw.streak.count) && (raw.streak.last === null || isDate(raw.streak.last)) ? { count: raw.streak.count, last: raw.streak.last } : base.streak;

  const mascot = raw.mascot && typeof raw.mascot === 'object' ? raw.mascot : {};
  const costumes = {};
  if (mascot.costumes && typeof mascot.costumes === 'object' && !Array.isArray(mascot.costumes)) {
    for (const [cat, id] of Object.entries(mascot.costumes)) {
      if (typeof id === 'string' && id !== 'none') costumes[cat] = id;
    }
  } else if (typeof mascot.costume === 'string' && mascot.costume !== 'none') {
    // Migrate legacy single-costume progress into its category slot.
    const found = COSTUMES.find((c) => c.id === mascot.costume);
    if (found) costumes[found.category] = found.id;
  }

  // A saved lesson is only kept if its stages make sense for that day.
  let current = null;
  const saved = raw.current;
  const day = saved && lessons.get(saved.day);
  if (day && Array.isArray(saved.stageIds) && saved.stageIds.includes(saved.stageId)) {
    const allowed = (day.review ? REVIEW_STAGE_IDS : STAGES.map((s) => s.id));
    if (saved.stageIds.every((id) => allowed.includes(id))) current = { day: saved.day, stageIds: saved.stageIds, stageId: saved.stageId };
  }

  const speech = raw.speech && typeof raw.speech === 'object' ? raw.speech : {};
  const rawGarden = raw.garden && typeof raw.garden === 'object' ? raw.garden : {};
  const validThemes = ['apple', 'sakura', 'candy', 'ocean', 'space'];
  const gardenTheme = validThemes.includes(rawGarden.theme) ? rawGarden.theme : 'apple';
  const validOrchards = ['all', 'basic', 'midterm', 'final'];
  const orchardId = validOrchards.includes(rawGarden.orchardId) ? rawGarden.orchardId : 'all';
  const gardenPlots = {};
  if (rawGarden.plots && typeof rawGarden.plots === 'object' && !Array.isArray(rawGarden.plots)) {
    for (const [plotId, pl] of Object.entries(rawGarden.plots)) {
      if (typeof plotId === 'string' && pl && typeof pl === 'object' && isCount(pl.stage)) {
        gardenPlots[plotId] = {
          stage: Math.min(6, pl.stage),
          due: isDate(pl.due) ? pl.due : null,
        };
      }
    }
  }
  const harvestedOn = {};
  if (rawGarden.harvestedOn && typeof rawGarden.harvestedOn === 'object' && !Array.isArray(rawGarden.harvestedOn)) {
    for (const [plotId, d] of Object.entries(rawGarden.harvestedOn)) {
      if (typeof plotId === 'string' && isDate(d)) harvestedOn[plotId] = d;
    }
  }
  const fedOn = {};
  if (rawGarden.fedOn && typeof rawGarden.fedOn === 'object' && !Array.isArray(rawGarden.fedOn)) {
    for (const [tId, d] of Object.entries(rawGarden.fedOn)) {
      if (typeof tId === 'string' && isDate(d)) fedOn[tId] = d;
    }
  }
  const lastGameDate = {};
  if (rawGarden.lastGameDate && typeof rawGarden.lastGameDate === 'object' && !Array.isArray(rawGarden.lastGameDate)) {
    for (const [tId, d] of Object.entries(rawGarden.lastGameDate)) {
      if (typeof tId === 'string' && isDate(d)) lastGameDate[tId] = d;
    }
  }
  const checkIns = Array.isArray(rawGarden.checkIns) ? [...new Set(rawGarden.checkIns.filter(isDate))].sort() : [];
  const garden = {
    theme: gardenTheme,
    orchardId,
    seeds: isCount(rawGarden.seeds) ? rawGarden.seeds : base.garden.seeds,
    lastSeedClaim: isDate(rawGarden.lastSeedClaim) ? rawGarden.lastSeedClaim : null,
    fruits: isCount(rawGarden.fruits) ? rawGarden.fruits : 0,
    harvestedOn,
    turtles: strings(rawGarden.turtles),
    fedOn,
    lastGameDate,
    checkIns,
    bestStreak: isCount(rawGarden.bestStreak) ? rawGarden.bestStreak : 0,
    tutorialSeen: Boolean(rawGarden.tutorialSeen),
    plots: gardenPlots,
  };

  const weeklyMistakes = {};
  if (raw.weeklyMistakes && typeof raw.weeklyMistakes === 'object' && !Array.isArray(raw.weeklyMistakes)) {
    for (const [word, count] of Object.entries(raw.weeklyMistakes)) {
      if (typeof word === 'string' && isCount(count) && count > 0) weeklyMistakes[word] = count;
    }
  }

  const dailyStats = {};
  if (raw.dailyStats && typeof raw.dailyStats === 'object' && !Array.isArray(raw.dailyStats)) {
    for (const [dayKey, st] of Object.entries(raw.dailyStats)) {
      if (isDate(dayKey) && st && typeof st === 'object') {
        dailyStats[dayKey] = {
          seeded: isCount(st.seeded) ? st.seeded : 0,
          watered: isCount(st.watered) ? st.watered : 0,
          correct: isCount(st.correct) ? st.correct : 0,
          total: isCount(st.total) ? st.total : 0,
        };
      }
    }
  }

  return {
    needsWork: strings(raw.needsWork),
    completed,
    current,
    rewarded: strings(raw.rewarded),
    stickers: strings(raw.stickers),
    streak,
    review,
    mascot: {
      character: typeof mascot.character === 'string' ? mascot.character : base.mascot.character,
      name: typeof mascot.name === 'string' ? mascot.name.trim().slice(0, 12) : '',
      costumes,
      background: typeof mascot.background === 'string' ? mascot.background : base.mascot.background,
    },
    speech: {
      normalRate: clampRate(speech.normalRate, 0.6, 1.3, base.speech.normalRate),
      slowRate: clampRate(speech.slowRate, 0.25, 0.8, base.speech.slowRate),
      showZhAudio: speech.showZhAudio !== false,
    },
    uiTheme: raw.uiTheme === 'light' ? 'light' : 'dark',
    uiAccent: typeof raw.uiAccent === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.uiAccent) ? raw.uiAccent : '#f472b6',
    weeklyQuizCount: clampQuizCount(raw.weeklyQuizCount, base.weeklyQuizCount),
    weeklyStars: isCount(raw.weeklyStars) ? raw.weeklyStars : 0,
    weeklyMistakes,
    dailyStats,
    garden,
  };
}

let memory = null;

function defaultStore(seed = null) {
  return { activeId: 'default', profiles: [{ id: 'default', name: '預設小朋友', progress: seed ?? defaultProgress() }] };
}

function normalizeStore(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.profiles) || !raw.profiles.length) return null;
  const profiles = raw.profiles
    .filter((p) => p && typeof p.id === 'string' && p.id && typeof p.name === 'string' && p.name.trim())
    .map((p) => ({ id: p.id, name: p.name.trim().slice(0, 12), progress: normalizeProgress(p.progress) }));
  if (!profiles.length) return null;
  const activeId = profiles.some((p) => p.id === raw.activeId) ? raw.activeId : profiles[0].id;
  return { activeId, profiles };
}

function loadStore() {
  try {
    const rawProfiles = localStorage.getItem(PROFILES_KEY);
    if (rawProfiles) {
      const normalized = normalizeStore(JSON.parse(rawProfiles));
      if (normalized) return normalized;
    }
    const rawLegacy = localStorage.getItem(KEY);
    if (rawLegacy) return defaultStore(normalizeProgress(JSON.parse(rawLegacy)));
  } catch {
    /* fall through to memory */
  }
  return memory ?? defaultStore();
}

function saveStore(store, { sync = true } = {}) {
  memory = store;
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(store));
  } catch {
    /* progress just won't persist */
  }
  if (sync && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('english:profile-synced'));
}

export function loadProgress() {
  const store = loadStore();
  return (store.profiles.find((p) => p.id === store.activeId) ?? store.profiles[0]).progress;
}

export function saveProgress(progress) {
  const store = loadStore();
  const target = store.profiles.find((p) => p.id === store.activeId) ?? store.profiles[0];
  target.progress = normalizeProgress(progress);
  saveStore(store, { sync: false });
}

export function listProfiles() {
  const store = loadStore();
  return store.profiles.map((p) => ({ id: p.id, name: p.name, active: p.id === store.activeId }));
}

export function activeProfile() {
  const store = loadStore();
  const current = store.profiles.find((p) => p.id === store.activeId) ?? store.profiles[0];
  return { id: current.id, name: current.name };
}

export function addProfile(name) {
  const clean = String(name ?? '').trim().slice(0, 12);
  if (!clean) return null;
  const store = loadStore();
  const created = { id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: clean, progress: defaultProgress() };
  store.profiles.push(created);
  saveStore(store);
  return { id: created.id, name: created.name };
}

export function switchProfile(id) {
  const store = loadStore();
  if (!store.profiles.some((p) => p.id === id)) return;
  store.activeId = id;
  saveStore(store);
}

export function removeProfile(id) {
  const store = loadStore();
  if (store.profiles.length <= 1) return;
  store.profiles = store.profiles.filter((p) => p.id !== id);
  if (!store.profiles.some((p) => p.id === store.activeId)) store.activeId = store.profiles[0].id;
  saveStore(store);
}

export function exportAllData() {
  return loadStore();
}

export function importAllData(rawStore) {
  const normalized = normalizeStore(rawStore);
  if (!normalized) return false;
  saveStore(normalized);
  return true;
}

function update(change) {
  const progress = loadProgress();
  change(progress);
  saveProgress(progress);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('english:progress-updated'));
}

export function markNeedsWork(text) {
  update((p) => {
    if (!p.needsWork.includes(text)) p.needsWork.push(text);
  });
}

export function isNeedsWork(text) {
  return loadProgress().needsWork.includes(text);
}

export function isDayComplete(day) {
  return loadProgress().completed.includes(day);
}

// One star per sentence or word, awarded the first time it is finished.
// Returns true only if this is the first time, so the screen can say so honestly.
export function awardStar(text) {
  let isNew = false;
  update((p) => {
    isNew = !p.rewarded.includes(text);
    if (isNew) p.rewarded.push(text);
  });
  return isNew;
}

export function updateProgress(change) {
  update(change);
}

// stageIds is the lesson's own stage list, so resuming keeps the same numbering
// even after the warm-up questions have been answered.
export function saveCurrent(day, stageIds, stageId) {
  update((p) => {
    p.current = { day, stageIds, stageId };
  });
}

export function getCurrent() {
  return loadProgress().current;
}

export function resetProgress() {
  saveProgress(defaultProgress());
}
