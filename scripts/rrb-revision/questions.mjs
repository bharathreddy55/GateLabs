import { EXAMS } from '../../src/config/exams.js';

export const total = values => values.reduce((sum,value)=>sum+value,0);
export const format = value => String(Number(value.toFixed(6)));
export const equal = (a,b) => Math.abs(a-b)<1e-7;

export function questionFactory(model,sectionIndex) {
  const [section] = EXAMS.rrb.sections[sectionIndex];
  return (family,topic,question,answer,distractors,rule,steps,context={},verifies) => {
    const values=[answer,...distractors];
    const options=values.map(value=>typeof value==='number'?format(value):String(value));
    if(options.length!==4 || new Set(options).size!==4 || steps.length<2 ||
       (verifies && values.some((value,index)=>Boolean(verifies(value))!==(index===0)))) {
      throw Error(`Station Master model ${model}, ${family}, invalid answer or distractors ${options.join(' / ')}`);
    }
    const id=`rrb-revised-${model}-${family}`;
    const stepsInReview=steps.map(([title,text,formula])=>({title,text,...(formula?{formula}:{})}));
    return {family, question:{
      id,section,subject:section,topic,question,options,correctAnswer:0,marks:1,type:'MCQ',
      explanation:steps.map(([,text,formula])=>[text,formula].filter(Boolean).join(' ')).join(' '),
      source:'GateLabs original model question; '+EXAMS.rrb.source,
      solution:{steps:stepsInReview,...(rule?{rule:typeof rule==='string'?{formula:rule}:rule}:{})}, ...context
    }};
  };
}

export function distinctOptions(answer, alternatives) {
  // Candidate mistakes can coincide for some inputs. Only keep distinct
  // possibilities, then add nearby values on the same answer scale.
  const key=format(answer);
  const choices=new Map();
  for(const value of alternatives) {
    if(Number.isFinite(value) && format(value)!==key) choices.set(format(value),value);
  }
  const step=Number.isInteger(answer)?1:.01;
  for(let offset=1;choices.size<3;offset++) {
    for(const value of [answer+step*offset,answer-step*offset]) {
      if(value>=0 && format(value)!==key) choices.set(format(value),value);
    }
  }
  return [...choices.values()].slice(0,3);
}

export function dataset(caption,headers,rows) {
  return {table:[caption,headers.join(' | '),...rows.map(row=>row.map(value=>typeof value==='number'?format(value):value).join(' | '))].join('\n')};
}
