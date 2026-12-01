import { railwayReadingVariant, railReadingRevision } from '../config/railwayReading.js';
import { libraryPaperKey, sectionPaperKey, sectionPaperTitle } from './paperProgress.js';

export const diverseRevision = 'station-master-diversity-v1';

export function currentRailwayEdition(paper) {
  const reading = railwayReadingVariant(paper);
  if (!paper.diverseQuestions) return reading;
  return {...reading, revision:diverseRevision,
    questions:reading.questions.map((q,i)=>paper.diverseQuestions[i] ?? q)};
}

export function selectRailwayPaperEdition(paper, attempts, syncState, pending) {
  const variant = railwayReadingVariant(paper);
  if (!paper.diverseQuestions && variant === paper) return paper;

  const key = libraryPaperKey(paper);
  const keys = new Set([key]);
  const titles = new Set([paper.title]);
  for (const section of new Set(paper.questions.map(question => question.section))) {
    keys.add(sectionPaperKey(key, section));
    keys.add(sectionPaperKey(key, section+' mini-section'));
    titles.add(sectionPaperTitle(paper.title,section+' mini-section'));
    titles.add(sectionPaperTitle(paper.title, section));
  }
  const originalIds = new Set([...paper.questions, ...variant.questions, ...Object.values(paper.diverseQuestions ?? {})].map(question => question.id));
  const matching = attempts.filter(attempt =>
    keys.has(attempt.paperKey) || titles.has(attempt.scope) ||
    (attempt.responses ?? attempt.mistakes ?? []).some(question => originalIds.has(question.id)));
  if (keys.has(pending?.paperKey) || titles.has(pending?.title)) matching.push(pending);

  if (matching.some(attempt => attempt.paperRevision !== railReadingRevision && attempt.paperRevision !== diverseRevision)) return paper;
  if (matching.some(attempt => attempt.paperRevision === railReadingRevision)) return variant;
  if (matching.length) return currentRailwayEdition(paper);
  return syncState === 'offline' ? paper : currentRailwayEdition(paper);
}
