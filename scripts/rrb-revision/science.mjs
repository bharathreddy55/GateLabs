import { distinctOptions, equal, format, questionFactory, total } from './questions.mjs';

export function scienceQuestions(n) {
  const make=questionFactory(n,0);
  const f=format, a=n+7, b=n+11;
  const rows=[];
  const add=(family,topic,stem,answer,wrong,rule,first,last,verifies)=>{
    rows.push(make('science-'+family,topic,stem,answer,distinctOptions(answer,wrong),rule,
      [['Start with the given amounts',first],['Work out what is asked',last]],{},verifies));
  };
  const cp=50*a, profit=a*10, price=cp+profit, marked=price+50;
  add('reverse-discount','Discounts and profit',`A mixer is marked at ₹${marked} and sells for ₹${price}. What discount in rupees is written on the receipt?`,50,[price-cp,marked-cp,price/10],
    'Discount = marked price − selling price.',`The marked price is ₹${marked}. The customer pays ₹${price}.`,`The saving is ${marked} − ${price} = ₹50.`,x=>x+price===marked);
  add('net-after-returns','Profit and loss',`A seller buys four identical lamps for ₹${cp} each. Three sell for ₹${price} each and the fourth is returned to the supplier for half its cost. What is the total profit in rupees?`,3*price+cp/2-4*cp,[3*profit,4*profit,3*profit-cp],
    'Net profit = money received − total cost.',`The four lamps cost ₹${4*cp}. The supplier refunds ₹${cp/2}.`,`The three sales bring in ₹${3*price}. Add the refund and subtract the four-lamp cost to get ₹${3*price+cp/2-4*cp}.`,x=>x+4*cp===3*price+cp/2);
  add('margin-price','Profit and loss',`A box costs ₹${cp}. The shop wants the profit to be one fifth of the selling price. What selling price, in rupees, meets that target?`,cp*1.25,[cp*1.2,cp*1.4,cp*5],
    'Selling price − cost price = profit fraction × selling price.',`Split the sale price into five equal parts. One is profit, so four together cover the ₹${cp} cost.`,`One part is ₹${cp/4}. Five parts make ₹${cp*1.25}.`,x=>equal(x-cp,x/5));
  add('percent-required-recovery','Successive percentages',`A battery gauge previously read ${5*a} units. It now reads ${4*a}. By what percentage must the current reading increase to reach the old reading?`,25,[20,5,80],
    'Percentage increase = rise ÷ current value × 100.',`Recovering the old reading needs ${a} more units.`,`Compare that gain with the current ${4*a} units. The gain is one fourth, or 25%.`,x=>equal(4*a*(1+x/100),5*a));
  add('percent-part-vs-part','Ratio after transfers',`Two containers hold ${3*a} and ${5*a} beads. How many beads must be added to the first container so that it holds half of the new combined total?`,2*a,[a,3*a,4*a],
    'Half of the combined total means the two quantities are equal.',`Only the first container changes. The second keeps ${5*a} beads.`,`Raise the first from ${3*a} to ${5*a} by adding ${2*a}.`,x=>2*(3*a+x)===8*a+x);
  const calc=(id,topic,stem,answer,alternatives,rule,working,proof)=>{
    const split=working.search(/\. (?=\p{Lu})/u);
    const first=split<0?rule:working.slice(0,split+1);
    const last=split<0?working:working.slice(split+2);
    add(id,topic,stem,answer,alternatives,rule,first,last,proof);
  };
  const initial=6*a, cap=8*a;
  calc('pool-change','Time and work',`A tank needs ${cap} L. It already holds ${initial} L. Two taps supply ${a} L/min each, but one closes after the first minute. How many minutes from opening both taps until the tank is full?`,1,[2,3,4],
    'Volume added = flow rate × time.',`Only ${cap-initial} L are missing. Both taps add exactly that in one minute, just as the first tap closes.`,x=>equal((x<=1?2*a*x:2*a+a*(x-1)),cap-initial));
  calc('work-missed-day','Time and work',`A crew finishes ${5*a} metres of a trench each full shift. It has four shifts for a ${19*a} m job, but loses half of its second shift. How many metres will still need work after the four shifts?`,1.5*a,[a,2.5*a,3*a],
    'Work left = target − output per shift × shifts actually worked.',`The crew works 3.5 shifts, completing ${17.5*a} m. Subtract that from ${19*a} m to leave ${1.5*a} m.`,x=>equal(x+3.5*5*a,19*a));
  calc('work-required-rate','Work rates',`A printer must finish ${12*a} sheets in five minutes. It prints ${4*a} sheets in the first two minutes. What average rate, in sheets per minute, is needed for the rest? Round to six decimal places if needed.`,8*a/3,[2*a,12*a/5,4*a],
    'Required rate = work left ÷ time left.',`There are ${8*a} sheets and three minutes left. Divide to get ${f(8*a/3)} sheets per minute.`,x=>equal(3*x+4*a,12*a));
  rows.push(make('science-shifts-rate-ratio','Time and work',`One worker completes ${a} identical forms in 15 minutes. Another takes 25 minutes for the same number. What is the ratio of the faster worker’s rate to the slower worker’s rate?`, '5:3',['3:5','5:2','2:1'],
    'For equal amounts of work, the ratio of rates reverses the ratio of times.',[
      ['Find each rate',`The workers complete ${a}/15 and ${a}/25 forms per minute.`],
      ['Compare the rates',`Divide the faster rate by the slower rate. The common ${a} cancels, leaving 25/15 = 5/3. Write this as 5:3.`]
    ],{},value=>{const [first,second]=value.split(':').map(Number);return first*15===second*25;}));
  calc('density-cavity','Combined density',`A metal part occupies ${30*a} cm³ outside to outside. Its metal has density 5 g/cm³, but the whole part weighs ${120*a} g because it has one empty cavity. What is the cavity volume in cm³?`,6*a,[24*a,5*a,10*a],
    'Cavity volume = outside volume − mass ÷ metal density.',`The actual metal occupies ${120*a} ÷ 5 = ${24*a} cm³. The remaining ${6*a} cm³ is empty.`,x=>equal(5*(30*a-x),120*a));
  calc('density-amount','Mass and volume',`A block of material has density 4 g/cm³. After ${a} cm³ is cut off, the remaining piece has mass ${20*a} g. What was the original volume in cm³?`,6*a,[5*a,9*a,20*a],
    'Original volume = remaining mass ÷ density + cut volume.',`The remaining piece occupies ${5*a} cm³. Add back the ${a} cm³ removed.`,x=>(x-a)*4===20*a);
  calc('density-floating','Density',`A block floats in water with ${3*a} cm³ submerged and ${2*a} cm³ above the water. What is its average density in g/cm³? Use water density 1 g/cm³.`,.6,[.4,1.5,1],
    'Density of a floating object ÷ density of water = submerged volume ÷ whole volume.',`There are ${5*a} cm³ in all, with ${3*a} cm³ below the surface, so the density is 3/5 of water’s density.`,x=>equal(x*5*a,3*a));
  calc('mass-weight-mismatch','Mass and weight',`A sample weighs ${9*a} N where g is 9 m/s². What will the same sample weigh, in newtons, where g is 4 m/s²?`,4*a,[a,9*a,36*a],
    'Weight = mass × gravitational field strength.',`Find the mass first. ${9*a} ÷ 9 = ${a} kg. Multiply that mass by 4 to get the new weight.`,x=>equal(x/4,9*a/9));
  calc('speed-lost-distance','Speed and travel time',`A bus travels for 30 minutes at ${3*a} km/h and then stops for 15 minutes. What is the average speed in km/h for the complete 45 minutes?`,2*a,[1.5*a,3*a,4*a],
    'Average speed = distance moved ÷ time including any stops.',`The bus moves ${1.5*a} km, then adds no distance during the stop. Divide the distance by 3/4 hour.`,x=>equal(.75*x,1.5*a));
  calc('inverse-stop','Average speed',`A cyclist covers ${6*a} km at ${12*a} km/h. Including a rest, the average speed for the trip is ${8*a} km/h. How many minutes was the rest?`,15,[10,20,30],
    'Rest time = total time from full-trip average − moving time.',`The riding takes half an hour. The whole trip takes three quarters of an hour, so the rest is a quarter of an hour.`,x=>equal(8*a*(.5+x/60),6*a));
  calc('relative-time-distance','Relative velocity',`Two cyclists leave the same point in opposite directions at ${a} and ${b} km/h. The first stops after half an hour. How far apart, in kilometres, are they two hours after they started?`,a/2+2*b,[2*(a+b),2*b,a+b],
    'Separation in opposite directions = distance of each measured from the shared start, added together.',`The first covers ${a/2} km and then stays there. The second covers ${2*b} km. Add the two distances.`,x=>equal(x-a/2,2*b));
  calc('velocity-elapsed-return','Displacement and average velocity',`A runner travels ${8*a} m east and then ${2*a} m west. The average velocity for the whole run is ${a} m/s east. How many seconds did both parts take together?`,6,[8,10,2],
    'Elapsed time = net displacement ÷ average velocity.',`The westward trip cancels ${2*a} m of the eastward trip, leaving ${6*a} m east. Divide by ${a} m/s.`,x=>x*a===8*a-2*a);
  calc('accel-opposite-start','Forces and acceleration',`A trolley has velocity ${-2*a} m/s. It accelerates constantly at ${a} m/s² in the positive direction. After how many seconds is its velocity ${3*a} m/s?`,5,[1,2,3],
    'Elapsed time = (final signed velocity − starting signed velocity) ÷ acceleration.',`It takes 2 seconds to stop, then 3 more seconds to reach ${3*a} m/s in the positive direction.`,x=>-2*a+x*a===3*a);
  calc('net-force-from-time','Force and acceleration',`A ${a} kg sled moving at 5 m/s is brought to rest in two seconds by a constant total force. What is the magnitude of that force in newtons?`,2.5*a,[5*a,10*a,1.25*a],
    'Net force magnitude = mass × rate of change of speed.',`A 5 m/s change in two seconds is 2.5 m/s each second. Multiply 2.5 by ${a} kg.`,x=>equal(x/a*2,5));
  calc('brake-energy-remaining','Work–energy',`A ${2*a} kg crate starts at 6 m/s. A brake removes ${20*a} J of kinetic energy. What is the resulting speed in m/s?`,4,[2,5,8],
    'Final kinetic energy = ½ × mass × final speed².',`Start with ${36*a} J. After the brake, ${16*a} J remains. With mass ${2*a} kg, speed squared is 16, so speed is 4.`,x=>equal(a*x*x+20*a,36*a));
  calc('two-lifts-power','Power and efficiency',`A device does ${30*a} J lifting one box in two seconds and ${60*a} J lifting another in four seconds. It pauses for three seconds between lifts. What is its average useful power in watts over the complete process?`,10*a,[15*a,45*a,30*a],
    'Average power = total useful work ÷ total elapsed time.',`The lifts total ${90*a} J. The lifting and waiting together last nine seconds. Divide the work by nine.`,x=>9*x===90*a);
  calc('friction-threshold-mass','Static friction',`A horizontal pull of ${3*a} N is just enough to start a crate moving. The coefficient of static friction is 0.3. With g = 10 m/s², what is the crate mass in kg?`,a,[.3*a,3*a,10*a],
    'Force at slipping = coefficient of static friction × mass × g.',`At this boundary the pull equals maximum static friction. Each kg contributes 0.3 × 10 = 3 N, so divide the pull by 3.`,x=>equal(.3*10*x,3*a));
  calc('friction-power-both','Friction and mechanical power',`A motor drags a cart at 2 m/s. Friction is ${2*a} N and a cable pulling the other way adds ${a} N. The cart maintains constant speed. How many watts does the motor deliver to the cart?`,6*a,[4*a,2*a,3*a],
    'Power at steady speed = total opposing force × speed.',`The motor balances ${2*a} + ${a} = ${3*a} N. Every second it moves the cart two metres.`,x=>x/2===3*a);
  calc('lever-two-same-side','Lever equilibrium',`A lever has loads of ${a} N and ${2*a} N acting downward 18 cm and 9 cm to the left of the pivot. Where, in cm to the right, should a ${3*a} N load be placed to balance it?`,12,[9,18,27],
    'Clockwise torque = anticlockwise torque at balance.',`The two left torques are both ${18*a} N·cm. Divide their sum by ${3*a} N.`,x=>x*3*a===18*a+9*2*a);
  calc('lever-find-load','Moments',`A pivot balances two perpendicular pulls. The left pull is ${3*a} N at 10 cm. The right pull is initially ${2*a} N at 15 cm. The right distance is changed to 20 cm. What right force in newtons restores balance?`,1.5*a,[2*a,3*a,4*a],
    'Required force = balancing torque ÷ perpendicular arm.',`The left torque stays at ${30*a} N·cm. Spread the same turning effect over the 20 cm arm.`,x=>equal(20*x,30*a));
  calc('machine-lost-work','Mechanical advantage',`A lift raises a ${10*a} N load by 3 m. A worker pulls with ${6*a} N over 8 m. How much work, in joules, goes into losses?`,18*a,[30*a,48*a,78*a],
    'Work lost = effort × effort distance − load × load distance.',`The worker puts in ${48*a} J and the load gains ${30*a} J. Their difference is the loss.`,x=>x+30*a===48*a);
  calc('circuit-charge-time','Electrical circuits',`A steady current of ${a/2} A passes through a wire. How many seconds does it take for ${6*a} coulombs of charge to pass through?`,12,[3,6,24],
    'Charge passed = current × time.',`Each second sends ${a/2} coulombs. Divide the requested charge by that amount per second.`,x=>equal(x*a/2,6*a));
  calc('series-voltage-missing','Series circuits',`A battery gives 15 V across two series resistors. One is 6 Ω and has a 9 V drop. What is the resistance of the other, in ohms?`,4,[2,6,10],
    'In series the current is common and voltage drops add. Resistance = drop ÷ current.',`The first drop gives 9 ÷ 6 = 1.5 A. The other drop is 15 − 9 = 6 V, so its resistance is 6 ÷ 1.5.`,x=>equal((6+x)*1.5,15));
  calc('parallel-missing-current','Parallel circuits',`A ${6*a} V supply sends ${5*a} A into two parallel branches. The first branch is 2 Ω. What resistance in ohms must the second branch have?`,3,[1,2,5],
    'Branch current = shared voltage ÷ branch resistance. Total current = sum of branch currents.',`The first branch draws ${3*a} A. The other draws the remaining ${2*a} A. Divide its full supply voltage by that current.`,x=>equal(6*a/2+6*a/x,5*a));
  rows.push(make('science-series-total-power','Electrical power comparison',`Two resistors of ${a} Ω and ${2*a} Ω share a series current of 2 A. What fraction of their total power is used by the smaller resistor?`, '1/3',['1/2','2/3','1/4'],
    'At the same current, power = I²R, so power shares follow the resistance shares.',[
      ['Find the two powers',`The current squared is 4 A². The resistors use ${4*a} W and ${8*a} W.`],
      ['Find the smaller share',`The total is ${12*a} W. The smaller resistor uses ${4*a} of those ${12*a} W, or 1/3.`]
    ],{},value=>{const [top,bottom]=value.split('/').map(Number);return top*(4*a+8*a)===bottom*4*a;}));
  calc('bill-staged-tariff','Energy cost',`A heater uses ${a} kWh in a billing period. The first 10 kWh cost ₹3 each and the remaining units cost ₹5 each. What is the energy charge in rupees?`,5*a-20,[5*a,3*a,5*a-10],
    'Bill = sum of the energy in each tariff band × its price per unit.',`The first ten cost ₹30. Add ₹5 for each of the ${a-10} remaining units.`,x=>equal(x-30,(a-10)*5));
  calc('heat-lost-fraction','Heating power',`An electric heater supplies ${200*a} J. Only ${150*a} J reaches the liquid. What percentage of the supplied energy was lost?`,25,[75,33.33,50],
    'Percent lost = energy lost ÷ energy supplied × 100.',`The loss is ${50*a} J. This is one fourth of the supplied ${200*a} J.`,x=>equal((1-x/100)*200*a,150*a));
  calc('heat-cooling-mass','Heat capacity',`A sample loses ${100*a} J and cools by 5°C. Its specific heat capacity is 20 J/(kg·°C). What is its mass in kg?`,a,[2*a,5*a,a/5],
    'Mass = heat transferred ÷ (specific heat capacity × temperature change).',`One kilogram cooling by 5°C releases 100 J. Divide the sample’s loss by 100 J per kg.`,x=>equal(x*20*5,100*a));
  calc('mixture-water-amount','Heat exchange',`Water at 60°C is mixed with colder water at 20°C. The warmer portion has mass ${2*a} g and the mixture settles at 30°C with no heat loss. What was the mass of the cold water in grams?`,6*a,[a,2*a,4*a],
    'Warm mass × drop = cold mass × rise for mixtures of the same liquid.',`The warm part drops by 30°C. The cold part rises by only 10°C, so it must have three times as much mass.`,x=>x*10===2*a*30);
  calc('temperature-delta','Temperature calibration',`A room’s temperature rises from ${a}°C to ${a+15}°C. How large is that rise in degrees Fahrenheit?`,27,[15,32,59],
    'A temperature difference in Fahrenheit degrees is 9/5 of the Celsius difference.',`The difference is 15°C. The 32° offset cancels between the two readings. Multiply 15 by 9/5.`,x=>equal(x*5/9,15));
  calc('scale-shift-factor','Scale calibration',`A faulty scale reads 3 kg when empty and ${3+2*a} kg for a true load of ${a} kg. If it reads ${3+4*a} kg, what true load in kg is on it? Assume a straight-line calibration.`,2*a,[4*a,4*a+3,2*a+3],
    'True load = (reading − zero offset) ÷ scale factor.',`Remove the 3 kg offset from both readings. The first then reads twice the true load. The new adjusted reading is ${4*a}, so its true load is half.`,x=>2*x+3===3+4*a);
  calc('area-inside-border','Combined areas',`A square with side ${a+4} m has a strip 2 m wide painted all along the inside edge. What area, in m², is left unpainted?`,a*a,[(a+2)**2,(a+4)**2,4*a],
    'Unpainted square area = (outer side − twice the border width)².',`The strip takes 2 m from each end of the width and height. The central side is ${a} m.`,x=>equal(Math.sqrt(x)+4,a+4));
  calc('triangle-sides-perimeter','Similar triangles',`A small triangle has sides 3, 4 and 5 cm. The shortest side of a similar larger triangle is ${3*a} cm. What is the larger perimeter in cm?`,12*a,[9*a,15*a,36*a],
    'Perimeter scales by the same factor as each matching side.',`The matching side is multiplied by ${a}. The small perimeter is 12 cm, so multiply that by ${a}.`,x=>x/12===a);
  calc('container-half-volume','Volume and cross section',`A rectangular tank with a fixed base area of ${a} cm² is full to a depth of 18 cm. One third of its water drains away, then ${2*a} cm³ is poured in. What is the final depth in cm?`,14,[12,16,20],
    'Depth = water volume ÷ base area.',`One third drained lowers the depth from 18 to 12 cm. Adding ${2*a} cm³ spreads two extra centimetres over the base.`,x=>x*a===12*a+2*a);
  calc('combined-cut-block','Volumes',`A solid block measures ${2*a} cm by 9 cm by 6 cm. A through-hole with rectangular cross section 3 cm by 2 cm runs along its full ${2*a} cm length. What volume of material remains, in cm³?`,96*a,[108*a,102*a,54*a],
    'Remaining volume = (full cross section − hole cross section) × length.',`The cross section starts at 54 cm². The hole removes 6 cm². Multiply the remaining 48 cm² by ${2*a} cm.`,x=>x+12*a===108*a);
  calc('shadow-rise','Trigonometry',`A surveyor stands ${3*a} m horizontally from a mast. The tangent of the angle from her eye to the top is 2/3. Her eye is 1.5 m above the level ground. What is the mast height in metres?`,2*a+1.5,[2*a,3*a+1.5,2*a-1.5],
    'Height above eye = horizontal distance × tangent. Add eye height for height above ground.',`The top is ${2*a} m higher than her eye. Add 1.5 m.`,x=>equal((x-1.5)/(3*a),2/3));
  calc('tilted-steps','Geometry and angles',`In a triangle, the exterior angle at C is ${4*a}°. Angle A is three times angle B. How many degrees is angle B?`,a,[2*a,3*a,4*a],
    'An exterior angle equals the sum of the two opposite interior angles.',`B uses one share and A three. Four shares make ${4*a}°, leaving ${a}° per share.`,x=>4*x===4*a);
  calc('rr-arc-sector','Annular area',`A disk has area ${8*a} cm². A sector covering 90° is removed, and then half of what remains is painted. How many square centimetres are painted?`,3*a,[2*a,4*a,6*a],
    'Sector area fraction = central angle ÷ 360°.',`A quarter comes out, leaving ${6*a} cm². Painting half covers ${3*a} cm².`,x=>2*x+8*a/4===8*a);
  calc('mps-accel-stop','Unit conversion',`A vehicle starting at 72 km/h slows steadily to 36 km/h in ${a} seconds. What is the magnitude of its acceleration in m/s²? Round to six decimal places if needed.`,10/a,[36/a,20/a,5/a],
    'Convert km/h to m/s by dividing by 3.6. Acceleration magnitude = speed change ÷ time.',`The speeds are 20 and 10 m/s. Divide the 10 m/s drop by ${a} seconds.`,x=>equal(x*a,(72-36)/3.6));
  calc('system-difference-after-two','Two-variable equations',`Two jars contain ${9*a} buttons in total. If ${a} buttons are moved from the fuller jar to the other, the fuller jar still has ${a} more. How many buttons did the fuller jar have originally?`,6*a,[5*a,4*a,7*a],
    'Moving x from one jar to the other reduces their gap by 2x. Larger = (total + original gap) ÷ 2.',`The original gap was ${3*a}. Split the total into matching pairs plus that gap.`,x=>x-a-(9*a-x+a)===a);
  calc('system-fractions-budget','Linear equations',`A club spends one third of its budget on transport, then half of the remaining budget on food. It has ₹${2*a} left. What was the budget in rupees?`,6*a,[3*a,4*a,12*a],
    'Budget remaining = starting budget × fractions kept.',`After transport, two thirds remain. Halving that leaves one third of the original budget, so multiply ₹${2*a} by three.`,x=>equal(x*2/3*.5,2*a));
  calc('ap-middle-total','Arithmetic progression',`Five consecutive terms of an arithmetic progression sum to ${10*a}. The common difference is 3. What is the last term?`,2*a+6,[2*a,2*a+3,2*a+12],
    'In an odd-length arithmetic progression, mean = middle term.',`The middle of the five terms is ${10*a} ÷ 5 = ${2*a}. The last is two jumps of 3 beyond the middle.`,x=>5*(x-6)===10*a);
  calc('ap-found-difference','Arithmetic progressions',`The third term of an arithmetic progression is ${a+2} and its seventh term is ${a+18}. What is the first term?`,a-6,[a+2,a-2,a-10],
    'Common difference = change in value ÷ number of steps.',`Four steps add 16, so each adds 4. Back up two steps from the third term.`,x=>2*(a+18-(a+2))/4+x===a+2);
  calc('ap-count-even-range','Arithmetic progression',`A student adds every even integer from ${2*a} to ${2*a+20}, including both endpoints. What is the sum?`,11*(2*a+10),[10*(2*a+10),11*(2*a),11*(2*a+20)],
    'Sum of an arithmetic progression = number of terms × mean of first and last.',`Twenty units at spacing two give ten gaps and eleven terms. Their mean is ${2*a+10}.`,x=>x===total(Array.from({length:11},(_,i)=>2*a+2*i)));
  calc('averages-exclusion','Combined averages',`Eight deliveries have average mass ${a} kg. The two heaviest together weigh ${2*a+12} kg. What is the average mass of the remaining six, in kg?`,a-2,[a+2,a-1,a-6],
    'Average remaining = (old total − removed total) ÷ remaining count.',`The old total is ${8*a}. After removing ${2*a+12}, ${6*a-12} remains for six deliveries.`,x=>equal(x*6+2*a+12,8*a));
  calc('mean-corrected-count','Average with a corrected entry',`A ledger with ${a} entries has average ${b}. One duplicate entry of value ${a+b-1} is removed. What is the new average?`,b-1,[b,b+1,b-2],
    'New average = (old average × old count − removed value) ÷ new count.',`The total loses the duplicate and the count drops by one. The new total is ${a*b-(a+b-1)} across ${a-1} entries.`,x=>equal(x*(a-1)+(a+b-1),a*b));
  calc('median-sum-two-middle','Median after a correction',`Six sorted readings have fourth value ${a+4} and median ${a+2}. What is the third value?`,a,[a+1,a+2,a-2],
    'For six values, median = (third + fourth) ÷ 2.',`The two middle values must add to ${2*a+4}. Subtract the fourth value.`,x=>equal((x+a+4)/2,a+2));
  calc('power-extension-energy','Electrical energy',`A ${a} W bulb runs all night for six hours. For the last two hours a second ${2*a} W bulb also runs. What is their combined energy use in watt-hours?`,10*a,[6*a,18*a,8*a],
    'Energy used = sum of each device’s power × its own running time.',`The first bulb uses ${6*a} Wh and the second uses ${4*a} Wh. Add those two amounts.`,x=>x===6*a+2*2*a);
  calc('discount-budget-max','Profit and loss',`A stationery shop charges ₹${a} per notebook and ₹${2*a} to deliver an order. What is the greatest whole number of notebooks that can be ordered with ₹${8*a+3}?`,6,[5,7,8],
    'Subtract the fixed charge, then divide the remaining budget by unit price and round down.',`After delivery, ₹${6*a+3} can buy six notebooks. A seventh needs another ₹${a}, more than the ₹3 left over.`,x=>a*x+2*a<=8*a+3&&a*(x+1)+2*a>8*a+3);
  calc('prob-not-equal-dice','Complementary probability',`A spinner has ${a} equally likely numbered spaces. It is spun twice. What is the probability, to four decimal places, that the two numbers are different?`,Number((1-1/a).toFixed(4)),[1/a,1-2/a,1/a**2],
    'Chance of different results = 1 − chance of the second matching the first.',`Once the first result is known, just one of ${a} spaces matches it. All the other spaces give a different number.`,x=>Math.abs(x-(a-1)/a)<.000051);
  calc('prob-weighted-box','Die probability',`A fair coin chooses between two bags. Bag A always gives a red counter. Bag B has ${a} red and ${3*a} blue counters. One counter is drawn from the chosen bag. What percentage chance is there of drawing red?`,62.5,[25,50,75],
    'Add the chances of the disjoint ways to draw red.',`Bag A gives red on one half of all trials. Bag B is chosen on the other half and gives red one quarter of that half. Total = 1/2 + 1/8.`,x=>equal(x/100,.5+.5*a/(4*a)));
  calc('prob-condition-even','Conditional chance after removing one group',`Cards numbered 1 to ${6*a} are equally likely. You are told the card is even. What percentage chance is there that it is also a multiple of 6, to two decimals?`,33.33,[16.67,50,66.67],
    'Conditional chance = matching items in the given group ÷ size of that group.',`There are ${3*a} even cards and ${a} of them are multiples of 6. Divide by the even count.`,x=>Math.abs(x-100*a/(3*a))<.005);
  calc('remainder-from-near','Remainders',`A number is 3 less than ${5*a}, where ${a} is the divisor. What is its remainder on division by ${a}?`,a-3,[3,5,a-5],
    'Remainder must lie from zero to one below the divisor.',`Step down to the preceding exact multiple, ${4*a}. The number sits ${a-3} above that multiple.`,x=>x>=0&&x<a&&((5*a-3-x)%a===0));
  calc('hcf-identical-rows','HCF and LCM',`A workshop has ${8*a} short bolts and ${12*a} long bolts. All bolts must go into identical kits. If the greatest possible number of kits is made, how many long bolts are in one kit?`,3,[2,4,6],
    'Greatest kit count = highest common factor of both item counts.',`Both counts share ${4*a}, with the remaining factors 2 and 3 sharing only 1. Divide the long bolts by the kit count.`,x=>x*4*a===12*a);
  calc('lcm-accumulation-count','LCM and offsets',`Two lights flash together now, then one flashes every ${2*a} seconds and the other every ${3*a} seconds. How many joint flashes occur over the next ${25*a} seconds, excluding the start?`,4,[3,5,6],
    'Joint events repeat every LCM of the two periods.',`The common period is ${6*a} seconds. Four fit before ${25*a}; five would take ${30*a} seconds.`,x=>x*6*a<=25*a&&(x+1)*6*a>25*a);
  return rows;
}
