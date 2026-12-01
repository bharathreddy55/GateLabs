import { questionFactory, distinctOptions } from './questions.mjs';

export function appliedQuestions(n) {
  const rows=[];
  function add(section,id,topic,stem,key,steps,test) {
    rows.push(questionFactory(n,section)(id,topic,stem,key,distinctOptions(key,[key-1,key+1,key+2]),null,
      steps.map((text,i)=>[i?'Finish and check':'Set up the problem',text]),{},test));
  }
  const a=n+3;
  add(0,'crossing-bridge','Relative motion',`A train takes ${a} seconds to pass a post and ${a+12} seconds to clear a 180 m bridge at the same constant speed. How long is the train in metres?`,15*a,
    ['The bridge adds 180 m to the distance travelled by the front of the train. That extra distance takes 12 seconds, so its speed is 15 m/s.',`Passing the post requires travelling one train length. Multiply 15 by ${a} seconds.`],x=>x/a===(x+180)/(a+12));
  add(0,'coil-cut','Basic electricity',`A uniform wire has resistance ${9*a} ohms. It is cut into three equal lengths, which are then joined in parallel. What is the equivalent resistance in ohms?`,a,
    [`One third of the length has one third of the resistance, or ${3*a} ohms.`,'Three identical branches share the current equally. Divide one branch resistance by three again.'],x=>3*x===9*a/3);
  add(0,'tile-border','Areas',`A square courtyard measures ${a} m on each side. A path 1 m wide runs just inside its boundary on all four sides. How many square metres of paving does the path need?`,4*a-4,
    [`The inner square loses one metre at both ends of each side. Its side is ${a-2} m.`,`Subtract its area from the full square: ${a*a} − ${(a-2)**2} square metres.`],x=>x+(a-2)**2===a*a);
  add(0,'gear-mesh','Ratios',`A 24-tooth gear drives a 36-tooth gear. The smaller gear completes ${3*a} revolutions. How many complete revolutions does the larger gear make?`,2*a,
    [`Count teeth that pass the contact point: 24 × ${3*a}.`,'The larger gear uses 36 passing teeth per turn. Divide the tooth count by 36.'],x=>36*x===24*3*a);
  add(0,'thermal-equilibrium','Heat',`In an insulated vessel, ${a} g of water at 80°C is mixed with ${2*a} g at 20°C. Ignore the vessel’s heat capacity. What is the final temperature in °C?`,40,
    ['There is twice as much cool water. Its temperature rises by half as many degrees as the hot water cools.','At 40°C the hot water loses 40 degrees and twice its mass gains 20 degrees. Heat lost equals heat gained.'],x=>a*(80-x)===2*a*(x-20));
  add(0,'rise-energy','Work and energy',`A hoist uses ${100*a} joules of electrical energy to raise a ${2*a} kg load through 4 m. Take g as 10 m/s². What percentage of the input becomes gravitational potential energy?`,80,
    [`Useful energy = mass × g × height = ${2*a} × 10 × 4 joules.`,'Divide useful energy by electrical input and multiply by 100.'],x=>x*100*a===100*2*a*10*4);
  add(0,'volume-immersed','Volume',`Water in a tank with a rectangular base measuring ${a} cm by 12 cm rises 2.5 cm when a solid is completely submerged. What is the solid’s volume in cubic centimetres?`,30*a,
    ['The submerged solid displaces its own volume of water.','Multiply the base area by the rise in water level. The original depth is irrelevant.'],x=>x/(12*a)===2.5);
  add(0,'discount-break-even','Profit and loss',`A dealer sells one item for ₹${6*a} at a 20% gain and another for the same price at a 20% loss. How many rupees does the dealer lose overall?`,a/2,
    [`Undo each sale separately. The first cost ${5*a} rupees and the second cost ${7.5*a} rupees.`,`Compare the combined cost with receipts of ${12*a} rupees.`],x=>x+12*a===5*a+7.5*a);
  add(1,'cohort-open','Interpreting counts',`A service desk opened with ${2*a} unresolved requests. During the day ${5*a} new requests arrived. At closing ${3*a} were unresolved. Of those completed, ${a} were from the opening balance. How many of today’s arrivals were completed?`,3*a,
    [`Across both groups the desk handled ${7*a} requests and left ${3*a} open, so it completed ${4*a}.`,`Subtract the ${a} older requests completed to count only today’s completed arrivals.`],x=>x+a+3*a===7*a);
  add(1,'hist-mid','Grouped distributions',`In a waiting-time survey, ${a} people waited under 5 minutes, ${2*a} waited from 5 to under 10, and ${a} waited at least 10. How many more people must join the last group for it to contain exactly half of the enlarged sample?`,2*a,
    [`Currently the last group contains ${a}, and the other groups contain ${3*a} together.`,'For the last group to be half, its size must equal the combined size of the other groups. Fill that gap.'],x=>2*(a+x)===4*a+x);
  add(1,'index-rebase','Index numbers',`A freight index stood at ${4*a} in March and ${5*a} in April on the same base. If April is set to 100 on a new scale, what is the March index?`,80,
    ['The two months must keep the same ratio after rebasing.','March divided by April is four fifths. Four fifths of the new April value is 80.'],x=>x*5*a===100*4*a);
  add(1,'median-join','Order statistics',`A sorted list contains ${2*a+1} distinct readings. Three new readings are inserted below its old minimum and one above its old maximum. What was the rank in the OLD list of the reading that is now the median? Count from the smallest as rank 1.`,a,
    [`The enlarged list has ${2*a+5} entries, so the new middle rank is ${a+3}.`,'Three new entries precede every old entry. Subtract three to recover the rank in the old list.'],x=>2*(x+3)-1===2*a+5);
  add(1,'weighted-false-alarm','Conditional proportions',`Two detectors report alarms. Detector P reports ${5*a}, of which one fifth are false. Detector Q reports ${3*a}, of which two thirds are false. Among the false alarms, what percentage came from Q, to the nearest whole percent?`,67,
    [`P supplies ${a} false alarms and Q supplies ${2*a}.`,'Take Q’s false count over the combined false count. Two thirds of 100 rounds to 67.'],x=>x===Math.round(100*(3*a*2/3)/(5*a/5+3*a*2/3)));
  add(1,'sample-expansion','Sampling and weights',`An auditor sampled one in four day-shift slips and one in ten night-shift slips. The samples contained ${a} day errors and ${a-2} night errors. Using the respective sampling fractions, estimate the total number of errors across the two shifts.`,14*a-20,
    [`Each sampled day error represents four slips in the estimate. Its shift contributes ${4*a} estimated errors.`,`Each sampled night error represents ten. Add ${10*(a-2)} to the day estimate.`],x=>(x-4*a)/10===a-2);
  add(1,'time-band','Overlapping time intervals',`A counter was unavailable from 09:00 to 09:${a+12}. A second counter was unavailable from 09:${String(a).padStart(2,'0')} to 09:${a+18}. For how many minutes was exactly one of the two counters unavailable?`,a+6,
    [`Only the first was down during the first ${a} minutes. Then both were down for 12 minutes.`,'After the first reopened, only the second was down for six minutes. Add the two single-counter intervals.'],x=>x+2*12===a+12+18);
  add(2,'logic-bisection','Minimum binary decisions',`A sealed envelope holds exactly one of ${2**(3+n%5)+1} numbered tickets. You may ask whether its number belongs to any subset you choose. How many yes/no answers suffice to identify it in the worst case?`,4+n%5,
    ['Each answer can at most double the number of outcomes distinguishable. Even one ticket above a power of two needs another answer.','Splitting the remaining candidates as evenly as possible at each step attains that bound.'],x=>2**x>=2**(3+n%5)+1&&2**(x-1)<2**(3+n%5)+1);
  add(2,'logic-two-doors','Necessary evidence',`For a trial with ${a} labelled boxes, consider the claim that every blue box contains a ticket. One may inspect a box to determine both its colour and its contents. In the worst case, how many boxes must be inspected to establish the claim when each box could independently be blue or empty?`,a,
    ['A counterexample would be a blue box without a ticket. An inspected box without that combination is harmless.','If even one box remains unseen, it could be that counterexample. In the worst case every box needs inspection.'],x=>x===a);
  add(2,'logic-strict-chain','Ordering constraints',`A queue has ${a+6} people. Six designated people must all stand ahead of Mira, and four different designated people must all stand behind her. All other positions are free. How many distinct ranks could Mira occupy?`,a-4,
    ['Six people ahead make seventh her earliest rank.',`Leave four people behind: her latest rank is ${a+2}. Count from 7 through that last rank inclusively.`],x=>x===Array.from({length:a+6},(_,i)=>i+1).filter(i=>i>6&&a+6-i>=4).length);
  add(3,'rank-round','Circular ranking',`Seats 1 through ${2*a+1} form a circle in increasing clockwise order. From seat ${2*a-2}, move clockwise ${a+6} seats and then back three seats. Which seat do you reach?`,a,
    [`Net movement is ${a+3} seats clockwise. Add that to the starting number.`,`Passing the last seat wraps back to 1. Subtract one full circle of ${2*a+1} seats.`],x=>x===1+(2*a-3+a+3)%(2*a+1));
  add(3,'rank-groups','Grouped rankings',`In a race, equal times share a rank and the next rank counts everyone ahead. There are ${a} faster runners and a group of four tied runners immediately behind them. Which rank is assigned to the first finisher after the tied group?`,a+5,
    [`All ${a} faster runners and all four tied runners count as people ahead.`,'Add one to the number ahead to get the next finisher’s rank.'],x=>x-1===a+4);
  return rows;
}
