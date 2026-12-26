import { EXAMS } from '../config/exams.js';
import { scorePaper } from './examEngine.js';

export const guestUser = Object.freeze({ uid: 'gatelabs-guest-demo-v1', displayName: 'Guest', isGuest: true });
export const accountRoutes = new Set(['assistant', 'community', 'study-planner']);
const sessionKey = 'gatelabs-guest-active';

export function guestSessionActive() {
  try { return globalThis.sessionStorage?.getItem(sessionKey) === '1'; }
  catch { return false; }
}

export function setGuestSession(active) {
  try {
    if (active) globalThis.sessionStorage?.setItem(sessionKey, '1');
    else globalThis.sessionStorage?.removeItem(sessionKey);
  } catch { /* The demo still works for the current page. */ }
}

export async function seedGuestAttempts(storage = globalThis.localStorage) {
  const attemptKey = `gate_attempts:${guestUser.uid}`;
  if (storage.getItem(attemptKey) !== null) return;

  const response = await fetch('/exams/rrb.json');
  if (!response.ok) throw new Error('Sample attempts could not be loaded.');
  const papers = (await response.json()).filter(paper => paper.questions?.length === EXAMS.rrb.count).slice(0, 3);
  const attempts = papers.map(({ questions }, index) => {
    const answers = {}, review = {};
    questions.forEach((question, position) => {
      if (position % 17 !== 0) {
        const wrong = (position + index * 3) % (4 + index) === 1;
        answers[question.id] = wrong ? (question.correctAnswer + 1) % question.options.length : question.correctAnswer;
      }
      if (position % 13 === 1) review[question.id] = true;
    });
    const timestamp = new Date();
    timestamp.setUTCDate(timestamp.getUTCDate() - (3 - index) * 2);
    return {
      ...scorePaper('rrb', questions, answers, review),
      id: `sample-rrb-${index + 1}`, userId: guestUser.uid, mode: 'full', examId: 'rrb',
      ruleVersion: EXAMS.rrb.version, scope: `Sample · Station Master CBT ${index + 1}`,
      timeSpentSeconds: 4100 - index * 270, durationSeconds: EXAMS.rrb.minutes * 60,
      timestamp: timestamp.toISOString(),
    };
  });
  if (storage.getItem(attemptKey) !== null) return;
  storage.setItem(attemptKey, JSON.stringify(attempts));
  const syllabusKey = `exam-progress:${guestUser.uid}:rrb`;
  if (storage.getItem(syllabusKey) === null) storage.setItem(syllabusKey, JSON.stringify(['0-0', '0-1', '0-2', '1-0', '2-0']));
}
