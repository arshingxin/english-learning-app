import { isPass, missingWords, words } from './match.js';
import { listenOnce, recognitionSupported, speak } from './speech.js';
import { awardStar, isNeedsWork, markNeedsWork } from './store.js';
import { el } from './dom.js';

const MAX_ATTEMPTS = 3;

// "I say one line, the child repeats it." Up to three tries, always encouraging.
export function createRepeatCard({ text, translation, picture }, { onDone, onRetrySlow } = {}) {
  let attempts = 0;
  let finished = false;
  const supported = recognitionSupported();
  let message = supported ? '' : '這個瀏覽器不支援語音辨識，請改用 Chrome 開啟。';
  let reward = null; // 'new' | 'again' once finished
  let busy = false;
  const root = el('div', { class: 'card repeat-card', 'data-testid': 'repeat-card' });

  function finish({ flag, heard = '' }) {
    finished = true;
    reward = awardStar(text) ? 'new' : 'again';
    if (flag) markNeedsWork(text);
    if (onDone) onDone({ text, flagged: flag, heard });
    render();
  }

  async function tryOnce() {
    if (busy || finished) return;
    busy = true;
    render();
    const outcome = await listenOnce();
    busy = false;
    if (finished) return;

    if (outcome.error === 'start-failed' || outcome.error === 'audio-capture') {
      message = '這台裝置的麥克風現在無法使用，請檢查麥克風後再試一次。';
      render();
      return;
    }

    if (outcome.error === 'not-allowed' || outcome.error === 'service-not-allowed') {
      message = '需要使用麥克風才能聽到你說話，請在瀏覽器詢問時按「允許」後再試一次。';
      render();
      return;
    }

    // Silence or timeout does not count as an attempt: the child must actually speak.
    if (!outcome.heard || outcome.heard.length === 0) {
      message = '沒聽到聲音喔，靠近麥克風再說一次！';
      render();
      return;
    }

    attempts += 1;
    const heardText = outcome.heard[0];
    const passed = outcome.heard.some((h) => isPass(h, text));
    const missed = missingWords(outcome.heard, text);
    const partial = missed.length > 0 && missed.length < words(text).length;
    if (passed) {
      message = '說得很好！';
      finish({ flag: false, heard: heardText });
    } else if (attempts >= MAX_ATTEMPTS) {
      message = '你很努力了！我們之後再練習這一句。';
      finish({ flag: true, heard: heardText });
    } else if (attempts === 1) {
      message = partial
        ? `再試一次！我聽到「${heardText}」，「${missed.slice(0, 2).join('、')}」可以再念清楚一點喔，先聽聽看。`
        : `再試一次！我聽到「${heardText}」，先聽聽看。`;
      render();
      await speak(text);
    } else if (onRetrySlow) {
      message = '我們慢慢說，跟著我把每個音拼起來念。';
      render();
      await onRetrySlow();
    } else if (partial) {
      message = `我們慢慢說，特別注意「${missed[0]}」，跟著我念。`;
      render();
      await speak(missed[0], { slow: true });
      await speak(text, { slow: true });
    } else {
      message = '我們慢慢說，跟著我念。';
      render();
      await speak(text, { slow: true });
    }
  }

  function render() {
    const children = [];
    if (picture) children.push(el('div', { class: 'picture', 'aria-hidden': 'true' }, picture));
    children.push(el('p', { class: 'sentence' }, text));
    if (translation) children.push(el('p', { class: 'translation' }, translation));
    if (isNeedsWork(text)) children.push(el('span', { class: 'tag' }, '需加強'));

    const actions = el('div', { class: 'actions' });
    actions.append(
      el('button', { class: 'btn small', onclick: () => speak(text) }, '聽一聽'),
      el('button', { class: 'btn small', onclick: () => speak(text, { slow: true }) }, '慢慢聽'),
    );
    if (!finished && supported) {
      actions.append(
        el('button', { class: 'btn small mic', onclick: tryOnce, ...(busy ? { disabled: '' } : {}) }, '跟著說'),
      );
    }
    children.push(actions);

    if (message) children.push(el('p', { class: 'feedback', role: 'status' }, message));
    if (reward === 'new') children.push(el('p', { class: 'reward' }, '⭐ 得到一顆星星'));
    if (reward === 'again') children.push(el('p', { class: 'reward' }, '⭐ 這一句的星星你已經拿過囉'));
    root.replaceChildren(...children);
  }

  render();
  return root;
}
