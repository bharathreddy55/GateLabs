import { distinctOptions, questionFactory } from './questions.mjs';

const letter = value => String.fromCharCode(65+((value%26)+26)%26);
const index = code => code.charCodeAt(0)-65;
const words=['CABIN','TRACK','GUARD','TRAIN','DEPOT','CARGO','PLANT','STONE','GRAIN','BOARD',
  'WHARF','DRAFT','WATER','CRANE','BRICK','FROST','BLEND','CROWN','LIGHT','STAMP'];
const ways = values => values.length<2 ? [values] : values.flatMap((x,i)=>ways(values.filter((_,j)=>i!==j)).map(rest=>[x,...rest]));

const encodedRules=[
 ['mirror-ends','Replace the first and last letters by their alphabet mirrors. A mirrors to Z and B to Y. Leave the middle three letters alone.',(x,i)=>i===0||i===4?25-x:x],
 ['extra-even','Advance letters in positions 2 and 4 by two places. Move the other three back one place. Wrap around the alphabet.',(x,i)=>x+(i%2?2:-1)],
 ['distance-centre','Advance each letter by its distance from the third position. The middle letter stays fixed. Wrap around Z.',(x,i)=>x+Math.abs(2-i)],
 ['mirror-centre','Reverse the alphabet only for the third letter, then advance each of the other letters by one. Wrap from Z to A.',(x,i)=>i===2?25-x:x+1],
 ['descending-offset','Shift the first letter forward four places, the second three, the third two, the fourth one and the fifth zero. Wrap around Z.',(x,i)=>x+4-i],
 ['sign-of-shift','Shift the first two letters two places back and the final three three places forward. Wrap when a shift reaches an end of the alphabet.',(x,i)=>x+(i<2?-2:3)],
 ['alternating-mirror','Mirror the letters at positions 1, 3 and 5. Shift positions 2 and 4 forward three places, wrapping around Z.',(x,i)=>i%2?x+3:25-x],
 ['shift-by-pair','Treat positions 1–2 as the first pair and 3–4 as the second. Both letters of the first pair move one place forward and both of the second pair move two. The last moves three. Wrap around Z.',(x,i)=>x+1+Math.floor(i/2)],
 ['end-centre-order','Move the original positions into the order 3, 1, 5, 2, 4. Then mirror the new second and fourth letters.',(x,i)=>i%2?25-x:x,[2,0,4,1,3]],
 ['two-step-order','Put the original positions in the order 2, 4, 1, 3, 5. Move the new first two letters one place forward, wrapping from Z to A.',(x,i)=>i<2?x+1:x,[1,3,0,2,4]],
 ['reverse-then-pairs','Read the word backwards. Swap the first two letters of that reversed word, then leave the other three in place.',x=>x,[3,4,2,1,0]],
 ['mirror-before-shift','Mirror every letter, then move each one forward by its position number, starting with one. Wrap around Z.',(x,i)=>25-x+i+1],
 ['switch-ends-first','Swap the first and last letters. Then advance the three middle letters by two places and leave the ends fixed. Wrap around Z.',(x,i)=>i>0&&i<4?x+2:x,[4,1,2,3,0]],
 ['reverse-middle','Reverse just the second through fourth positions, leaving the two ends unchanged. Shift every letter one place backward with wraparound.',x=>x-1,[0,3,2,1,4]],
 ['same-pair-neighbours','Move the middle letter to the front. Keep the remaining four in their original order, then mirror the last pair.',(x,i)=>i>2?25-x:x,[2,0,1,3,4]]
];

