import { escapeHtml as h } from '../utils/examEngine.js';
import { icon } from '../config/navigation.js';
import { normaliseQuestions } from '../utils/examAdapters.js';
import { getAttemptRecords } from '../utils/attemptRepository.js';
import { indexPaperAttempts, paperAttemptLabel } from '../utils/paperProgress.js';
import { db } from '../config/firebase';
import { showToast } from '../utils/toast';
import { MockTest } from './MockTest';
import {gateNotePractice} from '../config/examStudyLinks.js';
import {loadPublishedQuestions} from '../utils/questionBank.js';

const yearTitle = year => `GATE CS ${year} question-bank practice`;
const yearKey = year => `year:${year}`;

export const PyqMocks = {
  async render() {
    const note=new URLSearchParams(location.hash.split('?')[1]).get('note');
    if (Object.hasOwn(gateNotePractice,note)) {
      const {subject,ids,title}=gateNotePractice[note];
      const questions=await loadPublishedQuestions({subject}).catch(()=>[]);
      this.topicQuestions=normaliseQuestions('gate',questions.filter(q=>ids.includes(q.id)));
      return `<section class="workspace-page"><header class="page-heading"><div><h1>${h(title)}</h1>
        <a href="#/gate?tab=notes&amp;note=${encodeURIComponent(note)}">Return to notes</a></div></header>
        <section class="surface"><h2>Previous-year practice</h2>
        ${this.topicQuestions.length?`<ul>${this.topicQuestions.map(q=>`<li>${h(q.year)} · ${h(q.type)}${/^\/pyqs\/[\w-]+\.txt$/.test(q.source)?` · <a href="${h(q.source)}">Indexed source</a>`:''}</li>`).join('')}</ul>
          <button class="ui-button" type="button" data-start-topic>Start topic practice</button>`:
          '<p>The questions could not be loaded. Reload the page to try again.</p>'}</section></section>`;
    }
    const [questions,{attempts}]=await Promise.all([db.getQuestions(),getAttemptRecords()]);
    const allQuestions=questions.filter(q=>!/sbi|english language|quantitative aptitude|reasoning ability/i.test(q.subject||''));
    const groups=Object.create(null);allQuestions.forEach(q=>{if(q.year)(groups[q.year]??=[]).push(q);});
    const years=Object.keys(groups).sort((a,b)=>b-a);
    const counts=indexPaperAttempts(attempts.filter(a=>a.examId==='gate'),years.map(year=>({
      key:yearKey(year),title:yearTitle(year),mode:'practice'
    })));
    return `<div class="workspace-page">
      <header class="page-heading"><div><a class="back-link" href="#/gate?tab=papers">← GATE preparation</a>
      <span class="eyebrow">GATE CS & IT</span><h1>Year-wise paper library</h1>
      <p>Practise questions from the indexed bank, organised by year. A year’s question pool may contain partial papers or multiple sets.</p></div></header>
      <div class="notice">These sessions use the available question bank. Question counts and total marks may differ from a complete official paper.</div>
      <div class="paper-grid">${years.map(year=>{
        const count=counts.get(yearKey(year));
        return `<article class="surface paper-card"><div class="paper-card-top"><span class="subtle-tag">Question bank</span>
          <span class="paper-count">${groups[year].length} questions</span></div><h2>GATE CS ${h(year)}</h2>
          <span class="paper-attempt-label" data-completed="${count>0}">${paperAttemptLabel(count)}</span>
          <div class="button-row"><button class="ui-button primary start-pyq-mock-btn" data-year="${h(year)}">Start CBT practice ${icon('arrow')}</button>
          <a class="ui-button" href="#/practice">Choose a topic</a></div></article>`;
      }).join('')}</div>
      ${years.length?'':'<section class="surface empty-state"><h2>No papers indexed yet</h2><p>Add question material using the import tools in Question practice.</p><a href="#/practice">Open question practice →</a></section>'}</div>`;
  },

  async init() {
    window.scrollTo(0, 0);
    document.querySelector('[data-start-topic]')?.addEventListener('click',()=>MockTest.startExam({
      examId:'gate',questions:this.topicQuestions,title:'GATE previous-year topic practice',full:false,minutes:15
    }));

    // Bind Start Mock button triggers
    document.querySelectorAll('.start-pyq-mock-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const year = btn.getAttribute('data-year');
        showToast(`Loading GATE ${year} Mock Paper...`, "info");

        // Query all questions for this year
        const allQs = (await db.getQuestions({ year })).filter(q => !/sbi|english language|quantitative aptitude|reasoning ability/i.test(q.subject||''));

        if (allQs.length === 0) {
          showToast(`No questions found in the database for year ${year}.`, "warning");
          return;
        }

        // Sort questions logically by subject & topic
        const sortedQs = allQs.sort((a, b) => {
          if (a.subject !== b.subject) return a.subject.localeCompare(b.subject);
          return a.topic.localeCompare(b.topic);
        });

        MockTest.startExam({examId:'gate',questions:normaliseQuestions('gate',sortedQs),title:yearTitle(year),paperKey:yearKey(year),full:false,minutes:180});
      });
    });

  }
};
