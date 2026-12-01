import {escapeHtml as h} from '../utils/examEngine.js';
import {nextStudy, skillFor, skills, studyAttempts, studyState, updateStudy} from '../utils/rrbStudy.js';
import {readStored} from '../utils/safeStorage.js';

const reasons=['Concept gap','Misread the question','Calculation slip','Ran out of time'];
const outcomes={wrong:'Incorrect',skipped:'Skipped',correct:'Correct but marked'};

export function dailyPractice(attempts, uid) {
  const recommendation=nextStudy(attempts);
  const saved=readStored(`exam-active:${uid}`,null);
  const resume=saved?.pending?.ownerId===uid && saved.pending.study && (saved.deadline>Date.now() || Number.isFinite(saved.pausedAt));
  return `<section class="surface" data-daily-practice><h2>Today’s practice</h2><p>${h(recommendation.reason)}</p>
    ${resume ? '<a class="ui-button" href="#/mock-test?resume=study">Resume practice</a>' :
      `<form><label>Skill <select name="skill">${Object.entries(skills).map(([id,skill])=>
        `<option value="${id}" ${id===recommendation.skill?'selected':''}>${h(skill.title)}</option>`).join('')}</select></label>
      <label>Minutes <select name="minutes"><option>10</option><option selected>20</option><option>40</option></select></label>
      <button class="ui-button primary">Start practice</button></form>`}</section>`;
}

export function mistakeNotebook(attempts, uid) {
  const groups=new Map();
  for (const attempt of studyAttempts(attempts)) {
    (attempt.responses ?? attempt.mistakes ?? []).forEach((question,index)=>{
      const outcome=question.status ?? 'wrong';
      if (!question.id || !Object.hasOwn(outcomes,outcome) || (outcome==='correct' && !question.markedForReview)) return;
      const title=skills[skillFor(question)]?.title ?? question.topic ?? question.section ?? 'Other topics';
      if (!groups.has(title)) groups.set(title,new Map());
      const questions=groups.get(title);
      if (!questions.has(question.id)) questions.set(question.id,{question,entries:[]});
      questions.get(question.id).entries.push({attempt,index,outcome});
    });
  }
  const {tags}=studyState(uid);
  return `<details class="surface" data-mistake-notebook><summary><strong>Station Master mistake notebook</strong></summary>
    ${groups.size ? `<label>Show <select data-notebook-filter><option value="">All questions</option>
      ${Object.entries(outcomes).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label>`
      : '<p>Complete a Station Master mock to see questions to revisit.</p>'}
    ${[...groups].map(([title,questions])=>`<details data-notebook-group><summary>${h(title)} · ${questions.size} questions</summary>
      ${[...questions.values()].map(({question,entries})=>`<article class="surface" data-notebook-item>
        <p>${h(question.question)}</p>
        <label>What happened? <select data-mistake-tag="${h(question.id)}"><option value="">Choose a reason</option>
          ${reasons.map(reason=>`<option ${tags[question.id]===reason?'selected':''}>${reason}</option>`).join('')}
        </select></label>
        <ul>${entries.map(({attempt,index,outcome})=>`<li data-notebook-outcome="${outcome}"><a href="#/${attempt.responses?.length?
          `mock-test?attempt=${encodeURIComponent(attempt.id)}&amp;question=${index}`:`analytics?id=${encodeURIComponent(attempt.id)}`}">${h(attempt.scope || 'Attempt')}</a> · ${outcomes[outcome]}</li>`).join('')}</ul>
      </article>`).join('')}</details>`).join('')}
    <p role="status" data-notebook-status></p></details>`;
}

export function bindMistakeNotebook(root, uid) {
  if (!root) return;
  root.onchange=event=>{
    const input=event.target;
    if (input.matches('[data-mistake-tag]')) {
      const saved=updateStudy(uid,state=>{state.tags[input.dataset.mistakeTag]=input.value;});
      if (!saved) input.value=studyState(uid).tags[input.dataset.mistakeTag] ?? '';
      root.querySelector('[data-notebook-status]').textContent=saved?'Reason saved.':'Your device could not save this reason.';
    }
    if (!input.matches('[data-notebook-filter]')) return;
    for (const group of root.querySelectorAll('[data-notebook-group]')) {
      const items=[...group.querySelectorAll('[data-notebook-item]')];
      for (const item of items) {
        const entries=[...item.querySelectorAll('[data-notebook-outcome]')];
        for (const entry of entries) entry.hidden=Boolean(input.value && entry.dataset.notebookOutcome!==input.value);
        item.hidden=entries.every(entry=>entry.hidden);
      }
      group.hidden=items.every(item=>item.hidden);
    }
  };
}
