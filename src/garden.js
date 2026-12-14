import { WEEKLY_VOCAB } from '../data/weekly-vocab.js';
import { ALL_WORDS, buildQuestions, recordDailyQuiz, recordMistake } from './weekly-vocab.js';
import { awardWeeklyQuizStars, selectedMascot } from './rewards.js';
import { loadProgress, updateProgress } from './store.js';
import { addDays, daysBetween, localDate } from './dates.js';
import { mascotElement, orchardBannerElement, shopPetElement } from './art.js';
import { speak } from './speech.js';
import { el } from './dom.js';

export const GARDEN_THEMES = [
  { id: 'apple', name: '🍎 蘋果果園', fruit: '🍎', bg: '#e9f7df', border: '#8ce99a' },
  { id: 'sakura', name: '🌸 櫻花花園', fruit: '🍓', bg: '#ffe6f0', border: '#ff9ebb' },
  { id: 'candy', name: '🍬 糖果樂園', fruit: '🍭', bg: '#f3e5ff', border: '#d0bfff' },
  { id: 'ocean', name: '🌊 海底珊瑚園', fruit: '🐚', bg: '#dff7ff', border: '#74c0fc' },
  { id: 'space', name: '🚀 太空星際站', fruit: '⭐', bg: '#1e2a5e', border: '#748ffc', dark: true },
];

export const SEED_COST = 10;
export const DAILY_SEEDS = 10;

const PET_SHORT_NAME = {
  dog: '小狗',
  'pond-turtle': '澤龜',
  tortoise: '陸龜',
  rabbit: '小兔',
  cat: '小貓',
  elephant: '大象',
  hippo: '河馬',
  giraffe: '長頸鹿',
  panda: '熊貓',
  penguin: '企鵝',
};

export const SHOP_TURTLES = [
  { id: 'game-alpha', kind: 'game', prefix: '字母', cost: 3, rewardPerCorrect: 2, gameType: 'choice', desc: '遊戲型寵物：每天玩 3 題聽音選字，答對每題贏 2 顆字彙果！' },
  { id: 'game-memory', kind: 'game', prefix: '閃電', cost: 6, rewardPerCorrect: 3, gameType: 'listen', desc: '遊戲型寵物：每天玩 3 題聽音辨字，答對每題贏 3 顆字彙果！' },
  { id: 'util-harvest', kind: 'util', prefix: '收成蛋糕', cost: 4, desc: '功能型寵物：進果園時自動幫你收成所有成熟的字彙果！' },
  { id: 'util-water', kind: 'util', prefix: '護水花帽', cost: 6, desc: '功能型寵物：默默保護果園，每次澆水後的間隔天數 +1 天！' },
  { id: 'util-seed', kind: 'util', prefix: '種子幸運', cost: 8, desc: '功能型寵物：每天領取種子袋時額外多送 +5 顆種子！' },
];

function shopPetName(role, characterId) {
  return `${role.prefix}${PET_SHORT_NAME[characterId] ?? '小狗'}`;
}

const TUTORIAL_STEPS = [
  '嗨！歡迎來到單字果園～我來教你怎麼種出滿滿的單字果實吧！',
  '每塊棕色土壤有 10 個單字，點它就能花 10 顆種子播種學新字；每天點「領每日種子」都能拿 10 顆種子喔！',
  '播種後地塊會變成翠綠色，每天都會長出字彙果，記得點「收成字彙果」存起來！',
  '過一陣子綠色地塊會變枯黃（💧 可澆水），枯黃地塊不會長果實，趕快點它複習澆水吧！',
  '同一塊地澆水 6 次就會變成閃亮「長春地塊」，不會再枯黃，每天還會長出 2 顆字彙果！',
  '收成的字彙果可以去紅白穀倉的「🏪 寵物商店」買遊戲型寵物（玩遊戲贏果實）和功能型寵物（幫你維護果園）喔！',
];

const WATER_INTERVALS = [1, 2, 4, 7, 15, 30];

function dedupeWords(groups) {
  const seen = new Set();
  const list = [];
  for (const g of groups) {
    for (const w of g.words) {
      const key = w.word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(w);
    }
  }
  return list;
}

