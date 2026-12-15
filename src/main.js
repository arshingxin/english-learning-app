import { STAGES, DAYS, REVIEW_STAGE_IDS, dayContent } from '../data/curriculum.js';
import { createRepeatCard } from './repeat-card.js';
import { createDialogue } from './dialogue.js';
import { sceneElement, mascotElement, orchardBannerElement, pondTurtleIconElement } from './art.js';
import { createPhonics } from './phonics.js';
import { createWarmup } from './warmup.js';
import { createParentScreen } from './parent.js';
import { createWeeklyVocabScreen } from './weekly-vocab.js';
import { createGardenScreen } from './garden.js';
import { warmupWords } from './review.js';
import { localDate } from './dates.js';
import { activeProfile, getCurrent, isDayComplete, listProfiles, loadProgress, saveCurrent, switchProfile } from './store.js';
import { chooseCostume, chooseMascot, completeDay, earnedStickers, selectedMascot, streakView, totalStars } from './rewards.js';
import { speakZh, stopSpeaking } from './speech.js';
import { BACKGROUNDS, CHARACTERS, COSTUMES, COSTUME_CATEGORIES } from '../data/rewards.js';
import { el } from './dom.js';

const root = document.getElementById('app');
const state = { screen: 'home', stageIndex: 0, stages: STAGES, warmupWords: [], day: null, reward: null };

// Lessons unlock strictly in order: the next lesson is the first one not yet completed.
function nextDay() {
  return DAYS.find((d) => !isDayComplete(d.day)) ?? null;
}

// Orchard plot state for each day: soil (today's unlocked lesson), locked (future),
// green (completed), withered (completed with words due/needing water), evergreen (all words mastered).
function orchardPlotState(day, next, progress, today) {
  if (!progress.completed.includes(day.day)) {
    return next && day.day === next.day ? 'soil' : 'locked';
  }
  const dayWords = day.phonics ? day.phonics.words.map((w) => w.text) : [];
  if (dayWords.length === 0) return 'evergreen';
  const needsWater = dayWords.some((w) => {
    if (progress.needsWork.includes(w)) return true;
    const item = progress.review[w];
    return item && item.due && item.due <= today;
  });
  if (needsWater) return 'withered';
  const allMastered = dayWords.every((w) => {
    const item = progress.review[w];
    return item && item.due === null;
  });
  return allMastered ? 'evergreen' : 'green';
}

const PLOT_META = {
  locked: { icon: '🔒', status: '尚未解鎖' },
  soil: { icon: '🌱', status: '今天的課' },
  green: { icon: '🌿', status: '完成' },
  withered: { icon: '💧', status: '完成 · 需澆水' },
  evergreen: { icon: '✨', status: '完成 · 長春' },
};

// 40 orchard plots fold away under a one-line summary so mobile home stays clean.
function renderMap(next, progress, today, resuming, current) {
  const list = el('ul', { class: 'orchard-grid', 'aria-label': '課程地圖' });
  for (const day of DAYS) {
    const plot = orchardPlotState(day, next, progress, today);
    const meta = PLOT_META[plot];
    const item = el(
      'li',
      { class: `orchard-plot plot-${plot}`, 'data-plot-state': plot, title: `${day.unit}（${meta.status}）` },
      plot === 'soil'
        ? el(
            'button',
            { class: 'plot-btn', onclick: () => startLesson(day, resuming ? current : null) },
            el('span', { class: 'plot-day' }, `Day ${day.day}`),
            el('span', { class: 'sr-only' }, ` · ${meta.status}`),
            el('span', { class: 'plot-icon', 'aria-hidden': 'true' }, meta.icon),
          )
        : el(
            'span',
            { class: 'plot-inner' },
            el('span', { class: 'plot-day' }, `Day ${day.day}`),
            el('span', { class: 'sr-only' }, ` · ${meta.status}`),
            el('span', { class: 'plot-icon', 'aria-hidden': 'true' }, meta.icon),
          ),
    );
    list.append(item);
  }
  const legend = el(
    'div',
    { class: 'orchard-legend', 'aria-hidden': 'true' },
    el('span', {}, '🟫 未解鎖'),
    el('span', {}, '🌱 播種'),
    el('span', {}, '🌿 翠綠'),
    el('span', {}, '💧 需澆水'),
    el('span', {}, '✨ 長春'),
  );
  const finished = DAYS.filter((d) => isDayComplete(d.day)).length;
  return el('details', { class: 'map-box' }, el('summary', {}, `課程地圖 · 已完成 ${finished} / ${DAYS.length} 天`), legend, list);
}

