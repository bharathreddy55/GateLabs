import { readStored } from './safeStorage.js';

export const skills = {
  base: { title:'Choose the percentage base', note:'percentages', section:'Basic Science and Mathematics',
    topics:['Successive percentages','Percentage increase','Rates versus counts','Changing reference group'] },
  weighted: { title:'Combine groups using their sizes', note:'averages', section:'Basic Science and Mathematics',
    topics:['Weighted average','Weighted mean','Weighted rates','Weighted composition'] },
  deduction: { title:'Apply a rule and test what follows', note:'statement-assumptions', section:'Logical Capability',
    topics:['Nested conditions','Logical possibility','Counterexample','Counting feasible alarm states','Syllogisms'] },
  multiples: { title:'Find common factors and multiples', note:'lcm-hcf', section:'Basic Science and Mathematics',
    topics:['HCF and LCM','LCM and offsets'] }
};

const items = [
  ['base','recovery','An entry fee rose from ₹200 to ₹250. By what percentage of the new fee must it fall to return to ₹200?',['25%','20%','50%','80%'],1,'The fall is ₹50. The fee is ₹250 just before the fall. Divide 50 by 250 and multiply by 100 to get 20%.'],
  ['base','conditional','Of 120 tickets sold, 30 were refunded. Twelve of the refunded tickets were bought online. What percentage of refunded tickets were bought online?',['10%','25%','75%','40%'],3,'The question asks about the 30 refunded tickets. Twelve of those were bought online, so 12 ÷ 30 × 100 = 40%.'],
  ['base','reverse','A bag costs ₹420 after a 30% discount. What was its price before the discount?',['₹600','₹546','₹490','₹700'],0,'After removing 30%, the customer pays 70% of the original price. Divide ₹420 by 0.70 to get ₹600.'],
  ['weighted','combine','The mean mass of four parcels is 6 kg. The mean mass of six other parcels is 11 kg. What is the mean mass of all ten parcels?',['8.5 kg','8 kg','9 kg','10 kg'],2,'The two groups weigh 24 kg and 66 kg. Their combined 90 kg is spread across ten parcels, giving 9 kg.'],
  ['weighted','missing','Eight vans carry an average of 18 boxes. Three of them carry 48 boxes in all. What is the average for the other five vans?',['18 boxes','24 boxes','16 boxes','19.2 boxes'],3,'All eight carry 144 boxes. Subtract 48 to leave 96 boxes in five vans. Divide 96 by 5 to get 19.2.'],
  ['weighted','growth','Depot A handled 80 deliveries at a 75% on-time rate. Depot B handled 120 deliveries at a 90% on-time rate. What was their combined on-time rate?',['82.5%','84%','85%','86%'],1,'A had 60 on-time deliveries and B had 108. Out of 200 total deliveries, 168 were on time, which gives 84%.'],
  ['deduction','chain','Every file flagged urgent is reviewed. Every reviewed file has a reviewer assigned. File P has no reviewer assigned. What must be true?',['P was never opened.','P was flagged urgent.','P was not flagged urgent.','P will be reviewed tomorrow.'],2,'An urgent flag would lead to review, which would require a reviewer. P has no reviewer, so it cannot have been flagged urgent under the stated rules.'],
  ['deduction','counter','Some members of a club swim, and some members run. Which example shows that the facts do not require a member to do both?',['One member swims only and another runs only.','Every member does both.','One member swims and runs.','No member does either activity.'],0,'The two statements can be true about different people. One swimmer and one runner with neither doing both provide a counterexample.'],
  ['deduction','positions','Four parcels P, Q, R and S occupy slots 1 to 4. Q is immediately before R. P is in slot 2. S is before Q. Which parcel is last?',['P','Q','S','R'],3,'The adjacent Q–R pair must fit around the occupied slot 2. Its only possible positions are 3 and 4. S fits before Q in slot 1.'],
  ['multiples','identify','A shop wants to cut 36 m and 48 m rolls into pieces of the same largest possible length, with no waste. Which operation gives the length?',['Find the LCM of 36 and 48.','Find the HCF of 36 and 48.','Find the mean of 36 and 48.','Find the difference between 36 and 48.'],1,'The length must divide both rolls exactly. We want the greatest length that does so, which is their highest common factor of 12 m.'],
  ['multiples','cycles','Two lights flash together at noon. They flash every 12 and 18 minutes. When do they first flash together again?',['12:06','12:18','12:30','12:36'],3,'The first light flashes after 12, 24 and 36 minutes. The second flashes after 18 and 36 minutes. Their first common time is 36 minutes after noon.'],
  ['multiples','offset','One bell rings every 12 minutes from noon. A second starts at 12:06 and rings every 18 minutes. When do they first ring together?',['12:24','12:36','12:42','12:54'],0,'List the first bell at 12:00, 12:12 and 12:24. The second rings at 12:06 and 12:24. The offset changes the first common clock time to 12:24.']
];

