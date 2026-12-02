import {readStored} from '../utils/safeStorage.js';
import {getAttemptRecords} from '../utils/attemptRepository.js';
import {indexPaperAttempts,libraryPaperKey,paperAttemptLabel,sectionPaperKey,sectionPaperTitle} from '../utils/paperProgress.js';
import { auth } from '../config/firebase';
import { EXAMS } from '../config/exams.js';
import { GROUP2_MAINS, group2StageNav } from '../config/group2Mains.js';
import { rrbStageNav } from '../config/rrbCbat.js';
import { EXAM_CATALOG, icon } from '../config/navigation.js';
import { countdownCard, bindCountdowns, stopCountdowns } from '../components/ExamCountdown.js';
import { examNotes, notesPanel, bindExamNotes } from '../components/ExamNotes.js';
import { bindMockLibrary, isPastPaper, mockLibrary, paperSourceLabel, testStats } from '../components/ExamMockLibrary.js';
import { escapeHtml as h, practiceMinutes, validatePaper } from '../utils/examEngine.js';
import { parseExamText } from '../utils/parseExamText.js';
import { reviewSbiPractice } from '../utils/sbiPractice.js';
import { MockTest } from './ExamRunner.js';
import {dailyPractice} from '../components/RrbStudy.js';
import {studyAttempts} from '../utils/rrbStudy.js';
import {selectRailwayPaperEdition} from '../utils/railwayPaperEdition.js';
import {hasRailwayReadingVariant} from '../config/railwayReading.js';
import { showToast } from '../utils/toast';

const stationMasterShortNotes = `<section class="surface" aria-labelledby="rrb-short-notes">
  <h2 id="rrb-short-notes">Short notes</h2>
  <div class="resource-list">
    <a class="resource-row" href="https://app.notion.com/p/42aa289da24f81d8ab20c914eafd0300" target="_blank" rel="noopener">
      <div>${icon('file')}<strong>Data Analysis</strong></div>
      <span>Open in Notion ↗</span>
    </a>
    <a class="resource-row" href="https://app.notion.com/p/42aa289da24f8164b852cf7639fe2661" target="_blank" rel="noopener">
      <div>${icon('file')}<strong>MODULE 1 - LESSON 2 Advanced Tabular Data Interpretation</strong></div>
      <span>Open in Notion ↗</span>
    </a>
    <a class="resource-row" href="https://app.notion.com/p/42aa289da24f81a5842ce6a32e3ce006" target="_blank" rel="noopener">
      <div>${icon('file')}<strong>MODULE 2 - LESSON 1 Bar Graph Interpretation</strong></div>
      <span>Open in Notion ↗</span>
    </a>
    <a class="resource-row" href="https://app.notion.com/p/42aa289da24f8122aed9f20404bc70b0" target="_blank" rel="noopener">
      <div>${icon('file')}<strong>Module 2 Lesson 2: Multiple Bar Graph Interpretation</strong></div>
      <span>Open in Notion ↗</span>
    </a>
  </div>
</section>`;