function renderHome() {
  const next = nextDay();
  const current = getCurrent();
  const progress = loadProgress();
  const today = localDate();
  const resuming = Boolean(next && current && current.day === next.day);
  const witheredCount = DAYS.filter((d) => orchardPlotState(d, next, progress, today) === 'withered').length;
  const profiles = listProfiles();
  const profileBar = profiles.length > 1
    ? [
        el('p', { class: 'chip' }, `目前學習：${activeProfile().name}`),
        el('div', { class: 'options' },
          ...profiles.map((p) =>
            el('button', {
              class: p.active ? 'btn small' : 'btn small ghost',
              'aria-pressed': String(p.active),
              onclick: () => { switchProfile(p.id); render(); },
            }, p.name),
          ),
        ),
      ]
    : [];
  const children = [...profileBar, renderStatus(witheredCount)];
  if (!next) {
    children.push(el('h1', { class: 'unit' }, '🎉 全部課程都完成了！'));
  } else {
    children.push(el('h1', { class: 'day' }, `Day ${next.day}`));
    children.push(el('p', { class: 'unit' }, next.review ? `${next.unit}（複習日）` : next.unit));
    children.push(
      el('button', { class: 'btn big', onclick: () => startLesson(next, resuming ? current : null) }, resuming ? '繼續今天的課' : '今天的課'),
    );
  }
  const mistakeCount = Object.keys(progress.weeklyMistakes ?? {}).length;
  if (mistakeCount > 0) {
    children.push(
      el('div', { class: 'options' },
        el('button', { class: 'btn small ghost', onclick: () => goTo('mistakes') }, `常錯單字（${mistakeCount}）`),
      ),
    );
  }
  children.push(renderMap(next, progress, today, resuming, current));
  return el('section', { class: 'home' }, ...children);
}

function renderStatus(witheredCount = 0) {
  const streak = streakView();
  const streakText = `🔥 連續 ${streak.count} 天${streak.paused ? '（暫停中，今天完成就繼續累積）' : ''}`;
  return el(
    'div',
    { class: 'orchard-hero' },
    orchardBannerElement(),
    el(
      'div',
      { class: 'status-bar' },
      mascotElement(selectedMascot()),
      el('span', { class: 'chip', 'data-testid': 'star-total' }, `⭐ ${totalStars()}`),
      el('span', { class: 'chip', 'data-testid': 'streak' }, streakText),
      ...(witheredCount > 0 ? [el('span', { class: 'chip chip-water', 'data-testid': 'withered-count' }, `💧 ${witheredCount} 塊地塊需澆水`)] : []),
    ),
  );
}