const distractorNotes={
  recovery:{0:'25% comes from dividing the ₹50 change by the old fee of ₹200. The decrease starts from ₹250.'},
  conditional:{0:'10% comes from dividing 12 by all 120 sales. The question asks about the 30 refunded tickets.'},
  reverse:{1:'Adding 30% of ₹420 gives ₹546. The discount was calculated on the original price, so ₹420 represents 70% of it.'},
  combine:{0:'8.5 kg gives both group averages equal weight. There are six parcels in the second group and four in the first.'},
  growth:{0:'82.5% gives both depot rates equal weight. Depot B handled more deliveries than Depot A.'},
  identify:{0:'An LCM would give a common multiple. The piece length must divide both roll lengths exactly.'},
  offset:{1:'36 minutes is the interval between shared rings once they align. The second bell’s six-minute offset changes the first shared time.'}
};

export const skillQuestions = items.map(([skill, suffix, question, options, correctAnswer, explanation]) => ({
  id:`rrb-skill-${skill}-${suffix}`, skill, question, options, correctAnswer, explanation,
  ...(distractorNotes[suffix] ? {distractorNotes:distractorNotes[suffix]} : {}),
  section:skills[skill].section, subject:skills[skill].section, topic:skills[skill].title,
  marks:1, type:'MCQ', source:'GateLabs original model question'
}));

export function skillFor(question) {
  if (Object.hasOwn(skills, question.skill ?? '')) return question.skill;
  return Object.keys(skills).find(id=>skills[id].topics.includes(question.topic));
}

export const studyKey = uid => `rrb-study:${uid}`;
export function studyState(uid) {
  const state=readStored(studyKey(uid), {seen:{}, tags:{}});
  return {seen:{...state.seen},tags:Object.assign(Object.create(null),state.tags)};
}

export function updateStudy(uid, change) {
  if (!uid) return false;
  try {
    const state = studyState(uid);
    change(state);
    localStorage.setItem(studyKey(uid), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function skillSet(skill, attempts, seen, limit=3) {
  const pool = skillQuestions.filter(q=>q.skill===skill);
  const exposed = new Set([
    ...Object.keys(seen ?? {}),
    ...attempts.flatMap(attempt=>(attempt.responses ?? []).map(q=>q.id))
  ]);
  const fresh = pool.filter(q=>!exposed.has(q.id));
  return {questions:(fresh.length ? fresh : pool).slice(0,limit), retry:!fresh.length};
}

export function studyAttempts(attempts) {
  return attempts.filter(a=>a.examId==='rrb').slice().sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp));
}

export function nextStudy(attempts, now=Date.now()) {
  const history = studyAttempts(attempts);
  const due = new Map();
  for (const attempt of history) {
    const timestamp=Date.parse(attempt.timestamp);
    if (!Number.isFinite(timestamp)) continue;
    const reviews=new Map();
    for (const q of attempt.responses ?? attempt.mistakes ?? []) {
      const skill = skillFor(q);
      if (!skill || due.has(skill)) continue;
      if (q.status==='correct' && !q.markedForReview && !q.skill) continue;
      const delay=q.status==='correct' && !q.markedForReview?3:1;
      reviews.set(skill,Math.min(delay,reviews.get(skill) ?? delay));
    }
    for (const [skill,days] of reviews) due.set(skill,timestamp+days*86400000);
  }
  const sorted=[...due].sort(([,a],[,b])=>a-b);
  const ready=sorted.find(([,date])=>date<=now);
  if (ready) return {skill:ready[0],due:true,reason:'A follow-up review is due for this skill.'};
  if (sorted.length) return {skill:sorted[0][0],reason:'This skill came up in your recent practice.'};
  return {skill:'base',reason:'Start with a short diagnostic or choose a skill.'};
}

export function dailySkillSet(skill, attempts, seen, minutes) {
  const limit=minutes===10?3:minutes===20?6:12;
  const recommendation=nextStudy(attempts);
  const order=[...new Set([skill,recommendation.skill,...Object.keys(skills)])];
  const sets=order.map(id=>skillSet(id,attempts,seen));
  const fresh=sets.filter(set=>!set.retry).flatMap(set=>set.questions);
  const dueSet=sets[order.indexOf(recommendation.skill)];
  const repeat=recommendation.due && dueSet.retry?dueSet.questions.at(0):null;
  return fresh.length ? {questions:(repeat?[repeat,...fresh]:fresh).slice(0,limit),retry:false,mixed:Boolean(repeat)} : {
    questions:sets.flatMap(set=>set.questions).slice(0,limit),retry:true
  };
}
