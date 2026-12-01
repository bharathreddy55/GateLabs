import { distinctOptions, equal, format, questionFactory } from './questions.mjs';

export function additionalMathQuestions(n) {
  const make=questionFactory(n,0), a=n+12, items=[];
  const add=(id,topic,stem,answer,wrong,rule,first,last,verifies)=>items.push(
    make('science-'+id,topic,stem,answer,typeof answer==='number'?distinctOptions(answer,wrong):wrong,rule,
      [['Start from the given facts',first],['Finish the calculation',last]],{},verifies));
  add('reverse-mileage','Rates and unit conversion',
    `One vehicle covers ${a} kilometres on a litre of fuel. Another uses ${2*a} litres for ${a*a} km. Which uses less fuel on the same trip?`,
    'The first vehicle',['The second vehicle','They use the same amount','Fuel use cannot be compared'],
    'Fuel needed = distance ÷ distance travelled per litre.',
    'For a trip of the stated length, divide by the first vehicle’s distance per litre.',
    `Its fuel use on that trip is ${a} L. The other needs twice that amount on the same trip.`);
  add('ticket-stub-gap','Linear equations',
    `A series of raffle tickets has consecutive printed numbers. The first and last numbers add to ${8*a+10}. The range contains 11 tickets. What is the first ticket’s number?`,
    4*a,[4*a+5,4*a+10,8*a],'First number = (sum of endpoints − difference between endpoints) ÷ 2.',
    'Eleven tickets have ten steps of one between the endpoints.',
    `Subtract ten from the sum to get twice the first number. Divide ${8*a} by two.`,x=>x+(x+10)===8*a+10);
  add('two-roots-squared-length','Exponents and roots',
    `A square courtyard has an area of ${4*a*a} m². A second square has one fourth that area. How much shorter is one side of the second courtyard, in metres?`,
    a,[2*a,a/2,3*a],'Side of a square = square root of its area.',
    `The first square has side ${2*a} m. The second has area ${a*a} m² and side ${a} m.`,
    `Their side lengths differ by ${a} m.`,x=>equal(2*a-x,Math.sqrt(a*a)));
  add('radius-twice-wall','Areas and volumes',
    `Two open cylinders have the same height. The second has half the radius of the first. If the first holds ${8*a} L, how many litres do they hold together?`,
    10*a,[12*a,16*a,9*a],'At equal heights, cylinder volume scales with radius squared.',
    'Half the radius gives one fourth of the first volume.',
    `The second holds ${2*a} L. Add the first cylinder’s ${8*a} L.`,x=>equal(x*4,8*a*5));
  add('resultant-vertical','Forces',
    `A suspended crate has mass ${a} kg. An upward rope pull of ${12*a} N is applied, with gravity acting downward. Use g = 10 m/s². What is the magnitude of acceleration in m/s²?`,
    2,[10,12,22],'Acceleration magnitude = magnitude of net force ÷ mass.',
    `The weight is ${10*a} N, leaving an upward net force of ${2*a} N.`,
    `Divide by the mass of ${a} kg to get 2 m/s².`,x=>a*x===12*a-10*a);
  add('flat-rate-plus-card','Piecewise charges',
    `A bicycle hire card costs ₹${7*a} and reduces the cost of each ride from ₹${4*a} to ₹${2*a}. What is the smallest number of rides for which buying the card is cheaper?`,
    4,[3,5,6],'The card is cheaper once the savings on all rides exceed the card price.',
    `Each ride saves ₹${2*a}. Three rides save ₹${6*a}, which is below the card price.`,
    `Four save ₹${8*a}, which is greater than ₹${7*a}.`,x=>x*2*a>7*a&&(x-1)*2*a<=7*a);
  add('retail-proportion-inventory','Ratios',
    `A stockroom starts with ${10*a} plain hats and ${6*a} striped hats. All striped hats remain. How many plain hats must be sold so the two types left are in the ratio 1:2, plain to striped?`,
    7*a,[2*a,3.5*a,4*a],'For a 1:2 ratio, the first group is half the second group.',
    `Half the striped stock is ${3*a}, so the plain stock must fall to that count.`,
    `Subtract the needed ${3*a} from the original ${10*a}. The stockroom must sell ${7*a} plain hats.`,x=>2*(10*a-x)===6*a);
  add('tare-bulk-order','Mass and measurement',
    `An empty crate weighs ${a} kg. Full, it contains eight identical packs and weighs ${5*a} kg. What does the same crate weigh, in kg, with five packs inside?`,
    3.5*a,[2.5*a,4*a,5*a],'Mass of contents = gross mass − empty container mass.',
    `Eight packs weigh ${4*a} kg, so one pack weighs ${a/2} kg.`,
    `Five packs weigh ${2.5*a} kg. Add the empty crate’s ${a} kg.`,x=>equal((x-a)*8,4*a*5));
  add('barrier-free-fall','Kinematics',
    `A stone is dropped from rest and falls freely for ${a/4} seconds. Take g = 10 m/s². How far, in metres, does it fall during the second half of that time?`,
    15*a*a/64,[5*a*a/64,5*a*a/16,15*a*a/32],'Distance fallen from rest = ½ × g × time².',
    `Full time equals ${a/4} seconds. The halfway time equals ${a/8} seconds.`,
    'Work out the distance at both times and subtract. The second half covers three quarters of the full distance.',
    x=>equal(x+5*(a/8)**2,5*(a/4)**2));
  add('percentage-margin-reverse','Percentages',
    `A machine completes ${6*a} units in a shift. This is 75% of its rated output. By how many units is it below its rated output?`,
    2*a,[a,1.5*a,4*a],'Rated output = actual output ÷ fraction of rating achieved.',
    `Three quarters of the rating is ${6*a}, so one quarter is ${2*a}.`,
    'The missing share is exactly that last quarter.',x=>equal(.75*(6*a+x),6*a));
  add('mean-two-separate-prices','Aggregating inequalities',
    `A person pays ₹${6*a} for three drinks and ₹${14*a} for seven snacks. How does the average price per item of the ten items compare with the average price per drink?`,
    'They are equal.',['It is double the average price per drink.','It is half the average price per drink.','It lies strictly below the average price per drink.'],
    'A combined mean equals the group means when both group means are equal.',
    `The drinks cost ₹${2*a} each on average, and the snacks also cost ₹${2*a} each on average.`,
    'Pooling the two groups keeps the per-item average at the same value.');
  add('affine-sb-interest','Simple interest',
    `Two balances are held at 5% annual simple interest and 10% annual simple interest. The first balance is ₹${8*a}. What must the second balance be, in rupees, for it to earn the same interest in one year?`,
    4*a,[2*a,8*a,16*a],'For the same time, interest = principal × annual rate.',
    `The first earns five per cent of ₹${8*a}, or ₹${format(.4*a)}.`,
    'The second account pays twice the rate. It needs half the principal to earn the same amount.',
    x=>equal(x*.1,8*a*.05));
  add('tax-plus-rebate','Discounts and percentages',
    `A ₹${100*a} repair is discounted by 20%. A 5% tax is then calculated on the discounted price. What is the final charge in rupees?`,
    84*a,[85*a,75*a,80*a],'Final charge = original price × (1 − discount rate) × (1 + tax rate).',
    `The discount leaves ₹${80*a}. Five per cent of that is ₹${4*a}.`,
    `Add the tax to the discounted price, giving ₹${84*a}.`,x=>equal(x-80*a,.05*80*a));
  add('load-golf-average','Linear production',
    `A bin holds ${3*a} items. One belt adds ${2*a} items per minute and another removes ${a} each minute. Both run without stopping. After how many minutes does the bin first contain ${8*a} items?`,
    5,[3,4,8],'Net gain per minute = arrival rate − removal rate.',
    `The count rises by ${a} each minute. It needs to rise from ${3*a} to ${8*a}.`,
    `That is ${5*a} extra items. At ${a} each minute, it takes five minutes.`,x=>3*a+x*(2*a-a)===8*a);
  add('parallel-tension-offset','Force components',
    `Two ropes pull horizontally on a case. One pulls east with ${5*a} N and the other pulls west with ${2*a} N. To hold the case stationary on a frictionless floor, what third horizontal pull is needed?`,
    `${3*a} N west`,[`${3*a} N east`,`${7*a} N west`,`${2*a} N west`],
    'For a stationary object, the sum of the horizontal forces must be zero.',
    `The existing forces leave a ${3*a} N pull east.`,
    'The third pull must have exactly that magnitude and point west.');
  add('equity-fraction-spend','Fractions of a remaining amount',
    `A cabinet contains ${12*a} markers. One quarter of all the markers are red. One third of the non-red markers are black. How many are neither red nor black?`,
    6*a,[3*a,5*a,8*a],'Count the second fraction using the reduced group it describes.',
    `The red markers take ${3*a} out of the ${12*a} total. There are ${9*a} non-red markers.`,
    `A third of those, or ${3*a}, are black. The remaining ${6*a} are neither colour.`,x=>x+3*a+3*a===12*a);
  add('square-difference-no-roots','Algebraic identities',
    `The difference of two positive numbers is ${a}. The difference of their squares is ${7*a*a}. What is their sum?`,
    7*a,[6*a,8*a,7*a*a],'Difference of squares = difference of numbers × sum of numbers.',
    `Factor the difference of squares as (larger − smaller) × (larger + smaller).`,
    `The first factor is ${a}. Divide ${7*a*a} by that factor to find the sum.`,x=>x*a===7*a*a);
  add('map-coordinate-radii','Scale and geometry',
    `On a station diagram with a scale of 1 cm to ${a} m, a path goes 6 cm east and then 8 cm north. How much shorter, in metres, is a direct straight path to the same endpoint?`,
    4*a,[2*a,6*a,10*a],'In a right triangle, direct distance = square root of the sum of the squared legs.',
    'The path drawn has 14 cm of total length. The direct leg is the hypotenuse of a 6–8–10 triangle.',
    `The straight route saves 4 cm on the diagram. Multiply by the scale of ${a} m per cm.`,x=>x+10*a===14*a);
  return items;
}
