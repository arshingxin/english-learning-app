import { createRepeatCard } from './repeat-card.js';
import { wordPictureElement } from './art.js';
import { speak } from './speech.js';
import { SOUNDS } from '../data/sounds.js';
import { el } from './dom.js';

// Hear the sound -> split into sounds -> blend -> say the word.
function wordCard(word, sounds, onDone) {
  // Letter groups such as "sh" or "ee" are one sound, so a word can list its own chunks.
  const chunks = word.chunks ?? [...word.text];
  const soundOf = (chunk) => sounds[chunk] ?? SOUNDS[chunk] ?? chunk;
  const letters = el('div', { class: 'letters' });
  for (const chunk of chunks) {
    letters.append(el('button', { class: 'letter', onclick: () => speak(soundOf(chunk)) }, chunk));
  }
  const blend = async () => {
    for (const chunk of chunks) await speak(soundOf(chunk));
    await speak(word.text);
  };
  const slowBlend = async () => {
    for (const chunk of chunks) await speak(soundOf(chunk), { slow: true });
    await speak(word.text, { slow: true });
  };
  return el(
    'div',
    { class: 'word-card', 'data-testid': `word-${word.text}` },
    wordPictureElement(word.text, word.picture, { role: 'img', 'aria-label': `${word.text} 的圖` }),
    letters,
    el('button', { class: 'btn small', onclick: blend }, '拼讀'),
    createRepeatCard({ text: word.text }, { onDone, onRetrySlow: slowBlend }),
  );
}

function sightWordCard(sight, onDone) {
  let done = false;
  const status = el('p', { class: 'reward', role: 'status' });
  const sayThrice = async () => {
    for (let i = 0; i < 3; i++) await speak(sight.text);
    if (!done) {
      done = true;
      status.textContent = '⭐ 唸完三次囉！';
      onDone?.();
    }
  };
  return el(
    'div',
    { class: 'card sight-word', 'data-testid': 'sight-word' },
    wordPictureElement(sight.text, sight.picture, { 'aria-hidden': 'true' }),
    el('p', { class: 'sentence' }, sight.text),
    el('p', { class: 'translation' }, '這個字不照規則唸，要整個記起來。'),
    el('button', { class: 'btn small', onclick: sayThrice }, '唸三次'),
    status,
  );
}

export function createPhonics({ rule, hint, sounds, words, sight }, { onComplete } = {}) {
  let remaining = words.length + 1;
  const markOne = () => {
    remaining -= 1;
    if (remaining === 0) onComplete?.();
  };
  return el(
    'div',
    { class: 'phonics' },
    el('div', { class: 'card' }, el('h2', {}, rule), el('p', {}, hint)),
    ...words.map((w) => wordCard(w, sounds ?? {}, markOne)),
    sightWordCard(sight, markOne),
  );
}
