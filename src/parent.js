import { DAYS, UNITS } from '../data/curriculum.js';
import { WORD_BANK } from './review.js';
import { addProfile, exportAllData, importAllData, listProfiles, loadProgress, normalizeProgress, removeProfile, resetProgress, saveProgress, switchProfile } from './store.js';
import { earnedStickers } from './rewards.js';
import { NORMAL_RATE, SLOW_RATE, hasEnglishVoice, speak } from './speech.js';
import { localDate } from './dates.js';
import { el } from './dom.js';

// A grown-up check: a multiplication a young child is unlikely to solve.
export function createGate({ onPass, onBack }) {
  const a = 12 + Math.floor(Math.random() * 8);
  const b = 6 + Math.floor(Math.random() * 4);
  const message = el('p', { class: 'feedback', role: 'alert' });
  const input = el('input', {
    id: 'gate-answer',
    inputmode: 'numeric',
    autocomplete: 'off',
    onkeydown: (e) => { if (e.key === 'Enter') submit(); },
  });
  const submit = () => {
    if (Number(input.value.trim()) === a * b) onPass();
    else message.textContent = '答案不對，請再試一次。';
  };
  return el(
    'section',
    { class: 'home' },
    el('h1', {}, '家長專區'),
    el('p', {}, '請先回答這題，確認是大人在操作：'),
    el('p', { class: 'gate-question', 'data-testid': 'gate-question' }, `${a} × ${b} = ?`),
    el('label', { for: 'gate-answer' }, '答案'),
    input,
    message,
    el('button', { class: 'btn big', onclick: submit }, '進入'),
  );
}

function isBackup(data) {
  if (!data || data.app !== 'english-learning') return false;
  if (data.store && Array.isArray(data.store.profiles)) return true;
  return Boolean(data.progress && Array.isArray(data.progress.completed) && Array.isArray(data.progress.needsWork));
}

