import { distinctOptions, questionFactory } from './questions.mjs';

const isLeap = y => y%4===0 && (y%100!==0 || y%400===0);
const weekday=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const flags=Array.from({length:16},(_,i)=>Array.from({length:4},(_,j)=>Boolean(i&(1<<j))));
const size = row => row.filter(Boolean).length;
const displays = [
  ['pump','valve','fan','alarm'],['reading light','warning lamp','bell','siren'],
  ['red signal','amber signal','white signal','green signal'],['backup pump','compressor','heater','cooler'],
  ['scanner','camera','display','buzzer'],['room light','exhaust fan','exit sign','kiosk']
];

function casesFor(labels) {
  const [a,b,c,d]=labels;
  return [
    ['only-pair',[[`Exactly one of the ${a} and the ${b} is on.`,r=>r[0]!==r[1]],[`The ${c} is on whenever the ${a} is on.`,r=>!r[0]||r[2]],[`The ${d} and the ${b} share the same state.`,r=>r[3]===r[1]]]],
    ['coincidence',[[`The ${a} and the ${c} cannot be on together.`,r=>!(r[0]&&r[2])],[`If the ${b} is off, both the ${c} and the ${d} must be on.`,r=>r[1]||(r[2]&&r[3])],[`When the ${d} is on, the ${a} must be off.`,r=>!r[3]||!r[0]]]],
    ['not-both',[[`At least one of the ${a} and the ${d} is on.`,r=>r[0]||r[3]],[`The ${b} is on exactly when the ${c} is off.`,r=>r[1]!==r[2]],[`The ${b} being on requires the ${a} to be off.`,r=>!r[1]||!r[0]]]],
    ['two-and-only',[[`Exactly two devices are on.`,r=>size(r)===2],[`If the ${a} is on, the ${b} stays off.`,r=>!r[0]||!r[1]],[`The ${c} cannot be on unless the ${d} is also on.`,r=>!r[2]||r[3]]]],
    ['three-and-match',[[`No more than three devices are on.`,r=>size(r)<=3],[`The ${a} and the ${c} always share a state.`,r=>r[0]===r[2]],[`When the ${b} and the ${d} differ, the ${c} is on.`,r=>r[1]===r[3]||r[2]]]],
    ['chain-inverted',[[`An active ${a} requires an active ${b}.`,r=>!r[0]||r[1]],[`An active ${b} requires the ${c} to be off.`,r=>!r[1]||!r[2]],[`The ${c} and the ${d} must be in opposite states.`,r=>r[2]!==r[3]]]],
    ['overlapping-xor',[[`Exactly one of the ${a} and the ${c} is on.`,r=>r[0]!==r[2]],[`Exactly one of the ${b} and the ${c} is on.`,r=>r[1]!==r[2]],[`The ${d} can be on only when the ${a} is also on.`,r=>!r[3]||r[0]]]],
    ['at-least-one',[[`The ${a} shares the state of the ${b}.`,r=>r[0]===r[1]],[`At least one of the ${b}, the ${c} and the ${d} must be on.`,r=>r[1]||r[2]||r[3]],[`The ${c} and the ${d} cannot be on simultaneously.`,r=>!(r[2]&&r[3])]]],
    ['four-way-block',[[`At least one of the ${a} and the ${b} must be off.`,r=>!r[0]||!r[1]],[`The ${b} and the ${c} are always both on or both off.`,r=>r[1]===r[2]],[`Switching on the ${d} requires both the ${a} and the ${c} to be on.`,r=>!r[3]||(r[0]&&r[2])]]],
    ['pair-mismatch',[[`When the ${a} is off, the ${d} is on.`,r=>r[0]||r[3]],[`Exactly one of the ${b} and the ${d} is on.`,r=>r[1]!==r[3]],[`The ${c} is off if both the ${a} and the ${b} are on.`,r=>!(r[0]&&r[1])||!r[2]]]]
  ];
}

