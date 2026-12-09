import { WEEKLY_VOCAB } from '../data/weekly-vocab.js';
import { loadProgress } from './store.js';
import { awardWeeklyQuizStars } from './rewards.js';
import { speak } from './speech.js';
import { el } from './dom.js';

const ALL_WORDS = WEEKLY_VOCAB.flatMap((w) => w.words.map((item) => ({ ...item, key: `${w.week}::${item.word}` })));
const isSpellable = (item) => /^[a-zA-Z]+$/.test(item.word);

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestions(count, mode, sourceWords) {
  const pool = mode === 'spell' ? sourceWords.filter(isSpellable) : sourceWords;
  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length));
  return chosen.map((item, idx) => {
    const canSpell = isSpellable(item);
    const type = mode === 'choice' ? 'choice' : mode === 'spell' ? 'spell' : (idx % 2 === 1 && canSpell ? 'spell' : 'choice');
    if (type === 'spell') {
      return { type: 'spell', item, tiles: shuffle([...item.word]) };
    }
    const distractors = shuffle(ALL_WORDS.filter((w) => w.word !== item.word)).slice(0, 3);
    return { type: 'choice', item, choices: shuffle([item, ...distractors]) };
  });
}

export function createWeeklyVocabScreen({ onBack, onOpenMascot }) {
  const root = el('section', { class: 'weekly-vocab' });
  let tab = 'browse'; // 'browse' | 'quiz'
  let selectedWeek = WEEKLY_VOCAB[0]?.week ?? '';
  let quizMode = 'mixed'; // 'mixed' | 'choice' | 'spell'
  let selectedWords = new Set(ALL_WORDS.map((w) => w.key));
  let quiz = null;

  function exampleBlock(text, trans) {
    if (!text) return [];
    return [
      el('div', { class: 'weekly-example' },
        el('p', { class: 'en' }, text),
        trans ? el('p', { class: 'zh' }, trans) : '',
        el('div', { class: 'options' },
          el('button', { class: 'btn small ghost', onclick: () => speak(text) }, '聽例句'),
          el('button', { class: 'btn small ghost', onclick: () => speak(text, { slow: true }) }, '慢慢聽例句'),
        ),
      ),
    ];
  }

  function wordCard(item) {
    return el(
      'div',
      { class: 'card weekly-word-card', 'data-testid': `weekly-word-${item.word}` },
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
      ...exampleBlock(item.example1, item.trans1),
      ...exampleBlock(item.example2, item.trans2),
    );
  }

  function renderBrowse() {
    const select = el(
      'select',
      {
        id: 'weekly-select',
        onchange: () => { selectedWeek = select.value; render(); },
      },
      ...WEEKLY_VOCAB.map((w) => el('option', { value: w.week, ...(w.week === selectedWeek ? { selected: '' } : {}) }, `${w.week}（${w.words.length} 字）`)),
    );
    const current = WEEKLY_VOCAB.find((w) => w.week === selectedWeek) ?? WEEKLY_VOCAB[0];
    return [
      el('div', { class: 'card options' },
        el('label', { for: 'weekly-select' }, '選擇週次'),
        select,
      ),
      ...(current ? current.words.map(wordCard) : []),
    ];
  }

  function activePool() {
    const picked = ALL_WORDS.filter((w) => selectedWords.has(w.key));
    return quizMode === 'spell' ? picked.filter(isSpellable) : picked;
  }

  function startQuiz() {
    const count = loadProgress().weeklyQuizCount;
    const questions = buildQuestions(count, quizMode, ALL_WORDS.filter((w) => selectedWords.has(w.key)));
    if (!questions.length) return;
    quiz = { questions, index: 0, correct: 0, wrong: [], answered: false, picked: null, typedIndices: [], done: false };
    render();
    speak(questions[0].item.word);
  }

  function advanceQuiz() {
    if (quiz.index + 1 >= quiz.questions.length) {
      quiz.done = true;
      quiz.reward = awardWeeklyQuizStars(quiz.correct);
      render();
      return;
    }
    quiz.index += 1;
    quiz.answered = false;
    quiz.picked = null;
    quiz.typedIndices = [];
    render();
    speak(quiz.questions[quiz.index].item.word);
  }

  function renderQuizSetup() {
    const count = loadProgress().weeklyQuizCount;
    const poolSize = activePool().length;
    const actualCount = Math.min(count, poolSize);
    const modeBtn = (id, label) => el(
      'button',
      {
        class: quizMode === id ? 'btn small' : 'btn small ghost',
        'aria-pressed': String(quizMode === id),
        onclick: () => { quizMode = id; render(); },
      },
      label,
    );
    const weekBlocks = WEEKLY_VOCAB.map((w) => {
      const keyOf = (item) => `${w.week}::${item.word}`;
      const checkedCount = w.words.filter((item) => selectedWords.has(keyOf(item))).length;
      const allChecked = checkedCount === w.words.length;
      const weekCheck = el('input', {
        type: 'checkbox',
        'aria-label': w.week,
        ...(allChecked ? { checked: '' } : {}),
        onchange: () => {
          for (const item of w.words) {
            if (weekCheck.checked) selectedWords.add(keyOf(item));
            else selectedWords.delete(keyOf(item));
          }
          render();
        },
      });
      weekCheck.indeterminate = checkedCount > 0 && !allChecked;
      return el(
        'div',
        { class: 'weekly-scope-week' },
        el('div', { class: 'weekly-scope-week-head' },
          el('label', { class: 'scope-week-label' }, weekCheck, ` ${w.week}`),
          el('span', { class: 'scope-count' }, `（${checkedCount} / ${w.words.length} 字）`),
        ),
        el('div', { class: 'weekly-scope-words' },
          ...w.words.map((item) => {
            const k = keyOf(item);
            return el('label', { class: 'scope-word' },
              el('input', {
                type: 'checkbox',
                ...(selectedWords.has(k) ? { checked: '' } : {}),
                onchange: (e) => {
                  if (e.target.checked) selectedWords.add(k);
                  else selectedWords.delete(k);
                  render();
                },
              }),
              ` ${item.word} `,
              el('span', { class: 'scope-zh' }, item.chinese),
            );
          }),
        ),
      );
    });
    return [
      el('div', { class: 'card weekly-quiz-setup' },
        el('h2', {}, '隨機自我測驗'),
        el('p', {}, `從勾選的單字中隨機抽題，共 ${actualCount} 題（家長專區設定最多 ${count} 題）。`),
        el('div', { class: 'options' },
          modeBtn('mixed', '混合出題'),
          modeBtn('choice', '只玩四選一'),
          modeBtn('spell', '只玩拼單字'),
        ),
        el('button', { class: 'btn big', ...(poolSize === 0 ? { disabled: '' } : {}), onclick: startQuiz }, '開始測驗'),
      ),
      el('section', { class: 'card weekly-scope', 'aria-label': '出題範圍' },
        el('div', { class: 'weekly-scope-top' },
          el('h3', {}, '出題範圍'),
          el('span', {}, `已選 ${selectedWords.size} / ${ALL_WORDS.length} 個單字`),
          el('div', { class: 'options' },
            el('button', { class: 'btn small ghost', onclick: () => { selectedWords = new Set(ALL_WORDS.map((w) => w.key)); render(); } }, '全選'),
            el('button', { class: 'btn small ghost', onclick: () => { selectedWords = new Set(); render(); } }, '全不選'),
          ),
        ),
        ...weekBlocks,
      ),
    ];
  }

  function renderQuizSummary() {
    const wrongList = quiz.wrong.length
      ? [
          el('h3', {}, '再複習一下這些字：'),
          ...quiz.wrong.map((item) =>
            el('div', { class: 'weekly-wrong-item' },
              el('span', {}, `${item.word}（${item.chinese}）`),
              el('button', { class: 'btn small ghost', onclick: () => speak(item.word) }, '聽一聽'),
            ),
          ),
        ]
      : [el('p', { class: 'feedback ok' }, '全部答對，太厲害了！')];
    const reward = quiz.reward ?? { earned: 0, total: 0, unlocked: [] };
    const rewardNodes = [
      el('p', { class: 'reward' }, `獲得 ⭐ ${reward.earned} 顆星星（目前共有 ⭐ ${reward.total} 顆）`),
      ...(reward.unlocked.length
        ? [el('p', { class: 'feedback ok' }, `🎁 解鎖新禮物：${reward.unlocked.join('、')}`)]
        : []),
    ];
    return [
      el('div', { class: 'card weekly-quiz-setup' },
        el('h2', {}, '測驗完成！'),
        el('p', { class: 'chip' }, `答對 ${quiz.correct} / ${quiz.questions.length} 題`),
        ...rewardNodes,
        ...wrongList,
        el('div', { class: 'options' },
          ...(onOpenMascot ? [el('button', { class: 'btn big', onclick: onOpenMascot }, '去裝飾寵物')] : []),
          el('button', { class: 'btn small', onclick: startQuiz }, '再測一次'),
          el('button', { class: 'btn small ghost', onclick: () => { quiz = null; render(); } }, '回測驗設定'),
        ),
      ),
    ];
  }

  function renderQuizQuestion() {
    const q = quiz.questions[quiz.index];
    const isLast = quiz.index + 1 >= quiz.questions.length;
    const header = el('div', { class: 'options' },
      el('span', { class: 'chip' }, `第 ${quiz.index + 1} / ${quiz.questions.length} 題`),
      el('span', { class: 'chip' }, `答對 ${quiz.correct} 題`),
    );
    const audioBar = el('div', { class: 'options' },
      el('button', { class: 'btn small', onclick: () => speak(q.item.word) }, '聽一聽'),
      el('button', { class: 'btn small ghost', onclick: () => speak(q.item.word, { slow: true }) }, '慢慢聽'),
    );

    const body = [];
    if (q.type === 'choice') {
      body.push(el('p', {}, '聽聽看，這是哪一個單字？'));
      body.push(
        el('div', { class: 'options' },
          ...q.choices.map((opt) => {
            const isCorrect = opt.word === q.item.word;
            const isPicked = quiz.picked === opt.word;
            let cls = 'btn small ghost quiz-choice';
            if (quiz.answered) {
              if (isCorrect) cls = 'btn small quiz-choice';
              else if (isPicked) cls = 'btn small wrong quiz-choice';
            }
            return el('button', {
              class: cls,
              ...(quiz.answered ? { disabled: '' } : {}),
              onclick: () => {
                quiz.answered = true;
                quiz.picked = opt.word;
                if (isCorrect) quiz.correct += 1;
                else quiz.wrong.push(q.item);
                render();
              },
            }, opt.word);
          }),
        ),
      );
      if (quiz.answered) {
        const ok = quiz.picked === q.item.word;
        body.push(el('p', { class: ok ? 'feedback ok' : 'feedback', role: 'status' }, ok ? `✅ 答對了！${q.item.word}（${q.item.chinese}）` : `💡 正確答案：${q.item.word}（${q.item.chinese}）`));
      }
    } else {
      const typed = quiz.typedIndices.map((i) => q.tiles[i]);
      const slots = [...q.item.word].map((_, i) => typed[i] ?? '_').join(' ');
      body.push(el('p', {}, `聽發音，拼出「${q.item.chinese}」的英文單字：`));
      body.push(el('p', { class: 'slots', 'aria-label': '拼字區' }, slots));
      body.push(
        el('div', { class: 'options quiz-tiles' },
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
                  else quiz.wrong.push(q.item);
                }
                render();
              },
            }, ch),
          ),
        ),
      );
      if (!quiz.answered && quiz.typedIndices.length > 0) {
        body.push(el('button', { class: 'btn small ghost', onclick: () => { quiz.typedIndices = []; render(); } }, '重拼'));
      }
      if (quiz.answered) {
        const attempt = quiz.typedIndices.map((i) => q.tiles[i]).join('');
        const ok = attempt.toLowerCase() === q.item.word.toLowerCase();
        body.push(el('p', { class: ok ? 'feedback ok' : 'feedback', role: 'status' }, ok ? `✅ 拼對了！太棒了！${q.item.word}（${q.item.chinese}）` : `💡 正確拼法：${q.item.word}（${q.item.chinese}）`));
      }
    }

    if (quiz.answered && q.item.example1) {
      body.push(...exampleBlock(q.item.example1, q.item.trans1));
    }
    if (quiz.answered) {
      body.push(el('button', { class: 'btn big', onclick: advanceQuiz }, isLast ? '看結果' : '下一題'));
    }

    return [
      el('div', { class: 'card weekly-quiz-card' }, header, audioBar, ...body),
    ];
  }

  function render() {
    const tabBtn = (id, label) => el(
      'button',
      {
        class: tab === id ? 'btn small' : 'btn small ghost',
        'aria-pressed': String(tab === id),
        onclick: () => { tab = id; if (id !== 'quiz') quiz = null; render(); },
      },
      label,
    );
    const content = tab === 'browse'
      ? renderBrowse()
      : quiz?.done
        ? renderQuizSummary()
        : quiz
          ? renderQuizQuestion()
          : renderQuizSetup();

    root.replaceChildren(
      el('h1', {}, '每週單字'),
      el('div', { class: 'options' },
        tabBtn('browse', '瀏覽單字'),
        tabBtn('quiz', '自我測驗'),
      ),
      ...content,
    );
  }

  render();
  return root;
}
