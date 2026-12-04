import { EXAMS } from '../config/exams.js';
import { attemptGroups, outcomes } from './attemptInsights.js';

const exam = EXAMS.rrb;
const dataAnalysisLabel = 'Data Analysis and Interpretation';

export function rrbSectionProgress(attempts) {
  const papers = attempts
    .filter(attempt => attempt.examId === exam.id &&
      (attempt.mode === 'full' || (!attempt.mode && (attempt.totalQuestions ?? attempt.responses?.length) === exam.count)))
    .map(attempt => {
      const timestamp = Date.parse(attempt.timestamp);
      return {
        timestamp: Number.isFinite(timestamp) ? timestamp : null,
        title: attempt.scope || 'Station Master CBT',
        groups: attemptGroups(Array.isArray(attempt.responses) ? attempt.responses.filter(Boolean) : [], 'section')
      };
    })
    .sort((a, b) => (a.timestamp ?? Infinity) - (b.timestamp ?? Infinity));

  return exam.sections.map(([section, questionsPerPaper]) => {
    const rows = papers.map(({ timestamp, title, groups }) => {
      const matches = groups.filter(group => group.section === section ||
        (section === 'Data Analysis' && group.section === dataAnalysisLabel));
      const totals = { correct: 0, wrong: 0, skipped: 0 };
      for (const group of matches) {
        for (const status of outcomes) totals[status] += group[status];
      }
      const classified = outcomes.reduce((sum, status) => sum + totals[status], 0);
      const complete = classified === questionsPerPaper && matches.reduce((sum, group) => sum + group.total, 0) === classified;
      return { timestamp, title, result: complete ? totals : null };
    });
    return {
      section,
      label: section === 'Data Analysis' ? dataAnalysisLabel : section,
      questionsPerPaper,
      total: papers.length * questionsPerPaper,
      correct: rows.reduce((sum, row) => sum + (row.result?.correct ?? 0), 0),
      missing: rows.filter(row => !row.result).length,
      rows
    };
  });
}