const numberRules=[
 ['squares-rise','squares added to a fixed starting number', ['Number series','Take a positive starting number and add successive squares beginning with 1.'],(a,i)=>a+(i+1)**2],
 ['triangular-rise','gaps that increase by one', ['Second differences','The first gap is 1 and each following gap adds 1.'],(a,i)=>a+i*(i+1)/2],
 ['alternating-drop','alternating rising and falling tracks', ['Interleaved number series','Odd positions rise by three each time. Even positions fall by two each time.'],(a,i)=>i%2 ? 4*a-2*Math.floor(i/2):a+3*Math.floor(i/2)],
 ['powers-drop','successive powers of two removed from a baseline', ['Difference series','Each term subtracts the next power of two from the same baseline.'],(a,i)=>20*a-2**i],
 ['recurrence-offset','doubling and taking away a fixed number', ['Backward recurrence','Each new value is twice the previous value minus 3.'],(a,i)=>2**i*(a-3)+3],
 ['centre-alternation','steps that alternate around one centre', ['Alternating gaps','Odd positions lie above the centre and even ones below. The distances grow by one each term.'],(a,i)=>3*a+(-1)**i*(i+1)],
 ['cubes-gap','gaps from cubes', ['Number series','Add successive cubes beginning at 1 to a common baseline.'],(a,i)=>a+(i+1)**3],
 ['compound-steps','paired gaps with two different rules', ['Maintaining two progressions','The first track adds four each time. The second multiplies by two.'],(a,i)=>i%2 ? a*2**(1+Math.floor(i/2)):a+4*Math.floor(i/2)],
 ['squares-reverse','counting down through squares', ['A threshold in a decreasing series','Subtract the square of the position number from one fixed total.'],(a,i)=>10*a-(i+1)**2],
 ['sum-periodic','a repeating jump pattern', ['Number series','Repeat jumps of +3, +7 and −2.'],(a,i)=>a+8*Math.floor(i/3)+[0,3,10][i%3]],
 ['recursive-triple','multiplying by three and adding two', ['Number series','Each term is three times the previous term plus two.'],(a,i)=>3**i*(a+1)-1],
 ['second-square-offset','squares of consecutive even numbers', ['A missing interior square','Take the squares of successive even numbers and add the same constant.'],(a,i)=>a+(2*i+2)**2],
 ['add-gap-double','doubling gaps', ['Difference series','The gaps double as you move along the list. The first gap is 3.'],(a,i)=>a+3*(2**i-1)],
 ['odd-even-relative','opposite linear progressions', ['Interleaved number series','After separating alternating positions, one list steps up by 5 while the other steps down by 1.'],(a,i)=>i%2?3*a-Math.floor(i/2):a+5*Math.floor(i/2)],
 ['higher-difference','second differences that stay fixed', ['Correcting a second-difference sequence','The first gap is 4 and each next gap grows by 3.'],(a,i)=>a+4*i+3*i*(i-1)/2]
];