function renderMascotScreen() {
  const stars = totalStars();
  const chosen = selectedMascot();
  const option = (kind, item, selectedId, onSelect) => {
    const locked = stars < item.cost;
    const active = item.id === selectedId;
    const label = locked ? `🔒 ${item.name} 需要 ${item.cost} ⭐` : item.name;
    return el(
      'button',
      { class: active ? 'btn small' : 'btn small ghost', 'aria-pressed': String(active), ...(locked ? { disabled: '' } : {}), onclick: () => { (onSelect ?? (() => chooseMascot(kind, item.id)))(); render(); } },
      label,
    );
  };
  const costumeSections = COSTUME_CATEGORIES.map((cat) => {
    const selectedId = chosen.costumeByCategory[cat.id] ?? 'none';
    const noneActive = selectedId === 'none';
    return el(
      'div',
      { class: 'card costume-group', 'aria-label': cat.name },
      el('h3', {}, cat.name),
      el(
        'div',
        { class: 'options' },
        el(
          'button',
          { class: noneActive ? 'btn small' : 'btn small ghost', 'aria-pressed': String(noneActive), onclick: () => { chooseCostume(cat.id, 'none'); render(); } },
          '不戴',
        ),
        ...cat.items.map((item) => option('costume', item, selectedId, () => chooseCostume(cat.id, item.id))),
      ),
    );
  });
  const stickers = el('ul', { class: 'stickers', 'aria-label': '貼紙簿' });
  for (const sticker of earnedStickers()) {
    stickers.append(el('li', {}, sticker.earned ? `${sticker.emoji} ${sticker.name}` : '❔ 還沒獲得'));
  }
  const petStage = el(
    'div',
    { class: 'pet-stage' },
    mascotElement(chosen),
    el('p', {}, `⭐ ${stars}`),
  );
  return el(
    'section',
    { class: 'home' },
    el('h1', {}, `我的${chosen.displayName}`),
    petStage,
    el('h2', {}, '夥伴'),
    el('div', { class: 'options' }, ...CHARACTERS.map((c) => option('character', c, chosen.character.id))),
    el('h2', {}, '造型（不同分類可以一起戴喔！）'),
    ...costumeSections,
    el('h2', {}, '背景'),
    el('div', { class: 'options' }, ...BACKGROUNDS.map((b) => option('background', b, chosen.background.id))),
    el('h2', {}, '貼紙簿'),
    stickers,
  );
}

function renderProgress() {
  const total = state.stages.length;
  const stage = state.stages[state.stageIndex];
  const dots = el('div', { class: 'dots', 'aria-hidden': 'true' });
  state.stages.forEach((_, i) => dots.append(el('span', { class: i <= state.stageIndex ? 'dot done' : 'dot' })));
  return el(
    'div',
    { class: 'progress' },
    el('span', { role: 'status', 'aria-label': '進度' }, `第 ${state.stageIndex + 1} / ${total} 段：${stage.title}`),
    dots,
  );
}

function renderWrapUp(day) {
  const items = (texts) => el('ul', {}, ...texts.map((t) => el('li', {}, t)));
  const { words, sentences } = dayContent(day);
  const folded = day.review && day.reviewScope === 'course';
  const listSection = (title, unit, list) =>
    folded
      ? el('details', { class: 'map-box' }, el('summary', {}, `${title} · 共 ${list.length} ${unit}（點開看全部）`), items(list))
      : el('div', {}, el('h3', {}, title), items(list));
  return el(
    'section',
    { class: 'card body wrapup', 'aria-label': '今天學了什麼' },
    el('h2', {}, '🎉 今天學完囉！'),
    el('p', { class: 'reward' }, `⭐ 今天完成，得到 ${state.reward.stars} 顆星星`),
    ...state.reward.stickers.map((s) => el('p', { class: 'reward' }, `${s.emoji} 獲得貼紙：${s.name}`)),
    listSection('單字', '個', words),
    listSection('句子', '句', sentences),
  );
}

function renderStageBody(onComplete) {
  const stage = state.stages[state.stageIndex];
  const day = state.day;
  if (stage.id === 'warmup') return el('div', { class: 'body cards' }, createWarmup(state.warmupWords, { onComplete }));
  if (stage.id === 'phonics') return el('div', { class: 'body cards' }, createPhonics(day.phonics, { onComplete }));
  if (stage.id === 'sentences') {
    let remaining = day.sentences.length;
    const markOne = () => {
      remaining -= 1;
      if (remaining === 0) onComplete();
    };
    return el(
      'div',
      { class: 'body cards' },
      sceneElement(day.scene),
      ...day.sentences.map((s) => createRepeatCard(s, { onDone: markOne })),
    );
  }
  if (stage.id === 'speaking') return el('div', { class: 'body cards' }, createDialogue(day.dialogue, { onComplete }));
  if (stage.id === 'wrapup') return renderWrapUp(day);
  onComplete();
  return el('div', { class: 'card body' }, el('h2', {}, stage.title));
}

function renderLesson() {
  const isLast = state.stageIndex === state.stages.length - 1;
  if (isLast) {
    return el(
      'section',
      { class: 'stage' },
      renderProgress(),
      renderStageBody(() => {}),
    );
  }
  const hint = el('p', { class: 'feedback stage-hint', role: 'status' }, '完成上面的練習就可以按「下一步」喔！');
  const nextBtn = el('button', { class: 'btn big', disabled: '', onclick: nextStage }, '下一步');
  const unlockNext = () => {
    nextBtn.removeAttribute('disabled');
    hint.textContent = '';
  };
  return el(
    'section',
    { class: 'stage' },
    renderProgress(),
    renderStageBody(unlockNext),
    hint,
    nextBtn,
  );
}