function makePlots(words, prefix = '') {
  return Array.from({ length: Math.ceil(words.length / 10) }, (_, i) => ({
    id: `${prefix}plot-${i + 1}`,
    number: i + 1,
    label: `地塊 ${i + 1}`,
    words: words.slice(i * 10, (i + 1) * 10),
  }));
}

const BASIC_WORDS = dedupeWords(WEEKLY_VOCAB.filter((w) => /^\d{4}-\d{2}-\d{2}$/.test(w.week)));
const MIDTERM_WORDS = dedupeWords(WEEKLY_VOCAB.filter((w) => w.week.includes('期中')));
const FINAL_WORDS = dedupeWords(WEEKLY_VOCAB.filter((w) => w.week.includes('期末')));

export const ORCHARDS = [
  { id: 'all', icon: '🍎', name: '全部單字果園', tag: '全部', words: ALL_WORDS, plots: makePlots(ALL_WORDS, '') },
  { id: 'basic', icon: '🍇', name: 'Basic 每週果園', tag: 'Sandy 英文', words: BASIC_WORDS, plots: makePlots(BASIC_WORDS, 'basic-') },
  { id: 'midterm', icon: '🍊', name: '學校期中果園', tag: 'Midterm', words: MIDTERM_WORDS, plots: makePlots(MIDTERM_WORDS, 'midterm-') },
  { id: 'final', icon: '🍉', name: '學校期末果園', tag: 'Final', words: FINAL_WORDS, plots: makePlots(FINAL_WORDS, 'final-') },
];

export const PLOTS = ORCHARDS[0].plots;

function plotStatus(plotState, today) {
  if (!plotState) return { kind: 'empty', text: '點我播種' };
  if (plotState.stage >= 6) return { kind: 'mastered', text: '✨ 長春' };
  if (!plotState.due || plotState.due <= today) return { kind: 'due', text: '💧 可澆水' };
  const daysLeft = Math.max(1, daysBetween(today, plotState.due));
  return { kind: 'growing', text: `剩 ${daysLeft} 天`, daysLeft };
}

function fruitYield(kind, plotId, harvestedOn, today) {
  if (harvestedOn[plotId] === today) return 0;
  if (kind === 'mastered') return 2;
  if (kind === 'growing') return 1;
  return 0;
}