export function createParentScreen({ onBack }) {
  const root = el('div', { class: 'parent' });
  let pending = null; // { kind: 'import', data } | { kind: 'reset' }
  let notice = '';

  function section(label, ...children) {
    return el('section', { class: 'card', 'aria-label': label }, el('h2', {}, label), ...children);
  }

  function list(label, items) {
    return el('ul', { 'aria-label': label }, ...items.map((t) => el('li', {}, t)));
  }

  function exportProgress() {
    const payload = { app: 'english-learning', version: 2, exportedAt: new Date().toISOString(), store: exportAllData(), progress: loadProgress() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = el('a', { href: url, download: `english-progress-${localDate()}.json` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function chooseFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!isBackup(data)) throw new Error('shape');
      pending = { kind: 'import', data };
      notice = '';
    } catch {
      pending = null;
      notice = '這個檔案不是進度備份，沒有做任何更動。';
    }
    render();
  }

  function confirmPanel() {
    if (!pending) return [];
    const isImport = pending.kind === 'import';
    return [el(
      'div',
      { class: 'card confirm', role: 'alertdialog' },
      el('p', {}, isImport ? '匯入後會覆蓋目前的進度，確定要匯入嗎？' : '重設後所有進度都會被刪除，無法復原。確定要重設嗎？'),
      el(
        'button',
        {
          class: 'btn small',
          onclick: () => {
            if (isImport) {
              if (pending.data.store) importAllData(pending.data.store);
              else saveProgress(normalizeProgress(pending.data.progress));
            } else {
              resetProgress();
            }
            notice = isImport ? '已匯入進度。' : '已重設進度。';
            pending = null;
            render();
          },
        },
        isImport ? '確定匯入' : '確定重設',
      ),
      el('button', { class: 'btn small ghost', onclick: () => { pending = null; render(); } }, '取消'),
    )];
  }

  function speechSettingsSection(progress) {
    const sample = 'Good morning! How are you today?';
    const speedRow = (label, key, min, max, previewLabel, slow) => {
      const valueEl = el('span', { class: 'speed-value' }, `${progress.speech[key].toFixed(2)}x`);
      const slider = el('input', {
        id: `speed-${key}`,
        type: 'range',
        min: String(min),
        max: String(max),
        step: '0.05',
        value: String(progress.speech[key]),
        oninput: () => {
          const val = Number(slider.value);
          valueEl.textContent = `${val.toFixed(2)}x`;
          const latest = loadProgress();
          saveProgress({ ...latest, speech: { ...latest.speech, [key]: val } });
        },
      });
      return el(
        'div',
        { class: 'speed-row' },
        el('label', { for: `speed-${key}` }, label),
        slider,
        valueEl,
        el('button', { class: 'btn small ghost', onclick: () => speak(sample, { slow }) }, previewLabel),
      );
    };
    const resetRates = () => {
      const latest = loadProgress();
      saveProgress({ ...latest, speech: { normalRate: NORMAL_RATE, slowRate: SLOW_RATE } });
      render();
    };
    return section(
      '語音速度設定',
      el('p', {}, `試聽句子：「${sample}」`),
      speedRow('正常速度', 'normalRate', 0.6, 1.3, '試聽正常速度', false),
      speedRow('慢速播放', 'slowRate', 0.25, 0.8, '試聽慢速', true),
      el('div', { class: 'options' }, el('button', { class: 'btn small ghost', onclick: resetRates }, '恢復預設')),
    );
  }

  function weeklyQuizSettingsSection(progress) {
    const countInput = el('input', {
      id: 'weekly-quiz-count',
      type: 'number',
      min: '1',
      max: '50',
      value: String(progress.weeklyQuizCount),
      oninput: () => {
        const parsed = Number.parseInt(countInput.value, 10);
        if (!Number.isInteger(parsed) || parsed < 1) return;
        const clamped = Math.min(50, parsed);
        const latest = loadProgress();
        saveProgress({ ...latest, weeklyQuizCount: clamped });
      },
    });
    return section(
      '每週單字測驗設定',
      el('div', { class: 'speed-row' }, el('label', { for: 'weekly-quiz-count' }, '每次抽題數量'), countInput, el('span', {}, '題（預設 10 題）')),
    );
  }

  function accountsSection() {
    const profiles = listProfiles();
    const nameInput = el('input', {
      id: 'new-profile-name',
      maxlength: '12',
      placeholder: '例如：哥哥、妹妹',
      onkeydown: (e) => { if (e.key === 'Enter') create(); },
    });
    const create = () => {
      if (addProfile(nameInput.value)) render();
    };
    return section(
      '孩子帳號管理',
      el('div', { class: 'speed-row' },
        el('label', { for: 'new-profile-name' }, '新增孩子名字'),
        nameInput,
        el('button', { class: 'btn small', onclick: create }, '新增帳號'),
      ),
      ...profiles.map((p) =>
        el('div', { class: 'weekly-wrong-item' },
          el('span', {}, p.active ? `${p.name}（目前使用）` : p.name),
          el('div', { class: 'options' },
            ...(!p.active ? [el('button', { class: 'btn small', onclick: () => { switchProfile(p.id); render(); } }, `切換 ${p.name}`)] : []),
            ...(profiles.length > 1 ? [el('button', { class: 'btn small ghost', onclick: () => { removeProfile(p.id); render(); } }, `刪除 ${p.name}`)] : []),
          ),
        ),
      ),
    );
  }

  function render() {
    const progress = loadProgress();
    const done = (d) => progress.completed.includes(d);
    const weakWords = progress.needsWork.filter((t) => WORD_BANK.has(t));
    const weakSentences = progress.needsWork.filter((t) => !WORD_BANK.has(t));

    const weakBody = progress.needsWork.length
      ? [list('單字', weakWords), list('句子', weakSentences)]
      : [el('p', {}, '目前沒有需要加強的內容，繼續保持！')];

    const reviewItems = Object.entries(progress.review)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([word, item]) => `${word} · ${item.due ? `下次複習 ${item.due}` : '已熟練'}`);

    const tips = DAYS.filter((d) => d.sentences).flatMap((d) => d.sentences.map((s) => `${s.text}：${s.parentTip}`));
    const voiceWarning = hasEnglishVoice()
      ? []
      : [section('語音檢查', el('p', { class: 'feedback', role: 'status' }, '這台裝置目前沒有可用的美式英文語音，系統可能無法正確念出英文。請在裝置或瀏覽器設定中安裝英文語音（en-US）。'))];

    root.replaceChildren(
      el('h1', {}, '家長專區'),
      ...voiceWarning,
      accountsSection(),
      speechSettingsSection(progress),
      weeklyQuizSettingsSection(progress),
      section('學習進度', list('每日完成狀況', DAYS.map((d) => `Day ${d.day} · ${done(d.day) ? '✅ 完成' : '⬜ 還沒學'}`))),
      ...UNITS.map((u) =>
        el('p', { class: 'chip', 'data-testid': `unit-${u.id}` }, `${u.title}：已完成 ${u.days.filter(done).length} / ${u.days.length} 天`),
      ),
      el('ul', { class: 'stickers', 'aria-label': '貼紙簿' }, ...earnedStickers().filter((s) => s.earned).map((s) => el('li', {}, `${s.emoji} ${s.name}`))),
      section('需加強', ...weakBody),
      section('生活用法提示', list('提示', tips)),
      section('複習排程', reviewItems.length ? list('單字', reviewItems) : el('p', {}, '完成第一天的課後，單字會自動排進複習。')),
      section(
        '備份與重設',
        el('div', { class: 'options' },
          el('button', { class: 'btn small', onclick: exportProgress }, '匯出進度'),
          el('label', { class: 'btn small ghost file-button' }, '匯入進度', el('input', { type: 'file', accept: '.json,application/json', onchange: chooseFile })),
          el('button', { class: 'btn small ghost', onclick: () => { pending = { kind: 'reset' }; notice = ''; render(); } }, '重設進度'),
        ),
        ...confirmPanel(),
        ...(notice ? [el('p', { class: 'feedback', role: 'status' }, notice)] : []),
      ),
      section('隱私說明', el('p', {}, '孩子的學習紀錄只存在這台裝置的瀏覽器裡，不會上傳。口說練習使用的語音辨識，可能由瀏覽器的提供者（例如 Chrome 背後的 Google）處理聲音，教材本身不會錄音或保存聲音。')),
    );
  }

  render();
  return root;
}