export function logicQuestions(n){
  const make=questionFactory(n,2), out=[];
  const add=(family,topic,stem,answer,wrong,rule,first,last,verifies,ctx={})=>{
    out.push(make('logic-'+family,topic,stem,answer,typeof answer==='number'?distinctOptions(answer,wrong):wrong,rule,
      [['Use the stated facts',first],['Check the result',last]],ctx,verifies));
  };
  for(const [i,[name,rules]] of casesFor(displays[n%displays.length]).entries()){
    const labels=displays[n%displays.length];
    const [p,q,r,s]=labels;
    const note=`Four devices have separate binary states. The devices are the ${p}, ${q}, ${r} and ${s}. `;
    const stem=note+rules.map(([text])=>text).join(' ');
    const valid=flags.filter(row=>rules.every(([,yes])=>yes(row)));
    const show=row=>row.map((bit,j)=>bit?labels[j]:null).filter(Boolean).join(', ')||'none';
    add(name+'-how-many','Counting feasible alarm states',stem+' How many different on/off settings satisfy all three rules?',
      valid.length,[flags.length,valid.length+1,Math.max(0,valid.length-1)],null,
      'Try on and off for each device. This gives 16 possible rows before the rules.',`The allowed groups of devices that are on are: ${valid.map(show).join(' / ')}. There are ${valid.length} rows.`,x=>x===valid.length);
    const relaxed=flags.filter(row=>rules.slice(0,2).every(([,yes])=>yes(row)));
    if(relaxed.length>valid.length) add(name+'-removal','Counting with one relaxed rule',
      note+`The first two rules stay in force. ${rules.slice(0,2).map(([x])=>x).join(' ')} The rule “${rules[2][0]}” is lifted. How many additional settings become possible?`,
      relaxed.length-valid.length,[valid.length,relaxed.length,0],'Additional settings = valid after removing the rule − valid before.',
      `There are ${relaxed.length} settings when you check just the first two rules.`,`Of those settings, ${valid.length} already worked before. Subtract to count only the newly allowed ones.`,x=>x===relaxed.filter(row=>!rules[2][1](row)).length);
    const partialCondition=i%2?0:3;
    const value=valid.some(row=>row[partialCondition]);
    const narrowed=valid.filter(row=>row[partialCondition]===value);
    if(narrowed.length>0&&narrowed.length<valid.length) add(name+'-conditional','Nested conditions',
      stem+` A technician sees the ${labels[partialCondition]} ${value?'on':'off'}. How many settings remain possible?`,
      narrowed.length,[valid.length,narrowed.length+1,0],null,
      `Set the ${labels[partialCondition]} to the observed state and apply the three rules to the remaining devices.`,
      `The groups that can be on are: ${narrowed.map(show).join(' / ')}. Each group represents one setting.`,x=>x===narrowed.length);
    const actual=valid[(n+i)%valid.length], fails=flags.filter(row=>!rules.every(([,yes])=>yes(row)));
    add(name+'-choice','Logical possibility',stem+' Which group could be the complete set of devices that are on?',
      show(actual),fails.slice(i%4,i%4+3).map(show),null,
      'Test each offered group, taking the devices left out of that group to be off.',
      `The setting with ${show(actual)==='none'?'all devices off':show(actual)+' on'} passes all the rules. Every other offered setting breaks at least one.`,
      x=>valid.some(row=>show(row)===x));
  }
  const base=2024+n;
  const ordinal=(year,month,day)=>Date.UTC(year,month-1,day)/864e5;
  const clock=(h,m)=>Math.abs(30*h-5.5*m);
  const angle=Math.min(clock(3+n%3,10+n),360-clock(3+n%3,10+n));
  add('angles-from-before','Clock angles',
    `It is ${3+n%3}:${10+n}. Which value gives the smaller angle between the hands of the clock?`,
    angle,[clock(3+n%3,0),angle+6,360-angle], 'Signed gap = 30h − 5.5m degrees. Use the shorter of the two arcs.',
    `The hour hand has moved another ${(10+n)*.5}° since the exact hour.`,
    `Subtract the hands’ positions and use the smaller arc, giving ${angle}°.`,x=>x===angle);
  const h=1+n%5;
  add('minute-needed-clock','Clock angles',
    `At ${h}:00 the minute hand trails the hour hand. How many degrees does the minute hand gain on the hour hand in the next ${n} minutes?`,
    5.5*n,[6*n,.5*n,30+n],'Relative angular gain = (6°/min − 0.5°/min) × time.',
    'In one minute the long hand moves 6° and the short hand moves another 0.5°.',
    `The difference is 5.5° per minute. Multiply by ${n}.`,x=>x+n*.5===6*n);
  const elapsed=ordinal(base,3,3)-ordinal(base,2,26);
  add('calendar-February','Calendars',
    `How many days elapse between February 26 and March 3 in ${base}, measuring from the start of each date?`,
    elapsed,[elapsed-1,elapsed+1,elapsed+2],'Elapsed days = cross the remaining days of February, then count forwards within March.',
    `The year ${base} ${isLeap(base)?'has':'does not have'} a February 29.`,
    `Count forward to March 1, then two more days. That is ${elapsed} days.`,x=>ordinal(base,2,26)+x===ordinal(base,3,3));
  const start=weekday[n%7], target=weekday[(n+4)%7];
  add('calendar-reverse-span','Calendar arithmetic',
    `A station’s inventory check falls on ${target}. It was postponed by ${7*n+4} days. Which weekday did it originally fall on?`,
    start,[weekday[(n+1)%7],target,weekday[(n+6)%7]],'Only the remainder after division by seven changes the weekday.',
    `Remove the ${n} full weeks in the delay. Four days remain.`,
    `Go backward four days from ${target} to reach ${start}.`,x=>weekday[(weekday.indexOf(x)+4)%7]===target);
  const current=(n+5)%7, day=weekday[current], key=weekday[(current+6)%7];
  add('calendar-service-repeat','Calendars',
    `An inspection is held every 10 days. The first is on a ${day}. What weekday is the third inspection?`,
    key,[day,weekday[(current+3)%7],weekday[(current+1)%7]],'Third inspection is two intervals from the first.',
    'Two intervals of ten days give twenty days.',`Twenty days leave six after removing two weeks, which takes ${day} to ${key}.`,
    x=>weekday[(current+20)%7]===x);
  const pairs=[
    ['marked parcels','sealed parcels','restricted parcels'],
    ['prepared tickets','printed cards','reused cards'],
    ['signed reports','checked reports','pending reports'],
    ['filled containers','labelled boxes','empty boxes'],
    ['tested lamps','numbered lamps','unmarked lamps'],
    ['dated invoices','filed invoices','discarded invoices'],
    ['approved badges','listed badges','temporary badges']
  ];
  for(const [i,[x,y,z]] of pairs.entries()){
    const k=n+i;
    add('set-exclusion-'+i,'Syllogisms',
      `All ${x} are ${y}. No ${y} are ${z}. In a sample of ${k} items we find one that is among the ${x}. What must hold for that item?`,
      `It is among the ${y} and outside the ${z}.`,[`It is among the ${z} and outside the ${y}.`,`It is outside both the ${y} and the ${z}.`,`It is among both the ${y} and the ${z}.`],null,
      'The item belongs to the first group, so the first rule puts it inside the second group.',
      'The second and third groups have no shared member. The item therefore stays outside the third.');
    add('set-counterexample-'+i,'Counterexample',
      `Some ${y} are ${x}, and some ${y} are ${z}. Of ${k} objects under review, what would demonstrate that the clues alone do not guarantee an object in both ${x} and ${z}?`,
      `Two different members of the ${y} can satisfy the two statements separately.`,
      [`Use the same member of the ${y} to satisfy both statements.`,`Assume every member of the ${x} is among the ${z}.`,`Treat every ${y} as a member of both groups.`],null,
      'The word “some” lets each statement refer to a different member.',
      'Make the two named groups separate inside the second group. Both clues remain true even though their overlap is empty.');
  }
  return out;
}
