import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EXAMS } from '../src/config/exams.js';
import { stationMasterExpansion } from '../scripts/rrb-expansion/index.mjs';
import { measureStationMasterSimilarity, similarityLimit } from '../scripts/rrb-paper-similarity.mjs';
import { railwayReadingVariant, railReadingRevision } from '../src/config/railwayReading.js';
import { currentRailwayEdition, diverseRevision, selectRailwayPaperEdition } from '../src/utils/railwayPaperEdition.js';
import { libraryPaperKey, sectionPaperKey } from '../src/utils/paperProgress.js';
import { inspectPaper } from '../scripts/paper-quality.mjs';

const published=(file)=>JSON.parse(readFileSync(new URL('../public/exams/'+file,import.meta.url),'utf8'));

test('the Station Master expansion retains its blueprint and its original drills',()=>{
  const {papers,drills,challenge}=stationMasterExpansion();
  const fresh=[...papers,...drills,challenge];
  const library=[...published('rrb.json'),...published('challenges/rrb.json')];
  assert.equal(fresh.length,20);
  assert.equal(fresh.reduce((sum,paper)=>sum+paper.questions.length,0),1200);
  assert.equal(new Set(library.flatMap(paper=>paper.questions.map(q=>q.id))).size,2400);

  for(const generated of fresh){
    const stored=library.find(paper=>paper.title===generated.title);
    if (!generated.full) assert.deepEqual(stored,generated);
    const keys=[0,0,0,0];
    for(const q of stored.questions)keys[q.correctAnswer]++;
    assert.deepEqual(keys,Array(4).fill(stored.questions.length/4));
    const comprehension=stored.questions.filter(q=>q.topic==='English reading comprehension');
    assert.equal(comprehension.length,stored.full?4:1);
    assert.ok(comprehension.every(q=>q.section==='Logical Capability'&&q.passage?.length>100));
    assert.deepEqual(EXAMS.rrb.sections.map(([section])=>stored.questions.filter(q=>q.section===section).length),
      stored.full?[30,30,20,20]:[6,6,4,4]);
  }
});

test('each of the 105 Station Master practice model pairs is strictly below 15%',()=>{
  const rows=measureStationMasterSimilarity(published('rrb.json'));
  assert.deepEqual([...new Set(rows.flatMap(({left,right})=>[left,right]))],Array.from({length:15},(_,i)=>i+6));
  assert.equal(rows.length,105);
  for (const {left,right,percent} of rows) assert.ok(percent<similarityLimit,`Models ${left} and ${right}: ${percent}%`);
});

test('railway passages replace only four comprehension items in each selected model',()=>{
  const papers=published('rrb.json');
  const editions=papers.map(railwayReadingVariant);
  const variants=editions.filter((paper,index)=>paper!==papers[index]);
  assert.deepEqual(variants.map(paper=>Number(paper.title.match(/\d+$/)[0])),[8,11,14,17,20]);
  for(const variant of variants){
    const original=papers.find(paper=>paper.title===variant.title);
    assert.deepEqual(inspectPaper({...variant,examId:'rrb',full:true,original:true}).errors,[]);
    const changes=variant.questions.filter((question,index)=>question!==original.questions[index]);
    assert.equal(changes.length,4);
    assert.equal(new Set(changes.map(question=>question.passage)).size,1);
    for(const question of changes){
      assert.equal(question.section,'Logical Capability');
      assert.equal(question.topic,'English reading comprehension');
      assert.ok(question.passage.includes(question.solution.steps[0].quote));
    }
  }
  // Baseline, all variants, and each single substitution test every pair of editions.
  for(const bank of [editions,...variants.map(variant=>papers.map(p=>p.title===variant.title?variant:p))]){
    const rows=measureStationMasterSimilarity(bank);
    assert.equal(rows.length,105);
    assert.ok(rows.every(row=>row.percent<similarityLimit));
  }
});

test('completed papers and subject tests keep their original edition',()=>{
  const paper=published('rrb.json').find(p=>p.title.endsWith('model 8'));
  const key=libraryPaperKey(paper);
  const edition=(attempts,sync='synced',pending)=>selectRailwayPaperEdition(paper,attempts,sync,pending);
  assert.equal(edition([]).revision,diverseRevision);
  assert.equal(edition([{scope:paper.title}]),paper);
  assert.equal(edition([{paperKey:key}]),paper);
  assert.equal(edition([{paperKey:sectionPaperKey(key,'Data Analysis')}]),paper);
  assert.equal(edition([{responses:[{id:paper.questions[0].id}]}]),paper);
  assert.equal(edition([],'synced',{paperKey:key}),paper);
  assert.equal(edition([],'offline'),paper);
  assert.equal(edition([{paperKey:key,paperRevision:diverseRevision}],'offline').revision,diverseRevision);
  assert.deepEqual(edition([]).questions,currentRailwayEdition(paper).questions);
  assert.equal(edition([{paperKey:key,paperRevision:railReadingRevision}],'offline').revision,railReadingRevision);
  assert.equal(edition([{paperKey:key,paperRevision:railReadingRevision},{scope:paper.title}]),paper);
});


test('current Station Master editions keep the completed sixth model and meet the structural limit',async()=>{
  const {item,reason}=await import('../scripts/rrb-revision/structural-match.mjs');
  const papers=published('rrb.json').filter(p=>/model \d+$/.test(p.title));
  const editions=papers.map(currentRailwayEdition);
  assert.equal(editions.length,20);
  const profiles=editions.map(p=>p.questions.map(item));
  const sixth=papers[5];
  assert.equal(selectRailwayPaperEdition(sixth,[{paperKey:libraryPaperKey(sixth)}],'synced'),sixth);
  const archivedSixth=sixth.questions.map(item);
  for(const [index,current] of profiles.entries()){
    if(index<5){assert.equal(editions[index],papers[index]);continue;}
    assert.equal(editions[index].revision,diverseRevision);
    assert.equal(current.length,100);
    assert.ok(current.every((a,i)=>current.slice(i+1).every(b=>!reason(a,b))));
    const others=profiles.slice(0,index);
    if(index>5)others.push(archivedSixth);
    for(const other of others){
      const edges=current.reduce((count,a)=>count+other.filter(b=>reason(a,b)).length,0);
      assert.ok(edges<15,'Too many structural matches for '+editions[index].title);
    }
  }
});
