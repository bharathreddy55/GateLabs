import { questionFactory, distinctOptions } from './questions.mjs';

// These models require ranking, positional reasoning and number analogies.
// Independently enumerate the objects described in the stem to verify the key.
export function reasoningAlternatives(n) {
  const out = [];
  function add(section,id,topic,stem,key,errors,steps,check) {
    out.push(questionFactory(n,section)(id,topic,stem,key,distinctOptions(key,errors),null,
      steps.map((text,i)=>[i?'Check the result':'Build the model',text]),{},check));
  }
  const start=n+5, end=start+16;
  const ranks=Array.from({length:end},(_,i)=>i+1);
  add(3,'rank-remove','Ranking after withdrawals',
    `A runner finishes in place ${end}. Of the people ahead, those in places divisible by four withdraw. The order of everyone else stays the same. What is the runner’s revised place?`,
    end-Math.floor((end-1)/4),[end,end-Math.ceil(end/4),Math.floor(end/4)],
    [`Originally ${end-1} runners were ahead. Cross out places 4, 8 and so on up to ${end-1}.`,`That removes ${Math.floor((end-1)/4)} runners ahead. Each removal moves the runner up one place.`],
    x=>x===1+ranks.filter(i=>i<end&&i%4!==0).length);
  const top=n+8,bottom=2*n+2;
  add(3,'rank-overlap','Overlapping shortlists',
    `In a single ordered list of ${top+bottom-4} candidates, the first ${top} receive a notice and the last ${bottom} receive a call. How many receive exactly one of these messages?`,
    top+bottom-8,[top+bottom-4,top+bottom,4],
    [`The two lists contain ${top+bottom} entries for ${top+bottom-4} people. Four appear twice.`,`Remove those four people from the total number of people. The remaining ${top+bottom-8} receive exactly one message.`],
    x=>x===Array.from({length:top+bottom-4},(_,i)=>(i<top)!==(i>=top-4)).filter(Boolean).length);
  const row=n+9, pos=n-2;
  add(3,'rank-block','Position after a block reversal',
    `Slips numbered 1 through ${row} lie in order. The clerk reverses only the slips from position ${pos} through position ${row-2}, inclusive. Which slip now occupies position ${pos+3}?`,
    row-5,[pos+3,row-2,row-4],
    [`The last slip in the reversed block, ${row-2}, moves to position ${pos}.`,`Move three positions further into the block. The numbers now descend, so subtract three from ${row-2}.`],
    x=>x===Array.from({length:row-2-pos+1},(_,i)=>pos+i).reverse()[3]);
  const side=n%4+4;
  add(2,'logic-grid','Deduction on a grid',
    `A square display has ${side} rows and ${side} columns. A marker must lie on exactly one of the two main diagonals. How many cells qualify?`,
    side*2-2*(side%2),[side*2,side,side*2-1],
    [`Count ${side} cells on each diagonal. Their only possible meeting point is the centre of an odd-sized grid.`,side%2?'The centre was counted twice and qualifies zero times. Subtract both counts.':'The grid has even width, so the diagonals pass one another between cells. Every counted cell qualifies.'],
    x=>x===Array.from({length:side**2},(_,i)=>{const r=Math.floor(i/side),c=i%side;return (r===c)!==(r+c===side-1);}).filter(Boolean).length);
  const tags=10+n;
  add(2,'logic-pair-cover','Minimum evidence',
    `A drawer contains exactly two tags for each of ${tags} destinations. Tags are drawn without looking. What is the smallest number of draws that guarantees complete pairs for at least three destinations?`,
    tags+3,[tags+2,6,2*tags-2],
    [`Imagine drawing one tag from every destination first. After ${tags} draws you could still have zero pairs.`,`Every extra tag must finish a different pair. Two extra can leave only two pairs, while three extra force three.`],
    x=>Math.max(0,x-tags)>=3&&Math.max(0,x-1-tags)<3);
  const length=n+11, index=n-1;
  add(3,'rank-deal','Position in a dealt sequence',
    `Numbered tickets 1 to ${2*length} are dealt alternately into two piles starting with the left. Each new ticket goes on top. Which ticket is ${index} places below the top of the right pile?`,
    2*(length-index),[2*(length-index+1),2*(length-index)-1,2*index],
    [`The right pile gets the even tickets. Its top ticket is ${2*length}, the last one dealt.`,`Going down one place reduces the number by two. Go down ${index} places to reach ${2*length}-2×${index}.`],
    x=>x===Array.from({length},(_,i)=>2*(i+1)).reverse()[index]);
  return out;
}
