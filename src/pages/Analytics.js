import {readStored} from '../utils/safeStorage.js';
import {getAttemptRecords} from '../utils/attemptRepository.js';
import {bindMistakeNotebook,mistakeNotebook} from '../components/RrbStudy.js';
import { escapeHtml } from '../utils/examEngine.js';
function safeAttempt(a){const clean=v=>{if(Array.isArray(v))return v.map(clean);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clean(x)]));return typeof v==='string'?escapeHtml(v):v;};return clean(a);}
import { EXAMS } from '../config/exams.js';
import { auth } from '../config/firebase';
import { db, SUBJECT_SYLLABUS } from '../config/firebase';
import { showToast } from '../utils/toast';
import { Chart } from 'chart.js/auto';

function hasFullReport(attempt) {
  return Object.hasOwn(EXAMS, attempt.examId) && Array.isArray(attempt.responses) && attempt.responses.length > 0;
}

export const Analytics = {
  cleanup(){this.pieChart?.destroy();this.pieChart=null;},
  // State
  examFilter: '',
  viewMode: 'list',        // 'list' | 'detail'
  activeAttemptId: null,
  selectedSubjectFilter: '',
  activeReviewFilter: 'all',

  async render() {
    // Support deep-link: #/analytics?id=<attemptId>
    const urlHash = window.location.hash;
    const queryParams = new URLSearchParams(urlHash.split('?')[1] || '');
    const urlAttemptId = queryParams.get('id');

    const changedAttempt = this.activeAttemptId !== urlAttemptId;
    if (changedAttempt) this.activeReviewFilter = 'all';
    this.viewMode = urlAttemptId ? 'detail' : 'list';
    this.activeAttemptId = urlAttemptId;

    if (this.viewMode === 'detail' && this.activeAttemptId) {
      return this.renderAttemptDetail(this.activeAttemptId, changedAttempt);
    }
    return this.renderAttemptList();
  },

  // ─────────────────────────────────────────────────────────────
  // ATTEMPT LIST VIEW
  // ─────────────────────────────────────────────────────────────
  async renderAttemptList() {
    const allAttempts = (await getAttemptRecords()).attempts;
    const attempts = this.examFilter ? allAttempts.filter(a=>a.examId===this.examFilter || (this.examFilter==='legacy'&&!a.examId)) : allAttempts;

    if (attempts.length === 0) {
      return `
        <div class="flex flex-col gap-8">
          <!-- Header -->
          <div>
            <h3 class="font-display font-extrabold text-2xl text-slate-900 dark:text-white">Results & mistakes</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Review past tests, understand your mistakes and choose what to practise next.</p>
          </div>
          <div class="glass-panel p-16 text-center rounded-2xl flex flex-col items-center justify-center">
            <div class="h-20 w-20 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-400 rounded-full flex items-center justify-center text-3xl mb-6">
              <i class="fa-solid fa-clipboard-list"></i>
            </div>
            <h4 class="font-display font-bold text-xl text-slate-700 dark:text-slate-300">No Attempts Yet</h4>
            <p class="text-sm text-slate-400 dark:text-slate-500 mt-2 max-w-xs">Complete a mock test to see your performance analysis, score breakdown, and mistake archive here.</p>
            <a href="#/mock-test" class="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary-600/20 transition-all active:scale-95">
              <i class="fa-solid fa-play"></i> Start a Mock Test
            </a>
          </div>
        </div>
      `;
    }

    // Aggregate stats
    const notebook=!this.examFilter || this.examFilter==='rrb' ? mistakeNotebook(attempts,auth.currentUser?.uid) : '';
    const totalTests = attempts.length;
    const avgScore = (attempts.reduce((s, a) => s + a.score, 0) / totalTests).toFixed(1);
    const avgAccuracy = Math.round(attempts.reduce((s, a) => s + a.accuracy, 0) / totalTests);
    const totalMistakes = attempts.reduce((s, a) => s + (a.mistakes?.length || 0), 0);
    const paperResults=new Map();
    for (const attempt of attempts.filter(a=>a.mode==='full' && a.paperKey).slice().sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp))) {
      const key=JSON.stringify([attempt.examId,attempt.paperKey,attempt.ruleVersion]);
      if (!paperResults.has(key)) paperResults.set(key,[]);
      paperResults.get(key).push(attempt);
    }
    const firstAttempts=[...paperResults.values()].map(records=>records[0]);
    const retakes=[...paperResults.values()].flatMap(records=>records.slice(1));
    const brief=records=>{
      const scored=records.filter(a=>Number.isFinite(a.score) && a.totalPossibleMarks>0);
      return scored.length?`${scored.length} scored · ${(scored.reduce((sum,a)=>sum+100*a.score/a.totalPossibleMarks,0)/scored.length).toFixed(1)}% average`:'No scored attempts';
    };

    // Subject weakness analysis
    const subjectMistakeCounts = {};
    attempts.forEach(a => (a.mistakes || []).forEach(m => {
      subjectMistakeCounts[m.subject] = (subjectMistakeCounts[m.subject] || 0) + 1;
    }));
    const weakestSubject = escapeHtml(Object.keys(subjectMistakeCounts).sort((a, b) => subjectMistakeCounts[b] - subjectMistakeCounts[a])[0]);

    return `
      <div class="flex flex-col gap-8">
        <!-- Page Header -->
        ${notebook}
        ${paperResults.size?`<section class="surface"><h3>Practice performance</h3><dl>
          <div><dt>First full-mock attempts</dt><dd>${brief(firstAttempts)}</dd></div>
          <div><dt>Full-mock retakes</dt><dd>${brief(retakes)}</dd></div>
          <div><dt>Short practice</dt><dd>${brief(attempts.filter(a=>a.mode==='practice'))}</dd></div>
        </dl></section>`:''}
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 class="font-display font-extrabold text-2xl text-slate-900 dark:text-white">Results & mistakes</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Click on any attempt to view detailed question-by-question analysis.</p>
          </div>
          <a href="#/mock-test" class="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-primary-600/20 transition-all active:scale-95">
            <i class="fa-solid fa-plus"></i> New Mock Test
          </a>
        </div>

        <!-- Summary Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Attempts</p>
            <h3 class="font-display font-extrabold text-3xl text-primary-600 dark:text-primary-400 mt-1">${totalTests}</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Score</p>
            <h3 class="font-display font-extrabold text-3xl text-emerald-500 dark:text-emerald-400 mt-1">${avgScore}</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Accuracy</p>
            <h3 class="font-display font-extrabold text-3xl text-indigo-500 dark:text-indigo-400 mt-1">${avgAccuracy}%</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weakest Topic</p>
            <h3 class="font-display font-bold text-sm text-rose-500 dark:text-rose-400 mt-2 leading-tight">${weakestSubject || 'None yet'}</h3>
          </div>
        </div>

        <p class="text-sm text-slate-500">These are raw practice scores. Official rank, normalization and qualifying cutoffs cannot be inferred from these attempts.</p>
        <!-- Attempts List -->
        <div>
          <h4 class="font-display font-bold text-lg text-slate-900 dark:text-white mb-4">
            <i class="fa-solid fa-history mr-2 text-primary-500"></i>Attempt History
          </h4>
          <div class="flex flex-col gap-3" id="attempts-list-container">
            ${attempts.map((record, i) => {
              const att = safeAttempt(record);
              const id = encodeURIComponent(record.id);
              const href = hasFullReport(record) ? '#/mock-test?attempt=' + id + '&amp;from=history' : '#/analytics?id=' + id;
              const date = new Date(att.timestamp);
              const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
              const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
              const minutes = Math.floor(att.timeSpentSeconds / 60);
              const seconds = att.timeSpentSeconds % 60;
              const accuracy = att.accuracy || 0;
              const accuracyColor = accuracy >= 70 ? 'text-emerald-500' : accuracy >= 40 ? 'text-amber-500' : 'text-rose-500';
              const scorePct = att.totalPossibleMarks > 0 ? Math.round((att.score / att.totalPossibleMarks) * 100) : 0;
              const mistakeCount = att.mistakes?.length || 0;
              
              return `
              <div class="glass-panel rounded-2xl overflow-hidden border border-slate-200/60 dark:border-slate-800/60 hover:border-primary-500/40 transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/5 group attempt-card"
                   data-attempt-id="${att.id}">
                <a href="${href}" class="attempt-report-link flex items-center gap-4 p-5"
                   aria-label="View report for ${att.scope || 'Mock Test'} on ${dateStr} at ${timeStr}">
                  
                  <!-- Attempt number badge -->
                  <div class="flex-shrink-0 h-11 w-11 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-display font-extrabold text-sm shadow-md shadow-primary-500/20">
                    #${totalTests - i}
                  </div>

                  <!-- Main Info -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-display font-bold text-slate-900 dark:text-white text-sm truncate">${att.scope || 'Mock Test'}</span>
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${att.mode === 'Full-Length' ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400' : 'bg-primary-100 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400'}">${att.mode}</span>
                    </div>
                    <div class="flex items-center gap-3 mt-1 text-[11px] text-slate-400 flex-wrap">
                      <span><i class="fa-regular fa-calendar mr-1"></i>${dateStr} at ${timeStr}</span>
                      <span><i class="fa-regular fa-clock mr-1"></i>${minutes}m ${seconds}s</span>
                      <span><i class="fa-solid fa-bug mr-1 text-rose-400"></i>${mistakeCount} mistake${mistakeCount !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <!-- Score metrics -->
                  <div class="flex-shrink-0 flex items-center gap-4 pr-2">
                    <div class="text-center hidden sm:block">
                      <p class="text-[10px] font-bold text-slate-400 uppercase">Score</p>
                      <p class="font-display font-extrabold text-lg text-slate-800 dark:text-slate-200">${Number(att.score).toFixed(2)}<span class="text-xs text-slate-400 font-normal">/${att.totalPossibleMarks}</span></p>
                    </div>
                    <div class="text-center hidden sm:block">
                      <p class="text-[10px] font-bold text-slate-400 uppercase">Accuracy</p>
                      <p class="font-display font-extrabold text-lg ${accuracyColor}">${accuracy}%</p>
                    </div>

                    <!-- Score ring -->
                    <div class="relative h-12 w-12 flex-shrink-0">
                      <svg class="h-full w-full -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" fill="none" class="stroke-slate-200 dark:stroke-slate-700" stroke-width="3"></circle>
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="${accuracy >= 70 ? '#22c55e' : accuracy >= 40 ? '#f59e0b' : '#ef4444'}" stroke-width="3"
                          stroke-dasharray="${scorePct} 100" stroke-linecap="round"></circle>
                      </svg>
                      <div class="absolute inset-0 flex items-center justify-center">
                        <span class="text-[10px] font-extrabold ${accuracyColor}">${scorePct}%</span>
                      </div>
                    </div>

                    <!-- Arrow icon -->
                    <i class="fa-solid fa-chevron-right text-slate-300 dark:text-slate-600 group-hover:text-primary-500 group-hover:translate-x-1 transition-all"></i>
                  </div>
                </a>

                <!-- Progress bar -->
                <div class="h-1 bg-slate-100 dark:bg-slate-800">
                  <div class="h-1 transition-all duration-500 ${accuracy >= 70 ? 'bg-emerald-500' : accuracy >= 40 ? 'bg-amber-500' : 'bg-rose-500'}" style="width: ${accuracy}%"></div>
                </div>

                <!-- Delete button row -->
                <div class="px-5 py-2.5 border-t border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-darkbg-50/20 flex justify-between items-center">
                  <span class="text-[10px] text-slate-400">
                    ${att.correctCount} correct · ${att.wrongCount} wrong · ${att.skippedCount} skipped
                  </span>
                  <button class="delete-attempt-btn flex items-center gap-1.5 text-[11px] font-bold text-rose-400 hover:text-rose-600 dark:text-rose-500 dark:hover:text-rose-400 transition-colors px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          type="button" data-attempt-id="${att.id}">
                    <i class="fa-solid fa-trash-can"></i> Delete
                  </button>
                </div>
              </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // ─────────────────────────────────────────────────────────────
  // ATTEMPT DETAIL VIEW
  // ─────────────────────────────────────────────────────────────
  async renderAttemptDetail(attemptId, focusReport) {
    const attempts = (await getAttemptRecords()).attempts;
    const found = attempts.find(a => a.id === attemptId);
    const att = found ? safeAttempt(found) : null;

    if (!att) {
      return `
        <div class="glass-panel p-8 rounded-2xl text-center">
          <i class="fa-solid fa-triangle-exclamation text-rose-500 text-3xl mb-4"></i>
          <h4 tabindex="-1" ${focusReport ? 'data-focus-attempt-report' : ''} class="font-display font-bold text-lg text-slate-800 dark:text-white">Attempt Not Found</h4>
          <p class="text-xs text-slate-400 mt-1">We couldn't retrieve this mock test attempt.</p>
          <button id="btn-back-to-list" class="inline-flex mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg text-xs font-semibold">
            ← Back to Attempts
          </button>
        </div>
      `;
    }

    const date = new Date(att.timestamp);
    const dateStr = date.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const minutes = Math.floor(att.timeSpentSeconds / 60);
    const seconds = att.timeSpentSeconds % 60;
    const accuracy = att.accuracy || 0;
    const hasResultCharts = hasFullReport(found);

    // Subject breakdown from mistakes
    const subjectBreakdown = {};
    (att.mistakes || []).forEach(m => {
      if (!subjectBreakdown[m.subject]) subjectBreakdown[m.subject] = { hard: 0, medium: 0, easy: 0, total: 0 };
      subjectBreakdown[m.subject][m.difficulty?.toLowerCase() || 'medium']++;
      subjectBreakdown[m.subject].total++;
    });

    return `
      <div class="flex flex-col gap-8">
        <!-- Header -->
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="flex items-center gap-3">
            <button id="btn-back-to-list" class="h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 transition-all">
              <i class="fa-solid fa-arrow-left"></i>
            </button>
            <div>
              <h3 tabindex="-1" ${focusReport ? 'data-focus-attempt-report' : ''} class="font-display font-bold text-xl text-slate-900 dark:text-white">${att.scope || 'Mock Test'} — Analysis</h3>
              <p class="text-xs text-slate-400 mt-0.5">${dateStr} · ${timeStr}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${hasResultCharts ? `<a class="ui-button" href="#/mock-test?attempt=${encodeURIComponent(attemptId)}">Open result charts</a>` : ''}
            <button id="btn-delete-this-attempt" class="flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-500 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all" data-attempt-id="${att.id}">
              <i class="fa-solid fa-trash-can"></i> Delete Attempt
            </button>
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div class="glass-panel p-5 rounded-2xl text-center col-span-1">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Score</p>
            <h3 class="font-display font-extrabold text-2xl text-primary-600 dark:text-primary-400 mt-1">${Number(att.score).toFixed(2)}<span class="text-sm font-normal text-slate-400">/${att.totalPossibleMarks}</span></h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accuracy</p>
            <h3 class="font-display font-extrabold text-2xl ${accuracy >= 70 ? 'text-emerald-500' : accuracy >= 40 ? 'text-amber-500' : 'text-rose-500'} mt-1">${accuracy}%</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Correct / Wrong</p>
            <h3 class="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-200 mt-1">${att.correctCount} <span class="text-xs text-slate-400">vs</span> ${att.wrongCount}</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Negative Marks</p>
            <h3 class="font-display font-extrabold text-2xl text-rose-500 dark:text-rose-400 mt-1">-${Number(att.negativeMarks||0).toFixed(2)}</h3>
          </div>
          <div class="glass-panel p-5 rounded-2xl text-center col-span-2 md:col-span-1">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time Taken</p>
            <h3 class="font-display font-semibold text-xl text-slate-800 dark:text-slate-200 mt-1.5">${minutes}m ${seconds}s</h3>
          </div>
        </div>

        <!-- Score Visual Bar -->
        <div class="glass-panel p-5 rounded-2xl">
          <div class="flex justify-between items-center mb-3">
            <h4 class="font-bold text-sm text-slate-700 dark:text-slate-300">Score Breakdown</h4>
            <span class="text-xs text-slate-400">${att.correctCount + att.wrongCount + att.skippedCount} total questions</span>
          </div>
          <div class="flex h-3 rounded-full overflow-hidden gap-px">
            <div class="bg-emerald-500 transition-all" style="width: ${att.totalPossibleMarks > 0 ? (att.correctCount / (att.correctCount + att.wrongCount + att.skippedCount) * 100) : 0}%" title="Correct"></div>
            <div class="bg-rose-500 transition-all" style="width: ${att.totalPossibleMarks > 0 ? (att.wrongCount / (att.correctCount + att.wrongCount + att.skippedCount) * 100) : 0}%" title="Wrong"></div>
            <div class="bg-slate-200 dark:bg-slate-700 flex-1" title="Skipped"></div>
          </div>
          <div class="flex gap-4 mt-2 text-[11px] font-semibold">
            <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-emerald-500"></span> ${att.correctCount} Correct</span>
            <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-rose-500"></span> ${att.wrongCount} Wrong</span>
            <span class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-slate-300"></span> ${att.skippedCount} Skipped</span>
          </div>
        </div>

        <!-- Subject Performance Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Subject-wise mistake breakdown -->
          ${Object.keys(subjectBreakdown).length > 0 ? `
          <div class="glass-panel p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <h4 class="font-bold text-sm text-slate-700 dark:text-slate-300 mb-4">
                <i class="fa-solid fa-chart-bar mr-2 text-primary-500"></i>Subject-wise Mistake Breakdown
              </h4>
              <div class="flex flex-col gap-3">
                ${Object.entries(subjectBreakdown).sort((a, b) => b[1].total - a[1].total).map(([sub, data]) => `
                  <div class="flex items-center gap-3">
                    <div class="w-40 text-xs font-semibold text-slate-600 dark:text-slate-400 truncate flex-shrink-0">${sub}</div>
                    <div class="flex-1 flex h-6 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                      ${data.easy > 0 ? `<div class="bg-emerald-400 flex items-center justify-center text-[9px] font-bold text-white" style="width:${(data.easy/data.total*100).toFixed(0)}%">${data.easy}</div>` : ''}
                      ${data.medium > 0 ? `<div class="bg-amber-400 flex items-center justify-center text-[9px] font-bold text-white" style="width:${(data.medium/data.total*100).toFixed(0)}%">${data.medium}</div>` : ''}
                      ${data.hard > 0 ? `<div class="bg-rose-500 flex items-center justify-center text-[9px] font-bold text-white" style="width:${(data.hard/data.total*100).toFixed(0)}%">${data.hard}</div>` : ''}
                    </div>
                    <div class="w-8 text-xs font-bold text-rose-500 text-right">${data.total}</div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="flex gap-3 mt-4 text-[10px] font-semibold text-slate-500 border-t border-slate-100 dark:border-white/[0.04] pt-3">
              <span><span class="inline-block h-2 w-2 rounded bg-emerald-400 mr-1"></span>Easy</span>
              <span><span class="inline-block h-2 w-2 rounded bg-amber-400 mr-1"></span>Medium</span>
              <span><span class="inline-block h-2 w-2 rounded bg-rose-500 mr-1"></span>Hard</span>
            </div>
          </div>
          ` : `
          <div class="glass-panel p-5 rounded-2xl flex items-center justify-center text-center">
            <div>
              <i class="fa-solid fa-circle-check text-emerald-500 text-3xl mb-2"></i>
              <h5 class="text-xs font-bold text-slate-700 dark:text-slate-300">No Mistakes!</h5>
              <p class="text-[10px] text-slate-400">Excellent job! There are no mistakes to display.</p>
            </div>
          </div>
          `}

          <!-- Subject-wise performance Pie Chart -->
          <div class="glass-panel p-5 rounded-2xl flex flex-col justify-between">
            <h4 class="font-bold text-sm text-slate-700 dark:text-slate-300 mb-4">
              <i class="fa-solid fa-chart-pie mr-2 text-indigo-500"></i>Subject-wise Accuracy Analysis
            </h4>
            <div class="relative h-64 flex items-center justify-center">
              <canvas id="attemptPieChart"></canvas>
            </div>
            <div class="text-[10.5px] text-slate-405 dark:text-slate-500 text-center font-medium mt-2">
              Slices show correct answers distribution. Hover/tap slices for accuracy details.
            </div>
          </div>
        </div>

        <!-- Focus Advice Card -->
        ${this.generateFocusAdvice(att)}

        <!-- Question review filter bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
          <h4 class="font-display font-bold text-base text-slate-900 dark:text-white">
            <i class="fa-solid fa-magnifying-glass-chart mr-2 text-rose-500"></i>
            Question-by-Question Review
          </h4>
          
          <div class="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-950/40 p-1 rounded-xl border border-slate-200/20 max-w-max self-start sm:self-auto">
            ${['all', 'correct', 'incorrect', 'skipped'].map(filter => {
              const count = filter === 'all' 
                ? (att.responses ? att.responses.length : (att.correctCount + att.wrongCount + att.skippedCount))
                : (filter === 'correct' ? att.correctCount : (filter === 'incorrect' ? att.wrongCount : att.skippedCount));
              const active = this.activeReviewFilter === filter;
              return `
                <button class="review-filter-btn px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all select-none cursor-pointer ${
                  active 
                    ? 'btn-accent text-white shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }" data-filter="${filter}">
                  ${filter.charAt(0).toUpperCase() + filter.slice(1)} (${count})
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Question Review Cards Grid -->
        <div class="flex flex-col gap-5">
          ${(() => {
            const listToRender = att.responses || (att.mistakes || []).map(m => ({ ...m, status: 'wrong' }));
            let filteredList = [...listToRender];
            if (this.activeReviewFilter === 'correct') {
              filteredList = filteredList.filter(q => q.status === 'correct');
            } else if (this.activeReviewFilter === 'incorrect') {
              filteredList = filteredList.filter(q => q.status === 'wrong');
            } else if (this.activeReviewFilter === 'skipped') {
              filteredList = filteredList.filter(q => q.status === 'skipped');
            }

            if (filteredList.length === 0) {
              return `
                <div class="glass-panel p-12 text-center rounded-2xl flex flex-col items-center justify-center border border-slate-250/20 dark:border-white/5">
                  <i class="fa-regular fa-comment-dots text-slate-400 text-2xl mb-2 block"></i>
                  <p class="text-xs text-slate-500 font-bold">No questions found in this category.</p>
                </div>
              `;
            }

            return filteredList.map((q, idx) => {
              const isCorrect = q.status === 'correct';
              const isSkipped = q.status === 'skipped';
              const borderClass = isCorrect ? 'border-l-emerald-500' : (isSkipped ? 'border-l-amber-500' : 'border-l-rose-500');
              const iconHtml = isCorrect 
                ? '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><i class="fa-solid fa-circle-check mr-1"></i> Correct</span>'
                : (isSkipped 
                    ? '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20"><i class="fa-solid fa-circle-minus mr-1"></i> Skipped</span>'
                    : '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20"><i class="fa-solid fa-circle-xmark mr-1"></i> Incorrect</span>'
                  );

              return `
                <div class="glass-panel rounded-2xl overflow-hidden border-l-4 ${borderClass} border border-slate-200/50 dark:border-white/[0.04]">
                  <!-- Card Header -->
                  <div class="flex items-center justify-between p-5 pb-3">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">${q.subject} &bull; ${q.topic}</span>
                      <span class="px-2 py-0.5 text-[9px] font-bold rounded-full ${
                        q.difficulty?.toLowerCase() === 'easy' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600' :
                        q.difficulty?.toLowerCase() === 'hard' ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600' :
                        'bg-amber-100 dark:bg-amber-950/40 text-amber-600'
                      }">${q.difficulty || 'Medium'}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      ${iconHtml}
                      <span class="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">Q${idx + 1}</span>
                    </div>
                  </div>

                  <!-- Question Text -->
                  <div class="px-5 pb-4">
                    <p class="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">${q.question}</p>
                  </div>

                  <!-- Answer Comparison -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 px-5 pb-4">
                    <div class="p-3.5 border ${
                      isSkipped 
                        ? 'border-amber-200 dark:border-amber-900/40 bg-amber-50/10 dark:bg-amber-950/10' 
                        : (isCorrect ? 'border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/10 dark:bg-emerald-950/10' : 'border-rose-200 dark:border-rose-900/40 bg-rose-50/10 dark:bg-rose-950/10')
                    } rounded-xl">
                      <span class="block text-[9px] font-bold uppercase mb-1.5 ${
                        isSkipped ? 'text-amber-500' : (isCorrect ? 'text-emerald-500' : 'text-rose-500')
                      }">${isSkipped ? '⚠️ Skipped' : (isCorrect ? '✅ Your Answer (Correct)' : '❌ Your Answer')}</span>
                      <p class="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        ${q.type === 'NAT' 
                          ? (isSkipped ? 'No input provided' : q.userAnswer)
                          : (q.type === 'MSQ' 
                              ? (isSkipped ? 'No options selected' : (Array.isArray(q.userAnswer) ? q.userAnswer.map(o => String.fromCharCode(65 + parseInt(o))).join(', ') : q.userAnswer))
                              : (q.userAnswer !== undefined && q.userAnswer !== null && q.options?.[q.userAnswer] !== undefined 
                                  ? `${String.fromCharCode(65 + q.userAnswer)}. ${q.options[q.userAnswer]}` 
                                  : 'No option selected')
                            )
                        }
                      </p>
                    </div>

                    <div class="p-3.5 border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/10 dark:bg-emerald-950/10 rounded-xl">
                      <span class="block text-[9px] font-bold text-emerald-500 uppercase mb-1.5">🔑 Correct Answer</span>
                      <p class="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        ${q.type === 'NAT' 
                          ? (q.correctNat !== undefined ? q.correctNat : `${q.natMin} to ${q.natMax}`)
                          : (q.type === 'MSQ' 
                              ? (Array.isArray(q.correctOptions) ? q.correctOptions.map(o => String.fromCharCode(65 + parseInt(o))).join(', ') : q.correctAnswer)
                              : (q.options?.[q.correctAnswer] !== undefined 
                                  ? `${String.fromCharCode(65 + q.correctAnswer)}. ${q.options[q.correctAnswer]}` 
                                  : (q.correctAnswer !== undefined ? q.correctAnswer : 'N/A'))
                            )
                        }
                      </p>
                    </div>
                  </div>

                  <!-- All Options (for MCQs/MSQs) -->
                  ${q.options && q.options.length > 0 ? `
                  <details class="mx-5 mb-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden group">
                    <summary class="p-3 text-xs font-bold cursor-pointer text-slate-600 dark:text-slate-400 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/30 select-none">
                      <span><i class="fa-solid fa-list mr-1.5"></i>All Options</span>
                      <i class="fa-solid fa-chevron-down group-open:rotate-180 transition-transform text-slate-400"></i>
                    </summary>
                    <div class="p-3 pt-0 bg-white/50 dark:bg-darkbg-50/50 border-t border-slate-200/50 dark:border-slate-800/50">
                      ${q.options.map((opt, oi) => {
                        const isCorrectOption = q.type === 'MSQ' 
                          ? (q.correctOptions && q.correctOptions.map(String).includes(String(oi)))
                          : oi === q.correctAnswer;
                        const isUserOption = q.type === 'MSQ'
                          ? (q.userAnswer && q.userAnswer.includes(String(oi)))
                          : oi === q.userAnswer;
                        
                        return `
                          <div class="flex items-start gap-2 py-1.5 text-xs ${
                            isCorrectOption ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : (isUserOption ? 'text-rose-505 dark:text-rose-400 line-through' : 'text-slate-600 dark:text-slate-400')
                          }">
                            <span class="font-bold flex-shrink-0">${String.fromCharCode(65+oi)}.</span>
                            <span>${opt}</span>
                            ${isCorrectOption ? '<i class="fa-solid fa-check ml-auto text-emerald-500 flex-shrink-0"></i>' : ''}
                            ${isUserOption && !isCorrectOption ? '<i class="fa-solid fa-xmark ml-auto text-rose-450 flex-shrink-0"></i>' : ''}
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </details>
                  ` : ''}

                  <!-- Solution Explanation -->
                  <details class="mx-5 mb-5 rounded-xl border border-primary-200/50 dark:border-primary-900/30 overflow-hidden group" open>
                    <summary class="p-3 text-xs font-bold cursor-pointer text-primary-700 dark:text-primary-400 flex items-center justify-between hover:bg-primary-50/30 dark:hover:bg-primary-950/20 select-none">
                      <span><i class="fa-solid fa-circle-info mr-1.5 text-primary-500"></i>Solution & Explanation</span>
                      <i class="fa-solid fa-chevron-down group-open:rotate-180 transition-transform text-primary-450"></i>
                    </summary>
                    <div class="p-4 bg-white/50 dark:bg-darkbg-50/50 border-t border-primary-200/50 dark:border-primary-900/30 text-xs leading-relaxed text-slate-655 dark:text-slate-300">
                      <p class="whitespace-pre-line">${q.explanation || 'No explanation available.'}</p>
                    </div>
                  </details>
                </div>
              `;
            }).join('');
          })()}
        </div>
      </div>
    `;
  },

  init() {
    bindMistakeNotebook(document.querySelector('[data-mistake-notebook]'),auth.currentUser?.uid);
    const host=document.getElementById('sub-page-container');
    host?.querySelector('[data-focus-attempt-report]')?.focus();
    if(this.viewMode==='list' && host && !document.getElementById('analytics-exam-filter')){
      const panel=document.createElement('div');panel.className='exam-hub exam-card';
      panel.innerHTML='<label>Exam <select id="analytics-exam-filter"><option value="">All exams</option>'+Object.values(EXAMS).map(e=>'<option value="'+e.id+'">'+e.name+'</option>').join('')+'<option value="legacy">Legacy / unclassified</option></select></label><button id="import-legacy-attempts">Recover older device history</button>';
      host.prepend(panel);const select=document.getElementById('analytics-exam-filter');select.value=this.examFilter;select.onchange=()=>{this.examFilter=select.value;this.refresh();};
      document.getElementById('import-legacy-attempts').onclick=()=>{
        const uid=auth.currentUser?.uid;if(!uid)return;
        const legacy=readStored('gate_attempts',[]).filter(a=>!a.userId||a.userId===uid);
        if(!legacy.length){showToast('No older device history found.','info');return;}
        if(!confirm('Older records were stored without reliable account ownership. Copy this device history into your account only if these are your attempts?'))return;
        const key='gate_attempts:'+uid,rows=readStored(key,[]);
        for(const a of legacy)if(!rows.some(r=>r.id===a.id))rows.push({...a,userId:uid,legacy:true});
        localStorage.setItem(key,JSON.stringify(rows));this.refresh();
      };
    }
    // Back button
    document.getElementById('btn-back-to-list')?.addEventListener('click', () => {
      this.viewMode = 'list';
      this.activeAttemptId = null;
      this.activeReviewFilter = 'all'; // Reset filter
      // Clean URL
      window.history.replaceState(null, '', '#/analytics');
      this.refresh();
    });

    // Review filter click events
    document.querySelectorAll('.review-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeReviewFilter = btn.getAttribute('data-filter');
        this.refresh();
      });
    });

    // Delete button on detail view
    document.getElementById('btn-delete-this-attempt')?.addEventListener('click', async (e) => {
      const attemptId = e.currentTarget.getAttribute('data-attempt-id');
      if (!confirm('Delete this attempt? This action cannot be undone.')) return;
      try {
        await db.deleteAttempt(attemptId);
        showToast('Attempt deleted successfully.', 'success');
        this.viewMode = 'list';
        this.activeAttemptId = null;
        window.history.replaceState(null, '', '#/analytics');
        this.refresh();
      } catch (err) {
        showToast('Failed to delete attempt: ' + err.message, 'error');
      }
    });

    // Delete buttons on list view
    document.querySelectorAll('.delete-attempt-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const attemptId = btn.getAttribute('data-attempt-id');
        if (!confirm('Delete this attempt permanently? This cannot be undone.')) return;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-circle-notch animate-spin"></i>';
        try {
          await db.deleteAttempt(attemptId);
          showToast('Attempt deleted.', 'success');
          this.refresh();
        } catch (err) {
          showToast('Error: ' + err.message, 'error');
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Delete';
        }
      });
    });

    // Subject filter (legacy support)
    document.getElementById('mistake-subject-filter')?.addEventListener('change', (e) => {
      this.selectedSubjectFilter = e.target.value;
      this.refresh();
    });

    // Render Subject Pie Chart
    const canvas = document.getElementById('attemptPieChart');
    if (canvas && this.viewMode === 'detail' && this.activeAttemptId) {
      const id = this.activeAttemptId;
      (async () => {
        const attempts = (await getAttemptRecords()).attempts;
        const att = attempts.find(a => a.id === id);
        if (!att || !canvas.isConnected) return;

        const subjectSummary = {};
        const responses = att.responses || [];
        responses.forEach(r => {
          const sub = r.subject || 'General';
          if (!subjectSummary[sub]) subjectSummary[sub] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
          subjectSummary[sub].total++;
          if (r.status === 'correct') subjectSummary[sub].correct++;
          else if (r.status === 'wrong') subjectSummary[sub].wrong++;
          else subjectSummary[sub].skipped++;
        });

        if (Object.keys(subjectSummary).length === 0) {
          (att.mistakes || []).forEach(m => {
            const sub = m.subject || 'General';
            if (!subjectSummary[sub]) subjectSummary[sub] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
            subjectSummary[sub].wrong++;
            subjectSummary[sub].total++;
          });
        }

        const labels = Object.keys(subjectSummary);
        const data = labels.map(sub => subjectSummary[sub].correct);
        
        const getSubColor = (subject) => {
          const s = subject.toLowerCase();
          if (s.includes('child development') || s.includes('cdp')) return '#6366f1';
          if (s.includes('language i') || s.includes('telugu')) return '#0ea5e9';
          if (s.includes('language ii') || s.includes('english')) return '#f59e0b';
          if (s.includes('mathematics') || s.includes('math')) return '#ec4899';
          if (s.includes('environmental') || s.includes('evs') || s.includes('studies')) return '#10b981';
          
          if (s.includes('digital logic') || s.includes('sec 2')) return '#3b82f6';
          if (s.includes('organization') || s.includes('coa') || s.includes('sec 3')) return '#06b6d4';
          if (s.includes('programming') || s.includes('sec 4')) return '#14b8a6';
          if (s.includes('algorithms') || s.includes('sec 5')) return '#10b981';
          if (s.includes('theory of computation') || s.includes('toc') || s.includes('sec 6')) return '#eab308';
          if (s.includes('compiler') || s.includes('sec 7')) return '#f97316';
          if (s.includes('operating') || s.includes('os') || s.includes('sec 8')) return '#f43f5e';
          if (s.includes('databases') || s.includes('dbms') || s.includes('sec 9')) return '#a855f7';
          if (s.includes('networks') || s.includes('cn') || s.includes('sec 10')) return '#d946ef';
          
          return '#64748b';
        };

        const colors = labels.map(getSubColor);

        if (this.pieChart) {
          this.pieChart.destroy();
        }

        this.pieChart = new Chart(canvas, {
          type: 'pie',
          data: {
            labels: labels.map(sub => sub.replace(/(\(\d+-\d+\))/g, '').replace(/^Section\s+\d+\:\s*/i, '').trim()),
            datasets: [{
              data: data,
              backgroundColor: colors,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.1)'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  color: '#64748b',
                  font: { size: 9, weight: 'bold' }
                }
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    const label = context.label || '';
                    const value = context.raw || 0;
                    const subKey = labels[context.dataIndex];
                    const total = subjectSummary[subKey].total;
                    const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                    return ` ${label}: ${value}/${total} Correct (${pct}%)`;
                  }
                }
              }
            }
          }
        });
      })();
    }
  },

  async refresh() {
    const mainNode = document.getElementById('sub-page-container');
    const hash = location.hash;
    if (!mainNode) return;
    const html = await this.render();
    if (!mainNode.isConnected || location.hash !== hash) return;
    mainNode.innerHTML = html;
    this.init();
  },

  generateFocusAdvice(att) {
    const items = att.responses || att.mistakes || [];
    if (items.length === 0) return '';

    // Group correctness by subject
    const subjectStats = {};
    if (att.responses) {
      att.responses.forEach(r => {
        if (!subjectStats[r.subject]) subjectStats[r.subject] = { correct: 0, total: 0 };
        subjectStats[r.subject].total++;
        if (r.status === 'correct') subjectStats[r.subject].correct++;
      });
    } else {
      att.mistakes.forEach(m => {
        if (!subjectStats[m.subject]) subjectStats[m.subject] = { correct: 0, total: 2 };
        subjectStats[m.subject].total++;
      });
    }

    // Find lowest accuracy subject
    let worstSub = '';
    let lowestAcc = 100;
    Object.entries(subjectStats).forEach(([sub, stats]) => {
      const acc = stats.total > 0 ? (stats.correct / stats.total) * 100 : 100;
      if (acc < lowestAcc) {
        lowestAcc = acc;
        worstSub = sub;
      }
    });

    if (!worstSub) {
      return `
        <div class="glass-panel p-5 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 flex items-start gap-4">
          <div class="h-10 w-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-lg flex-shrink-0">
            <i class="fa-solid fa-medal"></i>
          </div>
          <div>
            <h4 class="font-display font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white leading-tight">Focus Recommendation: Maintain Excellence</h4>
            <p class="text-xs text-slate-505 dark:text-slate-400 mt-1.5 font-semibold">Incredible! You achieved 100% accuracy. Keep taking full-length mock tests to preserve speed and recall precision.</p>
          </div>
        </div>
      `;
    }

    const cleanSub = worstSub.replace(/^Section\s+\d+\:\s*/i, '');
    const adviceText = `Focus on ${cleanSub} revision. Review the related equations in the **Formula Deck**, practice targeted subject pools on the Practice page, and prompt the **AI Assistant** for step-by-step math breakdowns of complex questions.`;

    return `
      <div class="glass-panel p-5 rounded-3xl border border-rose-500/20 bg-rose-500/5 flex items-start gap-4">
        <div class="h-10 w-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-lg flex-shrink-0">
          <i class="fa-solid fa-magnifying-glass-chart"></i>
        </div>
        <div>
          <h4 class="font-display font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white leading-tight">Focus Recommendation: Revise ${worstSub.replace(/^Section\s+\d+\:\s*/i, '')}</h4>
          <p class="text-xs text-slate-505 dark:text-slate-400 mt-1.5 leading-relaxed font-semibold">
            Your accuracy in this domain was <span class="text-rose-500 dark:text-rose-400 font-bold">${Math.round(lowestAcc)}%</span>. 
            ${adviceText}
          </p>
        </div>
      </div>
    `;
  }
};
