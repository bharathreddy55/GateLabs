import { EXAMS } from '../../src/config/exams.js';
import { logicalReasoning } from '../rrb-logical.mjs';
import { mentalReasoning } from '../rrb-mental.mjs';
import { analyticalSets } from '../rrb-data-analysis.mjs';
import { stationMasterSeries } from '../rrb-practice-series.mjs';
import {stationMasterExpansion} from '../rrb-expansion/index.mjs';
import { item, reason } from './structural-match.mjs';
import { scienceQuestions } from './science.mjs';
import { additionalScienceQuestions } from './science-extra.mjs';
import { additionalMathQuestions } from './math-extra.mjs';
import { dataQuestions } from './data.mjs';
import { logicQuestions } from './logic.mjs';
import { mentalQuestions } from './mental.mjs';
import { modelTwentyQuestions } from './model-twenty.mjs';
import { appliedQuestions } from './applied-questions.mjs';
import { reasoningAlternatives } from './reasoning-alternatives.mjs';
import { promptKey, inspectPaper } from '../paper-quality.mjs';
import { makeItem, matches } from '../rrb-paper-similarity.mjs';
import { railwayReadingVariant } from '../../src/config/railwayReading.js';

const optionKey = q=>JSON.stringify(q.options.map(x=>x.toLowerCase().trim()).sort());
function profile(q) { return {...item(q), lexical:makeItem(q)}; }
const similar=(a,b)=>reason(a,b)||matches(a.lexical,b.lexical);
function cluster(q) {
  if(q.section==='Mental Reasoning' && /cod|cipher/i.test(q.topic)) return ['cipher',4];
  if(q.section==='Mental Reasoning' && /series|sequence|progression|recurrence|difference|alternating gaps|interior square/i.test(q.topic)) return ['series',8];
  if(q.question.startsWith('Four devices have separate binary states')) return ['device rules',2];
  return [null,Infinity];
}

// Reserve every existing prompt, including drills. Compare each fresh edition
// to the fixed Models 1–5, the completed original Model 6 and earlier fresh editions.
export function addDiverseEditions(bank,drills) {
  const models=bank.filter(p=>/model \d+$/.test(p.title));
  function earlierItem(exam,model,index,section,topic,question,key,wrong,explanation,extra) {
    const subject=EXAMS.rrb.sections[section][0];
    return {id:`rrb-reserve-${model}-${section}-${index}`,section:subject,subject,topic,question,
      options:[key,...wrong].map(String),correctAnswer:0,marks:1,type:'MCQ',explanation,source:EXAMS.rrb.source,...extra};
  }
  function earlierQuestions(n) {
    return [analyticalSets(n).flat(),logicalReasoning(n),mentalReasoning((n-1)%19+1)].flatMap((rows,i)=>
      rows.map((row,j)=>({question:earlierItem('rrb',n+100,j,i+1,...row)})));
  }
  const reserve=[...stationMasterSeries(earlierItem,EXAMS.rrb.name),...stationMasterExpansion().papers].flatMap(p=>p.questions).filter(q=>q.topic!=='English reading comprehension').map(q=>{const options=q.options.slice();const [key]=options.splice(q.correctAnswer,1);return {...q,options:[key,...options],correctAnswer:0};});
  const references=models.slice(0,6).map(p=>({title:p.title,items:p.questions.map(profile)}));
  const reserved=new Set([...bank,...drills].flatMap(p=>p.questions.map(promptKey)));
  for(const [i,p] of models.entries()) {
    if(i<5) continue;
    const n=i+1;
    const base=railwayReadingVariant(p);
    const sources=[scienceQuestions,additionalScienceQuestions,additionalMathQuestions,dataQuestions,logicQuestions,mentalQuestions,reasoningAlternatives,appliedQuestions,earlierQuestions,modelTwentyQuestions];
    const others=references.filter(ref=>ref.title!==p.title);
    const counts=others.map(()=>0);
    const slots=Array(100);
    const pool=[...base.questions.map((q,slot)=>({q,slot})),...sources.flatMap(fn=>fn(n)).map(row=>({q:row.question})),...reserve.filter(q=>!reserved.has(promptKey(q))).map(q=>({q}))].map(entry=>{
      const a=profile(entry.q);
      // Count every matching question, a conservative bound on one-to-one matches.
      const hits=others.map(ref=>ref.items.reduce((sum,b)=>sum+Number(Boolean(similar(a,b))),0));
      return {...entry,a,hits,key:promptKey(entry.q),options:optionKey(entry.q)};
    });
    const picked=pool.slice(0,100);
    for(const c of picked) c.hits.forEach((v,j)=>counts[j]+=v);
    const penalty=v=>Math.max(0,v-14)**2*100+v*v*.001;
    const excess=v=>Math.max(0,v)**2*100;
    for(let iter=0;iter<150;iter++){
      const familyCounts=new Map();
      for(const c of picked){
        const [g]=cluster(c.q);
        familyCounts.set(g,(familyCounts.get(g)??0)+1);
      }
      const overlaps=picked.map((c,i)=>picked.filter((d,j)=>j!==i&&similar(c.a,d.a)).length);
      const targets=counts.some(v=>v>14)||overlaps.some(Boolean)||picked.some(c=>{
        const [g,l]=cluster(c.q);return familyCounts.get(g)>l;
      });
      if(!targets)break;
      if(iter===149)throw Error('Revision did not converge for model '+n);
      let best=null,improvement=0;
      for(const [index,old] of picked.entries()){
        if(old.a.reading||old.q.figure?.type==='pie')continue;
        const [g,l]=cluster(old.q);
        const crowd=excess(familyCounts.get(g)-l)-excess(familyCounts.get(g)-1-l);
        for(const c of pool){
          if(c.slot!==undefined||c.q.section!==old.q.section||reserved.has(c.key)||picked.some(d=>d.options===c.options))continue;
          const [ng,nl]=cluster(c.q);
          if(ng!==g && (familyCounts.get(ng)??0)>=nl)continue;
          let gain=overlaps[index]*100+(g===ng?0:crowd);
          for(let j=0;j<counts.length;j++){
            const next=counts[j]-old.hits[j]+c.hits[j];
            gain+=penalty(counts[j])-penalty(next);
          }
          if(gain<=improvement||picked.some((d,j)=>j!==index&&similar(c.a,d.a)))continue;
          improvement=gain;best={index,old,c};
        }
      }
      if(!best)throw Error('No improving replacement for model '+n+' '+JSON.stringify(counts));
      const {index,old,c}=best;
      picked[index]=c;reserved.add(c.key);
      c.hits.forEach((v,j)=>counts[j]+=v-old.hits[j]);
    }
    for(const [j,c] of picked.entries()){
      let q=c.q;
      if(c.slot===undefined){
        const options=[...q.options],key=base.questions[j].correctAnswer;
        [options[0],options[key]]=[options[key],options[0]];
        q={...q,options,correctAnswer:key,question:q.question.replace(
          'In each pair (p,q) value one place apart gives',
          'A rule maps an ordered pair to a number. For example,')};
      }
      slots[j]=q;
    }
    const errors=inspectPaper({...base,questions:slots,examId:'rrb',full:true,original:true}).errors;
    if(errors.length)throw Error(p.title+' '+errors.join(', '));
    p.diverseQuestions=Object.fromEntries(slots.flatMap((q,j)=>q===base.questions[j]?[]:[[j,q]]));
    references.push({title:p.title,items:slots.map(profile)});
  }
  return bank;
}
