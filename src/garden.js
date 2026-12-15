import { WEEKLY_VOCAB } from '../data/weekly-vocab.js';
import { ALL_WORDS, buildQuestions, recordDailyQuiz, recordMistake } from './weekly-vocab.js';
import { awardWeeklyQuizStars, selectedMascot } from './rewards.js';
import { loadProgress, updateProgress } from './store.js';
import { addDays, daysBetween, localDate } from './dates.js';
import { chestElement, gardenSceneElement, giftBoxElement, mascotElement, orchardBannerElement, shopPetElement } from './art.js';
import { isZhAudioEnabled, speak, speakZh } from './speech.js';
import { el } from './dom.js';

export const GARDEN_THEMES = [
  { id: 'apple', name: '🍎 蘋果果園', fruit: '🍎', emptyIcon: '🟫', growIcon: '🌿', plotName: '果田', unit: '塊', bg: '#e9f7df', border: '#8ce99a' },
  { id: 'sakura', name: '🌸 櫻花花園', fruit: '🍓', emptyIcon: '🪴', growIcon: '🌸', plotName: '花圃', unit: '座', bg: '#ffe6f0', border: '#ff9ebb' },
  { id: 'candy', name: '🍬 糖果樂園', fruit: '🍭', emptyIcon: '🎁', growIcon: '🍬', plotName: '糖果屋', unit: '間', bg: '#f3e5ff', border: '#d0bfff' },
  { id: 'ocean', name: '🌊 海底珊瑚園', fruit: '🐚', emptyIcon: '🫧', growIcon: '🪸', plotName: '珊瑚礁', unit: '座', bg: '#dff7ff', border: '#74c0fc' },
  { id: 'space', name: '🚀 太空星際站', fruit: '⭐', emptyIcon: '🌑', growIcon: '🪐', plotName: '星球', unit: '顆', bg: '#1e2a5e', border: '#748ffc', dark: true },
];

function plotLabel(plot, theme) {
  return `${theme.plotName} ${plot.number}`;
}

export const SEED_COST = 10;
export const DAILY_SEEDS = 10;
export const FEED_COST = 1;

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

// Kid-friendly daily slang & idiom pools for the game pets.
const SLANG_POOL = [
  { word: 'cool', chinese: '超酷的', choices: ['超酷的', '很冷的', '睡覺'], example: 'Your new bike is so cool!', trans: '你的新腳踏車超酷的！' },
  { word: 'awesome', chinese: '超棒的', choices: ['超棒的', '生氣', '忘記'], example: 'You did an awesome job today!', trans: '你今天做得超棒的！' },
  { word: 'yummy', chinese: '好好吃', choices: ['好好吃', '好大聲', '好遠'], example: 'This ice cream is so yummy!', trans: '這個冰淇淋好好吃！' },
  { word: 'oops', chinese: '哎呀', choices: ['哎呀', '早安', '謝謝'], example: 'Oops! I dropped my pencil.', trans: '哎呀！我的鉛筆掉了。' },
  { word: 'high five', chinese: '擊掌', choices: ['擊掌', '跑步', '唱歌'], example: 'We won! Give me a high five!', trans: '我們贏了！跟我擊掌！' },
];

const IDIOM_POOL = [
  { word: 'piece of cake', chinese: '小菜一碟（很簡單）', choices: ['小菜一碟（很簡單）', '吃蛋糕比賽', '切水果'], example: 'This English quiz is a piece of cake!', trans: '這個英文小考簡直小菜一碟！' },
  { word: 'wake up', chinese: '起床／醒來', choices: ['起床／醒來', '去睡覺', '吃午餐'], example: 'I wake up at seven every morning.', trans: '我每天早上七點起床。' },
  { word: 'look out', chinese: '小心', choices: ['小心', '看電視', '出去玩'], example: 'Look out! A bike is coming.', trans: '小心！有腳踏車過來了。' },
  { word: 'good job', chinese: '做得好', choices: ['做得好', '找工作', '去上學'], example: 'Good job on your homework!', trans: '你的作業寫得很好！' },
  { word: 'see you', chinese: '再見', choices: ['再見', '看見你', '歡迎光臨'], example: 'See you tomorrow at school!', trans: '明天學校見！' },
];