// A new stage or screen should start at its top, not wherever the last one was scrolled to.
function scrollToTop() {
  window.scrollTo(0, 0);
}

function enterStage(index) {
  state.stageIndex = index;
  const stage = state.stages[index];
  if (stage.id === 'wrapup') state.reward = completeDay(state.day.day);
  else saveCurrent(state.day.day, state.stages.map((s) => s.id), stage.id);
  render();
  scrollToTop();
}

// Warm-up is only part of the lesson when there is something to review; the
// lesson keeps its own stage list so numbering stays stable if the child leaves and returns.
function startLesson(day, resume) {
  state.screen = 'lesson';
  state.day = day;
  state.warmupWords = warmupWords(localDate(), day);
  if (resume) {
    state.stages = resume.stageIds.map((id) => STAGES.find((s) => s.id === id)); // ids were validated on load
    enterStage(Math.max(0, resume.stageIds.indexOf(resume.stageId)));
    return;
  }
  if (day.review) state.stages = STAGES.filter((s) => REVIEW_STAGE_IDS.includes(s.id));
  else state.stages = state.warmupWords.length ? STAGES : STAGES.filter((s) => s.id !== 'warmup');
  enterStage(0);
}

function nextStage() {
  enterStage(state.stageIndex + 1);
}

function goTo(screen) {
  state.screen = screen;
  render();
  scrollToTop();
}

function goHome() {
  goTo('home');
}

const PET_TAB_ICON = {
  dog: '🐶',
  'pond-turtle': '🐢',
  tortoise: '🐢',
  rabbit: '🐰',
  cat: '🐱',
  elephant: '🐘',
  hippo: '🦛',
  giraffe: '🦒',
  panda: '🐼',
  penguin: '🐧',
};

function renderBottomNav() {
  const chosenPet = selectedMascot();
  const petIcon = PET_TAB_ICON[chosenPet.character.id] ?? '🐾';
  const tabs = [
    { id: 'home', icon: '🏡', label: '首頁', target: 'home' },
    { id: 'garden', icon: '🌱', label: '單字果園', target: 'garden' },
    { id: 'weekly', icon: '📖', label: '每週單字', target: 'weekly' },
    { id: 'mascot', icon: petIcon, label: `我的${chosenPet.displayName}`, target: 'mascot' },
    { id: 'parent', icon: '⚙️', label: '設定', target: 'parent' },
  ];
  return el(
    'nav',
    { class: 'bottom-nav', 'aria-label': '主要導覽' },
    ...tabs.map((t) => {
      const active = state.screen === t.id || (t.id === 'weekly' && state.screen === 'mistakes');
      const iconNode = t.id === 'mascot' && chosenPet.character.id === 'pond-turtle'
        ? pondTurtleIconElement()
        : el('span', { class: 'tab-icon', 'aria-hidden': 'true' }, t.icon);
      return el(
        'button',
        {
          class: active ? 'bottom-tab active' : 'bottom-tab',
          'aria-current': active ? 'page' : 'false',
          onclick: () => goTo(t.target),
        },
        iconNode,
        el('span', {}, t.label),
      );
    }),
  );
}

function accentInkFor(hex) {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 168 ? '#1b1422' : '#ffffff';
}

function syncZhAudioAttr() {
  const p = loadProgress();
  document.body.dataset.zhAudio = p.speech?.showZhAudio === false ? 'off' : 'on';
  const rootEl = document.documentElement;
  rootEl.dataset.theme = p.uiTheme === 'light' ? 'light' : 'dark';
  const accent = /^#[0-9a-fA-F]{6}$/.test(p.uiAccent ?? '') ? p.uiAccent : '#f472b6';
  rootEl.style.setProperty('--accent', accent);
  rootEl.style.setProperty('--accent-ink', accentInkFor(accent));
}

