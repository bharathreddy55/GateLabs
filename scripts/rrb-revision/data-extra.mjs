import { dataset, distinctOptions, format, questionFactory } from './questions.mjs';

export function additionalDataQuestions(n) {
  const make=questionFactory(n,1), a=n+13, rows=[];
  function add(id,topic,context,question,answer,wrong,rule,what,why,verifies) {
    rows.push(make('data-'+id,topic,question,answer,typeof answer==='number'?distinctOptions(answer,wrong):wrong,rule,
      [['Read the relevant figures',what],['Use the figures to solve it',why]],context,verifies));
  }

  const queue=dataset('Service desk log',['Window','Opening backlog','Arrivals','Resolved','Staff'],
    [['8–9',3*a,9*a,8*a,4],['9–10',4*a,7*a,6*a,2],['10–11',5*a,4*a,7*a,2],['11–12',2*a,9*a,8*a,5]]);
  add('queue-trend','Backlog trends',queue,'At the end of which window did the backlog reach its highest level?',
    '9–10',['8–9','10–11','11–12'],'Closing backlog = opening backlog + arrivals − resolved.',
    `Compute the closing counts in order. They are ${4*a}, ${5*a}, ${2*a} and ${3*a}.`,
    `The largest is ${5*a}. It is reached at 10 o’clock.`);
  add('queue-threshold','Breakeven analysis',queue,`In the 10–11 window, how many fewer tickets could have been resolved while still leaving no more than ${3*a} unresolved at the end?`,
    a,[2*a,3*a,4*a],'Maximum reduction in resolutions = backlog limit − actual closing backlog.',
    `Closing backlog was ${5*a} + ${4*a} − ${7*a} = ${2*a}.`,`The limit leaves room for ${a} more unresolved tickets.`,
    x=>5*a+4*a-(7*a-x)===3*a);
  add('queue-staff-weighted','Weighted rates',queue,'Across 9–10 and 11–12, what was the mean number of tickets resolved per staff-hour?',
    2*a,[2.3*a,1.6*a,7*a],'Combined output per staff-hour = combined resolved tickets ÷ total staff-hours.',
    `The two windows have ${14*a} resolved tickets and 2 + 5 = 7 staff-hours.`,
    `Spread those tickets across the seven staff-hours. The rate is ${2*a} tickets per staff-hour.`,x=>7*x===14*a);
  add('queue-extra-on-peak','Staff productivity',queue,'If each worker on average resolved the same number of tickets within 8–9, how many would two additional equally productive workers have resolved in that hour?',
    4*a,[2*a,6*a,10*a],'Extra output = original output ÷ original staff count × extra staff count.',
    `Four people resolved ${8*a}, so one averaged ${2*a}.`,`Two additional workers would resolve twice that, or ${4*a}.`,x=>4*x===2*8*a);
  add('queue-window-min','Reading net change',queue,'Which window reduced the opening backlog by the greatest amount?',
    '10–11',['8–9','9–10','11–12'],'Backlog decreases only when resolutions exceed arrivals.',
    'In three windows the arrival count is larger than the resolution count.',
    `Between 10 and 11 the desk resolves ${7*a} and receives ${4*a}, cutting the backlog by ${3*a}.`);
  add('queue-bound','Counterfactual table analysis',queue,`Suppose ${a} of the tickets resolved during 11–12 were actually resolved in 10–11 and all other counts stayed the same. How many tickets would remain open at noon?`,
    3*a,[2*a,4*a,5*a],'Ending stock depends on aggregate inflow and outflow.',
    `Earlier resolution lowers the 11:00 backlog by ${a}.`,
    `The 11–12 resolution count is equally smaller, cancelling that change. The full-day closing count is ${3*a}.`,
    x=>2*a-a+9*a-(8*a-a)===x);

  const production=dataset('Weekly assembly results',['Line','Started','Scrapped','Rework attempted','Rework recovered'],
    [['P',12*a,4*a,3*a,2*a],['Q',15*a,5*a,4*a,a],['R',10*a,2*a,a,a],['S',16*a,8*a,6*a,4*a]]);
  add('rework-first-time','Production yield',production,'Which line or lines had the highest first-pass acceptance rate? Treat replacements recovered by rework separately.',
    'R',['P and Q','R and S','S'],'First-pass acceptance rate = (started − scrapped) ÷ started.',
    'P and Q pass two thirds immediately, and S passes half.','R passes eight tenths immediately, the highest share.');
  add('rework-residual','Residual loss',production,'How many units across Q and S were still scrapped after recovery from rework?',
    8*a,[4*a,5*a,13*a],'Units still scrapped = initial rejects − recovered units.',
    `Q started with ${5*a} rejects and recovered ${a}. S started with ${8*a} rejects and recovered ${4*a}.`,
    `Each line is left with ${4*a} scrapped units. The combined loss is ${8*a}.`,x=>x+5*a===13*a);
  add('rework-attempt-base','Conditional rates',production,'Among lines recovering at least half of what they attempted, which had the largest number of units left scrapped after rework?',
    'S',['P','Q','R'],'Filter by recovered ÷ attempted, then compare remaining rejects.',
    'P and S recover two thirds of attempts. R recovers all attempts. Q recovers just one quarter, so exclude it.',
    `Remaining rejects on P, R and S are ${2*a}, ${a} and ${4*a}. S has the most.`);
  add('rework-two-measures','Comparing rates and counts',production,'Between Q and R, which line ended with more accepted units after rework, and by how many?',
    `Q, by ${2*a}`,[`R, by ${2*a}`,`Q, by ${a}`,'The lines tied'],
    'Final accepted = started − scrapped + recovered.',
    `Q ends with ${15*a} − ${5*a} + ${a} = ${11*a}.`,
    `R ends with ${10*a} − ${2*a} + ${a} = ${9*a}, leaving a gap of ${2*a} units in Q’s favour.`);
  add('rework-never-attempted','Separating categories',production,'What fraction of all units initially scrapped were never taken up for rework?',
    '5/19',['14/19','8/19','5/14'],'Unattempted share = (initial rejects − rework attempts) ÷ initial rejects.',
    `There were ${19*a} rejects in all and rework was attempted on ${14*a}.`,
    `The remaining ${5*a} divided by ${19*a} gives 5/19.`);
  add('rework-required-for-target','Feasible target',production,'If every unit on S that was left scrapped had been recoverable, how many additional recoveries would have brought its final acceptance rate up to 93.75% exactly?',
    3*a,[2*a,4*a,5*a],'Extra recoveries = target accepted − current accepted.',
    `S has ${16*a} starts. A 93.75% yield equals 15 of every 16, so the target is ${15*a}.`,
    `S already accepts ${12*a} after rework. It needs ${3*a} more accepted units.`,x=>(12*a+x)*16===15*16*a);

  const road=dataset('Trip log',['Route','Length (km)','Trips','Late trips','Cancellation count'],
    [['North',12,5*a,a,2*a],['East',24,4*a,a,a],['South',18,6*a,2*a,0],['West',15,3*a,0,a]]);
  add('trip-cancel-base','Counting slots',road,'For South and West together, what share of planned trips was cancelled? A planned trip was either run or cancelled.',
    '1/10',['1/9','1/6','1/3'],'Cancellation fraction = cancellations ÷ (trips run + cancellations).',
    `The routes ran ${9*a} trips and cancelled ${a} more.`,`Of ${10*a} planned trips, ${a} were cancelled. The fraction is one tenth.`);
  add('trip-distance-lost','Weighted totals',road,'Which route lost the most planned vehicle-kilometres to cancellations?',
    'North and East tied',['North only','East only','West only'],
    'Vehicle-kilometres lost = distance per trip × cancellations.',
    `North loses 12 × ${2*a} and East loses 24 × ${a}.`,
    `Both lose ${24*a} km. West loses ${15*a} km and South loses none.`);
  add('trip-on-time-planned','Combined rates',road,'What percentage of North’s originally planned trips actually ran on time? Round to two decimal places.',
    57.14,[80,71.43,20],'On-time share of plan = (trips run − late trips) ÷ (trips run + cancellations) × 100.',
    `North ran ${5*a} with ${a} late, leaving ${4*a} on time.`,
    `The ${2*a} cancelled trips bring the original plan to ${7*a}. Four sevenths is about 57.14%.`,
    x=>Math.abs(x-400/7)<.005);
  add('trip-run-distance-compare','Comparison of products',road,'By how many kilometres did South’s completed trips exceed East’s completed trips?',
    12*a,[6*a,18*a,24*a],'Distance covered = completed trips × route length.',
    `South covers 18 × ${6*a} = ${108*a} km.`,`East covers 24 × ${4*a} = ${96*a} km. The difference is ${12*a} km.`,x=>x+96*a===108*a);
  add('trip-no-times','Missing information',road,'Which extra information is needed to work out the average delay among late trips on East?',
    'The total minutes of delay for its late trips',['The total length of every route','The number of cancellations on West','The share of late trips that ran'],
    'Mean delay = total minutes late ÷ number of late trips.',
    `The table already tells us there were ${a} late trips on East.`,
    'Only the total minutes lost across those late trips are missing.');
  add('trip-cost-minimal','Cost trade-off',road,'Trip costs are ₹60 per kilometre actually run and ₹300 per cancellation. Which route has the smallest combined cost?',
    'West',['North','East','South'],'Combined cost = (length × trips × 60) + (cancellations × 300).',
    `North costs ₹${4200*a}, East ₹${6060*a} and South ₹${6480*a}.`,
    `West costs ₹${3000*a}, the smallest of the four.`);

  const orders=dataset('Warehouse orders',['Type','Orders','Units per order','Defective units','Processing minutes per order'],
    [['Small',5*a,2,a,4],['Medium',3*a,4,2*a,7],['Large',a,12,a,10]]);
  add('order-unit-proportions','Weighted composition',orders,'How many more units came from Medium and Large orders together than from Small orders?',
    14*a,[2*a,10*a,24*a],'Units by class = orders × units per order.',
    `Medium and Large supply ${12*a} units each. Small supplies ${10*a}.`,
    `Subtract ${10*a} from their combined ${24*a}.`,x=>x+10*a===24*a);
  add('order-percentage-good','Acceptable units',orders,'What fraction of all units in Large orders passed inspection?',
    '11/12',['1/12','4/5','3/4'],'Accepted share = (all units − defective units) ÷ all units.',
    `There are ${a} Large orders of 12 units each, so ${12*a} units.`,
    `Remove the ${a} defective units. The acceptable share is 11/12.`);
  add('order-average-minutes','Weighted mean',orders,'Find the mean number of minutes needed to process an order across all three order types. Round to two decimal places.',
    5.67,[7,6.33,5.1],'Mean = total processing minutes ÷ number of orders.',
    `The work totals ${20*a} + ${21*a} + ${10*a} = ${51*a} minutes.`,
    `There are ${9*a} orders. Dividing gives about 5.67 minutes per order.`,x=>Math.abs(x-51/9)<.005);
  add('order-target-new-type','Introducing a group',orders,`A fourth type of ${a} orders is added. How many units must each new order contain so that the mean across all orders becomes 4 units per order?`,
    6,[4,5,8],'Required units in new orders = target total units − original units.',
    `The existing orders contain ${34*a} units. After adding the fourth type, there are ${10*a} orders.`,
    `The target is ${40*a} units. The new orders must provide ${6*a} units, or six each.`,x=>34*a+x*a===40*a);
  add('order-correct-duplicate','Removing an incorrect record',orders,`If ${a} duplicate Medium orders are removed, how many processing minutes are left across the corrected orders?`,
    44*a,[41*a,47*a,51*a],'Corrected time = counted time − duplicate orders × minutes per duplicate.',
    `The listed total is ${51*a} minutes.`,`Remove ${7*a} minutes for the duplicates to leave ${44*a}.`,x=>x+7*a===51*a);
  add('order-target-defect','Reclassifying a count',orders,`A check reveals ${a} extra defective units in Large orders. Which two order types now have the same defect rate?`,
    'Medium and Large',['Small and Medium','Small and Large','All three'],
    'Defect rate = defects ÷ units in the order type.',
    `Revised defects are ${a}, ${2*a} and ${2*a} across Small, Medium and Large.`,
    `Their unit totals are ${10*a}, ${12*a} and ${12*a}. Medium and Large now have matching rates.`);

  const club=dataset('Reading club membership',['Branch','Members','Print borrowers','Digital borrowers','Both'],
    [['Lakeside',10*a,7*a,5*a,3*a],['Riverbank',11*a,6*a,6*a,2*a],['Hilltop',8*a,5*a,3*a,a]]);
  add('club-subset','Meaning of a union',club,'How many Lakeside members used exactly one borrowing format?',
    6*a,[4*a,9*a,12*a],'Exactly one = print + digital − twice the overlap.',
    `Print only is ${7*a} − ${3*a}. Digital only is ${5*a} − ${3*a}.`,`Add the two non-overlapping groups to get ${6*a}.`,x=>x+6*a===12*a);
  add('club-conditional','Reverse conditional probability',club,'Among Riverbank members who used digital borrowing, what share also used print?',
    '1/3',['2/11','1/2','2/5'],'Share of digital borrowers also using print = both ÷ digital.',
    `The group being asked about is the ${6*a} digital borrowers.`,`Of them ${2*a} also used print. The share is one third.`);
  add('club-neither-largest','Reading the complement',club,'Which branch had the greatest number of members who used neither format?',
    'All branches tied',['Lakeside','Riverbank','Hilltop'],
    'Neither = members − (print + digital − both).',
    `The numbers who used at least one service are ${9*a}, ${10*a} and ${7*a}.`,
    `All three branches have ${a} members left after subtraction.`);
  add('club-network-percent','Combined percentage',club,'Of all members across the three branches, what percentage used both print and digital? Round to two decimal places.',
    20.69,[17.24,25,24.14],'Combined share = sum of “Both” column ÷ sum of membership × 100.',
    `There are ${6*a} dual-format users and ${29*a} members.`, 'Six divided by 29 and multiplied by 100 is about 20.69%.',
    x=>Math.abs(x-600/29)<.005);
  add('club-transfer-class','Changing from single to both',club,`At Hilltop ${a} print-only borrowers start borrowing digitally as well. How many Hilltop members now borrow exactly one format?`,
    5*a,[4*a,6*a,7*a],'A person switching from one format to both leaves the exactly-one group.',
    `Hilltop started with ${4*a} print-only and ${2*a} digital-only borrowers.`,
    `Exactly one falls from ${6*a} to ${5*a} because ${a} move into the overlap.`,x=>x+a===6*a);
  add('club-transfer-rebalance','Membership shifts',club,`If ${a} digital-only members from Riverbank transfer to Hilltop, what is Hilltop’s new digital borrowing share?`,
    '4/9',['3/8','4/8','3/9'],'Transfer members and any group they belong to together.',
    `Hilltop gains ${a} members, so it now has ${9*a}.`,
    `The digital count rises from ${3*a} to ${4*a}, giving 4/9.`);

  const fuel=dataset('Generator meter readings',['Reading time','Meter (kWh)','Accumulated fuel (L)'],
    [['06:00',3*a,0],['07:00',9*a,2*a],['09:00',15*a,5*a],['10:00',19*a,6*a],['12:00',27*a,10*a]]);
  add('meter-against-baseline','Cumulative counter',fuel,'How much energy was generated from 06:00 through 12:00?',
    24*a,[27*a,19*a,18*a],'Consumption or output between two meter readings = last reading − first.',
    `The meter starts the day at ${3*a} kWh and reads ${27*a} at noon.`,
    `Its increase over the interval is ${24*a} kWh.`,x=>3*a+x===27*a);
  add('fuel-eff-best','Efficiency ratios',fuel,'In which period did the generator produce the most kilowatt-hours for each litre used?',
    '09:00–10:00',['06:00–07:00','07:00–09:00','10:00–12:00'],
    'Divide the change in kWh by the change in fuel, using the same period.',
    'The four rates are 6/2, 6/3, 4/1 and 8/4 kWh/L.',
    'The largest is 4 kWh/L, between 09:00 and 10:00.');
  add('meter-interpolate','Linear interpolation',fuel,'If energy output was steady from 10:00 to noon, what reading would the meter show at 10:30?',
    21*a,[20*a,23*a,25*a],'Intermediate reading = start reading + elapsed fraction × total increase.',
    `The two-hour period adds ${8*a} kWh. Thirty minutes is one quarter of two hours.`,
    `Add a quarter of the increase to ${19*a}, giving ${21*a} kWh.`,x=>4*(x-19*a)===8*a);
  add('fuel-reconstructed','Working backward from a ratio',fuel,`An extra shift after noon generates ${12*a} kWh. For 06:00 to the new finish, the overall rate is 3 kWh per litre. What is the fuel meter at the new finish?`,
    12*a,[10*a,14*a,16*a],'Overall fuel used = overall energy generated ÷ overall efficiency.',
    `By noon the meter has risen by ${24*a} kWh. Add ${12*a} more for ${36*a} kWh overall.`,
    `Three kilowatt-hours per litre means a total of ${12*a} litres.`,x=>x*3===36*a);
  add('fuel-both-change','Two-criterion comparison',fuel,'Which period had greater energy output per hour than 07:00–09:00 but used the same amount of fuel as 06:00–07:00?',
    'No period',['09:00–10:00','10:00–12:00','07:00–09:00'],
    'Compare energy per hour and fuel consumed over the whole period separately.',
    'Between 07:00 and 09:00 the rate is 3 scaled units per hour. The 06:00–07:00 interval uses two scaled litres.',
    'Both later intervals clear the energy-rate condition. Their fuel uses are one and four scaled litres, so neither meets both conditions.');
  add('meter-check-claim','Validating a claim',fuel,'A supervisor says output per hour fell each time a new period began. Which comparison disproves the claim at the earliest point?',
    '07:00–09:00 to 09:00–10:00',['06:00–07:00 to 07:00–09:00','09:00–10:00 to 10:00–12:00','No comparison disproves it'],
    'Compare period changes in energy divided by each period’s elapsed time.',
    `The rates in order are ${6*a}, ${3*a}, ${4*a} and ${4*a} kWh/hour.`,
    'The first transition is a fall. The next transition is a rise, so it disproves the claim first.');

  const ages=dataset('Age distribution of applicants',['Age (years)','Applicants','Shortlisted'],
    [['18–21',2*a,a],['22–25',5*a,2*a],['26–29',4*a,3*a],['30–33',a,a]]);
  add('age-median-class','Grouped median',ages,'Which age band contains the middle applicant or applicants when the list is sorted from youngest to oldest?',
    '22–25',['18–21','26–29','30–33'],'Locate the middle position in cumulative counts.',
    `There are ${12*a} applicants. The middle is at about position ${6*a}.`,
    `The first class ends at position ${2*a}. The second ends at ${7*a}, so the middle sits there.`);
  add('age-midpoint-approx','Grouped mean',ages,'Using the midpoint of each age band as its representative age, what is the estimated average age of all applicants? Round to two decimal places.',
    24.83,[23.5,25.5,27.5],'Estimated mean = sum of (band midpoint × frequency) ÷ total applicants.',
    'Use midpoints 19.5, 23.5, 27.5 and 31.5, with weights 2, 5, 4 and 1.',
    'The weighted total is 298 with weight 12. Dividing gives 24.83 years to two decimal places.',
    x=>Math.abs(x-(19.5*2+23.5*5+27.5*4+31.5)/12)<.005);
  add('age-crossing-band','Missing split within a group',ages,'Which statement about the number of shortlisted people aged 24 or older is guaranteed?',
    `It is between ${4*a} and ${6*a}, inclusive.`,[`It equals ${6*a}.`,`It is lower than ${4*a}.`,`It exceeds ${6*a}.`],
    'For a threshold inside a band, count full eligible bands and bound the partial band.',
    `All ${4*a} shortlist entries aged 26 or older qualify. Nobody aged 18–21 qualifies.`,
    `Anywhere from zero to ${2*a} entries aged 22–25 can be 24 or older. That gives the stated range.`);
  add('age-random-unselected','Changing reference group',ages,'Of the applicants who were not shortlisted, what fraction came from the 22–25 age band?',
    '3/5',['2/5','1/5','5/12'],'Among rejected applications, divide the class’s rejected count by all rejected applications.',
    `The rejected counts by band are ${a}, ${3*a}, ${a} and zero.`,
    `The 22–25 band accounts for ${3*a} out of ${5*a} rejections.`);
  add('age-equity-target','Minimum added selections',ages,'What is the fewest additional 18–21 applicants to shortlist so this band’s selection rate is at least that of the 26–29 band?',
    Math.ceil(a/2),[a,2*a,3*a],'Round the required selections up to a whole person, then subtract the selections already made.',
    'The 26–29 band shortlists three of every four applicants.',
    `The youngest band needs at least ${1.5*a} selections, or ${Math.ceil(1.5*a)} as a whole count. It has ${a}, so add ${Math.ceil(a/2)}.`,
    x=>(x+a)/(2*a)>=.75&&(x+a-1)/(2*a)<.75);
  add('age-overlap-no-assumption','Finding an upper bound',ages,'What is the largest possible number of all applicants aged exactly 25 that could be consistent with the table?',
    5*a,[2*a,3*a,12*a],'Without narrower counts, a whole band may sit at one of its ages.',
    `Age 25 is in the 22–25 band, which contains ${5*a} people.`,
    'The grouped table allows all of that band to be 25, so its full count is the maximum.',x=>x===5*a);

  const spots=dataset('Calibration readings',['Trial','Reference value','Instrument A','Instrument B'],
    [['1',2*a,3*a,a],['2',4*a,5*a,4*a],['3',6*a,5*a,7*a],['4',8*a,7*a,9*a]]);
  add('calibration-bias-sign','Signed residuals',spots,'Which instrument had the larger average signed error, defined as reading minus reference?',
    'Instrument B',['Instrument A','They had the same positive error','Both averages were zero'],
    'Mean signed error = sum of signed errors ÷ number of trials.',
    `A’s errors are ${a}, ${a}, −${a} and −${a}, which cancel.`,
    `B’s errors are −${a}, 0, ${a} and ${a}. Their sum is positive, so B has the higher mean.`);
  add('calibration-mae','Absolute residuals',spots,'How much smaller was B’s mean absolute error than A’s mean absolute error?',
    a/4,[a/2,a,2*a],'Mean absolute error = sum of error magnitudes ÷ number of trials.',
    `The magnitudes total ${4*a} for A and ${3*a} for B.`,
    `The difference per trial is ${a} ÷ 4 = ${format(a/4)}.`,x=>x*4===a);
  add('calibration-agree-tolerance','Threshold from readings',spots,`Use a strict tolerance of less than ${a} units from the reference. How many individual readings, across both instruments, pass?`,
    1,[2,4,8],'Test each error magnitude against the strict bound.',
    `Every nonzero error shown has magnitude exactly ${a}. A strict bound rules each of those out.`,
    'The one matching value is instrument B in trial 2.',x=>x===1);
  add('calibration-average-pair','Comparing combined measurements',spots,'On which trials does the mean of the two instrument readings equal the reference exactly?',
    '1, 3 and 4',['1 and 2','2, 3 and 4','All trials'],
    'Two readings average to the reference when their signed errors sum to zero.',
    'Trials 1, 3 and 4 pair one reading above the reference with another equally far below it.',
    'Trial 2 pairs a high reading with an exact one, so its mean is high.');

  const expense=dataset('Monthly project budget',['Project','Month 1 budget','Month 1 spending','Month 2 budget','Month 2 spending'],
    [['A',10*a,8*a,8*a,9*a],['B',8*a,9*a,10*a,8*a],['C',7*a,5*a,6*a,5*a],['D',5*a,6*a,8*a,7*a]]);
  add('budget-meet-all','Intersection of conditions',expense,'Which project used less than its budget in both months?',
    'C',['A','B','D'],'Check spending against budget within each period.',
    'A is over budget in Month 2. B and D are over budget in Month 1.',
    'C spends below its limit in Month 1 and in Month 2.');
  add('budget-cumulative-freed','Pooling budgets',expense,'How much of the combined two-month budget for the four projects remained unspent?',
    5*a,[3*a,4*a,6*a],'Unspent budget = total budget − total spending across all rows and months.',
    `Combined budgets are ${30*a} and ${32*a}. Combined spending is ${28*a} and ${29*a}.`,
    `The grand totals are ${62*a} and ${57*a}, leaving ${5*a}.`,x=>x+57*a===62*a);
  add('budget-reallocate-min','Redistributing a surplus',expense,'Which Month 2 fund could cover A’s entire overspend and still have some of its own budget unused?',
    'B',['C','D','All of B, C and D'],
    'A donor needs a larger available surplus than the deficit it covers.',
    `A needs ${a}. C and D each have exactly ${a} remaining.`,
    `B has ${2*a} available, covering A while retaining ${a}.`);
  add('budget-average-increase','Filtering growing figures',expense,'For the projects whose budgets rose between months, by how much did their combined actual spending change?',
    'It stayed the same',[`It increased by ${a}`,`It decreased by ${a}`,`It increased by ${5*a}`],
    'Filter by budget change before adding changes in spending.',
    'Only B and D receive more budget. Their spending moves in opposite directions.',
    `B spends ${a} less and D spends ${a} more. The changes cancel.`);

  const rubric=dataset('Project scores on a common 100-point scale',['Team','Quality','Speed','Reliability'],
    [['Alpha',85,50,70],['Beta',65,90,80],['Gamma',80,60,75],['Delta',75,65,70]]);
  // Fixed figures here intentionally limit each exact prompt to a single paper.
  add('score-veto','Screening cutoffs',rubric,'A team must reach at least 75 in quality and at least 65 in speed. Which team advances?',
    'Delta',['Alpha','Beta','Gamma'],'Use both thresholds for every row.',
    'Alpha and Gamma pass the quality rule but miss the speed cutoff. Beta misses the quality cutoff.',
    'Delta scores exactly at both cutoffs, which are inclusive.');
  add('score-worst-criterion','Minimum of three scores',rubric,'A team’s rating is its lowest score across the three measures. Which team or teams have the best rating?',
    'Beta and Delta',['Beta only','Delta only','Alpha and Gamma'],
    'Find each row’s minimum, then compare those minima.',
    'The ratings for Alpha, Beta, Gamma and Delta are 50, 65, 60 and 65.',
    'Two teams share the highest minimum of 65.');
  add('score-weighted-close','Weighted scores',rubric,'Quality counts 60% and reliability counts 40%. How many points separate the two highest teams?',
    1,[2,3,5],'Weighted score = 0.6 × quality + 0.4 × reliability.',
    'The weighted scores are 79 for Alpha, 71 for Beta, 78 for Gamma and 73 for Delta.',
    'Alpha and Gamma are the top two, one point apart.',x=>x===1);
  add('score-increasing-weight','Testing a switch in ranking',rubric,'Which team can never outrank Gamma if the rating uses only quality and reliability, with nonnegative weights adding to one?',
    'Delta',['Alpha','Beta','Both Alpha and Beta'],
    'A team lower on both criteria loses at every such weighting.',
    'Gamma scores 80 and 75. Delta scores 75 and 70, worse on both.',
    'Alpha can win under a quality-heavy rule and Beta can win under a reliability-heavy rule.');

  const packs=dataset('Random spot checks',['Pack size','Number of packs','Red pieces per pack','Blue pieces per pack'],
    [['Small',2*a,1,2],['Medium',3*a,2,3],['Large',a,3,5]]);
  add('sample-pack-vs-piece','Sampling and weights',packs,'One piece is selected uniformly from all pieces. What fraction of the pieces are red?',
    '11/29',['1/3','3/8','11/18'],'Red piece share = total red pieces ÷ total pieces.',
    `Red counts total ${2*a} + ${6*a} + ${3*a} = ${11*a}.`,
    `Altogether the three sizes contain ${6*a} + ${15*a} + ${8*a} = ${29*a} pieces. The share is 11/29.`);
  add('sample-size-two','Multi-stage chances',packs,'A pack is chosen uniformly at random, then one piece is chosen uniformly from that pack. What is the probability it is a red piece from a Small pack?',
    '1/9',['1/3','2/29','1/6'],'For two successive events, multiply the first probability by the conditional second probability.',
    'One third of the packs are Small. A Small pack has one red piece among three.',
    'Multiply one third by one third to get one ninth.');
  add('sample-medium-move','Data update',packs,`If ${a} Medium packs are removed, how many blue pieces remain in all the packs?`,
    15*a,[12*a,16*a,18*a],'Remaining blue pieces = starting blue pieces − removed packs × blue pieces per pack.',
    `The original blue counts are ${4*a}, ${9*a} and ${5*a}.`,
    `Removing ${a} Medium packs takes away ${3*a} blue pieces, leaving ${15*a}.`,x=>x+3*a===18*a);
  return rows;
}
