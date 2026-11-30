import { CHARACTERS, COSTUME_CATEGORIES, BACKGROUNDS, BONUS_STICKERS, DAILY_STARS } from '../data/rewards.js';
import { UNITS } from '../data/curriculum.js';
import { loadProgress, updateProgress } from './store.js';
import { daysBetween, localDate } from './dates.js';
import { scheduleWords } from './review.js';

export function totalStars() {
  const p = loadProgress();
  return p.rewarded.length + DAILY_STARS * p.completed.length;
}

// One missed day only pauses the streak; a longer gap starts it over.
const GRACE_GAP_DAYS = 2;

export function streakView(now = new Date()) {
  const { count, last } = loadProgress().streak;
  if (!last) return { count: 0, paused: false };
  const gap = daysBetween(last, localDate(now));
  if (gap > GRACE_GAP_DAYS) return { count: 0, paused: false };
  return { count, paused: gap === GRACE_GAP_DAYS };
}

// Called once when the child reaches the wrap-up stage of a day.
export function completeDay(day, now = new Date()) {
  const today = localDate(now);
  const result = { stars: DAILY_STARS, stickers: [] };
  updateProgress((p) => {
    if (!p.completed.includes(day)) p.completed.push(day);
    p.current = null;

    const { count, last } = p.streak;
    if (!last) p.streak = { count: 1, last: today };
    else {
      const gap = daysBetween(last, today);
      if (gap === 0) p.streak = { count, last };
      else if (gap <= GRACE_GAP_DAYS) p.streak = { count: count + 1, last: today };
      else p.streak = { count: 1, last: today };
    }

    scheduleWords(p, day, today);

    for (const unit of UNITS) {
      const done = unit.days.every((d) => p.completed.includes(d));
      if (done && !p.stickers.includes(unit.sticker.id)) {
        p.stickers.push(unit.sticker.id);
        result.stickers.push(unit.sticker);
      }
    }
    const stars = p.rewarded.length + DAILY_STARS * p.completed.length;
    for (const bonus of BONUS_STICKERS) {
      if (bonus.check(p, stars) && !p.stickers.includes(bonus.id)) {
        p.stickers.push(bonus.id);
        result.stickers.push(bonus);
      }
    }
  });
  return result;
}

export function earnedStickers() {
  const earned = loadProgress().stickers;
  const all = [...UNITS.map((u) => u.sticker), ...BONUS_STICKERS];
  return all.map((s) => ({ id: s.id, emoji: s.emoji, name: s.name, earned: earned.includes(s.id) }));
}

export function selectedMascot() {
  const { character, name = '', costumes = {}, background } = loadProgress().mascot;
  const charObj = CHARACTERS.find((c) => c.id === character) ?? CHARACTERS[0];
  const worn = [];
  const costumeByCategory = {};
  for (const cat of COSTUME_CATEGORIES) {
    const chosenId = costumes[cat.id];
    const item = cat.items.find((i) => i.id === chosenId);
    if (item) {
      worn.push({ ...item, category: cat.id });
      costumeByCategory[cat.id] = item.id;
    }
  }
  return {
    character: charObj,
    name,
    displayName: name || charObj.name,
    costumes: worn,
    costumeByCategory,
    background: BACKGROUNDS.find((b) => b.id === background) ?? BACKGROUNDS[0],
  };
}

export function chooseMascot(kind, id) {
  updateProgress((p) => {
    p.mascot[kind] = id;
  });
}

export function renameMascot(name) {
  updateProgress((p) => {
    p.mascot.name = String(name ?? '').trim().slice(0, 12);
  });
}

export function chooseCostume(category, id) {
  updateProgress((p) => {
    if (!p.mascot.costumes || typeof p.mascot.costumes !== 'object') p.mascot.costumes = {};
    if (!id || id === 'none' || p.mascot.costumes[category] === id) delete p.mascot.costumes[category];
    else p.mascot.costumes[category] = id;
  });
}
