import { railwayReadingVariant, railReadingRevision } from '../config/railwayReading.js';
import { libraryPaperKey, sectionPaperKey, sectionPaperTitle } from './paperProgress.js';

export function selectRailwayPaperEdition(paper, attempts, syncState, pending) {
  const variant = railwayReadingVariant(paper);
  if (variant === paper) return paper;

  const key = libraryPaperKey(paper);
  const keys = new Set([key]);
  const titles = new Set([paper.title]);
  for (const section of new Set(paper.questions.map(question => question.section))) {
    keys.add(sectionPaperKey(key, section));
    titles.add(sectionPaperTitle(paper.title, section));
  }
  const originalIds = new Set(paper.questions.map(question => question.id));
  const matching = attempts.filter(attempt =>
    keys.has(attempt.paperKey) || titles.has(attempt.scope) ||
    (attempt.responses ?? attempt.mistakes ?? []).some(question => originalIds.has(question.id)));
  if (keys.has(pending?.paperKey) || titles.has(pending?.title)) matching.push(pending);

  if (matching.some(attempt => attempt.paperRevision !== railReadingRevision)) return paper;
  if (matching.length) return variant;
  return syncState === 'offline' ? paper : variant;
}