export const SHOP_TURTLES = [
  // Game pets (6)
  { id: 'game-rps', kind: 'game', mode: 'rps', prefix: '猜拳', cost: 3, desc: '我每天跟你玩猜拳，贏了可以開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  { id: 'game-slang', kind: 'game', mode: 'slang', prefix: '流行語', cost: 3, desc: '我每天教你一個趣味英文流行語，答對可開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  { id: 'game-idiom', kind: 'game', mode: 'idiom', prefix: '片語', cost: 4, desc: '我每天教你一個生活常用片語，答對可開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  { id: 'game-alpha', kind: 'game', mode: 'spell', prefix: '拼字', cost: 3, desc: '我每天考你一題聽音拼字，答對可開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  { id: 'game-memory', kind: 'game', mode: 'choice', prefix: '聽音', cost: 5, desc: '我每天考你一題聽音辨字，答對可開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  { id: 'game-sentence', kind: 'game', mode: 'sentence', prefix: '例句', cost: 6, desc: '我每天考你一題例句填空，答對可開寶箱拿字彙果、⭐ 星星或 🌰 種子！' },
  // Functional pets (6)
  { id: 'util-farmer', kind: 'util', prefix: '農夫', cost: 4, desc: '我讓你一鍵大範圍收成所有地塊字彙果！' },
  { id: 'util-fertilizer', kind: 'util', prefix: '肥料', cost: 5, desc: '我幫你每次收成字彙果都額外 +2 顆！' },
  { id: 'util-mama', kind: 'util', prefix: '媽媽', cost: 6, desc: '我幫你維持所有寵物的吃飽狀態，不用花字彙果餵食！' },
  { id: 'util-time', kind: 'util', prefix: '時間', cost: 8, desc: '我幫你把每塊地塊長出的字彙果變成 2 倍！' },
  { id: 'util-harvest', kind: 'util', prefix: '神寵', cost: 4, desc: '我幫你自動收成所有成熟的字彙果！' },
  { id: 'util-seed', kind: 'util', prefix: '畢業', cost: 10, desc: '象徵你的果園里程碑，每天領種子再多送 +10 顆！' },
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
  '收成的字彙果可以去紅白穀倉的「🏪 寵物商店」買遊戲型寵物（吃飽玩活動＋開寶箱）和功能型寵物（幫你維護果園）喔！',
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

function fruitYield(kind, plotId, garden, today) {
  if (garden.harvestedOn[plotId] === today) return 0;
  let base = kind === 'mastered' ? 2 : kind === 'growing' ? 1 : 0;
  if (base === 0) return 0;
  if (garden.turtles.includes('util-time')) base *= 2;
  return base;
}

function computeStreak(checkIns, today) {
  if (!checkIns.length) return 0;
  const set = new Set(checkIns);
  let cursor = set.has(today) ? today : addDays(today, -1);
  if (!set.has(cursor)) return 0;
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function zhAudioBtn(text, label = '🔊 聽說明', mini = false) {
  if (!text || !isZhAudioEnabled()) return '';
  return el('button', {
    class: mini ? 'btn small ghost zh-tts-btn zh-mini-btn' : 'btn small ghost zh-tts-btn',
    'data-testid': 'zh-tts-btn',
    onclick: () => speakZh(text),
  }, label);
}

export function createGardenScreen({ onOpenMascot, onOpenWeekly } = {}) {
  const root = el('section', { class: 'garden' });
  let activePlot = null;
  // 'map' | 'seed' | 'quiz' | 'done' | 'orchards' | 'shop' | 'stats' | 'activity' | 'chest'
  let view = 'map';
  let quiz = null;
  let result = null;
  let previewOrchard = null;
  let confirmResetOrchard = null;
  let showThemes = true;
  let expandPlotWords = false;
  let tutorialStep = loadProgress().garden.tutorialSeen ? -1 : 0;
  let activeHelper = null;
  let activity = null;
  let chest = null;
  let notice = '';

  function ensureGarden(p) {
    if (!p.garden || typeof p.garden !== 'object') {
      p.garden = { theme: 'apple', orchardId: 'all', seeds: 50, lastSeedClaim: null, fruits: 0, harvestedOn: {}, turtles: [], fedOn: {}, lastGameDate: {}, checkIns: [], bestStreak: 0, tutorialSeen: false, plots: {} };
    }
    if (!p.garden.plots || typeof p.garden.plots !== 'object') p.garden.plots = {};
    if (!p.garden.harvestedOn || typeof p.garden.harvestedOn !== 'object') p.garden.harvestedOn = {};
    if (!Array.isArray(p.garden.turtles)) p.garden.turtles = [];
    if (!p.garden.fedOn || typeof p.garden.fedOn !== 'object') p.garden.fedOn = {};
    if (!p.garden.lastGameDate || typeof p.garden.lastGameDate !== 'object') p.garden.lastGameDate = {};
    if (!Array.isArray(p.garden.checkIns)) p.garden.checkIns = [];
    if (!Number.isInteger(p.garden.bestStreak)) p.garden.bestStreak = 0;
    return p.garden;
  }

  function recordCheckIn(g, today) {
    if (!g.checkIns.includes(today)) g.checkIns.push(today);
    g.checkIns.sort();
    const cur = computeStreak(g.checkIns, today);
    if (cur > g.bestStreak) g.bestStreak = cur;
  }

  function currentOrchard(garden) {
    return ORCHARDS.find((o) => o.id === garden.orchardId) ?? ORCHARDS[0];
  }

  function isFed(garden, helperId, today) {
    return garden.turtles.includes('util-mama') || garden.fedOn[helperId] === today;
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
      const bonus = g.turtles.includes('util-seed') ? 10 : 0;
      gained = DAILY_SEEDS + bonus;
      g.seeds += gained;
      g.lastSeedClaim = today;
      recordCheckIn(g, today);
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
        const y = fruitYield(st.kind, pl.id, g, today);
        if (y > 0) {
          total += y;
          g.harvestedOn[pl.id] = today;
        }
      }
      if (total > 0 && g.turtles.includes('util-fertilizer')) total += 2;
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

  function buyHelper(helper) {
    const today = localDate();
    let bought = false;
    updateProgress((p) => {
      const g = ensureGarden(p);
      if (g.turtles.includes(helper.id) || g.fruits < helper.cost) return;
      g.fruits -= helper.cost;
      g.turtles.push(helper.id);
      if (helper.kind === 'game') g.fedOn[helper.id] = today; // starts full on day of adoption
      bought = true;
    });
    if (bought) notice = `🎉 歡迎「${shopPetName(helper, selectedMascot().character.id)}」加入你的果園！`;
    render();
  }

  function feedHelper(helper) {
    const today = localDate();
    let fed = false;
    updateProgress((p) => {
      const g = ensureGarden(p);
      if (g.fruits < FEED_COST) return;
      g.fruits -= FEED_COST;
      g.fedOn[helper.id] = today;
      fed = true;
    });
    if (fed) notice = `🍽️ ${shopPetName(helper, selectedMascot().character.id)}吃飽了！可以開始今天的活動囉～`;
    render();
  }

  function openTreasureChest() {
    const fruitBonus = [2, 5, 10][Math.floor(Math.random() * 3)];
    chest = {
      prizes: shuffle([
        { kind: 'fruits', amount: fruitBonus },
        { kind: 'stars', amount: 5 },
        { kind: 'seeds', amount: 20 },
      ]),
      picked: null,
    };
    view = 'chest';
    render();
  }

  function pickChest(index) {
    if (chest.picked !== null) return;
    chest.picked = index;
    const prize = chest.prizes[index];
    const today = localDate();
    updateProgress((p) => {
      const g = ensureGarden(p);
      if (prize.kind === 'fruits') g.fruits += prize.amount;
      if (prize.kind === 'seeds') g.seeds += prize.amount;
      if (activeHelper) g.lastGameDate[activeHelper.id] = today;
      recordCheckIn(g, today);
    });
    if (prize.kind === 'stars') awardWeeklyQuizStars(prize.amount);
    render();
  }

  function prizeText(prize, theme, short = false) {
    if (prize.kind === 'stars') return short ? `⭐ +${prize.amount}` : `⭐ ${prize.amount} 顆星星`;
    if (prize.kind === 'seeds') return short ? `🌰 +${prize.amount}` : `🌰 ${prize.amount} 顆種子`;
    return short ? `${theme.fruit} +${prize.amount}` : `${theme.fruit} ${prize.amount} 顆字彙果`;
  }

  function startActivity(helper) {
    activeHelper = helper;
    if (helper.mode === 'rps') {
      activity = { mode: 'rps', player: null, bot: null, outcome: null };
    } else if (helper.mode === 'slang' || helper.mode === 'idiom') {
      const pool = helper.mode === 'slang' ? SLANG_POOL : IDIOM_POOL;
      const item = pool[Math.floor(Math.random() * pool.length)];
      activity = { mode: helper.mode, item, choices: shuffle(item.choices), picked: null, correct: false };
      speak(item.word);
    } else if (helper.mode === 'sentence') {
      const withEx = ALL_WORDS.filter((w) => w.example1 && w.example1.toLowerCase().includes(w.word.toLowerCase()));
      const item = withEx[Math.floor(Math.random() * withEx.length)] ?? ALL_WORDS[0];
      const distractors = shuffle(ALL_WORDS.filter((w) => w.word !== item.word)).slice(0, 2);
      const blanked = item.example1.replace(new RegExp(item.word, 'i'), '_____');
      activity = { mode: 'sentence', item, blanked, choices: shuffle([item, ...distractors]), picked: null, correct: false };
      speak(item.example1);
    } else {
      const qType = helper.mode === 'spell' ? 'spell' : 'choice';
      const [q] = buildQuestions(1, qType, ALL_WORDS);
      activity = { mode: qType, q, typedIndices: [], picked: null, correct: false };
      speak(q.item.word);
    }
    view = 'activity';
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
      const interval = nextStage < 6 ? WATER_INTERVALS[nextStage - 1] : null;
      const nextDue = interval ? addDays(today, interval) : null;
      daysUntilNext = interval;
      g.plots[activePlot.id] = { stage: nextStage, due: nextDue };
      recordCheckIn(g, today);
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
          zhAudioBtn(TUTORIAL_STEPS[tutorialStep], '🔊 念給我聽'),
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

    if (garden.turtles.includes('util-harvest')) {
      const autoCount = harvestAll(orchard, true);
      if (autoCount > 0) {
        const helperName = shopPetName(SHOP_TURTLES.find((t) => t.id === 'util-harvest'), selectedMascot().character.id);
        notice = `✨ ${helperName}幫你自動收成了 ${autoCount} 顆字彙果！`;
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
        ripeFruits += fruitYield(status.kind, pl.id, garden, today);
      }
    }

    const canClaimSeeds = garden.lastSeedClaim !== today;
    const seedBonus = garden.turtles.includes('util-seed') ? 10 : 0;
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
          el('button', { class: 'btn small ghost', onclick: () => { view = 'stats'; notice = ''; render(); } }, '📅 打卡統計'),
          ...(onOpenWeekly ? [el('button', { class: 'btn small ghost', onclick: onOpenWeekly }, '🔤 字庫')] : []),
          el('button', { class: 'btn small ghost', onclick: () => { showThemes = !showThemes; render(); } }, '🎨 主題'),
        ),
        el('div', { class: 'options' },
          canClaimSeeds
            ? el('button', { class: 'btn small', onclick: claimDailySeeds }, `🪽 領每日種子 +${DAILY_SEEDS + seedBonus}`)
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
        gardenSceneElement(theme.id),
        mascotElement(selectedMascot()),
        el('div', { class: 'options' },
          el('span', { class: 'chip' }, `🌱 播種 ${seededCount} 字`),
          el('span', { class: 'chip' }, `${theme.fruit} 長春 ${masteredCount} 字`),
          el('span', { class: 'chip' }, `💧 待澆水 ${duePlots} ${theme.unit}`),
        ),
      ),
      el('div', { class: 'options' },
        el('button', {
          class: expandPlotWords ? 'btn small' : 'btn small ghost',
          'aria-pressed': String(expandPlotWords),
          onclick: () => { expandPlotWords = !expandPlotWords; render(); },
        }, expandPlotWords ? '📋 收合單字清單' : '📋 展開全部單字'),
      ),
      el('div', { class: expandPlotWords ? 'garden-grid expanded' : 'garden-grid' },
        ...orchard.plots.map((pl) => {
          const st = plotStatus(garden.plots[pl.id], today);
          const ripe = fruitYield(st.kind, pl.id, garden, today);
          const icon = st.kind === 'empty' ? theme.emptyIcon : st.kind === 'mastered' ? theme.fruit : st.kind === 'due' ? '💧' : ripe > 0 ? theme.fruit : theme.growIcon;
          const previewText = pl.words.slice(0, 3).map((w) => w.word).join(' · ') + (pl.words.length > 3 ? '…' : '');
          const fullTitle = pl.words.map((w) => `${w.word}（${w.chinese}）`).join('、');
          return el('button', {
            class: `card plot-tile plot-${st.kind}`,
            'data-testid': pl.id,
            title: fullTitle,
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
          el('strong', {}, plotLabel(pl, theme)),
          el('span', { class: 'plot-status' }, st.text),
          expandPlotWords
            ? el('div', { class: 'plot-word-tags' }, ...pl.words.map((w) => el('span', { class: 'plot-word-tag' }, `${w.word} ${w.chinese}`)))
            : el('span', { class: 'plot-preview' }, previewText),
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

    const renderGroup = (title, items) => [
      el('div', { class: 'shop-section-pill' }, title),
      ...items.map((t) => {
        const helperName = shopPetName(t, chosenChar.id);
        const owned = garden.turtles.includes(t.id);
        const playedToday = garden.lastGameDate[t.id] === today;
        const fedToday = isFed(garden, t.id, today);
        const canBuy = !owned && garden.fruits >= t.cost;
        const controls = [];
        if (!owned) {
          controls.push(el('button', { class: 'btn small', ...(canBuy ? {} : { disabled: '' }), onclick: () => buyHelper(t) }, `購買（${t.cost} ${theme.fruit}）`));
        } else if (t.kind === 'game') {
          controls.push(el('span', { class: 'chip' }, fedToday ? '飽食：24/24' : '飽食：0/24'));
          if (!fedToday) {
            controls.push(el('button', { class: 'btn small ghost', ...(garden.fruits >= FEED_COST ? {} : { disabled: '' }), onclick: () => feedHelper(t) }, `餵食（${FEED_COST} ${theme.fruit}）`));
          }
          if (playedToday) {
            controls.push(el('span', { class: 'chip' }, '✅ 今天玩過囉'));
          } else {
            controls.push(el('button', { class: 'btn small', ...(fedToday ? {} : { disabled: '' }), onclick: () => startActivity(t) }, '🎮 活動'));
          }
        } else {
          controls.push(el('span', { class: 'chip' }, '✓ 已購買 · 工作中'));
        }
        controls.push(zhAudioBtn(`${helperName}，${t.desc}`, '🔊 聽介紹'));
        return el('div', { class: 'card shop-turtle-card', 'data-testid': `turtle-${t.id}` },
          shopPetElement(t.id, chosenChar.id, helperName),
          el('div', { class: 'shop-turtle-info' },
            el('strong', {}, helperName),
            el('p', { class: 'translation' }, t.desc),
            el('div', { class: 'options' }, ...controls),
          ),
        );
      }),
    ];

    return [
      el('div', { class: 'shop-head' },
        el('div', { class: 'shop-awning', 'aria-hidden': 'true' }),
        el('h1', {}, `🐾 ${chosenChar.name}寵物商店`),
        el('p', { class: 'chip', 'data-testid': 'shop-fruits' }, `我的字彙果：${theme.fruit} ${garden.fruits}`),
        ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ),
      ...renderGroup('遊戲型寵物', SHOP_TURTLES.filter((t) => t.kind === 'game')),
      ...renderGroup('功能型寵物', SHOP_TURTLES.filter((t) => t.kind === 'util')),
      el('button', { class: 'btn big', onclick: () => { view = 'map'; notice = ''; render(); } }, '回果園'),
    ];
  }

  function renderActivity() {
    const chosenChar = selectedMascot().character;
    const helperName = shopPetName(activeHelper, chosenChar.id);
    const body = [];

    if (activity.mode === 'rps') {
      const hands = [
        { id: 'scissors', icon: '✌️', label: '剪刀' },
        { id: 'rock', icon: '✊', label: '石頭' },
        { id: 'paper', icon: '🖐️', label: '布' },
      ];
      const beats = { scissors: 'paper', rock: 'scissors', paper: 'rock' };
      const play = (choiceId) => {
        const botId = hands[Math.floor(Math.random() * hands.length)].id;
        activity.player = choiceId;
        activity.bot = botId;
        activity.outcome = choiceId === botId ? 'draw' : beats[choiceId] === botId ? 'win' : 'lose';
        render();
      };
      body.push(el('p', {}, '選一個出拳，贏了就能開寶箱喔！'));
      body.push(zhAudioBtn('選剪刀、石頭或布，贏了就能開寶箱喔！'));
      body.push(el('div', { class: 'options' },
        ...hands.map((h) => el('button', { class: 'btn small', onclick: () => play(h.id) }, `${h.icon} ${h.label}`)),
      ));
      if (activity.outcome) {
        const botHand = hands.find((h) => h.id === activity.bot);
        body.push(el('p', { class: 'feedback', role: 'status' }, `${helperName}出了 ${botHand.icon} ${botHand.label}！`));
        if (activity.outcome === 'win') {
          body.push(el('p', { class: 'reward' }, '🎉 恭喜你贏了！'));
          body.push(el('button', { class: 'btn big', onclick: openTreasureChest }, '🎁 開寶箱'));
        } else {
          body.push(el('p', {}, activity.outcome === 'draw' ? '平手！再猜一次～' : '差一點！再試一次贏回來～'));
        }
      }
    } else if (activity.mode === 'slang' || activity.mode === 'idiom') {
      const { item, choices } = activity;
      body.push(el('p', { class: 'weekly-word' }, item.word));
      body.push(el('div', { class: 'options' },
        el('button', { class: 'btn small ghost', onclick: () => speak(item.word) }, '🔊 聽發音'),
        zhAudioBtn(`選出這個英文的中文意思，選項有：${choices.join('、')}`),
      ));
      body.push(el('div', { class: 'options' },
        ...choices.map((c) => el('button', {
          class: activity.picked && activity.correct && c === item.chinese ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
          ...(activity.picked ? { disabled: '' } : {}),
          onclick: () => {
            activity.picked = c;
            activity.correct = c === item.chinese;
            render();
          },
        }, c)),
      ));
      if (activity.picked) {
        if (activity.correct) {
          body.push(el('p', { class: 'feedback', role: 'status' }, '🎉 恭喜你答對！'));
          body.push(el('div', { class: 'card' },
            el('p', {}, item.example),
            el('p', { class: 'translation' }, item.trans),
            el('button', { class: 'btn small ghost', onclick: () => speak(item.example) }, '🔊 聽例句'),
          ));
          body.push(el('button', { class: 'btn big', onclick: openTreasureChest }, '🎁 開寶箱'));
        } else {
          body.push(el('p', { class: 'feedback', role: 'status' }, '差一點！再試一次，答對就能開寶箱喔～'));
          body.push(el('button', { class: 'btn big', onclick: () => { activity.picked = null; render(); } }, '🔄 再試一次'));
        }
      }
    } else if (activity.mode === 'sentence') {
      const { item, blanked, choices } = activity;
      body.push(el('p', {}, '選出句子裡缺少的單字：'));
      body.push(el('p', { class: 'weekly-word' }, blanked));
      body.push(el('p', { class: 'translation' }, item.trans1));
      body.push(el('div', { class: 'options' },
        el('button', { class: 'btn small ghost', onclick: () => speak(item.example1) }, '🔊 聽例句'),
        zhAudioBtn(`選出句子裡缺少的單字，中文意思是：${item.trans1}`),
      ));
      body.push(el('div', { class: 'options' },
        ...choices.map((opt) => el('button', {
          class: activity.picked && activity.correct && opt.word === item.word ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
          ...(activity.picked ? { disabled: '' } : {}),
          onclick: () => {
            activity.picked = opt.word;
            activity.correct = opt.word === item.word;
            render();
          },
        }, opt.word)),
      ));
      if (activity.picked) {
        if (activity.correct) {
          body.push(el('p', { class: 'feedback', role: 'status' }, '🎉 恭喜你答對！'));
          body.push(el('button', { class: 'btn big', onclick: openTreasureChest }, '🎁 開寶箱'));
        } else {
          body.push(el('p', { class: 'feedback', role: 'status' }, '差一點！再聽一次例句，答對就能開寶箱喔～'));
          body.push(el('button', { class: 'btn big', onclick: () => { activity.picked = null; render(); } }, '🔄 再試一次'));
        }
      }
    } else if (activity.mode === 'spell') {
      const q = activity.q;
      const typed = activity.typedIndices.map((i) => q.tiles[i]);
      body.push(el('p', {}, `聽發音，拼出「${q.item.chinese}」：`));
      body.push(el('div', { class: 'options' },
        el('button', { class: 'btn small ghost', onclick: () => speak(q.item.word) }, '🔊 聽發音'),
        zhAudioBtn(`聽英文發音，拼出${q.item.chinese}`),
      ));
      body.push(el('p', { class: 'slots' }, [...q.item.word].map((_, i) => typed[i] ?? '_').join(' ')));
      body.push(el('div', { class: 'options quiz-tiles' },
        ...q.tiles.map((ch, idx) => el('button', {
          class: 'btn small ghost',
          ...(activity.picked || activity.typedIndices.includes(idx) ? { disabled: '' } : {}),
          onclick: () => {
            activity.typedIndices.push(idx);
            if (activity.typedIndices.length === q.item.word.length) {
              const attempt = activity.typedIndices.map((i) => q.tiles[i]).join('');
              activity.picked = attempt;
              activity.correct = attempt.toLowerCase() === q.item.word.toLowerCase();
            }
            render();
          },
        }, ch)),
      ));
      if (!activity.picked && activity.typedIndices.length > 0) {
        body.push(el('div', { class: 'options' },
          el('button', { class: 'btn small ghost', onclick: () => { activity.typedIndices.pop(); render(); } }, '退一格'),
          el('button', { class: 'btn small ghost', onclick: () => { activity.typedIndices = []; render(); } }, '重拼'),
        ));
      }
      if (activity.picked) {
        if (activity.correct) {
          body.push(el('p', { class: 'feedback', role: 'status' }, '🎉 恭喜你拼對了！'));
          body.push(el('button', { class: 'btn big', onclick: openTreasureChest }, '🎁 開寶箱'));
        } else {
          body.push(el('p', { class: 'feedback', role: 'status' }, '差一點！再聽發音重拼一次，拼對就能開寶箱喔～'));
          body.push(el('button', { class: 'btn big', onclick: () => { activity.picked = null; activity.typedIndices = []; render(); } }, '🔄 再試一次'));
        }
      }
    } else {
      const q = activity.q;
      body.push(el('p', { class: 'weekly-word' }, q.item.chinese));
      body.push(el('div', { class: 'options' },
        el('button', { class: 'btn small ghost', onclick: () => speak(q.item.word) }, '🔊 聽發音'),
        zhAudioBtn(`聽發音，選出${q.item.chinese}的英文單字`),
      ));
      body.push(el('div', { class: 'options' },
        ...q.choices.map((opt) => el('button', {
          class: activity.picked && activity.correct && opt.word === q.item.word ? 'btn small quiz-choice' : 'btn small ghost quiz-choice',
          ...(activity.picked ? { disabled: '' } : {}),
          onclick: () => {
            activity.picked = opt.word;
            activity.correct = opt.word === q.item.word;
            render();
          },
        }, opt.word)),
      ));
      if (activity.picked) {
        if (activity.correct) {
          body.push(el('p', { class: 'feedback', role: 'status' }, '🎉 恭喜你答對！'));
          body.push(el('button', { class: 'btn big', onclick: openTreasureChest }, '🎁 開寶箱'));
        } else {
          body.push(el('p', { class: 'feedback', role: 'status' }, '差一點！再試一次，答對就能開寶箱喔～'));
          body.push(el('button', { class: 'btn big', onclick: () => { activity.picked = null; render(); } }, '🔄 再試一次'));
        }
      }
    }

    return [
      el('h1', {}, `🎮 ${helperName}活動`),
      el('div', { class: 'card weekly-quiz-card' },
        shopPetElement(activeHelper.id, chosenChar.id, helperName),
        ...body,
      ),
      el('button', { class: 'btn small ghost', onclick: () => { view = 'shop'; render(); } }, '回寵物商店'),
    ];
  }

  function renderChest() {
    const chosenChar = selectedMascot().character;
    const helperName = shopPetName(activeHelper, chosenChar.id);
    const theme = GARDEN_THEMES.find((t) => t.id === loadProgress().garden.theme) ?? GARDEN_THEMES[0];
    const opened = chest.picked !== null;
    const won = opened ? chest.prizes[chest.picked] : null;
    return [
      el('div', { class: 'card weekly-quiz-setup chest-panel', role: 'region', 'aria-label': '開寶箱抽獎' },
        shopPetElement(activeHelper.id, chosenChar.id, helperName),
        el('h1', {}, opened ? `🎉 恭喜你獲得 ${prizeText(won, theme)}` : '請選擇一個寶箱'),
        el('div', { class: 'chest-row' },
          ...chest.prizes.map((prize, idx) => {
            const isPicked = chest.picked === idx;
            return el('button', {
              class: isPicked ? 'chest-btn picked' : 'chest-btn',
              'data-testid': `chest-${idx}`,
              ...(opened ? { disabled: '' } : {}),
              onclick: () => pickChest(idx),
            },
            chestElement(isPicked),
            el('span', { class: 'chest-amount' }, opened ? prizeText(prize, theme, true) : '點我開啟'),
            );
          }),
        ),
        el('p', { class: 'translation' }, '寶箱裡藏著字彙果、⭐ 星星與 🌰 種子，每天可抽一次'),
        zhAudioBtn(opened ? `恭喜你獲得${prizeText(won, theme)}` : '請選擇一個寶箱，裡面藏著字彙果、星星或種子喔！'),
        ...(opened ? [el('button', { class: 'btn big', onclick: () => { view = 'shop'; render(); } }, '完成')] : []),
      ),
    ];
  }

  function renderStats() {
    const today = localDate();
    const garden = loadProgress().garden;
    const streak = computeStreak(garden.checkIns, today);
    const best = Math.max(garden.bestStreak, streak);
    const checkedToday = garden.checkIns.includes(today);
    const [year, month] = today.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const checkSet = new Set(garden.checkIns);

    const calCells = [];
    for (let i = 0; i < firstWeekday; i++) calCells.push(el('span', { class: 'cal-cell empty' }));
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isHit = checkSet.has(key);
      const isToday = key === today;
      calCells.push(el('span', { class: `cal-cell${isHit ? ' checked' : ''}${isToday ? ' today' : ''}` }, String(d)));
    }

    const weekStreakBar = el('div', { class: 'streak-bar' },
      ...Array.from({ length: 7 }, (_, i) => {
        const reached = streak >= i + 1;
        if (i === 6) {
          return el('div', { class: reached ? 'streak-step streak-gift-step done' : 'streak-step streak-gift-step' },
            giftBoxElement(reached),
            el('span', {}, '7'),
          );
        }
        return el('div', { class: reached ? 'streak-step done' : 'streak-step' },
          el('span', { class: 'streak-bubble' }, '+10'),
          el('span', {}, `${i + 1}`),
        );
      }),
    );

    return [
      el('h1', {}, '📅 果園打卡統計'),
      el('div', { class: 'card stats-card', role: 'region', 'aria-label': '打卡紀錄' },
        el('p', { class: 'chip' }, checkedToday ? '✅ 今天已完成打卡' : '⚠️ 今天尚未打卡（播種、澆水或領種子即自動打卡）'),
        zhAudioBtn(checkedToday ? `今天已經完成打卡，目前連續${streak}天，連續7天可以開大禮物盒喔！` : `今天還沒打卡，播種、澆水或領種子就會自動打卡，連續7天可以開大禮物盒喔！`),
        el('div', { class: 'streak-big' },
          el('span', { class: 'translation' }, '連續天數'),
          el('strong', { 'data-testid': 'garden-streak' }, `${streak}`),
          el('span', { class: 'translation' }, `最長連續天數：${best}`),
        ),
        weekStreakBar,
      ),
      el('div', { class: 'card stats-card' },
        el('h2', {}, `${year} / ${String(month).padStart(2, '0')}`),
        el('div', { class: 'cal-grid cal-weekdays' }, ...['日', '一', '二', '三', '四', '五', '六'].map((w) => el('span', {}, w))),
        el('div', { class: 'cal-grid' }, ...calCells),
      ),
      el('button', { class: 'btn big', onclick: () => { view = 'map'; render(); } }, '回果園'),
    ];
  }

  function renderSeed() {
    const garden = loadProgress().garden;
    const theme = GARDEN_THEMES.find((t) => t.id === garden.theme) ?? GARDEN_THEMES[0];
    const enoughSeeds = garden.seeds >= SEED_COST;
    return [
      el('h1', {}, `${plotLabel(activePlot, theme)} · 播種學新字`),
      el('p', {}, `先聽一聽這 ${activePlot.words.length} 個單字，準備好了就花 🌰 ${SEED_COST} 顆種子開始第一次澆水！`),
      zhAudioBtn(`先聽一聽這${activePlot.words.length}個單字，準備好了就花${SEED_COST}顆種子開始第一次澆水！`),
      ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ...activePlot.words.map((item) =>
        el('div', { class: 'card weekly-word-card' },
          el('div', { class: 'weekly-word-head' },
            el('div', {},
              el('h3', { class: 'weekly-word' }, item.word),
              el('p', { class: 'translation zh-inline' }, el('span', {}, item.chinese), zhAudioBtn(item.chinese, '🔊 聽中文', true)),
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
      body.push(zhAudioBtn('聽聽看，這是哪一個單字？'));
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
      body.push(zhAudioBtn(`點下面喇叭聽聲音，找出${q.item.chinese}的英文發音`));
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
      body.push(zhAudioBtn(`聽英文發音，拼出${q.item.chinese}`));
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
      if (!quiz.answered && quiz.typedIndices.length > 0) {
        body.push(el('div', { class: 'options' },
          el('button', { class: 'btn small ghost', onclick: () => { quiz.typedIndices.pop(); render(); } }, '退一格'),
          el('button', { class: 'btn small ghost', onclick: () => { quiz.typedIndices = []; render(); } }, '重拼'),
        ));
      }
    }

    if (quiz.answered) {
      body.push(el('p', { class: 'feedback', role: 'status' }, `答案：${q.item.word}（${q.item.chinese}）`));
      body.push(el('button', { class: 'btn big', onclick: advancePlotQuiz }, isLast ? '看結果' : '下一題'));
    } else {
      body.push(el('button', { class: 'btn small ghost', onclick: markUnsure }, '我不確定'));
    }

    const theme = GARDEN_THEMES.find((t) => t.id === loadProgress().garden.theme) ?? GARDEN_THEMES[0];
    return [
      el('h1', {}, plotLabel(activePlot, theme)),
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
      stats: renderStats,
      activity: renderActivity,
      chest: renderChest,
    };
    root.replaceChildren(...(views[view] ?? renderMap)());
  }

  render();
  return root;
}
