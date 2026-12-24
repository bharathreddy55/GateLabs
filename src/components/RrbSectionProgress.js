import { icon } from '../config/navigation.js';
import { escapeHtml as h } from '../utils/examEngine.js';
import { rrbSectionProgress } from '../utils/rrbSectionProgress.js';
import { outcomeLabels, outcomes } from '../utils/attemptInsights.js';

const formatDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const statusSymbols = { correct: '✓', wrong: '×', skipped: '–', unknown: '?' };

function attemptBar(row, index, questionsPerPaper) {
  const date = Number.isFinite(row.timestamp) ? new Date(row.timestamp) : null;
  const result = row.result;
  return `<li class="rrb-section-attempt"><details class="rrb-attempt-topics">
    <summary class="rrb-attempt-summary">
    <span class="rrb-section-attempt-label">
      <strong>#${index + 1} · ${h(row.title)}</strong>
      ${date ? `<time datetime="${date.toISOString()}">${formatDate.format(date)}</time>` : '<span>Date unavailable</span>'}
    </span>
    ${result ? `<span class="rrb-section-bar" aria-hidden="true" style="--rrb-mistakes:${100 * result.wrong / questionsPerPaper}%"><span></span></span>
      <span class="rrb-section-attempt-count"><strong>${result.wrong} wrong</strong> · ${result.skipped} skipped</span>`
      : '<span class="rrb-section-attempt-count">Section result unavailable</span>'}
    <span class="rrb-attempt-toggle" aria-hidden="true">${icon('arrow')}</span>
    </summary>
    <div class="rrb-attempt-topic-panel">
      ${row.topics.length ? `<h4>Topics and question numbers</h4>
        <p class="muted">${outcomes.map(outcome => `<span class="rrb-question-status status-${outcome}"><span aria-hidden="true">${statusSymbols[outcome]} </span>${outcomeLabels[outcome]}</span>`).join(' ')}</p>
        <dl>${row.topics.map(({ name, questions }) => `<div><dt>${h(name)}</dt><dd>${questions.map(({ number, status }) => {
          const outcome = outcomes.includes(status) ? status : 'unknown';
          const label = outcomeLabels[outcome] ?? 'Result unavailable';
          return `<span class="rrb-question-status status-${outcome}" title="${label}">Q${number} <span aria-hidden="true">${statusSymbols[outcome]}</span><span class="sr-only">, ${label}</span></span>`;
        }).join('')}</dd></div>`).join('')}</dl>` : '<p class="muted">No question details were saved for this section.</p>'}
    </div>
  </details></li>`;
}

export function stationMasterSectionProgress(attempts) {
  const sections = rrbSectionProgress(attempts);
  const papers = sections[0].rows.length;
  return `<section class="surface rrb-section-progress" aria-labelledby="rrb-section-progress-title">
    <div class="section-heading">
      <div><h2 id="rrb-section-progress-title">Section performance</h2>
        <p>${papers ? `Across ${papers} completed full ${papers === 1 ? 'mock' : 'mocks'}. Open a section to see mistakes by attempt.` : 'Complete a full CBT mock to see your section totals and mistakes.'}</p>
      </div>
    </div>
    ${sections.map(({ label, total, correct, missing, rows, questionsPerPaper }) => {
      const percent = total && !missing ? 100 * correct / total : null;
      const ringLabel = percent === null ? 'Percentage correct unavailable' : `${Math.round(percent)}% correct`;
      return `<details class="rrb-section-result" name="rrb-section-performance">
      <summary>
        <span><strong>${h(label)}</strong><small>${questionsPerPaper} questions per full mock</small></span>
        <span class="rrb-section-score">
          <span><strong>${missing && missing === papers ? '—' : correct} / ${total}</strong><small>${missing ? 'Correct recorded' : 'Correct'}</small></span>
          <span class="progress-ring rrb-section-ring" style="--ring-progress:${percent ?? 0}%" role="img" aria-label="${ringLabel}" title="${ringLabel}"><strong>${percent === null ? '—' : `${Math.round(percent)}%`}</strong></span>
        </span>
        <span class="rrb-section-chevron" aria-hidden="true">${icon('arrow')}</span>
      </summary>
      <div class="rrb-section-chart">
        ${rows.length ? `<h3>Mistakes by attempt</h3><p class="muted">Oldest first · Select a paper to see its topics and question numbers</p>
          ${missing ? `<p class="muted">Section results are unavailable for ${missing} ${missing === 1 ? 'attempt' : 'attempts'}. Their questions are included in the total.</p>` : ''}
          <ol class="rrb-section-attempts" role="list">${rows.map((row, index) => attemptBar(row, index, questionsPerPaper)).join('')}</ol>`
          : '<p class="muted">No full CBT attempts yet.</p>'}
      </div>
    </details>`;
    }).join('')}
  </section>`;
}
