import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const scoped = /^RRB Station Master CBT · Practice model (?:[6-9]|1\d|20)$/;
export const similarityLimit = 15;
const clean = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g,' ').trim();
const mask = value => clean(value).replace(/\b\d+(?:[,.:\u2013-]\d+)*(?:st|nd|rd|th)?\b/g,' # ')
  .replace(/[^\p{L}#]+/gu,' ').replace(/\s+/g,' ').trim();
const grams = (tokens,size) => new Set(tokens.slice(0,1-size).map((_,i)=>tokens.slice(i,i+size).join(' ')));
const jaccard = (a,b) => {
  let overlap=0;
  const [small,large]=a.size<b.size?[a,b]:[b,a];
  for(const item of small) if(large.has(item)) overlap++;
  return overlap/(a.size+b.size-overlap||1);
};
export function makeItem(q) {
  const text=mask(q.question);
  const tokens=text.split(' ');
  const context=mask([q.passage,q.table,q.figure?.title].filter(Boolean).join(' '));
  const reading=Boolean(q.passage) && /reading comprehension/i.test(q.topic ?? '');
  return {q,text,tokens,bigrams:grams(tokens,2),trigrams:grams(tokens,3),reading,context,
    evidence:grams(context.split(' '),3),topic:clean(q.topic)};
}

export function matches(a,b) {
  if(a.q.section!==b.q.section||a.reading!==b.reading) return false;
  if(a.reading && a.context!==b.context && jaccard(a.evidence,b.evidence)<.60) return false;
  if(a.text===b.text) return true;
  const short=Math.min(a.tokens.length,b.tokens.length);
  const long=Math.max(a.tokens.length,b.tokens.length);
  if(short<5 || short/long<.65) return false;
  if(jaccard(a.trigrams,b.trigrams)>=.63) return true;
  return a.topic===b.topic && jaccard(a.bigrams,b.bigrams)>=.57;
}

function countMatches(left,right) {
  const edges=left.map(a=>right.flatMap((b,i)=>matches(a,b)?[i]:[]));
  const assigned=new Map();
  function find(i,seen) {
    for(const j of edges[i]) {
      if(seen.has(j)) continue;
      seen.add(j);
      if(!assigned.has(j)||find(assigned.get(j),seen)){
        assigned.set(j,i);
        return true;
      }
    }
    return false;
  }
  edges.forEach((row,i)=>{if(row.length)find(i,new Set());});
  return [...assigned].map(([j,i])=>[left[i].q,right[j].q]);
}

export function measureStationMasterSimilarity(papers) {
  const models=papers.filter(paper=>scoped.test(paper.title)).map(paper=>({
    number:Number(paper.title.match(/\d+$/)[0]), items:paper.questions.map(makeItem)
  })).sort((a,b)=>a.number-b.number);
  return models.flatMap((a,i)=>models.slice(i+1).map(b=>{
    const matches=countMatches(a.items,b.items);
    return {left:a.number,right:b.number,percent:100*matches.length/Math.min(a.items.length,b.items.length),
      matches:matches.map(([q1,q2])=>[q1.id,q2.id])};
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv.slice(2).find(arg=>!arg.startsWith('--')) ?? 'public/exams/rrb.json';
  const papers = JSON.parse(readFileSync(path,'utf8'));
  const rows = measureStationMasterSimilarity(papers);
  const failures = rows.filter(row => row.percent >= similarityLimit);
  const summary = [...new Set(rows.flatMap(row => [row.left,row.right]))].map(model=>{
    const comparisons=rows.filter(row=>row.left===model||row.right===model);
    const max=Math.max(...comparisons.map(row=>row.percent));
    return {model,max,closest:comparisons.filter(row=>row.percent===max).map(row=>row.left===model?row.right:row.left).join(', '),
      failures:comparisons.filter(row=>row.percent>=similarityLimit).length};
  });
  console.table(summary);
  console.log(`${rows.length} pairs checked. ${failures.length} at or above the ${similarityLimit}% limit.`);
  if (process.argv.includes('--details')) console.table(rows.map(({left,right,percent})=>({left,right,percent})));
  if (failures.length || rows.length!==105) process.exitCode=1;
}
