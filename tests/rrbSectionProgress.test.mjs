import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMS } from '../src/config/exams.js';
import { rrbSectionProgress } from '../src/utils/rrbSectionProgress.js';

function mock(day, wrong, overrides = {}) {
  return {
    examId: 'rrb', mode: 'full', scope: `Practice model ${day}`,
    timestamp: `2026-11-${day}T12:30:00.000Z`,
    responses: EXAMS.rrb.sections.flatMap(([section, count]) => Array.from({ length: count }, (_, i) => ({
      section, status: i < wrong ? 'wrong' : i === wrong ? 'skipped' : 'correct'
    }))),
    ...overrides
  };
}

test('Station Master totals cover each full mock in date order, including repeated papers', () => {
  const history = [mock(28, 4), mock(26, 2, { scope: 'Practice model 28', mode: undefined }),
    mock(25, 1), mock(27, 3), mock(29, 1, { mode: 'practice' }), mock(30, 1, { examId: 'sbi' })];
  const sections = rrbSectionProgress(history);
  assert.deepEqual(sections.map(row => [row.total, row.correct]), [[120, 106], [120, 106], [80, 66], [80, 66]]);
  assert.deepEqual(sections[0].rows.map(row => row.title), ['Practice model 25', 'Practice model 28', 'Practice model 27', 'Practice model 28']);
  assert.deepEqual(sections[1].rows.map(row => row.result.wrong), [1, 2, 3, 4]);
  assert.deepEqual(sections[1].rows.map(row => row.result.skipped), [1, 1, 1, 1]);
});

test('older aliases are recognised and missing section results cannot look like zero mistakes', () => {
  const latest = mock(29, 0);
  for (const response of latest.responses) {
    if (response.section === 'Data Analysis') response.section = 'Data Analysis and Interpretation';
  }
  latest.responses.find(response => response.section === 'Mental Reasoning').status = undefined;
  const sections = rrbSectionProgress([latest, mock(28, 0, { responses: undefined })]);
  assert.equal(sections[1].label, 'Data Analysis and Interpretation');
  assert.deepEqual(sections[1].rows.map(row => row.result), [null, { correct: 29, wrong: 0, skipped: 1 }]);
  assert.deepEqual(sections.map(row => row.missing), [1, 1, 1, 2]);
  assert.deepEqual(rrbSectionProgress([]).map(row => [row.total, row.rows.length]), [[0, 0], [0, 0], [0, 0], [0, 0]]);
});

test('attempt topics use original paper numbering across sections and incomplete records', () => {
  const attempt = mock(25, 0);
  attempt.responses[30].topic = 'Tables';
  attempt.responses[31] = null;
  attempt.responses[32] = { section: 'Data Analysis and Interpretation', topic: 'Tables', status: 'wrong' };
  const sections = rrbSectionProgress([attempt]);
  const data = sections[1].rows[0];
  assert.equal(data.result, null);
  assert.deepEqual(data.topics[0], { name: 'Tables', questions: [
    { number: 31, status: 'skipped' }, { number: 33, status: 'wrong' }
  ] });
  assert.equal(sections[2].rows[0].topics[0].questions[0].number, 61);
  assert.equal(sections[3].rows[0].topics[0].questions[0].number, 81);
});
