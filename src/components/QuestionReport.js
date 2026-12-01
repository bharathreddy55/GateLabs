import corrections from '../config/questionCorrections.json';
import {escapeHtml as h} from '../utils/examEngine.js';

const categories=['Wrong answer key','Ambiguous wording','Missing data or image','Unclear explanation'];
const reportUrl='https://github.com/bharathreddy55/GateLabs/issues/new';

function contentVersion(question) {
  const text=JSON.stringify([question.question,question.options,question.table,question.passage,question.figure,question.questionImage,
    question.correctAnswer,question.correctOptions,question.natMin,question.natMax,question.explanation,question.solution]);
  let hash=2166136261;
  for (const character of text) hash=Math.imul(hash^character.codePointAt(0),16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
}

export function renderQuestionReport(question, context) {
  if (!question.id || !context) return '';
  const {examId,paper,version}=context;
  const revision=question.version ?? contentVersion(question);
  const correction=corrections.find(item=>item.examId===examId && item.questionId===question.id &&
    item.previousVersion===revision);
  const body=[`Exam: ${examId}`,`Paper: ${paper}`,`Question ID: ${question.id}`,
    `Question revision: ${revision}`,`Exam rules: ${version ?? 'Unrecorded'}`,'','Describe the problem:'].join('\n');
  const reportHref=new URL(reportUrl);
  reportHref.searchParams.set('body',body);
  reportHref.searchParams.set('title',`${categories[0]} · ${question.id}`);
  return `${correction?`<aside class="notice"><strong>Published correction</strong><p>${h(correction.summary)}</p>
      <p>Updated ${h(correction.publishedOn)} · Version ${h(correction.version)}</p></aside>`:''}
    <details class="review-report" data-question-report>
      <summary>Report a problem</summary>
      <label>Problem type <select>${categories.map(category=>`<option>${category}</option>`).join('')}</select></label>
      <p>GitHub reports are public. The draft includes the question reference.</p>
      <a class="ui-button" href="${h(reportHref.href)}" data-report-link target="_blank" rel="noopener">Open report draft on GitHub</a>
    </details>`;
}

export function updateReportLink(select, questionId) {
  const link=select.closest('[data-question-report]').querySelector('[data-report-link]');
  const url=new URL(link.href);
  url.searchParams.set('title',`${select.value} · ${questionId}`);
  link.href=url.href;
}