export function mentalQuestions(n) {
  const make=questionFactory(n,3), rows=[], a=n+10;
  for(const [i,[id,rule,transform,order=[0,1,2,3,4]]] of encodedRules.entries()){
    const word=words[(n+i)%words.length];
    const encode=value=>order.map((from,pos)=>letter(transform(index(value[from]),pos))).join('');
    const coded=encode(word);
    const variations=[word.slice(0,4)+letter(index(word[4])+1),word.slice(0,2)+letter(index(word[2])+2)+word.slice(3),
      letter(index(word[0])+3)+word.slice(1)];
    rows.push(make('mental-encode-'+id,'Coding and place values',
      `A five-letter code uses this rule. ${rule} What is the code for ${word}?`,
      coded,variations.map(encode),null,[
        ['Read the positions',`Read the letters in the order ${order.map(p=>p+1).join(', ')}: ${order.map(p=>word[p]).join(' ')}.`],
        ['Apply the stated change',`Take each letter in that row through the rule. The result is ${coded.split('').join(' ')}.`]
      ],{},x=>x===encode(word)));
    rows.push(make('mental-decode-'+id,'Reverse a positional code',
      `The label ${coded} was made using this rule. ${rule} Which original group of letters gives that label?`,
      word,variations,null,[
        ['Test letters in the given order',`With ${word}, the letters enter the change step as ${order.map(p=>word[p]).join(' ')}.`],
        ['Check the result',`The rule gives ${coded}. Changing any of the indicated letters produces a different code.`]
      ],{},x=>encode(x)===coded));
  }
  for(const [i,[id,pattern,[topic,rule],at]] of numberRules.entries()){
    const start=a+i, values=Array.from({length:9},(_,j)=>at(start,j));
    if(new Set(values.slice(0,7)).size<7 && id!=='sum-periodic') continue;
    const blank=2+i%3;
    const displayed=values.slice(0,7).map((v,j)=>j===blank?'?':v).join(', ');
    rows.push(make('mental-gap-'+id,topic,
      `This sequence uses ${pattern}. Determine the entry in the gap: ${displayed}.`,
      values[blank],distinctOptions(values[blank],[values[blank-1],values[blank+1],values[blank]+3]),null,[
        ['Identify the pattern',rule],
        ['Fill and verify the gap',`The three terms around the gap are ${values.slice(blank-1,blank+2).join(', ')}.`]
      ],{},x=>x===at(start,blank)));
    const bad=values[blank]+2;
    rows.push(make('mental-audit-'+id,'Error in a number series',
      `A correct list follows ${pattern}. Someone has copied one entry incorrectly: ${values.slice(0,7).map((v,j)=>j===blank?bad:v).join(', ')}. Which printed value is wrong?`,
      bad,distinctOptions(bad,[values[blank-1],values[blank+1],values[blank+2]]),null,[
        ['Check how the list should be built',rule],
        ['Compare the real and printed value',`At position ${blank+1} the pattern gives ${values[blank]}, but the copy says ${bad}.`]
      ],{},x=>x===bad));
  }
  for(const [i,labels] of [
    ['loader','checker','sorter','packer','clerk'],['reader','writer','editor','printer','courier'],
    ['drum','flute','horn','bell','harp'],['mug','glass','plate','bowl','tray'],
    ['lime','mango','guava','peach','plum'],['blue','green','amber','white','purple']
  ].entries()){
    const offset=(n+i)%labels.length;
    const names=labels.slice(offset).concat(labels.slice(0,offset));
    const [p,q,r,s,t]=names;
    const arrangements=ways(names);
    const schemes=[
      [`The ${p} is last. The ${q} is immediately after the ${r}. The ${t} is between the ${s} and ${r}, in that order.`,x=>x[4]===p&&x.indexOf(q)===x.indexOf(r)+1&&x.indexOf(s)<x.indexOf(t)&&x.indexOf(t)<x.indexOf(r)],
      [`The ${r} is first. The ${t} is immediately before the ${s}. There is exactly one place between the ${r} and ${p}. The ${q} follows the ${p}.`,x=>x[0]===r&&x.indexOf(s)===x.indexOf(t)+1&&x.indexOf(p)===2&&x.indexOf(q)>x.indexOf(p)],
      [`The ${q} is in the middle. The ${p} and ${s} are neighbours, with ${s} later. The ${t} is earlier than both neighbours. The ${r} is earliest.`,x=>x[2]===q&&x.indexOf(s)===x.indexOf(p)+1&&x.indexOf(t)<x.indexOf(p)&&x[0]===r],
      [`The ${s} is at one end, the ${r} is third, and the ${p} is before the ${s}. The ${q} is immediately before the ${r}. The ${t} is immediately before the ${s}.`,x=>[0,4].includes(x.indexOf(s))&&x[2]===r&&x.indexOf(p)<x.indexOf(s)&&x.indexOf(q)===1&&x.indexOf(t)+1===x.indexOf(s)]
    ];
    for(const [j,[clue,valid]] of schemes.entries()){
      const accepted=arrangements.filter(valid);
      if(accepted.length!==1)continue;
      const at=(n+i+j)%5;
      const key=accepted[0][at];
      rows.push(make('mental-place-'+i+'-'+j,'Linear arrangements',
        `Each item in this list occupies a distinct place from 1 to 5: ${names.join(', ')}. ${clue} What occupies place ${at+1}?`,
        key,names.filter(x=>x!==key).slice(0,3),null,[
          ['Put fixed places down first',`Use the fixed positions and keep each immediate pair side by side. Reject placements that put a pair on the wrong side of a fixed place.`],
          ['Check the order that remains',`Reading places 1 to 5 gives ${accepted[0].join(', ')}. Place ${at+1} therefore contains ${key}.`]
        ],{},x=>accepted.every(order=>order[at]===x)));
    }
  }
  return rows;
}
