import { createRepeatCard } from './repeat-card.js';
import { speak } from './speech.js';
import { el } from './dom.js';

// Keyword-based reactions that make Mia respond warmly to what the child actually said,
// without needing a cloud AI backend (works 100% offline).
const REACTIONS = [
  { match: /\b(happy|great|excited|wonderful|awesome)\b/i, reply: "I'm so glad you feel great!（太好了，你今天好開心！😊）" },
  { match: /\b(tired|sleepy)\b/i, reply: 'Oh, remember to take a little rest!（記得休息一下喔！💛）' },
  { match: /\b(hungry|yummy|delicious)\b/i, reply: "Yum! That sounds tasty!（哇，聽起來好好吃！🍎）" },
  { match: /\b(sad|hurt|sick)\b/i, reply: "It's okay, I'm here with you!（沒關係，我陪著你！🤗）" },
  { match: /\b(thank you|thanks|please)\b/i, reply: "You're so polite!（你真有禮貌！🌟）" },
  { match: /\b(love|like)\b/i, reply: 'Me too! Good choice!（我也喜歡，很棒的選擇！✨）' },
];

function reactionFor({ heard, flagged }) {
  if (flagged) return "Good try! You're getting better!（你很努力喔，越念越棒了！💪）";
  const found = REACTIONS.find((r) => r.match.test(heard ?? ''));
  return found ? found.reply : null;
}

// A short role-play: the partner speaks automatically, the child's turns show a
// repeat card (and so the microphone) only when it is their turn.
export function createDialogue({ partner, lines }, { onComplete } = {}) {
  const root = el('div', { class: 'dialogue', 'aria-live': 'polite' });
  root.append(el('p', { class: 'partner' }, `${partner.picture} `, el('strong', {}, partner.name)));
  let index = 0;

  async function advance() {
    while (index < lines.length) {
      const line = lines[index++];
      if (line.who === 'partner') {
        root.append(
          el('div', { class: 'bubble partner-bubble' }, el('p', {}, line.text), el('p', { class: 'translation' }, line.translation)),
        );
        await speak(line.text);
        if (!root.isConnected) return;
      } else {
        root.append(
          createRepeatCard(
            { text: line.text, translation: line.translation },
            {
              onDone: (result) => {
                if (!root.isConnected) return;
                const reaction = reactionFor(result ?? {});
                if (reaction) root.append(el('p', { class: 'reaction-bubble', role: 'status' }, `${partner.picture} ${reaction}`));
                advance();
              },
            },
          ),
        );
        return;
      }
    }
    if (!root.isConnected) return;
    root.append(el('p', { class: 'done', role: 'status' }, '🎉 對話完成！'));
    onComplete?.();
  }

  advance();
  return root;
}
