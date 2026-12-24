import { icon } from '../config/navigation.js';
import { escapeHtml as h } from '../utils/examEngine.js';
import { rrbSectionProgress } from '../utils/rrbSectionProgress.js';
import { outcomeLabels, outcomes } from '../utils/attemptInsights.js';
import { renderMath } from '../utils/documentLibraries.js';
import { renderSolution } from './AnswerReview.js';
import { renderQuestionContext } from './QuestionView.js';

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
          return `<button type="button" class="rrb-question-status rrb-question-preview status-${outcome}" data-preview-attempt="${h(row.attemptId ?? '')}" data-preview-question="${number}" aria-haspopup="dialog" aria-controls="rrb-question-dialog" aria-label="View question ${number}, ${label}">Q${number} <span aria-hidden="true">${statusSymbols[outcome]}</span></button>`;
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
    <dialog class="rrb-question-dialog" id="rrb-question-dialog" aria-labelledby="rrb-question-dialog-title">
      <header class="rrb-question-dialog-header">
        <h3 id="rrb-question-dialog-title">Question preview</h3>
        <form method="dialog"><button type="submit" class="ui-button">Close</button></form>
      </header>
      <div data-rrb-preview-content></div>
    </dialog>
  </section>`;
}

function renderPreviewChoices(options) {
  if (!Array.isArray(options) || !options.length) return '<p class="muted">No answer choices were saved.</p>';
  return `<fieldset class="rrb-preview-options">
    <legend class="muted">Select an option to reveal the answer and explanation.</legend>
    ${options.map((option, index) => `<label class="rrb-preview-option">
      <input type="radio" name="rrb-preview-answer" value="${index}">
      <span><strong>${String.fromCharCode(65 + index)}.</strong> ${h(option)}</span>
      <span class="rrb-preview-badges"></span>
    </label>`).join('')}
  </fieldset>
  <p class="rrb-preview-feedback" role="status"></p>
  <div class="answer-review rrb-preview-solution"></div>`;
}

function bindPreviewChoices(content, question) {
  const choices = content.querySelector('.rrb-preview-options');
  if (!choices) return;
  const feedback = content.querySelector('.rrb-preview-feedback');
  const solution = content.querySelector('.rrb-preview-solution');
  const savedIndex = value => value == null || value === '' ? -1 : Number(value);
  const original = savedIndex(question.userAnswer);
  const correct = savedIndex(question.correctAnswer);
  const rows = [...choices.querySelectorAll('.rrb-preview-option')];

  choices.addEventListener('change', event => {
    rows.forEach((row, index) => {
      row.toggleAttribute('data-correct', index === correct);
      row.querySelector('.rrb-preview-badges').innerHTML = [
        index === original ? '<span>Your exam choice</span>' : '',
        index === correct ? '<span>Correct answer</span>' : '',
      ].join('');
    });
    const retryResult = rows[correct]
      ? Number(event.target.value) === correct ? 'Correct on this retry.' : 'Incorrect on this retry.'
      : 'The correct answer is unavailable.';
    const examResult = rows[original] ? `Your exam choice was ${String.fromCharCode(65 + original)}.`
      : question.status === 'skipped' || question.userAnswer === null || question.userAnswer === ''
        ? 'You skipped this question in the exam.' : 'Your original choice is unavailable.';
    feedback.textContent = `${retryResult} ${examResult}`;
    choices.querySelector('legend').textContent = 'Answer choices';
    if (!solution.hasChildNodes()) {
      solution.innerHTML = renderSolution(question, 'rrb');
      if (solution.querySelector('.katex-render')) renderMath(solution);
    }
  });
}

export function bindStationMasterQuestionPreview(root, attempts) {
  const region = root.querySelector('.rrb-section-progress');
  const dialog = region.querySelector('#rrb-question-dialog');
  const title = dialog.querySelector('h3');
  const content = dialog.querySelector('[data-rrb-preview-content]');
  const byId = new Map(attempts.map(attempt => [attempt.id, attempt]));
  let trigger;

  region.addEventListener('click', event => {
    const button = event.target.closest('[data-preview-question]');
    if (!button) return;
    const number = Number(button.dataset.previewQuestion);
    const attempt = byId.get(button.dataset.previewAttempt);
    const question = attempt?.responses?.[number - 1];
    title.textContent = `Question ${number}`;
    content.innerHTML = question?.question ? `
      <p class="muted">${h(attempt.scope || 'Station Master CBT')}${question.topic ? ` · ${h(question.topic)}` : ''}</p>
      ${renderQuestionContext(question, { examId: 'rrb' })}
      <p class="rrb-preview-prompt">${h(question.question)}</p>
      ${renderPreviewChoices(question.options)}`
    : '<p>The question text is unavailable in this saved attempt.</p>';
    bindPreviewChoices(content, question);
    trigger = button;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('close', () => trigger?.focus());
}
