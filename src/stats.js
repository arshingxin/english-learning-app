import { loadProgress } from './store.js';
import { addDays, localDate } from './dates.js';
import { el } from './dom.js';

function last7Days(today) {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

function barChartSvg(days, stats) {
  const maxVal = Math.max(5, ...days.map((d) => (stats[d]?.seeded ?? 0) + (stats[d]?.watered ?? 0)));
  const width = 320;
  const height = 140;
  const plotH = 100;
  const barW = 24;
  const gap = (width - 20) / 7;

  const bars = days.map((d, i) => {
    const s = stats[d]?.seeded ?? 0;
    const w = stats[d]?.watered ?? 0;
    const x = 14 + i * gap;
    const wH = Math.round((w / maxVal) * plotH);
    const sH = Math.round((s / maxVal) * plotH);
    const wY = plotH + 10 - wH;
    const sY = wY - sH;
    const label = d.slice(5).replace('-', '/');
    return [
      wH > 0 ? `<rect x="${x}" y="${wY}" width="${barW}" height="${wH}" rx="4" fill="#4dabf7"/>` : '',
      sH > 0 ? `<rect x="${x}" y="${sY}" width="${barW}" height="${sH}" rx="4" fill="#8ce99a"/>` : '',
      `<text x="${x + barW / 2}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#665">${label}</text>`,
    ].join('');
  }).join('');

  const div = document.createElement('div');
  div.className = 'stats-chart';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', '7 天學習統計');
  div.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" aria-hidden="true"><line x1="8" y1="${plotH + 10}" x2="${width - 8}" y2="${plotH + 10}" stroke="#ffe3b8" stroke-width="2"/>${bars}</svg>`;
  return div;
}

export function renderStatsPanel(totalWordCount, { seededCount = 0, masteredCount = 0 } = {}) {
  const { dailyStats = {} } = loadProgress();
  const days = last7Days(localDate());
  let totalWatered = 0;
  let totalCorrect = 0;
  let totalAsked = 0;
  for (const st of Object.values(dailyStats)) {
    totalWatered += st.watered ?? 0;
    totalCorrect += st.correct ?? 0;
    totalAsked += st.total ?? 0;
  }
  const accuracy = totalAsked > 0 ? Math.round((totalCorrect / totalAsked) * 100) : 0;
  const pct = totalWordCount > 0 ? Math.min(100, Math.round((seededCount / totalWordCount) * 100)) : 0;

  return el(
    'div',
    { class: 'stats-panel' },
    el('div', { class: 'card stats-card' },
      el('h2', {}, '單字量估算'),
      el('p', { class: 'chip' }, `${seededCount} / ${totalWordCount} 字（${pct}%）`),
      el('div', { class: 'stats-progress-track' },
        el('div', { class: 'stats-progress-fill', style: `width: ${pct}%` }),
      ),
    ),
    el('div', { class: 'card stats-card' },
      el('h2', {}, '7 天單字學習數'),
      barChartSvg(days, dailyStats),
      el('div', { class: 'options' },
        el('span', { class: 'chip' }, '🟩 新學（播種）'),
        el('span', { class: 'chip' }, '🟦 複習（澆水）'),
      ),
    ),
    el('div', { class: 'stats-grid' },
      el('div', { class: 'card stats-mini', 'data-testid': 'stat-seeded' }, el('span', {}, '播種字數'), el('strong', {}, String(seededCount))),
      el('div', { class: 'card stats-mini', 'data-testid': 'stat-watered' }, el('span', {}, '複習次數'), el('strong', {}, String(totalWatered))),
      el('div', { class: 'card stats-mini', 'data-testid': 'stat-mastered' }, el('span', {}, '長春字數'), el('strong', {}, String(masteredCount))),
      el('div', { class: 'card stats-mini', 'data-testid': 'stat-accuracy' }, el('span', {}, '測驗正確率'), el('strong', {}, `${accuracy}%`)),
    ),
  );
}