export function createGardenScreen({ onOpenMascot, onOpenWeekly } = {}) {
  const root = el('section', { class: 'garden' });
  let activePlot = null;
  let view = 'map'; // 'map' | 'seed' | 'quiz' | 'done' | 'orchards' | 'shop' | 'turtle-game' | 'turtle-done'
  let quiz = null;
  let result = null;
  let previewOrchard = null;
  let confirmResetOrchard = null;
  let showThemes = true;
  let tutorialStep = loadProgress().garden.tutorialSeen ? -1 : 0;
  let activeTurtle = null;
  let turtleGame = null;
  let notice = '';

  function ensureGarden(p) {
    if (!p.garden || typeof p.garden !== 'object') {
      p.garden = { theme: 'apple', orchardId: 'all', seeds: 50, lastSeedClaim: null, fruits: 0, harvestedOn: {}, turtles: [], lastGameDate: {}, tutorialSeen: false, plots: {} };
    }
    if (!p.garden.plots || typeof p.garden.plots !== 'object') p.garden.plots = {};
    if (!p.garden.harvestedOn || typeof p.garden.harvestedOn !== 'object') p.garden.harvestedOn = {};
    if (!Array.isArray(p.garden.turtles)) p.garden.turtles = [];
    if (!p.garden.lastGameDate || typeof p.garden.lastGameDate !== 'object') p.garden.lastGameDate = {};
    return p.garden;
  }

  function currentOrchard(garden) {
    return ORCHARDS.find((o) => o.id === garden.orchardId) ?? ORCHARDS[0];
  }

  function setTheme(themeId) {
    updateProgress((p) => { ensureGarden(p).theme = themeId; });
    render();
  }

  function switchOrchard(id) {
    updateProgress((p) => { ensureGarden(p).orchardId = id; });
    previewOrchard = null;
    confirmResetOrchard = null;
    view = 'map';
    render();
  }

  function resetOrchard(orchard) {
    updateProgress((p) => {
      const g = ensureGarden(p);
      for (const pl of orchard.plots) {
        delete g.plots[pl.id];
        delete g.harvestedOn[pl.id];
      }
    });
    confirmResetOrchard = null;
    notice = `已重置「${orchard.name}」的地塊進度。`;
    render();
  }

  function claimDailySeeds() {
    const today = localDate();
    let gained = 0;
    updateProgress((p) => {
      const g = ensureGarden(p);
      if (g.lastSeedClaim === today) return;
      const bonus = g.turtles.includes('util-seed') ? 5 : 0;
      gained = DAILY_SEEDS + bonus;
      g.seeds += gained;
      g.lastSeedClaim = today;
    });
    if (gained > 0) notice = `領取了 🌰 ${gained} 顆每日種子！`;
    render();
  }

  function harvestAll(orchard, silent = false) {
    const today = localDate();
    let total = 0;
    updateProgress((p) => {
      const g = ensureGarden(p);
      for (const pl of orchard.plots) {
        const st = plotStatus(g.plots[pl.id], today);
        const y = fruitYield(st.kind, pl.id, g.harvestedOn, today);
        if (y > 0) {
          total += y;
          g.harvestedOn[pl.id] = today;
        }
      }
      g.fruits += total;
    });
    if (total > 0 && !silent) notice = `收成了 ${total} 顆字彙果！`;
    return total;
  }

  function closeTutorial() {
    tutorialStep = -1;
    updateProgress((p) => { ensureGarden(p).tutorialSeen = true; });
    render();
  }

  function buyTurtle(turtle) {
    let bought = false;
    updateProgress((p) => {
      const g = ensureGarden(p);
      if (g.turtles.includes(turtle.id) || g.fruits < turtle.cost) return;
      g.fruits -= turtle.cost;
      g.turtles.push(turtle.id);
      bought = true;
    });
    if (bought) notice = `🎉 歡迎「${shopPetName(turtle, selectedMascot().character.id)}」加入你的果園！`;
    render();
  }

  function startTurtleGame(turtle) {
    const questions = buildQuestions(3, turtle.gameType, ALL_WORDS);
    if (!questions.length) return;
    activeTurtle = turtle;
    turtleGame = { questions, index: 0, correct: 0, answered: false, earned: 0 };
    view = 'turtle-game';
    render();
    if (questions[0].type !== 'listen') speak(questions[0].item.word);
  }

  function finishTurtleGame() {
    const today = localDate();
    const earned = turtleGame.correct * activeTurtle.rewardPerCorrect;
    updateProgress((p) => {
      const g = ensureGarden(p);
      g.fruits += earned;
      g.lastGameDate[activeTurtle.id] = today;
    });
    turtleGame.earned = earned;
    view = 'turtle-done';
    render();
  }

  function startPlotQuiz(plot, isFirstSeed) {
    if (isFirstSeed) {
      const g = loadProgress().garden;
      if (g.seeds < SEED_COST) {
        notice = `種子不夠喔！播種需要 ${SEED_COST} 顆種子，請先領取每日種子。`;
        render();
        return;
      }
    }
    const questions = buildQuestions(plot.words.length, 'mixed', plot.words);
    if (!questions.length) return;
    quiz = { questions, index: 0, correct: 0, answered: false, picked: null, typedIndices: [], isFirstSeed };
    view = 'quiz';
    render();
    if (questions[0].type !== 'listen') speak(questions[0].item.word);
  }

  function finishPlotQuiz() {
    const today = localDate();
    const total = quiz.questions.length;
    const accuracy = total > 0 ? Math.round((quiz.correct / total) * 100) : 0;
    let nextStage = 1;
    let daysUntilNext = null;

    updateProgress((p) => {
      const g = ensureGarden(p);
      if (quiz.isFirstSeed && !g.plots[activePlot.id]) {
        g.seeds = Math.max(0, g.seeds - SEED_COST);
      }
      const cur = g.plots[activePlot.id] ?? { stage: 0, due: today };
      nextStage = accuracy >= 60 || cur.stage === 0 ? Math.min(6, cur.stage + 1) : Math.max(1, cur.stage);
      const waterBonus = g.turtles.includes('util-water') ? 1 : 0;
      const interval = nextStage < 6 ? WATER_INTERVALS[nextStage - 1] + waterBonus : null;
      const nextDue = interval ? addDays(today, interval) : null;
      daysUntilNext = interval;
      g.plots[activePlot.id] = { stage: nextStage, due: nextDue };
    });

    const reward = awardWeeklyQuizStars(quiz.correct);
    recordDailyQuiz(total, quiz.correct, quiz.isFirstSeed ? activePlot.words.length : 0);
    result = { accuracy, reward, stage: nextStage, daysUntilNext };
    view = 'done';
    render();
  }

  function advancePlotQuiz() {
    if (quiz.index + 1 >= quiz.questions.length) {
      finishPlotQuiz();
      return;
    }
    quiz.index += 1;
    quiz.answered = false;
    quiz.picked = null;
    quiz.typedIndices = [];
    render();
    if (quiz.questions[quiz.index].type !== 'listen') speak(quiz.questions[quiz.index].item.word);
  }

  function renderTutorialBox() {
    if (tutorialStep < 0) return [];
    const total = TUTORIAL_STEPS.length;
    const isLast = tutorialStep === total - 1;
    return [
      el('div', { class: 'card garden-tutorial', role: 'region', 'aria-label': '果園新手教學' },
        el('div', { class: 'tutorial-head' },
          el('strong', {}, `🌟 果園小幫手（${tutorialStep + 1} / ${total}）`),
          el('button', { class: 'btn small ghost', onclick: closeTutorial, 'aria-label': '關閉教學' }, '✕'),
        ),
        el('p', { class: 'tutorial-text' }, TUTORIAL_STEPS[tutorialStep]),
        el('div', { class: 'options' },
          ...(tutorialStep > 0 ? [el('button', { class: 'btn small ghost', onclick: () => { tutorialStep -= 1; render(); } }, '上一步')] : []),
          el('button', {
            class: 'btn small',
            onclick: () => {
              if (isLast) closeTutorial();
              else { tutorialStep += 1; render(); }
            },
          }, isLast ? '開始種果園！' : '下一步'),
        ),
      ),
    ];
  }

  function renderMap() {
    const today = localDate();
    let garden = loadProgress().garden;
    const orchard = currentOrchard(garden);

    // Functional helper "收成蛋糕" auto-harvests ripe fruits when entering the orchard.
    if (garden.turtles.includes('util-harvest')) {
      const autoCount = harvestAll(orchard, true);
      if (autoCount > 0) {
        const helperName = shopPetName(SHOP_TURTLES[2], selectedMascot().character.id);
        notice = `🎂 ${helperName}幫你自動收成了 ${autoCount} 顆字彙果！`;
        garden = loadProgress().garden;
      }
    }

    const theme = GARDEN_THEMES.find((t) => t.id === garden.theme) ?? GARDEN_THEMES[0];
    let seededCount = 0;
    let masteredCount = 0;
    let duePlots = 0;
    let ripeFruits = 0;

    for (const pl of orchard.plots) {
      const st = garden.plots[pl.id];
      if (st) {
        seededCount += pl.words.length;
        const status = plotStatus(st, today);
        if (status.kind === 'mastered') masteredCount += pl.words.length;
        else if (status.kind === 'due') duePlots += 1;
        ripeFruits += fruitYield(status.kind, pl.id, garden.harvestedOn, today);
      }
    }

    const canClaimSeeds = garden.lastSeedClaim !== today;
    const bannerStyle = `background: ${theme.bg}; border-color: ${theme.border};${theme.dark ? ' color: #fff;' : ''}`;
    return [
      el('div', { class: 'garden-topbar' },
        el('h1', {}, '單字果園'),
        el('div', { class: 'options' },
          el('span', { class: 'chip', 'data-testid': 'garden-fruits' }, `${theme.fruit} ${garden.fruits}`),
          el('span', { class: 'chip', 'data-testid': 'garden-seeds' }, `🌰 ${garden.seeds}`),
          el('button', { class: 'btn small ghost icon-btn', 'aria-label': '查看果園教學', onclick: () => { tutorialStep = 0; render(); } }, 'ⓘ'),
        ),
      ),
      ...renderTutorialBox(),
      ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      el('div', { class: 'card garden-barn', 'aria-label': '果園穀倉' },
        orchardBannerElement(),
        el('div', { class: 'options' },
          el('button', { class: 'btn small', onclick: () => { view = 'orchards'; notice = ''; render(); } }, `🏡 ${orchard.name}（切換）`),
          el('button', { class: 'btn small ghost', onclick: () => { view = 'shop'; notice = ''; render(); } }, `🐾 寵物商店（${garden.turtles.length}）`),
          ...(onOpenWeekly ? [el('button', { class: 'btn small ghost', onclick: onOpenWeekly }, '🔤 字庫')] : []),
          el('button', { class: 'btn small ghost', onclick: () => { showThemes = !showThemes; render(); } }, '🎨 主題'),
        ),
        el('div', { class: 'options' },
          canClaimSeeds
            ? el('button', { class: 'btn small', onclick: claimDailySeeds }, `🪽 領每日種子 +${DAILY_SEEDS + (garden.turtles.includes('util-seed') ? 5 : 0)}`)
            : el('span', { class: 'chip' }, '✅ 今日種子已領'),
          ...(ripeFruits > 0 ? [el('button', { class: 'btn small', onclick: () => { harvestAll(orchard); render(); } }, `${theme.fruit} 收成字彙果 +${ripeFruits}`)] : []),
        ),
      ),
      ...(showThemes
        ? [el('div', { class: 'options' },
            ...GARDEN_THEMES.map((t) =>
              el('button', {
                class: t.id === theme.id ? 'btn small' : 'btn small ghost',
                'aria-pressed': String(t.id === theme.id),
                onclick: () => setTheme(t.id),
              }, t.name),
            ),
          )]
        : []),
      el('div', { class: 'card garden-banner', style: bannerStyle },
        mascotElement(selectedMascot()),
        el('div', { class: 'options' },
          el('span', { class: 'chip' }, `🌱 播種 ${seededCount} 字`),
          el('span', { class: 'chip' }, `${theme.fruit} 長春 ${masteredCount} 字`),
          el('span', { class: 'chip' }, `💧 待澆水 ${duePlots} 塊`),
        ),
      ),
      el('div', { class: 'garden-grid' },
        ...orchard.plots.map((pl) => {
          const st = plotStatus(garden.plots[pl.id], today);
          const ripe = fruitYield(st.kind, pl.id, garden.harvestedOn, today);
          const icon = st.kind === 'empty' ? '🟫' : st.kind === 'mastered' ? theme.fruit : st.kind === 'due' ? '💧' : ripe > 0 ? theme.fruit : '🌿';
          return el('button', {
            class: `card plot-tile plot-${st.kind}`,
            'data-testid': pl.id,
            onclick: () => {
              activePlot = pl;
              notice = '';
              if (garden.plots[pl.id]) {
                startPlotQuiz(pl, false);
              } else {
                view = 'seed';
                render();
              }
            },
          },
          el('span', { class: 'plot-icon' }, icon),
          el('strong', {}, pl.label),
          el('span', { class: 'plot-status' }, st.text),
          ...(ripe > 0 ? [el('span', { class: 'plot-fruit-badge' }, `+${ripe}${theme.fruit}`)] : []),
          );
        }),
      ),
    ];
  }

  function renderOrchards() {
    const garden = loadProgress().garden;
    const previewPanel = previewOrchard
      ? [el('div', { class: 'card preview-modal', role: 'dialog', 'aria-label': `${previewOrchard.name} 試看單字` },
          el('h2', {}, `${previewOrchard.name} · 試看單字`),
          el('ul', { class: 'preview-word-list' }, ...previewOrchard.words.slice(0, 12).map((w) => el('li', {}, `${w.word}（${w.chinese}）`))),
          el('button', { class: 'btn small', onclick: () => { previewOrchard = null; render(); } }, '知道了'),
        )]
      : [];
    const resetConfirm = confirmResetOrchard
      ? [el('div', { class: 'card confirm', role: 'alertdialog' },
          el('p', {}, `確定要重置「${confirmResetOrchard.name}」的播種與澆水進度嗎？`),
          el('div', { class: 'options' },
            el('button', { class: 'btn small', onclick: () => resetOrchard(confirmResetOrchard) }, '確定重置'),
            el('button', { class: 'btn small ghost', onclick: () => { confirmResetOrchard = null; render(); } }, '取消'),
          ),
        )]
      : [];

    return [
      el('h1', {}, '切換果園'),
      ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ...previewPanel,
      ...resetConfirm,
      ...ORCHARDS.map((o) => {
        const seeded = o.plots.filter((pl) => Boolean(garden.plots[pl.id])).length;
        const pct = o.plots.length ? Math.round((seeded / o.plots.length) * 100) : 0;
        const active = o.id === garden.orchardId;
        return el('div', { class: active ? 'card orchard-card active' : 'card orchard-card', 'data-testid': `orchard-${o.id}` },
          el('div', { class: 'orchard-card-head' },
            el('strong', {}, `${o.icon} ${o.name}`),
            el('span', { class: 'chip' }, `${o.words.length} 字 · ${o.tag}`),
          ),
          el('div', { class: 'orchard-bar' }, el('div', { class: 'orchard-bar-fill', style: `width: ${pct}%` })),
          el('p', { class: 'translation' }, `已播種 ${seeded} / ${o.plots.length} 塊地`),
          el('div', { class: 'options' },
            el('button', { class: 'btn small ghost', onclick: () => { confirmResetOrchard = o; previewOrchard = null; render(); } }, '重置'),
            el('button', { class: 'btn small ghost', onclick: () => { previewOrchard = o; confirmResetOrchard = null; render(); } }, '試看'),
            active
              ? el('button', { class: 'btn small ghost', disabled: '' }, '我在這裡')
              : el('button', { class: 'btn small', onclick: () => switchOrchard(o.id) }, 'GO'),
          ),
        );
      }),
      el('button', { class: 'btn big', onclick: () => { view = 'map'; previewOrchard = null; confirmResetOrchard = null; render(); } }, '回果園'),
    ];
  }

  function renderShop() {
    const today = localDate();
    const garden = loadProgress().garden;
    const chosenChar = selectedMascot().character;
    const theme = GARDEN_THEMES.find((t) => t.id === garden.theme) ?? GARDEN_THEMES[0];
    return [
      el('div', { class: 'shop-head' },
        el('h1', {}, `🐾 ${chosenChar.name}寵物商店`),
        el('p', { class: 'chip', 'data-testid': 'shop-fruits' }, `我的字彙果：${theme.fruit} ${garden.fruits}`),
        ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ),
      ...SHOP_TURTLES.map((t) => {
        const helperName = shopPetName(t, chosenChar.id);
        const owned = garden.turtles.includes(t.id);
        const playedToday = garden.lastGameDate[t.id] === today;
        const canBuy = !owned && garden.fruits >= t.cost;
        let action;
        if (!owned) {
          action = el('button', { class: 'btn small', ...(canBuy ? {} : { disabled: '' }), onclick: () => buyTurtle(t) }, `購買（${t.cost} ${theme.fruit}）`);
        } else if (t.kind === 'game') {
          action = playedToday
            ? el('span', { class: 'chip' }, '✅ 今天玩過囉')
            : el('button', { class: 'btn small', onclick: () => startTurtleGame(t) }, '🎮 玩遊戲贏字彙果');
        } else {
          action = el('span', { class: 'chip' }, '✨ 默默工作中');
        }
        return el('div', { class: 'card shop-turtle-card', 'data-testid': `turtle-${t.id}` },
          shopPetElement(t.id, chosenChar.id, helperName),
          el('div', { class: 'shop-turtle-info' },
            el('strong', {}, helperName),
            el('p', { class: 'translation' }, t.desc),
            action,
          ),
        );
      }),
      el('button', { class: 'btn big', onclick: () => { view = 'map'; notice = ''; render(); } }, '回果園'),
    ];
  }

  function renderTurtleGame() {
    const chosenChar = selectedMascot().character;
    const helperName = shopPetName(activeTurtle, chosenChar.id);
    const q = turtleGame.questions[turtleGame.index];
    const isLast = turtleGame.index + 1 >= turtleGame.questions.length;
    const nextStep = () => {
      if (isLast) finishTurtleGame();
      else {
        turtleGame.index += 1;
        turtleGame.answered = false;
        render();
        if (turtleGame.questions[turtleGame.index].type !== 'listen') speak(turtleGame.questions[turtleGame.index].item.word);
      }
    };
    const choices = q.choices.map((opt) =>
      el('button', {
        class: turtleGame.answered && opt.word === q.item.word ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
        ...(turtleGame.answered ? { disabled: '' } : {}),
        onclick: () => {
          turtleGame.answered = true;
          if (opt.word === q.item.word) turtleGame.correct += 1;
          render();
        },
      }, opt.word),
    );
    return [
      el('h1', {}, `🎮 ${helperName}小遊戲`),
      el('div', { class: 'card weekly-quiz-card' },
        shopPetElement(activeTurtle.id, chosenChar.id, helperName),
        el('span', { class: 'chip' }, `第 ${turtleGame.index + 1} / ${turtleGame.questions.length} 題`),
        el('p', { class: 'weekly-word' }, q.item.chinese),
        el('button', { class: 'btn small', onclick: () => speak(q.item.word) }, '🔊 聽發音'),
        el('div', { class: 'options' }, ...choices),
        ...(turtleGame.answered
          ? [
              el('p', { class: 'feedback', role: 'status' }, `答案：${q.item.word}（${q.item.chinese}）`),
              el('button', { class: 'btn big', onclick: nextStep }, isLast ? '領取字彙果' : '下一題'),
            ]
          : []),
      ),
    ];
  }

  function renderTurtleDone() {
    const chosenChar = selectedMascot().character;
    const helperName = shopPetName(activeTurtle, chosenChar.id);
    const theme = GARDEN_THEMES.find((t) => t.id === loadProgress().garden.theme) ?? GARDEN_THEMES[0];
    return [
      el('div', { class: 'card weekly-quiz-setup' },
        el('h1', {}, '🎉 小遊戲完成！'),
        shopPetElement(activeTurtle.id, chosenChar.id, helperName),
        el('p', { class: 'chip' }, `答對 ${turtleGame.correct} / ${turtleGame.questions.length} 題`),
        el('p', { class: 'reward' }, `贏得 ${theme.fruit} ${turtleGame.earned} 顆字彙果`),
        el('button', { class: 'btn big', onclick: () => { view = 'shop'; render(); } }, '回寵物商店'),
      ),
    ];
  }

  function renderSeed() {
    const garden = loadProgress().garden;
    const enoughSeeds = garden.seeds >= SEED_COST;
    return [
      el('h1', {}, `${activePlot.label} · 播種學新字`),
      el('p', {}, `先聽一聽這 ${activePlot.words.length} 個單字，準備好了就花 🌰 ${SEED_COST} 顆種子開始第一次澆水！`),
      ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ...activePlot.words.map((item) =>
        el('div', { class: 'card weekly-word-card' },
          el('div', { class: 'weekly-word-head' },
            el('div', {},
              el('h3', { class: 'weekly-word' }, item.word),
              el('p', { class: 'translation' }, item.chinese),
            ),
            el('div', { class: 'options' },
              el('button', { class: 'btn small', onclick: () => speak(item.word) }, '聽一聽'),
              el('button', { class: 'btn small ghost', onclick: () => speak(item.word, { slow: true }) }, '慢慢聽'),
            ),
          ),
        ),
      ),
      el('div', { class: 'options' },
        el('button', { class: 'btn big', ...(enoughSeeds ? {} : { disabled: '' }), onclick: () => startPlotQuiz(activePlot, true) }, enoughSeeds ? '完成播種，開始澆水' : `種子不足（目前 ${garden.seeds} / ${SEED_COST}）`),
        el('button', { class: 'btn small ghost', onclick: () => { view = 'map'; render(); } }, '回果園'),
      ),
    ];
  }

  function renderQuiz() {
    const q = quiz.questions[quiz.index];
    const isLast = quiz.index + 1 >= quiz.questions.length;
    const markUnsure = () => {
      if (quiz.answered) return;
      quiz.answered = true;
      quiz.picked = '__unsure__';
      recordMistake(q.item.word);
      render();
    };
    const body = [];
    if (q.type === 'choice') {
      body.push(el('p', {}, '聽聽看，這是哪一個單字？'));
      body.push(el('div', { class: 'options' },
        ...q.choices.map((opt) =>
          el('button', {
            class: quiz.answered && opt.word === q.item.word ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
            ...(quiz.answered ? { disabled: '' } : {}),
            onclick: () => {
              quiz.answered = true;
              quiz.picked = opt.word;
              if (opt.word === q.item.word) quiz.correct += 1;
              else recordMistake(q.item.word);
              render();
            },
          }, opt.word),
        ),
      ));
    } else if (q.type === 'listen') {
      const labels = ['A', 'B', 'C'];
      body.push(el('p', { class: 'weekly-word' }, q.item.chinese));
      body.push(el('div', { class: 'options' }, ...q.choices.map((opt, idx) => el('button', { class: 'btn small ghost', onclick: () => speak(opt.word) }, `🔊 聽音 ${labels[idx]}`))));
      body.push(el('div', { class: 'options' },
        ...q.choices.map((opt, idx) =>
          el('button', {
            class: quiz.answered && opt.word === q.item.word ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
            ...(quiz.answered ? { disabled: '' } : {}),
            onclick: () => {
              quiz.answered = true;
              quiz.picked = opt.word;
              if (opt.word === q.item.word) quiz.correct += 1;
              else recordMistake(q.item.word);
              render();
            },
          }, `${labels[idx]}${quiz.answered ? ` · ${opt.word}` : ''}`),
        ),
      ));
    } else {
      const typed = quiz.typedIndices.map((i) => q.tiles[i]);
      body.push(el('p', {}, `聽發音，拼出「${q.item.chinese}」：`));
      body.push(el('p', { class: 'slots' }, [...q.item.word].map((_, i) => typed[i] ?? '_').join(' ')));
      body.push(el('div', { class: 'options quiz-tiles' },
        ...q.tiles.map((ch, idx) =>
          el('button', {
            class: 'btn small ghost',
            ...(quiz.answered || quiz.typedIndices.includes(idx) ? { disabled: '' } : {}),
            onclick: () => {
              quiz.typedIndices.push(idx);
              if (quiz.typedIndices.length === q.item.word.length) {
                quiz.answered = true;
                const attempt = quiz.typedIndices.map((i) => q.tiles[i]).join('');
                if (attempt.toLowerCase() === q.item.word.toLowerCase()) quiz.correct += 1;
                else recordMistake(q.item.word);
              }
              render();
            },
          }, ch),
        ),
      ));
    }

    if (quiz.answered) {
      body.push(el('p', { class: 'feedback', role: 'status' }, `答案：${q.item.word}（${q.item.chinese}）`));
      body.push(el('button', { class: 'btn big', onclick: advancePlotQuiz }, isLast ? '看結果' : '下一題'));
    } else {
      body.push(el('button', { class: 'btn small ghost', onclick: markUnsure }, '我不確定'));
    }

    return [
      el('h1', {}, activePlot.label),
      el('div', { class: 'card weekly-quiz-card' },
        el('span', { class: 'chip' }, `第 ${quiz.index + 1} / ${quiz.questions.length} 題`),
        ...(q.type === 'listen' ? [] : [el('div', { class: 'options' }, el('button', { class: 'btn small', onclick: () => speak(q.item.word) }, '聽一聽'), el('button', { class: 'btn small ghost', onclick: () => speak(q.item.word, { slow: true }) }, '慢慢聽'))]),
        ...body,
      ),
    ];
  }

  function renderDone() {
    const dots = el('div', { class: 'dots' },
      ...Array.from({ length: 6 }, (_, i) => el('span', { class: i < result.stage ? 'dot done' : 'dot' })),
    );
    const nextText = result.daysUntilNext ? `下次再來澆水：${result.daysUntilNext} 天` : '已變成常春！';
    const leftCount = Math.max(0, 6 - result.stage);
    return [
      el('div', { class: 'card weekly-quiz-setup' },
        el('h1', {}, '💧 澆水完成'),
        dots,
        el('p', { class: 'chip' }, `正確率：${result.accuracy}%`),
        el('p', { class: 'reward' }, `獲得 ⭐ ${result.reward.earned} 顆星星`),
        el('p', {}, nextText),
        ...(leftCount > 0 ? [el('p', {}, `變長春需要再：${leftCount} 次澆水`)] : []),
        mascotElement(selectedMascot()),
        el('div', { class: 'options' },
          el('button', { class: 'btn big', onclick: () => { view = 'map'; render(); } }, '回果園'),
          ...(onOpenMascot ? [el('button', { class: 'btn small ghost', onclick: onOpenMascot }, '去裝飾寵物')] : []),
        ),
      ),
    ];
  }

  function render() {
    const views = {
      map: renderMap,
      seed: renderSeed,
      quiz: renderQuiz,
      done: renderDone,
      orchards: renderOrchards,
      shop: renderShop,
      'turtle-game': renderTurtleGame,
      'turtle-done': renderTurtleDone,
    };
    root.replaceChildren(...(views[view] ?? renderMap)());
  }

  render();
  return root;
}
