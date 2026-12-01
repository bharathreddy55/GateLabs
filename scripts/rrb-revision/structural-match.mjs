// Map rules to the generator that supplies their constraints, independent of the
// direction of the question, device labels, or the position being requested.
function rule(id) {
  const family = id.match(/^rrb-revised-\d+-(.+)$/)?.[1];
  return family?.replace(/^mental-(encode|decode)-/, 'cipher-')
    .replace(/^mental-(gap|audit)-/, 'sequence-')
    .replace(/^mental-place-\d+-/, 'ordering-')
    .replace(/^(logic-set-(?:exclusion|counterexample))-\d+$/, '$1')
    .replace(/^(logic-.+)-(how-many|removal|conditional|choice|forced)$/, '$1');
}

function words(s) {
  return String(s ?? '').normalize('NFKC').replace(/\b[A-Z]{2,}\b/g, '@')
    .replace(/\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, '@day')
    .replace(/\b[A-Z][a-z]+\b/g, (w, offset, text) =>
      offset && !/[.!?]\s*$/.test(text.slice(0,offset)) ? '@' : w)
    .toLowerCase().replace(/\d+(?:\.\d+)?/g, '#').match(/[a-z]+|[@#]|[+−×÷=<>]/g) ?? [];
}

function profile(s) {
  const tokens = words(s);
  const grams = new Set(tokens.slice(2).map((_,i)=>tokens.slice(i,i+3).join(' ')));
  return {key:tokens.join(' '), grams};
}

function close(a,b,threshold) {
  const small = a.grams.size < b.grams.size ? a.grams : b.grams;
  const big = small === a.grams ? b.grams : a.grams;
  if (small.size < 7 || small.size < threshold * big.size) return false;
  let hits = 0;
  for (const g of small) if (big.has(g)) hits++;
  return hits >= threshold * (small.size + big.size - hits);
}

export function item(q) {
  return {q, rule:rule(q.id), stem:profile(q.question), solution:profile(q.explanation),
    reading:/reading comprehension/i.test(q.topic)};
}

export function reason(a,b) {
  // A passage block legitimately uses the same passage for different questions.
  if (a.reading || b.reading) {
    if (!a.reading || !b.reading || a.q.passage !== b.q.passage) return '';
  }
  if (a.rule && a.rule === b.rule) return 'shared authored rule';
  if (a.stem.key === b.stem.key && a.stem.key.length >= 25) return 'same masked prompt';
  if (close(a.stem,b.stem,.60)) return 'similar prompt structure';
  if (close(a.solution,b.solution,.70)) return 'similar worked explanation';
  return '';
}
