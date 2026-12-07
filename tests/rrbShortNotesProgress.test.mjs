import assert from 'node:assert/strict';
import test from 'node:test';
import { shortNotesProgress } from '../src/components/RrbShortNotes.js';
import { exportBackup, importBackup } from '../src/utils/backup.js';

test('subject progress counts a shared lesson once and ignores unrelated marks', () => {
  const numberSystem = { notionId: 'number-system' };
  const measurements = { notionId: 'measurements' };
  const maths = { children: [{ children: [numberSystem] }, { children: [numberSystem, { notionId: 'ratios' }] }] };
  const science = { children: [measurements, { notionId: 'power' }] };
  const scienceAndMaths = { children: [maths, science] };
  const done = new Set([numberSystem.notionId, measurements.notionId, 'obsolete-lesson']);
  assert.deepEqual(shortNotesProgress(scienceAndMaths, done), { done: 2, total: 4, percent: 50 });
  assert.equal(shortNotesProgress(maths, done).done, 1);
  assert.equal(shortNotesProgress(science, done).done, 1);
});

test('a topic without published lessons has zero completion', () => {
  assert.deepEqual(shortNotesProgress({ title: 'Empty topic' }, new Set()), { done: 0, total: 0, percent: 0 });
});

test('short notes completion survives backup and restore for the selected account', () => {
  const id = '42ba289da24f81c0a551dbb70ecd7841';
  const data = new Map([['exam-short-notes-progress:alice:rrb', JSON.stringify([id])]]);
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  importBackup(exportBackup('alice', storage), 'bob', storage);
  assert.deepEqual(JSON.parse(data.get('exam-short-notes-progress:bob:rrb')), [id]);
});