const sbiPapers = [
  ...Array.from({length:8},(_,i)=>({file:`sbi_clerk_expected_2026_paper_${i+1}`,title:`Practice set ${i+1}`,category:'Practice set'})),
  ...Array.from({length:7},(_,i)=>({file:`sbi_clerk_mock_${i+1}`,title:`Mock test ${i+1}`,category:'Model paper'})),
  ...['sep20_shift1','sep20_shift2','sep21_shift1'].map((shift,i)=>({file:`sbi_clerk_pyq_2025_${shift}`,title:['20 September · Shift 1','20 September · Shift 2','21 September · Shift 1'][i],category:'2025 memory-based'}))
];
const tabs=[['overview','Overview'],['mocks','Mock tests'],['syllabus','Syllabus'],['notes','Detailed notes'],['papers','Previous papers'],['progress','My progress']];
const challengeExams = new Set(['rrb','group2','group2-mains-1','group2-mains-2','gate']);
async function loadPaperBank(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error('Paper library could not be loaded. Please try again.');
  return response.json();
}
const fallbackTopics={
  English:'Reading comprehension; vocabulary; grammar; sentence and passage completion',
  'Numerical Ability':'Simplification; number series; arithmetic; percentages and ratios; data interpretation',
  Reasoning:'Puzzles and seating arrangements; inequalities; syllogisms; coding; relations and directions'
};
const paperViews=new WeakMap();
function read(key,fallback=[]){return readStored(key,fallback);}
function empty(title,body,link=''){return `<div class="empty-state">${icon('file')}<h3>${h(title)}</h3><p>${h(body)}</p>${link}</div>`;}
function relatedPapers(exam) {
  if(!exam.relatedPapers?.length) return '';
  return `<section class="mock-library-section">
    <h3>Archived NTPC Graduate papers</h3>
    <p>These English-language papers come from the earlier NTPC recruitment. Use them for overlapping topics and follow CEN 08/2026 for the current Station Master pattern.</p>
    <div class="resource-list" data-related-papers>${exam.relatedPapers.map(([label,url])=>
      `<a class="resource-row surface" href="${h(url)}" target="_blank" rel="noopener"><div>${icon('file')}<strong>${h(label)}</strong></div><span>Open archived PDF ↗</span></a>`).join('')}</div>
  </section>`;
}
export function createExamPrep(examId){
 const mains = GROUP2_MAINS[examId];
 const base = EXAM_CATALOG.find(exam=>exam.id===(mains?'group2':examId));
 const meta = mains ? {...base,route:mains.route,name:mains.name,description:mains.sections.map(([section])=>section).join(' · ')} : base;
 const notes=examNotes(examId);
 const sections=EXAMS[examId].sections.map(([name,count,text])=>({
   name,count,topics:(text||fallbackTopics[name]||'See the official syllabus for this section.').split(';').map(topic=>topic.trim())
 }));
 const totalTopics=sections.reduce((total,section)=>total+section.topics.length,0);
 const linkedNotes=new Map();
 for(const note of notes){
   for(const topic of note.syllabus){
     if(!linkedNotes.has(topic)) linkedNotes.set(topic,[]);
     linkedNotes.get(topic).push(note.id);
   }
 }
 return {
  papers:[],activeTab:'overview',loadError:null,
  cleanup(){stopCountdowns();this.revisionListener?.abort();},
  key(kind){return `exam-${kind}:${auth.currentUser?.uid}:${examId}`;},
  syllabusRevision(){
    const manual=new Set(read(this.key('progress')));
    const markedNotes=new Set(read(this.key('note-progress')));
    const coveredNotes=new Set();
    const fromNotes=new Set();
    for(const [topic,noteIds] of linkedNotes){
      if(noteIds.every(id=>markedNotes.has(id))) fromNotes.add(topic);
      if(manual.has(topic)) for(const id of noteIds) coveredNotes.add(id);
    }
    const counts=sections.map(({topics},i)=>topics.filter((_,j)=>{
      const id=`${i}-${j}`;
      return manual.has(id)||fromNotes.has(id);
    }).length);
    const completed=counts.reduce((total,count)=>total+count,0);
    return {manual,markedNotes,coveredNotes,fromNotes,counts,percent:totalTopics?Math.round(completed/totalTopics*100):0};
  },
  async load(){if(this.loaded)return;if(!this.loading)this.loading=this.loadLibrary().finally(()=>this.loading=null);return this.loading;},
  async loadLibrary(){
    if(this.loaded)return;
    if(examId==='sbi'){
      const response=await fetch('/exams/sbi-corrections.json');
      const corrections=response.ok?await response.json():[];

      this.papers=await Promise.all(sbiPapers.map(async p=>{
        try {
          const file=p.file+'.txt';
          const corrected=corrections.find(c=>c.file===file);
          if(corrected)return {...p,...corrected,category:['2025 memory-based','Practice reconstruction'].includes(p.category)?'Practice reconstruction':p.category,
            questions:reviewSbiPractice(corrected.questions,file)};
          const res=await fetch(`/pyqs/${file}`);
          if(!res.ok)throw Error('Paper could not be loaded');
          return {...p,provenance:p.category,questions:reviewSbiPractice(parseExamText(await res.text(),examId),file)};
        }
        catch(error){return {...p,questions:[],error:error.message};}
      }));
    }else{
      const [baseBank, challengeBank] = await Promise.allSettled([
        examId==='gate' ? [] : loadPaperBank(`/exams/${examId}.json`),
        challengeExams.has(examId) ? loadPaperBank(`/exams/challenges/${examId}.json`) : []
      ]);
      this.papers = [...(baseBank.value ?? []), ...(challengeBank.value ?? [])];
      if (baseBank.reason || challengeBank.reason) throw baseBank.reason || challengeBank.reason;
    }
    this.loaded=true;
  },
  async render(){
    const e=EXAMS[examId];
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    if(tabs.some(([key])=>key===params.get('tab')))this.activeTab=params.get('tab');
    const historyPromise=getAttemptRecords();
    try{await this.load();this.loadError=null;}catch(error){this.loadError=error.message;}
    const uploads=read(this.key('papers'));
    const history=await historyPromise;this.syncState=history.syncState;this.attempts=history.attempts.filter(a=>a.examId===examId);
    const uid=auth.currentUser?.uid;
    const active=read(`exam-active:${uid}`,null)?.pending;
    const editions=examId==='rrb'?this.papers.map(paper=>selectRailwayPaperEdition(
      paper,history.attempts.filter(a=>!a.examId || a.examId==='rrb'),history.syncState,active?.ownerId===uid?active:undefined
    )):this.papers;
    this.paperKeys=new Map([
      ...editions.map(paper=>[paper,libraryPaperKey(paper)]),
      ...uploads.map(paper=>[paper,libraryPaperKey(paper,true)])
    ]);
    this.available=[...this.paperKeys.keys()].sort((a,b)=>Number(!!this.paperView(a).errors.length)-Number(!!this.paperView(b).errors.length));
    this.paperAttempts=indexPaperAttempts(this.attempts,this.available.flatMap(paper=>{
      const key=this.paperKeys.get(paper);
      return [
        {key,title:paper.title,mode:paper.full===false?'practice':'full'},
        ...[...this.paperView(paper).sections.keys()].map(section=>({
          key:sectionPaperKey(key,section),title:sectionPaperTitle(paper.title,section),mode:'practice'
        }))
      ];
    }));
    const {manual,fromNotes,counts,percent}=this.syllabusRevision();
    const bookmarks=read(this.key('bookmarks'));
    return `<section id="prep-${examId}" class="workspace-page exam-workspace">
      <header class="exam-page-heading" style="--workspace-exam:${meta.color}"><div class="exam-heading-main"><a href="#/exams" class="back-link">← All exams</a><div class="exam-heading-title"><span class="exam-symbol" style="--exam-color:${meta.color}" aria-hidden="true">${meta.symbol}</span><div><span class="eyebrow">${meta.category} · ${h(e.version)}</span><h1>${h(meta.name)}</h1></div></div><p>${h(meta.description)}</p></div><button class="ui-button primary" data-open-tab="mocks">Find a mock test ${icon('arrow')}</button></header>
      ${group2StageNav(examId)}
      ${examId==='rrb'?rrbStageNav():''}
      ${countdownCard(mains?'group2-mains-1':examId)}
      <div class="prep-tab-strip"><nav role="tablist" class="prep-tabs" aria-label="${h(meta.name)} sections">${tabs.map(([key,label])=>`<button role="tab" id="tab-${examId}-${key}" aria-controls="panel-${examId}-${key}" aria-selected="${this.activeTab===key}" tabindex="${this.activeTab===key?0:-1}" data-prep-tab="${key}" aria-current="${this.activeTab===key?'page':'false'}" class="${this.activeTab===key?'active':''}">${label}</button>`).join('')}</nav><button class="tab-continuation" data-tabs-next aria-label="Next exam section">→</button></div>
      <div class="prep-panel" ${this.activeTab==='overview'?'':'hidden'} role="tabpanel" id="panel-${examId}-overview" aria-labelledby="tab-${examId}-overview" data-panel="overview">
        ${examId==='rrb' ? dailyPractice(this.attempts,auth.currentUser?.uid) : ''}
        <div class="exam-overview-grid ${examId==='rrb'?'':'countdown-overview-wide'}"><div><section class="surface"><div class="section-heading"><h2>Know your exam</h2><span class="subtle-tag">${examId==='group2'?'Screening test':'Exam pattern'}</span></div><div class="pattern-metrics"><div><strong>${e.count}</strong><span>Questions</span></div><div><strong>${e.marks}</strong><span>Marks</span></div><div><strong>${e.minutes}<small> min</small></strong><span>Duration</span></div><div><strong>${e.penalty===0?'None':e.penalty===.25?'−¼':'−⅓'}</strong><span>Wrong MCQ penalty${examId==='gate'?' × marks':''}</span></div></div><p class="muted">${h(e.note)}</p><details class="pattern-detail"><summary>Section breakdown & official rules</summary>${e.sections.length?`<table><thead><tr><th>Section</th><th>Questions</th></tr></thead><tbody>${e.sections.map(([name,n])=>`<tr><td>${h(name)}</td><td>${n}</td></tr>`).join('')}</tbody></table>`:''}<a href="${e.source}" target="_blank" rel="noopener">Read the official pattern ↗</a><small>Research checked ${e.checked}</small></details></section><section class="surface next-step"><span class="eyebrow">Your next step</span><h2>${this.attempts.length?'Build on your last attempt':'Start with a practice paper'}</h2><p>${this.attempts.length?'Review your answers, then practise the topics that need more attention.':'Read the instructions and try a mock test. You can also choose one section for a shorter session.'}</p><button class="ui-button primary" data-open-tab="${this.attempts.length?'progress':'mocks'}">${this.attempts.length?'Review my progress':'Browse mock tests'} ${icon('arrow')}</button></section></div><aside ${examId==='rrb'?'':'hidden'}>${examId==='rrb'?`<details class="surface selection-detail"><summary>What comes after the CBT?</summary><p>CBAT → document verification → A2 medical. Minimum CBT eligibility: UR/EWS 40%, OBC/SC 30%, ST 25%. Selection cutoffs vary.</p><p>CBAT requires T-score 42 in every battery, with no negative marking. Final merit weights: CBT 70%, CBAT 30%.</p></details>`:''}</aside></div>
      </div>
      <div class="prep-panel" ${this.activeTab==='mocks'?'':'hidden'} role="tabpanel" id="panel-${examId}-mocks" aria-labelledby="tab-${examId}-mocks" data-panel="mocks">
        ${mockLibrary({exam:e,accent:meta.color,symbol:meta.symbol,papers:this.available,viewPaper:p=>this.paperView(p),renderPaper:p=>this.paperCard(p),attemptCount:(p,section)=>this.attemptCount(p,section),importPanel:this.importPanel(),loadError:this.loadError})}
      </div>
      <div class="prep-panel" ${this.activeTab==='syllabus'?'':'hidden'} role="tabpanel" id="panel-${examId}-syllabus" aria-labelledby="tab-${examId}-syllabus" data-panel="syllabus"><div class="section-heading"><div><h2>Your syllabus checklist</h2><p>Check a topic directly, or mark all its linked notes revised. Saved on this device for your account.</p></div><span id="syllabus-percent" class="subtle-tag">${percent}% complete</span></div>${sections.length?`<div class="syllabus-progress"><div style="width:${Math.min(100,percent)}%"></div></div>${sections.map((s,i)=>`<details class="surface syllabus-section"><summary><span>${h(s.name)}</span><small>${s.count} questions · <span data-section-progress="${i}">${counts[i]}/${s.topics.length} revised</span></small></summary><div class="syllabus-topics">${s.topics.map((topic,j)=>`<label><input type="checkbox" data-topic="${i}-${j}" ${manual.has(`${i}-${j}`)?'checked':''}><span>${h(topic)} <small class="topic-note-coverage" data-topic-note-coverage ${fromNotes.has(`${i}-${j}`)?'':'hidden'}>Revised via notes</small></span></label>`).join('')}</div></details>`).join('')}`:`<div class="surface"><h2>GATE CS syllabus & planner</h2><p>Review subjects, track topic completion and organise your study notes.</p><a class="ui-button primary" href="#/study-planner">Open study planner ${icon('arrow')}</a></div>`}<a class="text-link" href="${e.source}" target="_blank" rel="noopener">Check the full official syllabus ↗</a>${examId==='sbi'?'<p class="muted">This checklist groups the main study areas. Refer to the official notice for the full syllabus and applicable language requirements.</p>':''}</div>
      <div class="prep-panel" ${this.activeTab==='papers'?'':'hidden'} role="tabpanel" id="panel-${examId}-papers" aria-labelledby="tab-${examId}-papers" data-panel="papers"><div class="section-heading"><div><h2>Previous papers & resources</h2><p>Keep historical papers alongside your current exam pattern.</p></div></div>${examId==='rrb'?'<div class="notice">No previous sitting of the standalone CEN 08/2026 exam was established in our research. Older NTPC papers cover some overlapping topics.</div>':''}${examId==='sbi'?`<p class="muted">These existing 2025 files are labelled memory-based. They are not verified official booklets.</p><div class="paper-grid">${this.available.filter(isPastPaper).map(p=>this.paperCard(p)).join('')}</div>`:examId==='gate'?`<a class="resource-row surface" href="#/pyq-mocks"><div>${icon('file')}<strong>GATE year-wise paper library</strong></div><span>Open library →</span></a>`:''}${relatedPapers(e)}<div class="resource-list">${(e.papers||[]).map(([label,url])=>`<a class="resource-row surface" href="${url}" target="_blank" rel="noopener"><div>${icon('file')}<strong>${h(label)}</strong></div><span>Open PDF / source ↗</span></a>`).join('')}</div><a class="text-link" href="${e.source}" target="_blank" rel="noopener">Official notification & rules ↗</a></div>
      <div class="prep-panel" ${this.activeTab==='progress'?'':'hidden'} role="tabpanel" id="panel-${examId}-progress" aria-labelledby="tab-${examId}-progress" data-panel="progress">${this.syncState==='offline'?'<div class="notice" role="status">Cloud history is unavailable. Showing results saved on this device.</div>':''}<div class="section-heading"><div><h2>My progress</h2><p>Results and revision for ${h(meta.name)}.</p></div><a href="#/analytics">All exam results →</a></div><div class="home-stats"><div><span>Completed attempts</span><strong>${this.attempts.length}</strong></div><div><span>Syllabus revised</span><strong data-progress-percent>${percent}%</strong></div><div><span>Bookmarked questions</span><strong>${bookmarks.length}</strong></div></div>${examId==='rrb'?stationMasterShortNotes:''}<section class="surface"><h2>Revision coverage</h2><p class="muted">Last practice: ${this.attempts.length?new Date(Math.max(...this.attempts.map(a=>Date.parse(a.timestamp)||0))).toLocaleDateString('en-IN'):'No completed attempts'}</p>${sections.map((s,i)=>`<div class="topic-score"><span>${h(s.name)}</span><strong data-section-progress="${i}">${counts[i]}/${s.topics.length} revised</strong></div>`).join('')}</section><section class="surface"><h2>Attempt history</h2>${this.attempts.length?this.attempts.map((a,i)=>`<button class="activity-row" data-attempt="${i}"><span class="activity-icon">${icon('chart')}</span><div><strong>${h(a.scope)}</strong><small>${new Date(a.timestamp).toLocaleDateString('en-IN')} · ${a.mode==='full'?'Full mock':'Section practice'}</small></div><b>${Number(a.score).toFixed(2)}<small> / ${a.totalPossibleMarks}</small></b>${icon('arrow')}</button>`).join(''):empty('Your first result is ahead','Take a mock or a section drill to begin tracking your progress.','<button class="ui-button" data-open-tab="mocks">Find a practice test</button>')}</section><div class="home-bottom"><section class="surface"><h2>Topics to revisit</h2>${this.weakTopics()}</section><section class="surface"><h2>Your bookmarks</h2><p>Save questions from your answer review and revisit them here.</p><button class="ui-button" id="bookmarks-${examId}" ${bookmarks.length?'':'disabled'}>Practise ${bookmarks.length} bookmarked questions</button></section></div></div>
      ${notesPanel(examId,this.activeTab==='notes',notes)}
    </section>`;
  },
  paperView(p){
    let view=paperViews.get(p);
    if(!view||view.examId!==examId||view.questions!==p.questions){
      const sections = new Map(EXAMS[examId].sections.map(([name])=>[name,[]]));
      const restrictSections = sections.size>0;
      for(const question of p.questions){
        const name = question?.section||question?.subject;
        if(typeof name!=='string'||!name||(!sections.has(name)&&restrictSections)) continue;
        if(!sections.has(name)) sections.set(name,[]);
        sections.get(name).push(question);
      }
      for(const [name,questions] of sections) if(!questions.length) sections.delete(name);
      view = {examId,questions:p.questions,errors:validatePaper(examId,p.questions,p.full!==false),sections};
      paperViews.set(p,view);
    }
    return view;
  },
  paperCard(p){
    const i=this.available.indexOf(p),{errors,sections}=this.paperView(p),e=EXAMS[examId];
    const full=p.full!==false, duration=full?e.minutes:practiceMinutes(e,p.questions.length);
    const attempts=this.attemptCount(p);
    const heading = isPastPaper(p)?'h3':'h4';
    return `<article class="surface paper-card" data-library-card data-paper-group="${full?'full':'drills'}"
      data-paper-type="${h(p.category||'Original model')}" data-paper-status="${errors.length?'unavailable':'ready'}" data-paper-attempts="${attempts}">
      <div class="paper-card-top"><span class="subtle-tag">${h(paperSourceLabel(p))}</span><span class="paper-attempt-label" data-completed="${attempts>0}">${paperAttemptLabel(attempts)}</span></div>
      <${heading}>${h(p.title)}</${heading}><p class="paper-count">${testStats(p.questions,duration)}</p>
      <details class="paper-provenance"><summary>Source & sections</summary>
        <p>${h(p.note||p.provenance||'Exam-pattern practice with answer review.')}</p>
        ${sections.size?`<label class="drill-picker"><span>Practise a section</span><select data-section="${i}" ${errors.length?'disabled':''}>
          <option value="">Choose section</option>${[...sections].map(([name,questions])=>`<option value="${h(name)}">${h(name)} · ${questions.length} Q</option>`).join('')}
        </select></label>`:''}
      </details>
      ${errors.length?`<details class="paper-issue"><summary>Unavailable · needs content correction</summary><p>${h(p.error||errors.slice(0,2).join(' · '))}</p></details>`:''}
      <div class="paper-actions"><button type="button" class="ui-button primary" data-paper="${i}" ${errors.length?'disabled':''}>${full?'Start full mock':'Start CBT drill'} ${icon('arrow')}</button></div>
    </article>`;
  },
  attemptCount(paper,section){
    const key=this.paperKeys.get(paper);
    return this.paperAttempts.get(section ? sectionPaperKey(key,section) : key);
  },
  async paperForLaunch(index){
    const shown=this.available[index];
    if(examId!=='rrb' || (!shown.diverseQuestions && !hasRailwayReadingVariant(shown))) return shown;
    const original=this.papers.find(paper=>paper.title===shown.title);
    if (!original) return shown;
    const uid=auth.currentUser?.uid, route=location.hash;
    const history=await getAttemptRecords({force:true});
    if(auth.currentUser?.uid!==uid || location.hash!==route) return null;
    const active=read(`exam-active:${uid}`,null)?.pending;
    return selectRailwayPaperEdition(original,history.attempts.filter(a=>!a.examId || a.examId==='rrb'),
      history.syncState,active?.ownerId===uid?active:undefined);
  },
  async startSection(index,name,mini=false){
    const key=this.paperKeys.get(this.available[index]);
    const paper=await this.paperForLaunch(index);
    if(!paper) return;
    const exam=EXAMS[examId];
    const section=this.paperView(paper).sections.get(name);
    const questions=mini?section.slice(0,8):section;
    const title=sectionPaperTitle(paper.title,mini?`${name} mini-section`:name);
    const paperKey=sectionPaperKey(key,mini?`${name} mini-section`:name);
    MockTest.startExam({examId,questions,title,paperKey,paperRevision:paper.revision,full:false,minutes:practiceMinutes(exam,questions.length)});
  },
  importPanel(){return `<details class="surface import-panel"><summary>Add your own paper <span>Advanced</span></summary><p>Import a reviewed JSON paper using the <a href="/exams/group2.json" target="_blank" rel="noopener">example format</a>. Required: title, provenance, questions with stable IDs, section, topic, options, answer key, marks, explanation and source.</p><label>Choose JSON file<input type="file" accept="application/json,.json" id="import-${examId}"></label><p id="import-status" role="status"></p></details>`;},
  weakTopics(){
    const topics=new Map();
    for (const attempt of this.attempts) {
      for (const question of attempt.responses ?? []) {
        if (!['correct','wrong'].includes(question.status)) continue;
        const topic=question.topic || question.section || question.subject || 'Other topics';
        const summary=topics.get(topic) ?? {attempted:0,wrong:0};
        summary.attempted++;
        if (question.status==='wrong') summary.wrong++;
        topics.set(topic,summary);
      }
    }
    return [...topics].filter(([,v])=>v.wrong>0).sort(([,a],[,b])=>b.wrong-a.wrong || b.attempted-a.attempted)
      .slice(0,5).map(([topic,v])=>`<div class="topic-score"><span>${h(topic)}</span><strong>${v.wrong} wrong out of ${v.attempted} attempted</strong></div>`).join('')
      || '<p class="muted">Topics appear here after you answer a question incorrectly.</p>';
  },
  selectTab(tab){
    this.activeTab=tab;
    const root=document.getElementById(`prep-${examId}`);if(!root)return;
    root.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==tab);
    root.querySelectorAll('[data-prep-tab]').forEach(el=>{const active=el.dataset.prepTab===tab;el.classList.toggle('active',active);el.setAttribute('aria-current',active?'page':'false');el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;if(active)el.scrollIntoView({block:'nearest',inline:'nearest'});});
    history.replaceState(null,'',`#/${meta.route}?tab=${tab}`);
  },
  init(){
    const root=document.getElementById(`prep-${examId}`);if(!root)return;
    localStorage.setItem('last-exam:'+auth.currentUser?.uid,examId);
    bindCountdowns();
    const progressKey=this.key('progress'),noteKey=this.key('note-progress');
    const dailyForm=root.querySelector('[data-daily-practice] form');
    if (dailyForm) dailyForm.onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(dailyForm);
      MockTest.startSkill(data.get('skill'),{minutes:Number(data.get('minutes')),outcome:'daily'});
    };
    const topics=[...root.querySelectorAll('[data-topic]')];
    const counters=[...root.querySelectorAll('[data-section-progress]')];
    const syllabusPercent=root.querySelector('#syllabus-percent');
    const progressPercent=root.querySelector('[data-progress-percent]');
    const bar=root.querySelector('.syllabus-progress>div');
    let refreshNotes;
    const refreshRevision=()=>{
      const revision=this.syllabusRevision();
      const {manual,fromNotes,counts,percent}=revision;
      refreshNotes?.(revision);
      for(const input of topics){
        input.checked=manual.has(input.dataset.topic);
        input.closest('label').querySelector('[data-topic-note-coverage]').hidden=!fromNotes.has(input.dataset.topic);
      }
      for(const counter of counters){
        const index=Number(counter.dataset.sectionProgress);
        counter.textContent=`${counts[index]}/${sections[index].topics.length} revised`;
      }
      syllabusPercent.textContent=`${percent}% complete`;
      progressPercent.textContent=`${percent}%`;
      if(bar) bar.style.width=`${percent}%`;
    };
    const recall=examId==='rrb'?{
      start:skill=>MockTest.startSkill(skill,{outcome:'recall',returnTo:location.hash}),
      summary:skill=>{
        const previous=studyAttempts(this.attempts).find(a=>a.study?.kind==='recall' && a.study.skill===skill);
        if (!previous) return '';
        const review=new Date(Date.parse(previous.timestamp)+(previous.correctCount===previous.totalQuestions?3:1)*86400000);
        return `${previous.correctCount} of ${previous.totalQuestions} correct · Next review ${review.toLocaleDateString('en-IN',{day:'numeric',month:'short'})}`;
      }
    }:null;
    refreshNotes=bindExamNotes(root,examId,notes,()=>this.selectTab('notes'),noteKey,refreshRevision,recall);
    for(const input of topics){
      input.onchange=()=>{
        const manual=new Set(read(progressKey));
        if(input.checked) manual.add(input.dataset.topic);
        else manual.delete(input.dataset.topic);
        try {
          localStorage.setItem(progressKey,JSON.stringify([...manual]));
        } catch {
          showToast('Your device could not save this revision.','warning');
        }
        refreshRevision();
      };
    }
    this.revisionListener?.abort();
    this.revisionListener=new AbortController();
    window.addEventListener('storage',event=>{
      if(event.key!==null && event.key!==progressKey && event.key!==noteKey) return;
      refreshRevision();
    },{signal:this.revisionListener.signal});
    refreshRevision();
    bindMockLibrary(root);
    root.querySelectorAll('[data-prep-tab]').forEach(el=>{el.onclick=()=>this.selectTab(el.dataset.prepTab);el.onkeydown=event=>{const buttons=[...root.querySelectorAll('[data-prep-tab]')],index=buttons.indexOf(el);let next;if(event.key==='ArrowRight')next=(index+1)%buttons.length;if(event.key==='ArrowLeft')next=(index+buttons.length-1)%buttons.length;if(event.key==='Home')next=0;if(event.key==='End')next=buttons.length-1;if(next!==undefined){event.preventDefault();this.selectTab(buttons[next].dataset.prepTab);buttons[next].focus();}};});
    root.querySelector('[data-tabs-next]')?.addEventListener('click',()=>{const index=tabs.findIndex(([key])=>key===this.activeTab);this.selectTab(tabs[(index+1)%tabs.length][0]);});
    root.querySelectorAll('[data-open-tab]').forEach(el=>el.onclick=()=>{this.selectTab(el.dataset.openTab);root.querySelector('[data-prep-tab][aria-selected="true"]')?.focus({preventScroll:true});root.querySelector('.prep-tabs').scrollIntoView({block:'start'});});
    root.querySelectorAll('[data-paper]').forEach(button=>button.onclick=async()=>{
      const index=Number(button.dataset.paper);
      const key=this.paperKeys.get(this.available[index]);
      const paper=await this.paperForLaunch(index);
      if(!paper) return;
      MockTest.startExam({examId,questions:paper.questions,title:paper.title,paperKey:key,paperRevision:paper.revision,
        full:paper.full!==false,minutes:practiceMinutes(EXAMS[examId],paper.questions.length)});
    });
    root.querySelectorAll('[data-section]').forEach(el=>el.onchange=()=>{if(el.value)this.startSection(Number(el.dataset.section),el.value);});
    root.querySelectorAll('[data-launch-section]').forEach(el=>el.onclick=()=>this.startSection(Number(el.dataset.launchSection),el.dataset.examSubject));
    root.querySelectorAll('[data-launch-mini]').forEach(el=>el.onclick=()=>this.startSection(Number(el.dataset.launchMini),el.dataset.examSubject,true));
    root.querySelectorAll('[data-attempt]').forEach(el=>el.onclick=()=>{MockTest.ownerId=auth.currentUser?.uid;MockTest.result=this.attempts[Number(el.dataset.attempt)];MockTest.pending=null;MockTest.saveMessage='Saved device attempt';window.location.hash='#/mock-test?attempt='+encodeURIComponent(this.attempts[Number(el.dataset.attempt)].id);});
    root.querySelector(`#bookmarks-${examId}`).onclick=()=>{const ids=read(this.key('bookmarks'));const questions=[...new Map(this.available.flatMap(p=>p.questions).filter(q=>ids.includes(q.id)).map(q=>[q.id,q])).values()];MockTest.startExam({examId,questions,title:'Bookmarked questions',full:false,minutes:Math.max(1,questions.length*2)});};
    root.querySelector(`#import-${examId}`).onchange=async event=>{const status=root.querySelector('#import-status');try{const file=event.target.files[0];if(!file)return;if(file.size>3000000)throw Error('Maximum JSON size is 3 MB');const p=JSON.parse(await file.text());const errors=validatePaper(examId,p.questions,true);if(!p.title||!p.provenance)errors.push('Title and provenance are required');if(p.questions?.some(q=>!q.explanation||!q.source))errors.push('Every question needs an explanation and source');if(errors.length)throw Error(errors.slice(0,5).join(' · '));const rows=read(this.key('papers'));rows.push(p);localStorage.setItem(this.key('papers'),JSON.stringify(rows));showToast('Paper imported','success');this.activeTab='mocks';root.outerHTML=await this.render();this.init();}catch(err){status.textContent=err.message;}};
    root.querySelector('#retry-papers')?.addEventListener('click',async()=>{this.loaded=false;root.outerHTML=await this.render();this.init();});
  }
};}
export const Group2=createExamPrep('group2');
export const Group2MainsPaper1=createExamPrep('group2-mains-1');
export const Group2MainsPaper2=createExamPrep('group2-mains-2');
export const StationMaster=createExamPrep('rrb');
export const UnifiedSbi=createExamPrep('sbi');
export const GatePrep=createExamPrep('gate');
