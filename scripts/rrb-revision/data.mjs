import { dataset, distinctOptions, equal, format, questionFactory, total } from './questions.mjs';
import { additionalDataQuestions } from './data-extra.mjs';

export function dataQuestions(n) {
  const make=questionFactory(n,1);
  const a=n+10, out=[], show=format;
  const add=(id,topic,context,stem,key,wrong,rule,method,calculation,check)=>{
    out.push(make('data-'+id,topic,stem,key,typeof key==='number'?distinctOptions(key,wrong):wrong,rule,
      [['Choose the values that matter',method],['Find the result',calculation]],context,check));
  };
  const check=(v)=>x=>typeof v==='number'?equal(x,v):x===v;
  const attendance=dataset('Booked seats and boarded seats by service',['Service','Booked','Boarded'],
    [['Morning',10*a,7*a],['Midday',8*a,6*a],['Evening',12*a,10*a]]);
  add('attendance-cap','Weighted rates',attendance,'The combined boarding rate must reach 80%. How many more passengers would have to board if the booking totals stay the same?',a,[2*a,3*a,5*a],
    'Passengers still needed = target percent × all bookings − all boarded passengers.',`Add the three booking counts to get ${30*a}. The boarded total is ${23*a}.`,`Eighty percent of ${30*a} is ${24*a}. The gap is ${a} passengers.`,x=>equal((23*a+x)/(30*a),.8));
  add('attendance-least-improve','Rates versus counts',attendance,'If each service gained one boarded passenger with its booking count fixed, which service would improve its own rate by the smallest amount?', 'Evening',['Morning','Midday','All equally'],
    'Rate gain from one extra passenger = 1 ÷ bookings.', 'The gain is measured against each service’s own booking count.',`Evening has the most bookings at ${12*a}, so one extra is the smallest fraction there.`,check('Evening'));
  add('attendance-both-events','Share of a subset',attendance,'Among people who booked but did not board, what fraction booked the Morning service?','3/7',['3/10','7/30','1/3'],
    'Fraction of no-shows = Morning no-shows ÷ all no-shows.',`Subtract the boarded counts from the bookings. The missing counts are ${3*a}, ${2*a} and ${2*a}.`,'The Morning group is three of the seven equal shares.',check('3/7'));
  add('attendance-even-target','Actual versus target',attendance,'Which single service is above its own 80% boarding target?', 'Evening',['Morning','Midday','None'],
    'Compare boarded seats with 0.8 × bookings in each row.',`The three targets are ${8*a}, ${6.4*a} and ${9.6*a}.`,`Only Evening’s ${10*a} is larger than its target.`,check('Evening'));
  add('attendance-remaining-pair','Tabular comparison',attendance,'How many bookings would remain if the biggest service by bookings were omitted?',18*a,[20*a,22*a,12*a],
    'Total after excluding a group = total − that group.', 'Evening has the largest number of bookings.',`Add Morning and Midday only, ${10*a} + ${8*a} = ${18*a}.`,x=>x+12*a===30*a);
  const load=dataset('Daily check results',['Day','Checked','Passed','Recheck minutes per failure'],
    [['Mon',10*a,8*a,4],['Tue',12*a,9*a,3],['Wed',8*a,6*a,5]]);
  add('check-min-rework','Weighted consumption',load,'Which day produced the largest total recheck time for its failed items?', 'Wed',['Mon','Tue','Mon and Tue tied for largest'],
    'Recheck minutes = (checked − passed) × minutes per failure.',`Mon had ${2*a} failures, Tue ${3*a}, and Wed ${2*a}.`,`Their workloads were ${8*a}, ${9*a} and ${10*a} minutes. Wed is largest.`,check('Wed'));
  add('check-mean-recheck','Weighted mean',load,'What is the average number of recheck minutes per failed item across all days, to two decimals?',3.86,[4,4.5,3.5],
    'Average = all recheck minutes ÷ all failures.',`The failure counts add to ${7*a} and the workload adds to ${27*a} minutes.`,'Divide 27 by 7 and round to 3.86.',x=>Math.abs(x-27/7)<.005);
  add('check-smallest-constraint','Determining feasible allocation',load,'A recheck team can spend at most 3 minutes per failed item on average. If it works only on one complete day, which day can it handle under that condition?', 'Tue',['Mon','Wed','None'],
    'Check the average given in each row against the limit.', 'Every failure from a day takes that day’s listed time.', 'Only Tuesday has a listed time of 3 minutes or less.',check('Tue'));
  add('check-weighted-percent-replace','Corrected rate comparison',load,`On Tuesday, ${a} items originally marked failed were actually passes. What was Tuesday’s corrected pass rate, to two decimals?`,83.33,[75,80,90],
    'Corrected pass rate = corrected passed count ÷ unchanged checked count × 100.',`Tuesday’s pass count rises from ${9*a} to ${10*a}. The checked count stays ${12*a}.`,'Divide 10 by 12 and convert to 83.33%.',x=>Math.abs(x-100*10/12)<.005);
  const receipts=dataset('Tickets sold at a service window',['Class','Tickets','Fare (₹)','Refunded tickets'],
    [['Local',4*a,10,a],['Express',3*a,20,a],['Day pass',2*a,30,0]]);
  add('fare-refund-share','Net receipts after refunds',receipts,'Which class makes up more than half of the money retained after full refunds?', 'None',['Local','Express','Day pass'],
    'Retained money = (tickets − full refunds) × fare.',`Retained amounts are ₹${30*a}, ₹${40*a} and ₹${60*a}.`,`Half the combined ₹${130*a} is ₹${65*a}. Even the largest class falls short.`,check('None'));
  add('fare-inverse-level','Weighted fare',receipts,'Ignoring refunds, what fare would make Local ticket sales bring in the same revenue as Express ticket sales, with counts unchanged?',15,[10,12,20],
    'Required fare = target receipts ÷ ticket count.',`Express takes in ₹${60*a}, and Local sells ${4*a} tickets.`,'Divide the Express total by the Local ticket count.',x=>x*4*a===60*a);
  add('fare-free-voucher','Counterfactual receipts',receipts,'Ignoring refunds, each fare included a ₹2 service charge. If the charge is waived for Local and Day pass customers only, how much less money is collected?',12*a,[8*a,18*a,4*a],
    'Loss from waived charge = amount per ticket × affected tickets.',`There are ${4*a} Local tickets and ${2*a} Day passes.`,`The fee disappears on ${6*a} tickets at ₹2 each.`,x=>x/2===6*a);
  add('fare-lost-revenue-equal','Weighted ticket price',receipts,'In which class is the share of that class’s sales refunded the largest?', 'Express',['Local','Day pass','Local and Express equally'],
    'Refund share = refunded tickets ÷ tickets in the same class.', 'Local refunds are one quarter of Local sales. Express refunds are one third.', 'A third is larger than a quarter, and Day pass has no refunds.',check('Express'));
  add('fare-group-after-correction','Reclassification between fare groups',receipts,'Ignore refunds for this question. All Day passes were mistakenly charged the Local fare. What is the extra amount due if the correct fare is now charged?',40*a,[20*a,60*a,30*a],
    'Amount due = number affected × (correct fare − charged fare).',`Each of the ${2*a} Day passes was undercharged by ₹20.`,`Multiply ₹20 by ${2*a}.`,x=>x+20*a===60*a);
  const conditions=dataset('Three workshops and participant counts',['Workshop','Total','Also in next workshop'],
    [['A',7*a,3*a],['B',6*a,2*a],['C',5*a,2*a]]);
  const setNote={...conditions,passage:`The last column gives inclusive pair totals A–B, B–C and C–A. Exactly ${a} people attended all three. There were ${15*a} people in the survey.`};
  add('venn-exact-two-a','Exactly two sets',setNote,'How many attended exactly two workshops, with A among the two?',3*a,[4*a,5*a,6*a],
    'Exactly A and one other = (A–B − all three) + (A–C − all three).',`A–B only is ${2*a}. A–C only is ${a}.`,`Add those two disjoint groups to get ${3*a}.`,x=>x+2*a===5*a);
  add('venn-conditional-neither','Conditional proportion',setNote,'What fraction of everyone surveyed attended none of the workshops?','1/5',['1/15','1/3','2/5'],
    'None = whole − (sum of sets − inclusive pair sums + triple).',`Combine the counts to get ${18*a} − ${7*a} + ${a} = ${12*a} in at least one.`,`That leaves ${3*a} of ${15*a}, or one fifth.`,check('1/5'));
  add('venn-union-excl-one','Set union with a restricted base',setNote,'How many people attended B or C without taking A?',5*a,[4*a,8*a,9*a],
    'Count B or C, then remove everyone in that group also in A.',`B or C is ${6*a} + ${5*a} − ${2*a} = ${9*a}. Its overlap with A is ${3*a} + ${2*a} − ${a} = ${4*a}.`,`The answer is ${9*a} − ${4*a}.`,x=>x+4*a===9*a);
  add('venn-duplicate-record-fix','Corrected survey record',setNote,`The ${a} records in all three actually attended A and B only. What is the corrected number who attended C?`,4*a,[3*a,5*a,6*a],
    'Corrected C count = original C count − records that no longer include C.',`Only third-workshop membership is removed. The records still count in A and B.`,`Subtract ${a} from ${5*a}.`,x=>x+a===5*a);
  const freq=dataset('Distribution of queue delays',['Delay (min)','Frequency'],[[2,3*a],[5,4*a],[8,2*a],[12,a]]);
  add('dist-centre-mode-share','Median from a frequency table',freq,'Which delay is both the median and the mode?',5,[2,8,12],
    'Find the middle ranks using running totals and the mode using the largest frequency.',`There are ${10*a} observations. Both middle ranks are after the ${3*a} short waits and before the end of the 5-minute band.`,`The 5-minute band has the largest frequency ${4*a}, so it is also the mode.`,check(5));
  add('dist-trim-upper','Changing the upper tail',freq,'If waits of 12 minutes are left out, what is the mean of the remaining waits, to two decimals?',4.67,[5.4,4.2,5.25],
    'Trimmed mean = total of kept values ÷ count of kept values.',`The first three bands contribute ${6*a}, ${20*a} and ${16*a} minutes.`,'Divide 42 by 9 and round to 4.67.',x=>Math.abs(x-42/9)<.005);
  add('dist-new-target-band','Pooling a distribution with a fixed target',freq,'Compared with a five-minute target per person, what is the net number of excess minutes, including negative contributions for people below target?',4*a,[9*a,13*a,5*a],
    'Net excess = total observed minutes − target × count.',`The observed total is ${54*a} minutes. The target total is ${50*a}.`,`Subtract to get ${4*a}. Short waits reduce the overall excess.`,x=>x+50*a===54*a);
  add('dist-median-shift','Median update',freq,`Every two-minute wait is corrected upward to six minutes. All other values are accurate. What is the new median in minutes?`,6,[5,8,5.5],
    'Sort the corrected data before locating the median.',`Now ${4*a} waits last five minutes and the next ${3*a} last six minutes.`,`Both middle positions of the ${10*a} waits fall in the six-minute block.`,check(6));
  add('dist-reclass-mode','Conditional counts in a distribution',freq,`Exactly ${2*a} waits listed as five minutes should be listed as eight minutes. What is the corrected mode in minutes?`,8,[2,5,12],
    'Mode = value with the highest corrected frequency.',`The counts at five and eight become ${2*a} and ${4*a}. The two-minute count is unchanged.`, 'The eight-minute band now has the largest count.',check(8));
  add('dist-tail-combine','Tail probability',freq,'What fraction of the waits are longer than the median?','3/10',['7/10','1/5','1/10'],
    'Fraction above the median = count strictly above it ÷ total count.', 'The median is five minutes. Include eight and twelve minutes and leave out five.',`The desired count is ${3*a} of ${10*a}.`,check('3/10'));
  const readings=dataset('Checkpoint loads and delay',['Load units','Journey minutes'],[[5,a],[10,a+2],[15,a+5],[20,a+6],[25,a+8]]);
  add('scatter-max-step','Scatter plots',readings,'Between which two consecutive loads did the observed delay rise fastest per extra unit of load?', '10 to 15',['5 to 10','15 to 20','20 to 25'],
    'Rate between observations = change in minutes ÷ change in load.', 'The four steps have the same width of five load units. Compare the four increases in delay.', 'The increases are 2, 3, 1 and 2 minutes. The largest is from 10 to 15.',check('10 to 15'));
  add('scatter-fixed-band','Limits of prediction',readings,'A colleague predicts the exact delay at a load of 40 units using these observations. Which objection is strongest?', '40 units lies outside the observed range.',['Every pair of delays is equal.','The delays never rise.','The observed loads already include 40.'],
    null,'Check the largest load actually seen in the table. It is 25.','A prediction at 40 extends beyond what the data show. The pattern might change.',check('40 units lies outside the observed range.'));
  add('scatter-lines-compare','Slope of a reference line',readings,'A straight guide joins the first and last readings. What delay in minutes does that guide give at a load of 15?',a+4,[a+5,a+2,a+6],
    'Midpoint of a straight guide takes the mean of its endpoints.', 'A load of 15 is halfway between 5 and 25.',`Halfway between ${a} and ${a+8} minutes is ${a+4}.`,x=>equal(2*x,2*a+8));
  add('scatter-fit-shift','Reading a residual',readings,'Use the straight guide through the first and last readings. How many minutes above the guide is the observation at load 15?',1,[2,-1,3],
    'Residual = observed value − value predicted for the same load.',`At the halfway load the guide says ${a+4} minutes.`,`The middle observation is ${a+5}. Subtract the guide reading.`,x=>x+a+4===a+5);
  const shares=dataset('Budget by sector',['Sector','Angle'],[['Safety',120],['Equipment',100],['Repairs',80],['Training',60]]);
  const budget={...shares,passage:`The whole budget is ₹${360*a}. Each degree represents the same amount of money.`,
    figure:{type:'pie',title:'Budget by sector',labels:['Safety','Equipment','Repairs','Training'],values:[120,100,80,60]}};
  add('pie-three-excluding','Pie chart percentages',budget,'What percentage of the combined Equipment and Repairs allocation goes to Repairs, to two decimals?',44.44,[22.22,50,55.56],
    'Percentage of a subset = its angle ÷ the combined angles of the subset × 100.', 'Equipment and Repairs together span 180°. Repairs span 80°.', 'Divide 80 by 180. The full circle is outside this comparison.',x=>Math.abs(x-8000/180)<.005);
  add('pie-complete-shift','Equalising two sectors',budget,'How many rupees must move from Safety to Training to give them the same budget?',30*a,[60*a,90*a,20*a],
    'Equalising transfer = (larger allocation − smaller allocation) ÷ 2.',`Safety and Training differ by 60°, or ₹${60*a}.`,`Moving a rupee reduces that gap by two rupees. Move ₹${30*a}.`,x=>120*a-x===60*a+x);
  add('pie-new-base-change','Pie chart and refunds',budget,`If ₹${60*a} of Equipment’s budget is cancelled with all other amounts fixed, what is the new angle for Training?`,72,[60,80,90],
    'New angle = unchanged sector amount ÷ reduced whole × 360°.',`The new whole is ₹${300*a}. Training still has ₹${60*a}.`,'Training is now one fifth of the whole, or 72°.',x=>equal(x/360,60/300));
  add('pie-compare-new-degree','Shares after a transfer',budget,`₹${10*a} is moved from Equipment to Repairs. By how many degrees does the gap between those sectors shrink?`,20,[10,0,40],
    'Sector-angle change = amount moved ÷ amount per degree. Moving between two sectors changes their gap by twice the shift.',`The transfer is 10° because each degree represents ₹${a}.`,'The old 20° gap disappears when Equipment loses 10° and Repairs gains 10°.',x=>x===2*10);
  add('pie-secondary-rate','Relative contribution',budget,'How many times as large as the Training allocation is the combined Safety and Repairs allocation? Round to six decimal places.',3.333333,[2,3,4],
    'For amounts within one pie, divide the relevant angles.', 'Safety and Repairs total 200°. Training covers 60°.', 'The ratio is 200/60, or 10/3.',x=>Math.abs(x-10/3)<.000001);
  const slots=dataset('Stock and limits for three depots',['Depot','Capacity','Current boxes','Reserved empty places'],
    [['A',8*a,5*a,a],['B',9*a,4*a,2*a],['C',7*a,6*a,0]]);
  add('capacity-reserve-max','Pooled spare capacity',slots,'How many more boxes can all three depots accept together while keeping every reserved place empty?',6*a,[9*a,3*a,5*a],
    'Usable space = capacity − stock − reserved empty spaces.',`The usable spaces are ${2*a}, ${3*a} and ${a}.`,'Add the three amounts.',x=>x+15*a+3*a===24*a);
  add('capacity-transfer-net','Transfer across categories',slots,`If ${a} boxes move from B to C, which depot has no usable space left?`,'C',['A','B','None'],
    'Usable space changes by the negative of the stock change.',`C had ${a} usable spaces and receives exactly ${a} boxes.`,'It becomes full. B gains space and A stays unchanged.',check('C'));
  add('capacity-order-full','Counterfactual allocation',slots,`A batch of ${2*a+1} boxes must fit in one depot without using reserved spaces. Which depot can take it?`,'B',['A','C','Any depot'],
    'A batch fits when usable space is at least its size.',`A can take ${2*a}. C can take ${a}. Both fall short.`,`B can hold ${3*a} more, enough for the complete batch.`,check('B'));
  add('capacity-release-limit','Determining feasible allocation',slots,`Only A and C may be used. What is the smallest number of A’s reserved places that must be released to fit ${4*a} new boxes split across them?`,a,[0,2*a,3*a],
    'Minimum places to release = delivery size − currently usable spaces.',`A and C currently offer ${3*a} spaces. Their delivery is ${4*a}.`,`Releasing the ${a} places in A gives exactly enough room.`,x=>x+3*a===4*a);
  const tickets=dataset('Weekly sales and repeat customers',['Week','First visit','Repeat visit'],[[1,3*a,2*a],[2,4*a,2*a],[3,2*a,3*a],[4,3*a,4*a]]);
  add('trend-steep-drop','Trends',tickets,'Between which weeks do first visits fall while the total number of visits also falls?', '2 to 3',['1 to 2','3 to 4','Both 1 to 2 and 2 to 3'],
    'Whole-week total = first visits + repeat visits.',`The totals by week are ${5*a}, ${6*a}, ${5*a}, ${7*a}.`,'Only weeks 2 to 3 show a total drop, and first visits drop there too.',check('2 to 3'));
  add('trend-combine-reference','Corrected rate comparison',tickets,`In week 4, ${a} repeat visits are relabelled as first visits. By how many percentage points does the first-visit share rise that week, to two decimals?`,14.29,[12.5,25,33.33],
    'Share change in percentage points = moved visits ÷ unchanged total × 100.',`One share of ${a} moves into first visits. The whole week still has ${7*a} visits.`,'One seventh of the total is about 14.29 percentage points.',x=>Math.abs(x-100/7)<.005);
  add('trend-pair-repeat-window','Recomputed monthly figures',tickets,'Which adjacent pair of weeks has as many repeat visits as first visits when the two weeks are pooled?', 'No adjacent pair',['1 and 2','2 and 3','3 and 4'],
    'Add counts within each visit type for every candidate pair.',`Weeks 3 and 4 have ${5*a} first visits and ${7*a} repeat visits. Weeks 1 and 2 have ${7*a} first visits and ${4*a} repeat visits.`,`Weeks 2 and 3 have ${6*a} first visits and ${5*a} repeat visits. No adjacent pair ties.`,check('No adjacent pair'));
  const route=dataset('Distance and elapsed time for a test journey',['Checkpoint','Elapsed time (min)','Distance from start (km)'],
    [['Start',0,0],['Gate 1',10,a],['Gate 2',30,2*a],['Gate 3',40,4*a]]);
  add('line-different-window-speed','Comparing change and level',route,'Which part of the trip had the largest average speed?', 'Gate 2 to Gate 3',['Start to Gate 1','Gate 1 to Gate 2','The three parts were equal'],
    'Part speed = distance gained ÷ elapsed time for that part.',`The three ratios are ${a}/10, ${a}/20 and ${2*a}/10.`,'The last leg has twice the first leg’s distance in the same time.',check('Gate 2 to Gate 3'));
  add('line-cumulative-time-loss','Trends',route,'Expressed as a percentage of the total journey time, how much time was spent between Gate 1 and Gate 2?',50,[25,75,20],
    'Time share = interval time ÷ total time × 100.', 'The interval lasts from minute 10 to minute 30, a span of 20 minutes.', 'Twenty of the total forty minutes is 50%.',x=>x*40===2000);
  add('line-net-gain-range','Comparison with averages',route,'What was the difference in average speed, in km/min, between the last leg and the whole journey?',a/10,[a/20,a/5,a/40],
    'Difference in speeds = last-leg distance ÷ last-leg time − whole distance ÷ whole time.',`The last leg covers ${2*a} km in 10 minutes.`,`The full journey covers ${4*a} km in 40 minutes. Subtracting the two rates leaves ${show(a/10)} km/min.`,x=>equal(x+4*a/40,2*a/10));
  const audit=dataset('Inspection measures',['Floor','Scheduled','Attended','Faults found'],
    [['N',4*a,3*a,a],['E',5*a,4*a,2*a],['W',6*a,5*a,a]]);
  add('audit-denominator-compare','Different denominators',audit,'Which floor found the largest share of faults per attended inspection?', 'E',['N','W','All the same'],
    'Faults per attended inspection = faults found ÷ attended inspections.', 'The fractions are 1/3, 2/4 and 1/5.', 'East’s one half is the largest.',check('E'));
  add('audit-combined-shares','Weighted rates',audit,'Of all inspections scheduled, what fraction were attended?','4/5',['3/4','2/3','5/6'],
    'Overall attendance = total attended ÷ total scheduled.',`The attended counts sum to ${12*a}. The scheduled counts sum to ${15*a}.`,'The ratio 12/15 reduces to 4/5.',check('4/5'));
  add('audit-no-identification','Data sufficiency',audit,'Can the table determine how many distinct machines had faults if each attended inspection could find several faults on one machine?', 'No. Faults are counted, not distinct machines.',['Yes. It is the total attended count.','Yes. It is the total of all scheduled counts.','Yes. It is the number of floors.'],
    null,'A single machine can account for several faults.', 'The same fault total could be spread over different numbers of machines. The machine count is missing.',check('No. Faults are counted, not distinct machines.'));
  add('audit-missing-row-from-budget','Combining total and difference',audit,`A new floor has ${5*a} scheduled inspections. The four floors together attain 85% attendance. How many inspections were attended on the new floor?`,5*a,[4*a,4.5*a,3.5*a],
    'New-floor attendance = required four-floor total − attendance from existing floors.',`The new total scheduled is ${20*a}. Eighty-five percent of that is ${17*a}.`,`Subtract ${12*a}, which was already attended, leaving ${5*a}.`,x=>equal((12*a+x)/(20*a),.85));
  return [...out, ...additionalDataQuestions(n)];
}
