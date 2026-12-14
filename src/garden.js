import { ALL_WORDS, buildQuestions, recordDailyQuiz, recordMistake } from './weekly-vocab.js';
import { awardWeeklyQuizStars, selectedMascot } from './rewards.js';
import { loadProgress, updateProgress } from './store.js';
import { addDays, daysBetween, localDate } from './dates.js';
import { mascotElement } from './art.js';
import { speak } from './speech.js';
import { el } from './dom.js';

export const GARDEN_THEMES = [
  { id: 'apple', name: '🍎 蘋果果園', fruit: '🍎', bg: '#e9f7df', border: '#8ce99a' },
  { id: 'sakura', name: '🌸 櫻花花園', fruit: '🍓', bg: '#ffe6f0', border: '#ff9ebb' },
  { id: 'candy', name: '🍬 糖果樂園', fruit: '🍭', bg: '#f3e5ff', border: '#d0bfff' },
  { id: 'ocean', name: '🌊 海底珊瑚園', fruit: '🐚', bg: '#dff7ff', border: '#74c0fc' },
  { id: 'space', name: '🚀 太空星際站', fruit: '⭐', bg: '#1e2a5e', border: '#748ffc', dark: true },
];

const WATER_INTERVALS = [1, 2, 4, 7, 15, 30];

export const PLOTS = Array.from({ length: Math.ceil(ALL_WORDS.length / 10) }, (_, i) => ({
  id: `plot-${i + 1}`,
  number: i + 1,
  label: `地塊 ${i + 1}`,
  words: ALL_WORDS.slice(i * 10, (i + 1) * 10),
}));

function plotStatus(plotState, today) {
  if (!plotState) return { kind: 'empty', text: '點我播種' };
  if (plotState.stage >= 6) return { kind: 'mastered', text: '✨ 長春' };
  if (!plotState.due || plotState.due <= today) return { kind: 'due', text: '💧 可澆水' };
  const daysLeft = Math.max(1, daysBetween(today, plotState.due));
  return { kind: 'growing', text: `剩 ${daysLeft} 天`, daysLeft };
}

export function createGardenScreen({ onOpenMascot } = {}) {
  const root = el('section', { class: 'garden' });
  let activePlot = null;
  let view = 'map'; // 'map' | 'seed' | 'quiz' | 'done'
  let quiz = null;
  let result = null;

  function setTheme(themeId) {
    updateProgress((p) => {
      if (!p.garden || typeof p.garden !== 'object') p.garden = { theme: 'apple', plots: {} };
      p.garden.theme = themeId;
    });
    render();
  }

  function startPlotQuiz(plot, isFirstSeed) {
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
      if (!p.garden || typeof p.garden !== 'object') p.garden = { theme: 'apple', plots: {} };
      if (!p.garden.plots || typeof p.garden.plots !== 'object') p.garden.plots = {};
      const cur = p.garden.plots[activePlot.id] ?? { stage: 0, due: today };
      nextStage = accuracy >= 60 || cur.stage === 0 ? Math.min(6, cur.stage + 1) : Math.max(1, cur.stage);
      const interval = nextStage < 6 ? WATER_INTERVALS[nextStage - 1] : null;
      const nextDue = interval ? addDays(today, interval) : null;
      daysUntilNext = interval;
      p.garden.plots[activePlot.id] = { stage: nextStage, due: nextDue };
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

  function renderMap() {
    const today = localDate();
    const garden = loadProgress().garden ?? { theme: 'apple', plots: {} };
    const theme = GARDEN_THEMES.find((t) => t.id === garden.theme) ?? GARDEN_THEMES[0];
    let seededCount = 0;
    let masteredCount = 0;
    let duePlots = 0;

    for (const pl of PLOTS) {
      const st = garden.plots[pl.id];
      if (st) {
        seededCount += pl.words.length;
        if (st.stage >= 6) masteredCount += pl.words.length;
        else if (!st.due || st.due <= today) duePlots += 1;
      }
    }

    const bannerStyle = `background: ${theme.bg}; border-color: ${theme.border};${theme.dark ? ' color: #fff;' : ''}`;
    return [
      el('h1', {}, '單字果園'),
      el('div', { class: 'options' },
        ...GARDEN_THEMES.map((t) =>
          el('button', {
            class: t.id === theme.id ? 'btn small' : 'btn small ghost',
            'aria-pressed': String(t.id === theme.id),
            onclick: () => setTheme(t.id),
          }, t.name),
        ),
      ),
      el('div', { class: 'card garden-banner', style: bannerStyle },
        mascotElement(selectedMascot()),
        el('div', { class: 'options' },
          el('span', { class: 'chip' }, `🌱 播種 ${seededCount} 字`),
          el('span', { class: 'chip' }, `${theme.fruit} 長春 ${masteredCount} 字`),
          el('span', { class: 'chip' }, `💧 待澆水 ${duePlots} 塊`),
        ),
      ),
      el('div', { class: 'garden-grid' },
        ...PLOTS.map((pl) => {
          const st = plotStatus(garden.plots[pl.id], today);
          const icon = st.kind === 'empty' ? '🕳️' : st.kind === 'mastered' ? theme.fruit : st.kind === 'due' ? '💧' : '🌱';
          return el('button', {
            class: `card plot-tile plot-${st.kind}`,
            'data-testid': pl.id,
            onclick: () => {
              activePlot = pl;
              view = garden.plots[pl.id] ? 'seed' : 'seed';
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
          );
        }),
      ),
    ];
  }

  function renderSeed() {
    return [
      el('h1', {}, `${activePlot.label} · 播種學新字`),
      el('p', {}, `先聽一聽這 ${activePlot.words.length} 個單字，準備好了就開始第一次澆水！`),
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
        el('button', { class: 'btn big', onclick: () => startPlotQuiz(activePlot, true) }, '完成播種，開始澆水'),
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
    const content = view === 'seed' ? renderSeed() : view === 'quiz' ? renderQuiz() : view === 'done' ? renderDone() : renderMap();
    root.replaceChildren(...content);
  }

  render();
  return root;
}
