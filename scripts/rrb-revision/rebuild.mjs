import { makeItem, matches, measureStationMasterSimilarity, similarityLimit } from '../rrb-paper-similarity.mjs';
import { promptKey } from '../paper-quality.mjs';
import { scienceQuestions } from './science.mjs';
import { additionalScienceQuestions } from './science-extra.mjs';
import { additionalMathQuestions } from './math-extra.mjs';
import { dataQuestions } from './data.mjs';
import { logicQuestions } from './logic.mjs';
import { mentalQuestions } from './mental.mjs';

const authors = [
  n => [...scienceQuestions(n), ...additionalScienceQuestions(n), ...additionalMathQuestions(n)],
  dataQuestions, logicQuestions, mentalQuestions,
];
const sectionLimits = [30, 30, 20, 20];
const sectionStarts = [0, 30, 60, 80];
const inScope = paper => / · Practice model (?:[6-9]|1\d|20)$/.test(paper.title);
const choiceKey = q => JSON.stringify(q.options.map(choice => choice.normalize('NFC').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()).sort());
const keptExamples = new Set([
  'rrb-exp-mock-11-3-1',
  'rrb-exp-mock-11-3-3',
]);
const comparisonFamily = family => family.replace(/^(logic-set-(?:exclusion|counterexample))-\d+$/, '$1')
  .replace(/^(mental-place)-\d+-(\d+)$/, '$1-$2');

function balanceKeys(items, model) {
  const remaining = [25, 25, 25, 25];
  for (const item of items) {
    if (item.originalIndex !== undefined) remaining[item.q.correctAnswer]--;
  }
  return items.map((item, i) => {
    if (item.originalIndex !== undefined) return item.q;
    const [answer, ...options] = item.q.options;
    const positions = [0, 1, 2, 3].map(p => (p + i + model) % 4);
    const key = positions.reduce((best, p) => remaining[p] > remaining[best] ? p : best);
    remaining[key]--;
    options.splice(key, 0, answer);
    return { ...item.q, options, correctAnswer: key };
  });
}

function candidate(question, section, metadata) {
  const item = makeItem(question);
  return {
    ...item, section, ...metadata,
    comparisonKey: item.reading ? question.id : section + '\t' + item.topic + '\t' + item.text,
    prompt: promptKey(question), options: choiceKey(question),
  };
}