function render() {
  stopSpeaking();
  syncZhAudioAttr();
  if (state.screen === 'mascot') pendingUnlockItems = [];
  const screens = {
    home: renderHome,
    lesson: renderLesson,
    mascot: renderMascotScreen,
    weekly: () => createWeeklyVocabScreen({ onBack: goHome, onOpenMascot: () => goTo('mascot') }),
    garden: () => createGardenScreen({ onOpenMascot: () => goTo('mascot'), onOpenWeekly: () => goTo('weekly') }),
    mistakes: () => createWeeklyVocabScreen({ onBack: goHome, onOpenMascot: () => goTo('mascot'), initialTab: 'mistakes' }),
    parent: () => createParentScreen({ onBack: goHome }),
  };
  const hasBottomNav = state.screen !== 'lesson';
  const nodes = [];
  if (state.screen !== 'home' && !hasBottomNav) {
    nodes.push(el('header', { class: 'top-nav' }, el('button', { class: 'btn small ghost', onclick: goHome }, '回首頁')));
  }
  if (pendingUnlockItems.length > 0) {
    nodes.push(buildUnlockCelebration(pendingUnlockItems));
  }
  nodes.push(screens[state.screen]());
  if (hasBottomNav) {
    nodes.push(renderBottomNav());
  }
  root.replaceChildren(...nodes);
}

const CATEGORY_ICON = Object.fromEntries(COSTUME_CATEGORIES.map((c) => [c.id, c.name.split(' ')[0]]));
let lastKnownStars = totalStars();
let pendingUnlockItems = [];

function dismissUnlockToast() {
  pendingUnlockItems = [];
  document.querySelector('[data-testid="unlock-celebration"]')?.remove();
}

function buildUnlockCelebration(items) {
  const names = items.map((it) => it.name).join('、');
  const speechText = `恭喜你解鎖新裝扮囉！拿到${names}，快去幫寵物換上吧！`;
  return el('div', { class: 'unlock-toast-wrap', 'data-testid': 'unlock-celebration', role: 'status', 'aria-live': 'polite' },
    el('div', { class: 'card unlock-toast' },
      el('div', { class: 'unlock-head' },
        el('strong', {}, '🎉 解鎖新裝扮啦！'),
        el('button', { class: 'btn small ghost', 'aria-label': '關閉解鎖通知', onclick: dismissUnlockToast }, '✕'),
      ),
      el('div', { class: 'unlock-sparkles', 'aria-hidden': 'true' }, '✨ 🌟 🎊 🌟 ✨'),
      el('div', { class: 'unlock-items' },
        ...items.map((it) => el('span', { class: 'unlock-chip' }, `${it.icon} ${it.name}`)),
      ),
      el('div', { class: 'options' },
        el('button', { class: 'btn small ghost zh-tts-btn', onclick: () => speakZh(speechText) }, '🔊 念給我聽'),
        el('button', {
          class: 'btn small',
          onclick: () => {
            dismissUnlockToast();
            goTo('mascot');
          },
        }, '✨ 去幫寵物換裝'),
      ),
    ),
  );
}

function showUnlockCelebration(items) {
  pendingUnlockItems = items;
  document.querySelector('[data-testid="unlock-celebration"]')?.remove();
  const banner = buildUnlockCelebration(items);
  const topNav = root.querySelector('.top-nav');
  if (topNav) topNav.after(banner);
  else root.prepend(banner);
}

render();

window.addEventListener('english:profile-synced', () => {
  lastKnownStars = totalStars();
  syncZhAudioAttr();
});

window.addEventListener('english:progress-updated', () => {
  const nowStars = totalStars();
  if (nowStars > lastKnownStars) {
    const unlocked = [
      ...COSTUMES.filter((c) => c.cost > lastKnownStars && c.cost <= nowStars).map((c) => ({ name: c.name, icon: CATEGORY_ICON[c.category] ?? '🎁' })),
      ...BACKGROUNDS.filter((b) => b.cost > lastKnownStars && b.cost <= nowStars).map((b) => ({ name: b.name, icon: '🖼️' })),
    ];
    if (unlocked.length > 0) showUnlockCelebration(unlocked);
  }
  lastKnownStars = nowStars;
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    /* offline support is optional */
  });
}
