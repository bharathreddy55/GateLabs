import { readFileSync } from 'node:fs';
import {currentRailwayEdition} from '../src/utils/railwayPaperEdition.js';
import { railwayReadingVariant } from '../src/config/railwayReading.js';

const papers = JSON.parse(readFileSync(new URL('../public/exams/rrb.json', import.meta.url)))
  .filter(p => /(?:Foundation|Practice) model \d+$/.test(p.title));

import { item, reason } from './rrb-revision/structural-match.mjs';
const editions = papers.map(p=>{
  if (!process.argv.includes('--baseline')) return [currentRailwayEdition(p).questions.map(item)];
  const original = p.questions.map(item);
  const revised = railwayReadingVariant(p);
  return revised === p ? [original] : [original,revised.questions.map(item)];
});
const within = [], pairs = [];
function compare(left,right,same) {
  const edges = [];
  for (let i=0;i<left.length;i++) for(let j=same?i+1:0;j<right.length;j++){
    const why = reason(left[i],right[j]);
    if(why) edges.push([i+1,j+1,why]);
  }
  return edges;
}
function matchedCount(edges) {
  const adjacency = new Map(), owners = new Map();
  for(const [i,j] of edges) {
    if(!adjacency.has(i)) adjacency.set(i,[]);
    adjacency.get(i).push(j);
  }
  function assign(i,seen) {
    for(const j of adjacency.get(i)){
      if(seen.has(j)) continue;
      seen.add(j);
      if(!owners.has(j)||assign(owners.get(j),seen)){owners.set(j,i);return true;}
    }
    return false;
  }
  for(const i of adjacency.keys()) assign(i,new Set());
  return owners.size;
}
for(const [i,left] of editions.entries()){
  within.push(left.map(items=>compare(items,items,true)));
  for(let j=i+1;j<editions.length;j++){
    const variants = left.flatMap((a,x)=>editions[j].map((b,y)=>{
      const evidence=compare(a,b,false);
      return {x,y,count:matchedCount(evidence),evidence};
    }));
    pairs.push({a:i+1,b:j+1,variants});
  }
}
if(process.argv.includes('--comparison')){
  console.log('# Station Master paper revisions\n');
  console.log('Each entry is a count of one-to-one structural matches per 100 questions. Before takes the maximum across both earlier reading editions. After uses the current edition for each model. Models 1–5 retain their original content.\n');
  console.log('| Models | Before | After |\n|---|---:|---:|');
  const old=papers.map(p=>[p,railwayReadingVariant(p)].filter((v,i)=>!i||v!==p).map(v=>v.questions.map(item)));
  for(const {a,b,variants} of pairs){
    const before=Math.max(...old[a-1].flatMap(left=>old[b-1].map(right=>matchedCount(compare(left,right,false)))));
    console.log('| '+a+' / '+b+' | '+before+'% | '+variants[0].count+'% |');
  }
} else if(process.argv.includes('--evidence')) console.log(JSON.stringify({within,pairs}));
else {
  console.log('# Station Master model similarity audit\n');
  console.log('20 full models, 100 questions each. Compared every question position within and between models, using the editions selected for a fresh attempt (use --baseline for the archived editions). The pair score is the largest number of one-to-one matches in any available edition combination. Since each paper has 100 questions, each matched pair contributes one percentage point. A pair fails the requested limit at 15 or higher.\n');
  console.log('A match flags the same authored rule (including reversing a cipher or relaxing the same constraint set), the same prompt after masking names and numbers, overlapping three-word phrases in the prompt (Jaccard ≥ 0.60), or overlapping phrases in the explanation (≥ 0.70). Shared comprehension passages alone do not count. These are screening results: different wording can hide repeats and similar phrasing can flag distinct tasks.\n');
  console.log('| Model | Questions flagged inside the model¹ | Highest overlap | Closest model(s) | Pairs ≥15% |\n|---:|---:|---:|---|---:|');
  for(let i=1;i<=editions.length;i++){
    const rows=pairs.filter(p=>p.a===i||p.b===i).map(p=>[p.a===i?p.b:p.a,Math.max(...p.variants.map(v=>v.count))]);
    const max=Math.max(...rows.map(r=>r[1]));
    const affected=within[i-1].map(edges=>new Set(edges.flatMap(([a,b])=>[a,b])).size);
    console.log('| '+[i,Math.max(...affected),max+'%',rows.filter(r=>r[1]===max).map(r=>r[0]).join(', '),rows.filter(r=>r[1]>=15).length].join(' | ')+' |');
  }
  console.log('\n¹ Distinct questions involved in one or more within-paper matches, taking the larger edition count.\n\n## Within-paper question pairs\n');
  within.forEach((versions,i)=>console.log('- Model '+(i+1)+': '+[...new Set(versions.flat().map(([a,b])=>'Q'+a+'/Q'+b))].join(', ')));
  console.log('\n## All model pairs\n\n| Models | Highest overlap |\n|---|---:|');
  for(const p of pairs) console.log('| '+p.a+' / '+p.b+' | '+Math.max(...p.variants.map(v=>v.count))+'% |');
  console.log('\n'+pairs.filter(p=>p.variants.some(v=>v.count>=15)).length+' of '+pairs.length+' model pairs reach or exceed 15%.');
}


if (!process.argv.includes('--baseline') && (papers.length!==20 || papers.slice(5).some(p=>!p.diverseQuestions) || within.slice(5).some(v=>v[0].length) || pairs.some(p=>p.b>5 && p.variants.some(v=>v.count>=15)))) process.exitCode=1;