// Rebuild only the selected models. Keep the source questions for comparison
// and preserve their IDs and choice order whenever they are retained.
export function reviseStationMasterModels(papers, otherPapers = []) {
  const usedPrompts = new Set([...papers.filter(paper => !inScope(paper)), ...otherPapers]
    .flatMap(paper => paper.questions.map(promptKey)));
  const models = papers.filter(inScope).map((paper, index) => {
    const number = Number(paper.title.match(/\d+$/)[0]);
    const original = sectionStarts.map((start, section) =>
      paper.questions.slice(start, start + sectionLimits[section])
        .map((q, offset) => candidate(q, section, { originalIndex: start + offset })));
    const pools = authors.map((author, section) => [
      ...original[section],
      ...author(number).map(({ family, question }) => candidate(question, section, { family: comparisonFamily(family) })),
    ]);
    return { paper, number, index, pools, picked: [[], [], [], []], optionKeys: new Set(), overlap: new Map(), old: 0 };
  });
  const poolsBySection = authors.map((_, section) => models.flatMap(model => model.pools[section]));
  const profiles = new Map();
  for (const items of poolsBySection) {
    for (const item of items) {
      if (!profiles.has(item.comparisonKey)) profiles.set(item.comparisonKey, profiles.size);
      item.profile = profiles.get(item.comparisonKey);
      item.hits = new Uint8Array(models.length);
    }
  }
  const cache = Array.from({length: profiles.size}, (_, i) => new Uint8Array(i + 1));

  const usage = new Map();
  function select(model, item, collisions) {
    model.picked[item.section].push(item);
    usedPrompts.add(item.prompt);
    model.optionKeys.add(item.options);
    if (item.family) usage.set(item.family, (usage.get(item.family) ?? 0) + 1);
    else model.old++;
    updateHits(model, item, 1);
    for (const [other, count] of collisions) {
      const next = (model.overlap.get(other) ?? 0) + count;
      model.overlap.set(other, next);
      other.overlap.set(model, next);
    }
  }

  // Count every edge rather than only one-to-one matches during selection.
  // This errs on the side of leaving more room under the published limit.
  const sameMethod = (a, b) => a.family && a.family === b.family;
  const compare = (a, b) => {
    if (sameMethod(a, b)) return true;
    const low = Math.min(a.profile, b.profile), high = Math.max(a.profile, b.profile);
    if (!cache[high][low]) cache[high][low] = matches(a, b) ? 2 : 1;
    return cache[high][low] === 2;
  };
  function updateHits(model, item, delta) {
    for (const candidate of poolsBySection[item.section]) {
      if (compare(item, candidate)) candidate.hits[model.index] += delta;
    }
  }
  function collisionsFor(model, item) {
    const collisions = [];
    for (const other of models) {
      if (other === model) continue;
      const count = item.hits[other.index];
      if (count) collisions.push([other, count]);
    }
    return collisions;
  }

  function unselect(model, item, collisions) {
    const section = model.picked[item.section];
    section.splice(section.indexOf(item), 1);
    usedPrompts.delete(item.prompt);
    model.optionKeys.delete(item.options);
    if (item.family) usage.set(item.family, usage.get(item.family) - 1);
    else model.old--;
    updateHits(model, item, -1);
    for (const [other, count] of collisions) {
      const next = model.overlap.get(other) - count;
      model.overlap.set(other, next);
      other.overlap.set(model, next);
    }
  }

  for (const model of models) {
    for (const item of model.pools[2].filter(q => q.reading || keptExamples.has(q.q.id))) {
      select(model, item, collisionsFor(model, item));
    }
    const charts = model.pools[1].filter(item => item.q.figure?.type === 'pie' && !usedPrompts.has(item.prompt));
    if (!charts.length) throw Error('No pie chart question remains for model ' + model.number);
    const hits = entry => entry.hits.reduce((sum, count) => sum + count, 0);
    const chart = charts.reduce((best, item) => {
      return hits(item) < hits(best) ? item : best;
    });
    select(model, chart, collisionsFor(model, chart));
  }

  // Rotate which model selects first so no paper always inherits the busiest
  // templates. Alternate topics throughout allocation to distribute pressure.
  for (let round = 0; round < 30; round++) {
    for (const section of [1, 2, 0, 3]) {
      for (let i = 0; i < models.length; i++) {
        const model = models[(i + 7 * round + section * 4) % models.length];
        if (model.picked[section].length >= sectionLimits[section]) continue;
        let best;
        let lowest = Infinity;
        for (const [index, item] of model.pools[section].entries()) {
          if (usedPrompts.has(item.prompt) || model.optionKeys.has(item.options)) continue;
          if (model.picked[section].some(q => compare(item, q))) continue;
          const used = usage.get(item.family) ?? 0;
          const collisions = collisionsFor(model, item);
          let cost = used * .45 + ((index * 29 + model.number * 11 + round * 17) % 103) / 103;
          if (item.originalIndex !== undefined && model.old < 24) cost -= 1.2;
          for (const [other, count] of collisions) {
            const overlap = model.overlap.get(other) ?? 0;
            const next = overlap + count;
            cost += (next ** 2 - overlap ** 2) * .28;
            if (next >= similarityLimit) cost += (next - similarityLimit + 1) ** 2 * 2000;
          }
          if (cost < lowest) {
            lowest = cost;
            best = [item, collisions];
          }
        }
        if (!best) throw Error('No question remains for model ' + model.number + ', section ' + (section + 1));
        select(model, ...best);
      }
    }
  }

  // Revisit early selections once the entire library is visible. Local swaps
  // keep the blueprint fixed and give pairs closest to the limit priority.
  const overlapCost = value => (value ** 2) + 300 * (Math.max(0, value - 13) ** 2);
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    for (const model of models) {
      if (Math.max(...model.overlap.values()) <= 13) continue;
      for (const [section, selected] of model.picked.entries()) {
        for (const previous of selected.slice()) {
          if (previous.reading || keptExamples.has(previous.q.id)) continue;
          const onlyPie = previous.q.figure?.type === 'pie' && selected.filter(q => q.q.figure?.type === 'pie').length === 1;
          const previousHits = collisionsFor(model, previous);
          if (!previousHits.some(([other]) => model.overlap.get(other) > 13)) continue;
          const oldHits = new Map(previousHits);
          let best = null;
          let lowest = 0;
          for (const item of model.pools[section]) {
            if (item === previous || usedPrompts.has(item.prompt)) continue;
            if (onlyPie && item.q.figure?.type !== 'pie') continue;
            if (item.options !== previous.options && model.optionKeys.has(item.options)) continue;
            if (selected.some(q => q !== previous && compare(item, q))) continue;
            const newHits = new Map(collisionsFor(model, item));
            let difference = 0;
            for (const other of models) {
              const count = model.overlap.get(other) ?? 0;
              const next = count - (oldHits.get(other) ?? 0) + (newHits.get(other) ?? 0);
              difference += overlapCost(next) - overlapCost(count);
            }
            if (difference < lowest) {
              best = [item, newHits];
              lowest = difference;
            }
          }
          if (best) {
            unselect(model, previous, previousHits);
            select(model, ...best);
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }

  const replacements = new Map();
  for (const model of models) {
    const items = model.picked.flatMap((section, i) => {
      const slots = Array(sectionLimits[i]);
      for (const item of section) {
        if (item.originalIndex !== undefined) slots[item.originalIndex - sectionStarts[i]] = item;
      }
      const newItems = section.filter(item => item.originalIndex === undefined);
      return Array.from(slots, item => item ?? newItems.shift());
    });
    const questions = balanceKeys(items, model.number);
    replacements.set(model.paper.title, { ...model.paper, questions });
  }
  const output = papers.map(paper => replacements.get(paper.title) ?? paper);
  const similarities = measureStationMasterSimilarity(output);
  if (similarities.length !== 105 || similarities.some(row => row.percent >= similarityLimit)) {
    throw Error('Station Master similarity limit exceeded: ' + JSON.stringify(similarities
      .filter(row => row.percent >= similarityLimit).map(({ left, right, percent }) => [left, right, percent])));
  }
  return output;
}
