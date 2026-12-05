import {chromium,launchOptions} from './browserRuntime.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
// In-memory Vite transport keeps browser verification usable in socket-restricted workspaces.
const vite=await createServer({server:{middlewareMode:true,hmr:false,open:false},optimizeDeps:{noDiscovery:true}});
const browser=await chromium.launch(launchOptions);
const context=await browser.newContext({viewport:{width:1440,height:1000}});
await context.route('**/*',async route=>{
 const url=new URL(route.request().url());
 if(url.hostname!=='127.0.0.1')return route.abort();
 const pathname=decodeURIComponent(url.pathname);
 if(pathname==='/@vite/client')return route.fulfill({contentType:'application/javascript',body:'const styles=new Map();export function updateStyle(id,content){let node=styles.get(id);if(!node){node=document.createElement("style");styles.set(id,node);document.head.append(node);}node.textContent=content;}export function removeStyle(){}export function injectQuery(url,query){return url+(url.includes("?")?"&":"?")+query;}export function createHotContext(){return {accept(){},prune(){}}}'});
 if(pathname==='/')return route.fulfill({contentType:'text/html',body:await vite.transformIndexHtml('/',fs.readFileSync('index.html','utf8'))});
 if(pathname.startsWith('/node_modules/')&&/\.(woff2?|ttf)$/.test(pathname)){const file=path.resolve('.'+pathname);if(fs.existsSync(file))return route.fulfill({contentType:'font/woff2',body:fs.readFileSync(file)});}
 const publicFile=path.resolve('public','.'+pathname);
 if(publicFile.startsWith(path.resolve('public')+path.sep)&&fs.existsSync(publicFile)&&fs.statSync(publicFile).isFile()){
   const contentType={'.json':'application/json','.svg':'image/svg+xml','.png':'image/png'}[path.extname(pathname)]||'text/plain';
   return route.fulfill({contentType,body:fs.readFileSync(publicFile)});
 }
 try{const transformed=await vite.transformRequest(url.pathname+url.search);if(transformed)return route.fulfill({contentType:'application/javascript',body:transformed.code});}catch(err){console.error(pathname,err.message);}
 return route.fulfill({status:404,body:'Not found'});
});
// Isolate authentication and persistence boundary; never write test data to production Firebase.
await context.route('**/src/config/firebase*',route=>route.fulfill({contentType:'application/javascript',body:`
export const auth={currentUser:{uid:'exam-test-user',displayName:'Exam Test',email:'test@example.invalid'},onAuthStateChanged(fn){queueMicrotask(()=>fn(this.currentUser));},signOut:async()=>{}};
export const SUBJECT_SYLLABUS={};export const isMockMode=true;
const gateQuestions=[
  {id:'gate-nat',year:'2025',subject:'Algorithms',topic:'A',type:'NAT',question:'What is 3 plus 4?',natMin:6.9,natMax:7.1,marks:1},
  {id:'gate-msq',year:'2025',subject:'Algorithms',topic:'B',type:'MSQ',question:'Select the even numbers.',options:['2','3','4','5'],correctOptions:[0,2],marks:2,
    questionImage:'/questions/figures/gate-2022-q10.png',imageAlt:'Test question diagram'}
];
export const db={saveAttempt:async a=>{const key='gate_attempts:exam-test-user';const rows=JSON.parse(localStorage.getItem(key)||'[]').filter(row=>row.id!==a.id);rows.push(a);localStorage.setItem(key,JSON.stringify(rows));return a;},getAttempts:async()=>JSON.parse(localStorage.getItem('gate_attempts:exam-test-user')||'[]'),getBookmarks:async()=>[],getSyllabusProgress:async()=>({}),getQuestions:async()=>gateQuestions};
`}));
const page=await context.newPage();const errors=[];page.on('pageerror',err=>errors.push(err.message));
page.on('dialog',dialog=>dialog.accept());
fs.mkdirSync('artifacts/exams',{recursive:true});
async function checkExamRoom(){
 await page.locator('[data-exam-session]').waitFor();
 assert.equal(await page.locator('#sidebar-container').isHidden(),true);
 assert.equal(await page.locator('#layout-header').isHidden(),true);
 assert.ok(await page.locator('[data-exam-session]').evaluate(room=>{
  const bounds=room.getBoundingClientRect();
  return Math.abs(bounds.left)<=1 && Math.abs(bounds.top)<=1 && bounds.width>=innerWidth-1 && bounds.height>=innerHeight-1;
 }));
}
async function openPalette(){
 const palette=page.locator('.cbt-room .exam-navigation');
 if(await palette.getAttribute('open')===null) await palette.locator('summary').click();
}
try{
 await page.goto('http://127.0.0.1:3011/#/group2');
 await page.getByRole('heading',{name:'APPSC Group 2',exact:true}).waitFor();
 assert.match(await page.locator('[data-countdown="group2"]').innerText(),/2027-02-21/);
 await page.locator('.target-settings summary').click();
 await page.locator('[data-target]').fill('2027-01-15');await page.locator('[data-target]').dispatchEvent('change');
 await page.locator('[data-prep-tab=syllabus]').click();
 await page.locator('.syllabus-section summary').first().click();
 await page.locator('[data-topic]').first().check();
 await page.locator('[data-prep-tab=overview]').click();
 await page.screenshot({path:'artifacts/exams/group2-desktop.png',fullPage:false});
 await page.locator('[data-prep-tab=mocks]').click();
 await page.getByRole('button',{name:'Start full mock'}).first().click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 await checkExamRoom();
 if(await page.evaluate(()=>document.fullscreenEnabled)){
  await page.waitForFunction(()=>document.fullscreenElement?.id==='app');
 }
 assert.equal(await page.locator('[data-cbt-count="unanswered"]').textContent(),'1 unanswered');
 assert.equal(await page.locator('[data-cbt-count="unvisited"]').textContent(),'149 not visited');
 const [groupPaper]=JSON.parse(fs.readFileSync('public/exams/group2.json'));
 await page.locator(`[data-answer="${groupPaper.questions[0].correctAnswer}"]`).check();
 assert.equal(await page.locator('[data-question="0"]').evaluate(el=>el.classList.contains('answered')),true);
 assert.match(await page.locator('[data-question="0"]').getAttribute('aria-label'),/answered/);
 await page.getByRole('button',{name:'Save & next',exact:true}).click();
 await checkExamRoom();
 if(await page.evaluate(()=>document.fullscreenEnabled)){
  assert.equal(await page.evaluate(()=>document.fullscreenElement?.id),'app');
  await page.evaluate(()=>document.exitFullscreen());
  await checkExamRoom();
  await page.getByRole('button',{name:'Full screen'}).click();
  await page.waitForFunction(()=>document.fullscreenElement?.id==='app');
 }
 await page.getByRole('button',{name:'Mark for review',exact:true}).click();
 assert.equal(await page.locator('[data-cbt-count="review"]').textContent(),'1 marked for review');
 const wrongGroupChoice=page.locator(`[data-answer="${(groupPaper.questions[1].correctAnswer+1)%4}"]`);
 await wrongGroupChoice.check();
 assert.equal(await page.locator('[data-cbt-count="answered-review"]').textContent(),'1 answered & marked for review');
 assert.equal(await page.locator('[data-question="1"]').evaluate(el=>el.classList.contains('answered-review')),true);
 await page.getByRole('button',{name:'Clear answer'}).click();
 assert.equal(await page.locator('[data-cbt-count="review"]').textContent(),'1 marked for review');
 await wrongGroupChoice.check();
 const deadline=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-active:exam-test-user')).deadline);
 await page.reload();await page.locator('#exam-clock').waitFor();
 await checkExamRoom();
 assert.equal(await page.locator('[data-cbt-count="answered-review"]').textContent(),'1 answered & marked for review');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-active:exam-test-user')).deadline),deadline);
 await page.getByRole('button',{name:'Save & next',exact:true}).click();
 await page.getByRole('button',{name:'Mark for review',exact:true}).click();
 await page.getByRole('button',{name:'Save & next',exact:true}).click();
 await page.getByRole('button',{name:'Mark for review',exact:true}).click();
 await page.getByRole('button',{name:'Unmark for review',exact:true}).click();
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 await page.waitForFunction(()=>!document.fullscreenElement && document.getElementById('layout-header').getClientRects().length>0);
 let result=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-results:exam-test-user'))[0]);
 assert.ok(Math.abs(result.score-2/3)<1e-10);assert.equal(result.skippedCount,148);assert.equal(result.wrongCount,1);
 assert.deepEqual(result.responses.slice(0,4).map(q=>q.markedForReview),[false,true,true,false]);
 assert.equal(result.paperKey,'model:'+groupPaper.title);
 assert.equal(await page.evaluate(()=>localStorage.getItem('exam-active:exam-test-user')),null);
 const review=page.locator('.answer-review');
 const filterReview=async (filter,count)=>{
  await review.locator(`[data-review-filter="${filter}"]`).click();
  assert.equal(await review.locator('[data-review-question]').count(),count);
 };
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 const insights=page.locator('#exam-attempt-insights');
 await insights.getByRole('heading',{name:'Result breakdown',exact:true}).waitFor();
 assert.match(await insights.locator('[data-insight-ring]').evaluate(el=>getComputedStyle(el).backgroundImage),/conic-gradient/);
 assert.equal(await insights.locator('.insight-overview').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),2);
 if(process.env.GATELABS_REVIEW_SCREENSHOTS)await insights.screenshot({path:path.join(process.env.GATELABS_REVIEW_SCREENSHOTS,'result-charts.png')});
 assert.equal(result.durationSeconds,9000);
 await insights.locator('[data-insight-outcome="wrong"]').click();
 assert.match(await insights.locator('[data-insight-outcome-detail]').innerText(),/1 of 150/);
 await insights.getByRole('button',{name:'Review incorrect questions',exact:true}).click();
 assert.equal(await review.locator('[data-review-question]').count(),1);
 await insights.locator('[data-mark-metric="1"]').click();
 assert.match(await insights.locator('[data-insight-mark-detail]').innerText(),/0\.33 marks/);
 await insights.getByRole('button',{name:'Per question',exact:true}).click();
 assert.match(await insights.locator('[data-insight-clock-label]').innerText(),/all 150 questions/);
 await insights.getByRole('button',{name:'Topics',exact:true}).click();
 const topic=groupPaper.questions[1].topic;
 await insights.getByRole('searchbox',{name:'Find a topic'}).fill(topic);
 await insights.locator('[data-insight-group]').first().click();
 await insights.getByRole('button',{name:'Review these questions',exact:true}).click();
 assert.equal(await review.locator('[data-review-scope-name]').innerText(),topic);
 assert.deepEqual(await review.locator('[data-review-question]').evaluateAll(nodes=>nodes.map(node=>node.dataset.reviewQuestion)),['1']);
 assert.match(await review.locator('[data-review-question="1"]').innerText(),/Great Bath/);
 await review.getByRole('heading',{name:'Topic explanation',exact:true}).waitFor();
 await review.getByRole('button',{name:'Show all questions',exact:true}).click();
 assert.equal(await review.locator('[data-review-question]').count(),150);
 await review.locator('[data-review-question="0"]').click();
 assert.equal(await review.locator('.review-legend [data-review-marked]').innerText(),'Marked for review');
 const markedIncorrect=review.getByRole('button',{name:'Question 2, Incorrect, marked for review',exact:true});
 const markedSkipped=review.getByRole('button',{name:'Question 3, Unanswered, marked for review',exact:true});
 assert.equal(await markedIncorrect.getAttribute('data-outcome'),'wrong');
 assert.equal(await markedSkipped.getAttribute('data-outcome'),'skipped');
 assert.equal(await review.locator('.review-palette [data-review-marked]').count(),2);
 await filterReview('marked',2);
 await filterReview('all',150);
 await review.locator('[data-review-question="0"]').click();
 assert.deepEqual(await markedIncorrect.evaluate(el=>{
   const dot=getComputedStyle(el,'::after');
   return [dot.width,dot.borderRadius,dot.backgroundColor];
 }),['9px','50%','rgb(109, 40, 217)']);
 await page.getByRole('button',{name:'Review answers',exact:true}).click();
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'answer-review-heading');
 assert.equal(await review.locator('.review-card').count(),1);
 assert.equal(await review.locator('.review-steps li').count(),3);
 await review.getByText('View all choices',{exact:true}).click();
 assert.match(await review.locator('.review-choices').innerText(),/Correct · selected/);
 await review.locator('[data-bookmark]').click();
 assert.equal(await review.locator('[data-bookmark]').getAttribute('aria-pressed'),'true');
 await filterReview('wrong',1);
 assert.match(await review.locator('.review-question-meta').innerText(),/Question 2 of 150[\s\S]+−0.33/);
 await filterReview('skipped',148);
 await review.getByRole('button',{name:'Next',exact:true}).click();
 assert.match(await review.locator('.review-question-meta').innerText(),/Question 4 of 150/);
 await filterReview('bookmarked',1);
 await review.locator('[data-bookmark]').click();
 await review.getByRole('heading',{name:'No questions match this filter'}).waitFor();
 await review.getByRole('button',{name:'Show all answers',exact:true}).click();
 assert.equal(await review.locator('[data-review-question]').count(),150);
 if(process.env.GATELABS_REVIEW_SCREENSHOTS)await review.screenshot({path:path.join(process.env.GATELABS_REVIEW_SCREENSHOTS,'review-desktop.png')});
 assert.equal(await page.locator('#practise-weak').isEnabled(),true);
 const retry=page.getByRole('dialog',{name:'Which questions do you want to retry?'});
 await page.locator('#practise-weak').click();
 await retry.getByRole('button',{name:/Wrong questions only.*1 question · 1 min/}).waitFor();
 await retry.getByRole('button',{name:/Wrong \+ marked for review.*2 questions · 2 min/}).waitFor();
 await page.keyboard.press('Escape');
 assert.equal(await retry.isVisible(),false);
 for (const [option,indices] of [['wrong',[1]],['marked',[1,2]]]) {
   await page.locator('#practise-weak').click();
   await retry.locator(`[data-retry-choice="${option}"]`).click();
   await page.getByRole('heading',{name:/^Retry wrong/}).waitFor();
   const pending=await page.evaluate(async()=>{
     const {MockTest}=await import('/src/pages/ExamRunner.js');
     return {minutes:MockTest.pending.minutes,ids:MockTest.pending.questions.map(q=>q.id)};
   });
   assert.deepEqual(pending,{minutes:indices.length,ids:indices.map(i=>groupPaper.questions[i].id)});
   await page.goto(`http://127.0.0.1:3011/#/mock-test?attempt=${encodeURIComponent(result.id)}`);
   await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 }
 await page.getByRole('link',{name:'Return to preparation'}).click();
 await page.locator('#prep-group2').waitFor();
 assert.equal(await page.locator('[data-topic]').first().isChecked(),true);
 assert.equal(await page.locator('[data-target]').inputValue(),'2027-01-15');
 await page.locator('[data-prep-tab=mocks]').click();
 const groupCard=page.locator('[data-library-card]').filter({hasText:groupPaper.title});
 await groupCard.getByText('Completed once',{exact:true}).waitFor();
 await page.locator('.mock-filter summary').click();
 await page.locator('[data-paper-filter="attempts"]').selectOption('completed');
 assert.equal(await page.locator('[data-library-card]:visible').count(),1);
 await page.locator('[data-prep-tab=progress]').click();
 await page.locator('[data-attempt]').first().click();await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 assert.match(await page.evaluate(()=>location.hash),/attempt=/);
 await page.reload();await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 await insights.getByRole('heading',{name:'Result breakdown',exact:true}).waitFor();
 await review.getByRole('heading',{name:'Worked solution',exact:true}).waitFor();
 assert.equal(await review.locator('.review-palette [data-review-marked]').count(),2);
 await page.goto('http://127.0.0.1:3011/#/group2?tab=mocks');
 await groupCard.getByRole('button',{name:'Start full mock'}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 assert.equal(await review.locator('.review-legend [data-review-marked]').count(),1);
 await filterReview('marked',0);
 await review.getByRole('heading',{name:'No questions marked for review'}).waitFor();
 await page.getByRole('link',{name:'Return to preparation'}).click();
 await page.locator('[data-prep-tab=mocks]').click();
 await groupCard.getByText('Completed 2 times',{exact:true}).waitFor();
 const subjectTest=page.locator('.mock-subject').first().locator('li').filter({hasText:groupPaper.title});
 const browseSubjects=async ()=>{
  await page.locator('[data-mock-jump="subjects"]').click();
  await page.locator('.mock-subject summary').first().click();
 };
 await browseSubjects();
 await subjectTest.getByRole('button',{name:'Start subject test'}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('link',{name:'Return to preparation'}).click();
 await page.locator('[data-prep-tab=mocks]').click();
 await groupCard.getByText('Completed 2 times',{exact:true}).waitFor();
 await browseSubjects();
 await subjectTest.getByText('Completed once',{exact:true}).waitFor();
 await page.goto('http://127.0.0.1:3011/#/rrb-station-master');await page.locator('#prep-rrb').waitFor();
 assert.match(await page.locator('[data-countdown="rrb"]').innerText(),/Awaiting official/);
 assert.equal(await page.locator('[data-target]').inputValue(),'');
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>document.documentElement.classList.add('dark'));
 await page.locator('#prep-rrb').scrollIntoViewIfNeeded();
 await page.screenshot({path:'artifacts/exams/rrb-mobile-dark.png',fullPage:false});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile page must not overflow horizontally');
 await page.getByRole('tab',{name:'My progress'}).click();
 const shortNotesButton=page.getByRole('button',{name:'Short notes',exact:true});
 assert.equal(await shortNotesButton.evaluate(button=>getComputedStyle(button).animationName),'short-notes-pulse');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await shortNotesButton.evaluate(button=>getComputedStyle(button).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await shortNotesButton.click();
 const shortNotes=page.getByRole('dialog',{name:'Short notes'});
 assert.deepEqual((await shortNotes.locator('[data-short-notes-choice]').allTextContents()).map(label=>label.trim()),[
   'Basic Science and Mathematics','Data Analysis and Interpretation','Logical Capability','Mental Reasoning'
 ]);
 await shortNotes.getByRole('button',{name:'Basic Science and Mathematics',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 1 · Mathematics',exact:true}).click();
 assert.deepEqual(await shortNotes.getByRole('link').evaluateAll(links=>links.map(link=>link.href)),[
   'https://app.notion.com/p/42ba289da24f81c0a551dbb70ecd7841',
   'https://app.notion.com/p/42ba289da24f81f7983be5db851c7132',
   'https://app.notion.com/p/42ba289da24f818bb3ace72d665faabe',
   'https://app.notion.com/p/42ba289da24f818899d0d24ddb7a4eb0',
   'https://app.notion.com/p/42ba289da24f81c784adca9ca0338b17',
   'https://app.notion.com/p/42ba289da24f81ed9a09f584dda3b1fd'
 ]);
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 2 · Ratio and Proportion',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 7 · Ratio and Proportion/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f810c8737e5a2a229faed');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 8 · Advanced Ratio and Proportion/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8101bf5cfdca3feab9db');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 3 · Averages',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 9 · Averages/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f811b8f61e2b566d1b885');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 4 · Percentages',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 10 · Percentages/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8137898df50c64e93ca7');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 5 · Profit and Loss',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 11 · Profit and Loss/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8141aa93cc5d91c0c269');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 6 · Discounts and Marked Price',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 12 · Discounts and Marked Price/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f817faeacef6c3acc9802');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 7 · Simple and Compound Interest',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 13 · Simple Interest and Compound Interest/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f815ea4a9f5f75f8a4ab2');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 8 · Time and Work',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 14 · Time and Work/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81f0996ed40264f4a294');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 9 · Speed, Time and Distance',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 15 · Speed, Time and Distance/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8136af64f21698ab0fe0');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 10 · Algebra and Linear Equations',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 16 · Algebra and Linear Equations/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81438359e41530787edd');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 11 · Arithmetic Progressions',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 17 · Arithmetic Progressions/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81c7a03ad1faa0652db0');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 13 · Geometry',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 19 · Geometry/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8159a7fbd465b106a9e2');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 14 · Mensuration',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 20 · Mensuration/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81ea9b7bc9810f2a4337');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 15 · Trigonometry',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 21 · Trigonometry/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f816a9ae5ea1a4e3682b7');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 16 · Statistics and Probability',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 22 · Statistics and Probability/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f814db5c8e5bc7f7173c3');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 17 · Mixed Mathematics Revision',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 23 · Number System/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f814f8fecd392c1db761b');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 24 · Advanced Mixed Practice/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81f78709cd6f877af783');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 54 · Complete Mathematics Mock Test – RRB Station Master/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8189a761f2ad1d57c58f');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Physics – Module 1',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 25 · Units, Measurements/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81d3b948c888775200df');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 26 · Work/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81f1a710db126c484fad');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 27 · Power/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81efbcabd04d9cb348ea');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 28 · Energy/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8109befcf41521017cf5');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 29 · Kinetic Energy and Potential Energy/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f813aa6d3f37e09e7a7e3');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 30 · Friction/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81d0b50bcf9e72873c1d');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 31 · Speed, Velocity and Acceleration/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8124ba8bcc1d02f434c6');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 32 · Distance, Displacement and Motion Graphs/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8186addcc9f9e8ae7d36');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 33 · Relative Speed and Relative Velocity/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f817cac2ce04f72f91730');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 34 · Heat and Temperature – Basic Concepts/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f812c8cd4fb13cd1ae4b4');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 35 · Temperature Scales and Conversions/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8178953de1efa60f4408');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 36 · Heat Transfer – Conduction, Convection and Radiation/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f810aaeacd53432875f2a');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 37 · Effects of Heat and Thermal Expansion/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f81729d02fc659f62c3ec');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 38 · Electric Charge and Electric Current/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8196bb9ef1f09980cf12');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 39 · Voltage, Resistance and Conductors/}).getAttribute('href'),
   'https://app.notion.com/p/42ca289da24f8165b434e0d86d7e3868');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 40 · Ohm's Law and Numerical Problems/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f810bab60da2a500b0155');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 41 · Series and Parallel Electrical Circuits/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81e490d5fcb1db3feb30');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 42 · Electrical Power and Electrical Energy/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81828425ec9408ae8cc3');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 43 · Electrical Safety, Fuses, Earthing and Short Circuits/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81bba5fad093ca2c2171');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 44 · Simple Machines – Introduction, Types and Mechanical Principles/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81409983ef6e15c79383');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 45 · Levers and Their Three Classes/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f814e8832d6c8f5da4d4d');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 46 · Mechanical Advantage, Velocity Ratio and Efficiency/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8157be70eab1541a79b7');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 47 · Pulleys, Inclined Planes and Wheel & Axle/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8167a655c25f5c187231');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 48 · Complete Physics Formula Revision/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81eab722cd99003840d3');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 49 · Work, Power, Energy and Motion – RRB Exam Practice Test/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8186bf81de76400919fc');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 50 · Heat and Temperature – RRB Exam Practice Test/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8150b8a0c13405abc8af');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 51 · Electricity – Topic-wise RRB Exam Practice Test/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f81a8b795d66fe891f9c6');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 52 · Simple Machines – Topic-wise RRB Exam Practice Test/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f815199bbcd578d0b904a');
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 53 · Complete General Science Mock Test – Physics/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f8111bfa3cfe1e8304783');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Lesson 55 · Full RRB Station Master Mathematics \+ Physics Mock Test/}).getAttribute('href'),
   'https://app.notion.com/p/42da289da24f818d8aead6771ca12d32');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 for (const subject of ['Logical Capability','Mental Reasoning']) {
   await shortNotes.getByRole('button',{name:subject,exact:true}).click();
   await shortNotes.getByText('No short notes are available for this subject yet.').waitFor();
   await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 }
 await shortNotes.getByRole('button',{name:'Data Analysis and Interpretation',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 1 · Tabular Data Interpretation',exact:true}).click();
 assert.deepEqual(await shortNotes.getByRole('link').evaluateAll(links=>links.map(link=>link.href)),[
   'https://app.notion.com/p/42aa289da24f81d8ab20c914eafd0300',
   'https://app.notion.com/p/42aa289da24f8164b852cf7639fe2661'
 ]);
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 2 · Bar and Line Graphs',exact:true}).click();
 assert.deepEqual(await shortNotes.getByRole('link').evaluateAll(links=>links.map(link=>link.href)),[
   'https://app.notion.com/p/42aa289da24f81a5842ce6a32e3ce006',
   'https://app.notion.com/p/42aa289da24f8122aed9f20404bc70b0',
   'https://app.notion.com/p/42aa289da24f81a88588d3277624fdda',
   'https://app.notion.com/p/42aa289da24f810cbd26d5bc2fb525af',
   'https://app.notion.com/p/42aa289da24f81ee90fecc7c63758133'
 ]);
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 3 · Pie Charts',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Pie Chart Interpretation/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81848c70f4433f984734');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 4 · Mixed Data Interpretation',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Caselet DI/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8132ab2ee8fdb632e16f');
 assert.equal(await shortNotes.getByRole('link',{name:/Combined Charts/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81d6bd4fd0ba410b8afb');
 assert.equal(await shortNotes.getByRole('link',{name:/Advanced Mixed DI/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f812f9954e204fb06417e');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 5 · Statistical Distributions',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Understanding Statistical Distributions/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8191b850f87c057e7433');
 assert.equal(await shortNotes.getByRole('link',{name:/Mean of Grouped Frequency Distributions/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81829033d7815ebc2319');
 assert.equal(await shortNotes.getByRole('link',{name:/Median of Grouped Frequency Distributions/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8118967ac05e8e28cf9a');
 assert.equal(await shortNotes.getByRole('link',{name:/Mode of Grouped Frequency Distributions/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f813bad67f88d431b343d');
 assert.equal(await shortNotes.getByRole('link',{name:/Missing Frequency Problems/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f8180966afe5b73aae0c3');
 assert.equal(await shortNotes.getByRole('link',{name:/Histograms, Frequency Polygons and Ogives/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f814db0d5d8eea1704ffa');
 assert.equal(await shortNotes.getByRole('link',{name:/Exam-Level Mixed Statistical DI Practice/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81219775d74ca74d2c92');
 await shortNotes.getByRole('button',{name:'← Back',exact:true}).click();
 await shortNotes.getByRole('button',{name:'Module 6 · Scatter Plots',exact:true}).click();
 assert.equal(await shortNotes.getByRole('link',{name:/Understanding Scatter Plots/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81589e82f08ef23c469d');
 assert.equal(await shortNotes.getByRole('link',{name:/Advanced Correlation Interpretation/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81e8b4a7d552edf3b35a');
 assert.equal(await shortNotes.getByRole('link',{name:/Scatter Plot Calculations and Data-Based Questions/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f81c499bfddd3dee78772');
 assert.equal(await shortNotes.getByRole('link',{name:/Exam-Level Scatter Plot Data Interpretation/}).getAttribute('href'),
   'https://app.notion.com/p/42ba289da24f811681ebf8a1332438c8');
 const lessonUrl='https://app.notion.com/p/42ba289da24f81a494c9f1b2555be839';
 await context.route(lessonUrl,route=>route.fulfill({body:'Notion lesson'}));
 const [lesson]=await Promise.all([
   page.waitForEvent('popup'),
   shortNotes.getByRole('link',{name:/Full-Length Scatter Plot Assessment/}).click(),
 ]);
 assert.equal(lesson.url(),lessonUrl);
 await lesson.close();
 await context.unroute(lessonUrl);
 await page.keyboard.press('Escape');
 await shortNotes.waitFor({state:'hidden'});
 assert.equal(await shortNotesButton.evaluate(button=>document.activeElement===button),true);
 await shortNotesButton.click();
 await shortNotes.getByRole('heading',{name:'Choose a subject'}).waitFor();
 await shortNotes.getByRole('button',{name:'Close',exact:true}).click();
 await shortNotes.waitFor({state:'hidden'});
 await page.locator('[data-prep-tab=mocks]').click();
 await page.getByRole('button',{name:'Start full mock'}).first().click();
 await page.evaluate(()=>Object.defineProperty(document.getElementById('app'),'requestFullscreen',{
  configurable:true,value:()=>Promise.reject(new Error('Fullscreen unavailable in this frame')),
 }));
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 await checkExamRoom();
 assert.equal(await page.evaluate(()=>document.fullscreenElement),null);
 await page.evaluate(()=>delete document.getElementById('app').requestFullscreen);
 assert.match(await page.locator('#exam-clock').innerText(),/120:00|119:5/);
 assert.equal(await page.locator('.cbt-room .exam-navigation').getAttribute('open'),null);
 await openPalette();
 await page.locator('[data-question="30"]').click();
 await page.locator('.exam-figure svg').waitFor();
 const scrollChart=page.locator('.exam-figure-scroll');
 assert.ok(await scrollChart.evaluate(el=>el.scrollWidth>el.clientWidth));
 assert.ok(await page.locator('.test-question-body pre').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=17));
 assert.ok(await page.locator('.cbt-layout').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
 await page.locator('#exam-root').scrollIntoViewIfNeeded();
 await page.screenshot({path:'artifacts/exams/rrb-chart-mobile.png',fullPage:false});
 await page.evaluate(async()=>{const {MockTest}=await import('/src/pages/ExamRunner.js');MockTest.deadline=Date.now()-1;MockTest.tick();});
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 result=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-results:exam-test-user')).find(a=>a.examId==='rrb'));
 assert.equal(result.score,0);assert.equal(result.skippedCount,100);
 await page.goto('http://127.0.0.1:3011/#/rrb-station-master?tab=mocks');
 const stationTests=page.locator('[data-mock-list]');
 await stationTests.getByRole('heading',{name:'All tests',exact:true}).waitFor();
 assert.equal(await stationTests.locator('[data-paper-group="full"]:visible').count(),20);
 assert.equal(await stationTests.locator('[data-paper-group="drills"]:visible').count(),20);
 assert.match(await page.locator('[data-mock-jump="subjects"]').innerText(),/160 tests across 4 subjects/);
 assert.equal(await page.locator('.mock-picks').getByText(/Practice model [23]/).count(),0);
 for(const model of [2,3,10,11,20]){
   const card=stationTests.locator('[data-library-card]').filter({has:page.getByRole('heading',{name:`RRB Station Master CBT · Practice model ${model}`,exact:true})});
   assert.match(await card.innerText(),/100 questions · 100 marks · 120 min/);
   await card.getByRole('button',{name:'Start full mock'}).click();
   await page.getByRole('button',{name:'Begin test',exact:true}).click();
   assert.equal(await page.locator('[data-question]').count(),100);
   const wrongAnswer=await page.evaluate(async()=>{const {MockTest}=await import('/src/pages/ExamRunner.js');return (MockTest.questions[0].correctAnswer+1)%4;});
   await page.locator(`[data-answer="${wrongAnswer}"]`).check();
   if(model===3){
     for(const index of [2,30]){
       await openPalette();
       await page.locator(`[data-question="${index}"]`).click();
       const wrong = await page.evaluate(async i=>{const {MockTest}=await import('/src/pages/ExamRunner.js');return (MockTest.questions[i].correctAnswer+1)%4;},index);
       await page.locator(`[data-answer="${wrong}"]`).check();
     }
   }
   if(model===2){
     await openPalette();
     await page.locator('[data-question="30"]').click();
     const table=page.locator('.test-question-body').getByRole('table',{name:'Question data'});
     assert.deepEqual(await table.getByRole('columnheader').allTextContents(),['Station','Scheduled','On time']);
     assert.deepEqual(await table.getByRole('row').nth(3).getByRole('cell').allTextContents(),['140','126']);
     assert.ok(await table.evaluate(el=>{
       const head=el.tHead.rows[0].cells[1].getBoundingClientRect();
       const cell=el.tBodies[0].rows[0].cells[1].getBoundingClientRect();
       return head.left===cell.left&&head.right===cell.right&&el.parentElement.getBoundingClientRect().right<=innerWidth;
     }));
   }
   await page.getByRole('button',{name:'Submit test',exact:true}).click();
   await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
   const resultText=await page.locator('#exam-root').innerText();
   assert.match(resultText,model===3?/0 correct · 3 wrong · 97 unanswered/:/0 correct · 1 wrong · 99 unanswered/);
   assert.match(resultText,model===3?/Marks deducted\s+1\b/:/Marks deducted\s+0\.33/);
   if(model===2){
     assert.equal(await insights.locator('.insight-overview').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);
     await review.locator('[data-review-question="30"]').click();
     const row=review.getByRole('table',{name:'Question data'}).getByRole('row').nth(4);
     assert.equal(await row.getByRole('rowheader').textContent(),'D');
     assert.deepEqual(await row.getByRole('cell').allTextContents(),['140','112']);
     await review.getByRole('heading',{name:'Data walkthrough',exact:true}).waitFor();
     assert.match(await review.locator('.review-data-steps').innerText(),/420 ÷ 500/);
     await review.locator('[data-review-question="10"]').click();
     const math=review.locator('[data-solution-layout="math"]');
     await math.getByRole('heading',{name:'Step-by-step solution',exact:true}).waitFor();
     assert.equal(await math.locator('.review-steps li').count(),4);
     await math.locator('.review-final-answer .katex').waitFor();
     assert.match(await math.locator('.review-final-answer').innerText(),/53\.03%/);
     assert.ok(await math.getByText('Exam shortcut',{exact:true}).isVisible());
     await review.locator('[data-review-question="74"]').click();
     const logic=review.locator('[data-solution-layout="logic"]');
     await logic.getByRole('heading',{name:'Reasoning and deductions',exact:true}).waitFor();
     assert.match(await logic.locator('.review-steps').innerText(),/Desk\(Bina\) = 3 → Desk\(Asha\) = 5/);
     await review.locator('[data-review-question="76"]').click();
     const passage=review.locator('[data-solution-layout="passage"]');
     await passage.getByRole('heading',{name:'Evidence and inference',exact:true}).waitFor();
     assert.match(await passage.locator('.review-evidence blockquote').first().innerText(),/work the ledgers had ignored/);
     assert.match(await passage.locator('.review-evidence').innerText(),/⇏ individual earnings/);
   }
   if(model===3){
     const groupReview=insights.getByRole('button',{name:'Review these questions',exact:true});
     await insights.locator('[data-insight-group]').filter({hasText:'Basic Science and Mathematics'}).click();
     await groupReview.click();
     assert.equal(await review.locator('[data-review-scope-name]').innerText(),'Basic Science and Mathematics');
     const scoped=review.locator('[data-review-question]');
     assert.deepEqual(await scoped.evaluateAll(nodes=>nodes.map(node=>node.dataset.reviewQuestion)),['0','2']);
     assert.match(await scoped.nth(0).innerText(),/Concentration[\s\S]+A 40 L tank/);
     assert.match(await scoped.nth(1).innerText(),/Combined averages[\s\S]+small depot/);
     await scoped.nth(1).click();
     await review.locator('.review-topic ul').waitFor();
     assert.match(await review.locator('.review-topic').innerText(),/weighted mean/i);
     await scoped.nth(0).click();
     assert.match(await review.locator('.review-topic').innerText(),/each scoop has the same concentration/);
     assert.equal(await review.getByRole('link',{name:'Read detailed notes'}).getAttribute('href'),'#/rrb-station-master?tab=notes&note=ratio-proportion');
     assert.equal(await review.locator('.review-filters').isVisible(),false);
     const tank=review.locator('.review-solution');
     await tank.getByText('Imagine a big juice tank',{exact:true}).waitFor();
     assert.equal(await tank.locator('.review-steps li').count(),4);
     assert.match(await tank.locator('.review-steps li').nth(1).innerText(),/12 L − 3 L = 9 L/);
     assert.match(await tank.locator('.review-final-answer').innerText(),/35%/);
     assert.match(await tank.locator('.review-method').innerText(),/Concentration \(%\) = amount of ingredient ÷ total mixture × 100/);
     assert.equal(await tank.locator('.review-method').evaluate(el=>el===el.parentElement.lastElementChild),true);
     await insights.locator('[data-insight-group]').filter({hasText:'Logical Capability'}).click();
     await groupReview.click();
     assert.equal(await scoped.count(),0);
     await review.getByRole('heading',{name:'No incorrect questions in this selection'}).waitFor();
     await insights.locator('[data-insight-group]').filter({hasText:'Data Analysis'}).click();
     await groupReview.click();
     assert.deepEqual(await scoped.evaluateAll(nodes=>nodes.map(node=>node.dataset.reviewQuestion)),['30']);
     assert.match(await review.locator('.review-topic').innerText(),/Multiply the target by the percentage and divide by 100/);
     const data=review.locator('[data-solution-layout=data]');
     const worked=data.getByRole('table',{name:'Actual output and gain by unit'});
     await worked.waitFor();
     await data.locator('.review-rule .katex').waitFor();
     assert.equal(await data.locator('.review-method').evaluate(el=>el===el.parentElement.lastElementChild),true);
     assert.deepEqual(await worked.getByRole('row').nth(1).getByRole('cell').allTextContents(),['90','135','+45']);
     assert.deepEqual(await worked.getByRole('row').nth(2).getByRole('cell').allTextContents(),['140','128','−12']);
     assert.equal(await worked.locator('[data-review-row] th').textContent(),'A');
     assert.match(await data.locator('.review-final-answer').innerText(),/\bA\b/);
     assert.ok(await worked.evaluate(el=>el.parentElement.getBoundingClientRect().right<=innerWidth));
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
     await review.getByRole('button',{name:'Show all questions',exact:true}).click();
     assert.equal(await scoped.count(),100);
     assert.equal(await review.locator('.review-topic').count(),0);
   }
   if(model>=11) await review.getByRole('heading',{name:'Step-by-step solution',exact:true}).waitFor();
   if(model===11){
     await review.locator('[data-review-question="62"]').click();
     const states=review.getByRole('table',{name:'Check the switches one case at a time'});
     await states.waitFor();
     assert.equal(await states.locator('[data-review-row]').count(),2);
     assert.match(await review.locator('.review-final-answer').innerText(),/2 combinations/);
   }
   await page.goto('http://127.0.0.1:3011/#/rrb-station-master?tab=mocks');
   await stationTests.getByRole('heading',{name:'All tests',exact:true}).waitFor();
 }
 const newDrill=stationTests.locator('[data-library-card]').filter({has:page.getByRole('heading',{name:/Challenge drill 2$/})});
 await newDrill.getByRole('button',{name:'Start CBT drill'}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 assert.equal(await page.locator('[data-question]').count(),20);
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 // Exercise actual legacy text parser and separately timed SBI rule in the browser.
 await page.goto('http://127.0.0.1:3011/#/sbi-clerk?tab=mocks');
 await page.getByRole('button',{name:'Start full mock'}).first().click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 const wrongSbi=await page.evaluate(async()=>{const {MockTest}=await import('/src/pages/ExamRunner.js');return (MockTest.questions[0].correctAnswer+1)%4;});
 await page.locator(`[data-answer="${wrongSbi}"]`).check();
 await openPalette();
 await page.locator('[data-question="23"]').click();
 assert.match(await page.locator('#cbt-question-title').innerText(),/PRUDENT[\s\S]+\(A\)[\s\S]+\(B\)[\s\S]+\(C\)/);
 await openPalette();
 await page.locator('[data-question="24"]').click();
 assert.match(await page.locator('#cbt-question-title').innerText(),/FIRST sentence after rearrangement/);
 const sharedParagraph = await page.locator('.cbt-question blockquote').innerText();
 assert.ok(await page.locator('.cbt-question blockquote').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=17));
 assert.match(sharedParagraph,/\(A\)[\s\S]+\(E\) Small neighborhood vendors/);
 await openPalette();
 await page.locator('[data-question="25"]').click();
 assert.equal(await page.locator('.cbt-question blockquote').innerText(),sharedParagraph);
 assert.equal(await page.locator('[data-question="30"]').isDisabled(),true);
 await page.evaluate(async()=>{const {MockTest}=await import('/src/pages/ExamRunner.js');MockTest.startedAt=Date.now()-20*60000-1000;MockTest.tick();});
 assert.equal(await page.locator('[data-question="0"]').isDisabled(),true);
 assert.equal(await page.locator('[data-question="30"]').isDisabled(),false);
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 result=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-results:exam-test-user')).find(a=>a.examId==='sbi'));
 assert.equal(result.score,-.25);
 await page.goto('http://127.0.0.1:3011/#/pyq-mocks');
 await page.getByRole('button',{name:/Start CBT practice/}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 await page.locator('#nat-answer').fill('7');
 await page.getByRole('button',{name:'Save & next',exact:true}).click();
 await page.getByRole('img',{name:'Test question diagram'}).waitFor();
 await page.waitForFunction(()=>document.querySelector('.cbt-question img')?.naturalWidth>0);
 await page.locator('[data-answer="0"]').check();
 await page.locator('[data-answer="2"]').check();
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 result=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-results:exam-test-user')).find(a=>a.examId==='gate'));
 assert.equal(result.score,3);
 assert.equal(result.mode,'practice');
 await review.getByRole('heading',{name:'Accepted range',exact:true}).waitFor();
 assert.match(await review.locator('.review-answers').innerText(),/6\.9 to 7\.1/);
 await review.getByRole('button',{name:'Next',exact:true}).click();
 await review.getByRole('img',{name:'Test question diagram'}).waitFor();
 assert.equal(await review.locator('.review-answer').last().locator('li').count(),2);
 await page.goto('http://127.0.0.1:3011/#/pyq-mocks');
 await page.getByText('Completed once',{exact:true}).waitFor();
 await page.goto('http://127.0.0.1:3011/#/group2');
 await page.getByRole('navigation',{name:'Group 2 stage'}).getByRole('link',{name:'Mains'}).click();
 await page.locator('#prep-group2-mains-1').waitFor();
 assert.match(await page.locator('.countdown-badge').textContent(),/Schedule pending/);
 await page.locator('[data-prep-tab=papers]').click();
 assert.ok(await page.getByRole('link',{name:/2025 Mains · Paper I, Series A/}).isVisible());
 await page.locator('[data-prep-tab=mocks]').click();
 await page.getByRole('button',{name:'Start full mock'}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 assert.equal(await page.locator('[data-question]').count(),150);
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 await page.getByRole('link',{name:'Return to preparation'}).click();
 await page.locator('#prep-group2-mains-1').waitFor();
 await page.getByRole('navigation',{name:'Mains paper'}).getByRole('link',{name:'Paper II'}).click();
 await page.locator('#prep-group2-mains-2').waitFor();
 await page.locator('[data-prep-tab=notes]').click();
 await page.locator('[data-panel=notes] [data-note-id]').first().click();
 await page.getByRole('img',{name:/Visual study guide for National Income/}).waitFor();
 await page.locator('[data-prep-tab=mocks]').click();
 assert.ok(await page.getByRole('button',{name:'Start CBT drill'}).first().isVisible());
 await page.getByRole('button',{name:'Start full mock'}).click();
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 assert.equal(await page.locator('[data-question]').count(),150);
 const wrongMains=await page.evaluate(async()=>{const {MockTest}=await import('/src/pages/ExamRunner.js');return (MockTest.questions[0].correctAnswer+1)%4;});
 await page.locator(`[data-answer="${wrongMains}"]`).check();
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 result=await page.evaluate(()=>JSON.parse(localStorage.getItem('exam-results:exam-test-user')).find(a=>a.examId==='group2-mains-2'));
 assert.equal(result.score,-1/3);
 assert.equal(result.skippedCount,149);
 await page.getByRole('link',{name:'Return to preparation'}).click();
 await page.locator('#prep-group2-mains-2').waitFor();
 await page.goto('http://127.0.0.1:3011/#/analytics');await page.locator('#analytics-exam-filter').waitFor();
 await page.locator('#analytics-exam-filter').selectOption('group2');
 const savedAttempts=await page.evaluate(async()=>{
  const {getAttemptRecords}=await import('/src/utils/attemptRepository.js');
  return (await getAttemptRecords()).attempts;
 });
 const retakes=savedAttempts.filter(a=>a.examId==='group2'&&a.scope===groupPaper.title&&a.mode==='full');
 assert.equal(retakes.length,2);
 assert.notEqual(retakes[0].score,retakes[1].score);
 for(const [index,attempt] of retakes.entries()){
  const link=page.locator(`.attempt-card[data-attempt-id="${attempt.id}"] .attempt-report-link`);
  await link.waitFor();
  if(index===0) await link.press('Enter');
  else await link.click();
  await insights.getByRole('heading',{name:'Result breakdown',exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>new URLSearchParams(location.hash.split('?')[1]).get('attempt')),attempt.id);
  assert.equal(await page.locator('.exam-summary-title').first().textContent(),attempt.scope);
  assert.equal(await page.locator('.exam-summary-metrics dd').first().textContent(),`${attempt.score.toFixed(2)} / ${attempt.totalPossibleMarks}`);
  assert.equal(await page.locator('#exam-root time').getAttribute('datetime'),attempt.timestamp);
  assert.equal(await page.locator('.review-palette [data-review-marked]').count(),attempt.responses.filter(q=>q.markedForReview).length);
  if(index===0) await page.getByRole('link',{name:'Back to attempt history'}).click();
  else await page.goBack();
  await page.locator('#analytics-exam-filter').waitFor();
  assert.equal(await page.locator('#analytics-exam-filter').inputValue(),'group2');
 }
 await page.locator('#analytics-exam-filter').selectOption('rrb');
 const stationReport=savedAttempts.find(a=>a.examId==='rrb'&&a.scope.endsWith('Practice model 3'));
 const stationHistoryRow=page.locator(`.attempt-card[data-attempt-id="${stationReport.id}"]`);
 const stationLink=stationHistoryRow.locator('.attempt-report-link');
 const stationSummary=stationHistoryRow.getByText('0 correct · 3 wrong · 97 skipped');
 await stationSummary.scrollIntoViewIfNeeded();
 const stationSummaryBox=await stationSummary.boundingBox();
 await page.mouse.click(stationSummaryBox.x+10,stationSummaryBox.y+stationSummaryBox.height/2);
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 assert.match(await page.locator('#exam-root').innerText(),/0 correct · 3 wrong · 97 unanswered/);
 await page.reload();
 await insights.getByRole('heading',{name:'Result breakdown',exact:true}).waitFor();
 assert.equal(await page.locator('.exam-summary-title').first().innerText(),stationReport.scope);
 assert.ok(await page.getByRole('link',{name:'Back to attempt history'}).isVisible());
 await page.goto('http://127.0.0.1:3011/#/mock-test?attempt=missing-result');
 await page.getByRole('heading',{name:'Result unavailable',exact:true}).waitFor();
 await page.getByRole('link',{name:'Back to attempt history'}).click();
 await stationLink.click();
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 await page.evaluate(()=>{
  const key='gate_attempts:exam-test-user',rows=JSON.parse(localStorage.getItem(key));
  rows.push({id:'legacy & result+1',userId:'exam-test-user',scope:'Older saved mock',mode:'Full-Length',
    timestamp:'2025-04-19T05:30:00.000Z',timeSpentSeconds:2400,score:7,totalPossibleMarks:10,
    accuracy:80,correctCount:8,wrongCount:2,skippedCount:0,negativeMarks:1});
  localStorage.setItem(key,JSON.stringify(rows));
 });
 await page.getByRole('link',{name:'Back to attempt history'}).click();
 const legacyLink=page.getByRole('link',{name:/View report for Older saved mock/});
 assert.equal(await legacyLink.getAttribute('href'),'#/analytics?id=legacy%20%26%20result%2B1');
 await legacyLink.click();
 const legacyHeading=page.getByRole('heading',{name:'Older saved mock — Analysis',exact:true});
 await legacyHeading.waitFor();
 assert.ok(await legacyHeading.evaluate(el=>document.activeElement===el));
 await page.goto('http://127.0.0.1:3011/#/analytics?id='+encodeURIComponent(result.id));
 await page.getByRole('link',{name:'Open result charts',exact:true}).click();
 await insights.getByRole('heading',{name:'Result breakdown',exact:true}).waitFor();
 for(const exam of ['rrb-station-master','group2','group2/mains','group2/mains/paper-2','gate']){
   await page.goto(`http://127.0.0.1:3011/#/${exam}?tab=mocks`);
   await page.locator('[data-mock-jump="drills"]').click();
   assert.equal(await page.getByRole('heading',{name:'Challenge & short drills',exact:true}).count(),1);
   assert.equal(await page.locator('.mock-paper-grid [data-paper-group="full"]:visible').count(),0);
   const challenge=page.locator('[data-paper-type="Challenge drill"]').first();
   await challenge.getByRole('button',{name:'Start CBT drill'}).click();
   await page.getByRole('button',{name:'Begin test',exact:true}).click();
   await page.locator('[data-answer="0"]').check();
   if(exam==='gate'){
     await openPalette();
     await page.locator('[data-question="5"]').click();
     await page.locator('[data-answer="0"]').check();
     await openPalette();
     await page.locator('[data-question="6"]').click();
     await page.locator('#nat-answer').fill('2');
   }
   await page.getByRole('button',{name:'Submit test',exact:true}).click();
   await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
   if(exam==='gate'){
     assert.match(await page.locator('#exam-root').innerText(),/1 correct · 2 wrong/);
     assert.match(await page.locator('#exam-root').innerText(),/Marks deducted\s+0\.67/);
   }
 }
 await page.setViewportSize({width:360,height:800});
 for(const [route,subjectCount] of [['rrb-station-master',4],['group2',5],['group2/mains',2],['group2/mains/paper-2',2],['gate',3],['sbi-clerk',3]]){
   await page.goto(`http://127.0.0.1:3011/#/${route}?tab=mocks`);
   const library=page.locator('[data-panel=mocks] .mock-test-library');
   await library.getByRole('heading',{name:'Quick start'}).waitFor();
   await library.locator('.mock-tile[data-mock-jump="subjects"]').click();
   assert.equal(await library.locator('.mock-subject:visible').count(),subjectCount);
   assert.equal(await library.locator('[data-mock-papers]').isHidden(),true);
   assert.ok(await library.evaluate(el=>el.scrollWidth<=el.clientWidth+1),`${route} mock library overflows`);
   await library.getByRole('button',{name:'Show all tests'}).click();
   assert.ok(await library.locator('[data-mock-papers]').isVisible());
 }
 await page.goto('http://127.0.0.1:3011/#/rrb-station-master?tab=mocks');
 await page.getByRole('button',{name:/Related past papers/}).click();
 assert.equal(await page.locator('[data-related-papers] a:visible').count(),10);
 await page.getByRole('tab',{name:'Mock tests'}).click();
 await page.locator('.mock-tile[data-mock-jump="subjects"]').click();
 const dataDrills=page.locator('.mock-subject').filter({has:page.locator('summary').getByText('Data Analysis',{exact:true})});
 assert.match(await dataDrills.locator('summary').innerText(),/40 tests/);
 await dataDrills.locator('summary').click();
 await dataDrills.getByRole('button',{name:'Start subject test'}).first().click();
 await page.getByRole('button',{name:'Begin test',exact:true}).waitFor();
 assert.deepEqual(await page.locator('.exam-summary-metrics dt').allTextContents(),['Questions','Minutes','Marks']);
 assert.deepEqual(await page.locator('.exam-summary-metrics dd').allTextContents(),['30','36','30']);
 await page.getByRole('button',{name:'Begin test',exact:true}).click();
 assert.equal(await page.locator('[data-question]').count(),30);
 await page.getByRole('button',{name:'Submit test',exact:true}).click();
 await page.getByRole('heading',{name:'Exam complete',exact:true}).waitFor();
 await page.goto('http://127.0.0.1:3011/#/rrb-station-master');
 await page.getByRole('tab',{name:'Mock tests'}).click();
 await page.getByRole('link',{name:/Stage 2 · CBAT.*10 practice sets/}).click();
 await page.getByRole('heading',{name:'Computer Based Aptitude Test'}).waitFor();
 assert.equal(await page.locator('[data-cbat-start]').count(),10);
 await page.getByRole('button',{name:'Detailed notes & syllabus'}).click();
 await page.getByRole('heading',{name:'CBAT syllabus guide'}).waitFor();
 assert.equal(await page.locator('[data-cbat-lesson]:visible').count(),5);
 assert.equal(await page.locator('#cbat-practice').isHidden(),true);
 await page.getByRole('button',{name:'Spatial Scanning',exact:true}).click();
 await page.getByText('Count from A to B on both paths.').waitFor();
 await page.getByText('Answer: House 2.', { exact:true }).waitFor();
 await page.getByRole('heading',{name:'Rules to remember'}).waitFor();
 const spatialLesson=page.locator('[data-cbat-lesson="spatial"]');
 assert.equal(await spatialLesson.getByRole('heading',{level:4}).count(),3);
 assert.match(await spatialLesson.locator('.exam-note-method-use').innerText(),/Spatial Scanning \/ Shortest Routes.*shortest valid route/);
 assert.match(await spatialLesson.locator('.exam-note-key-rule').innerText(),/Compare complete open routes/);
 assert.match(await spatialLesson.getByRole('heading',{level:4}).first().innerText(),/^Problem type 1 · /);
 await spatialLesson.getByRole('columnheader',{name:'Use this rule'}).waitFor();
 await spatialLesson.locator('li > br + code',{hasText:'7 − 5 = 2 segments saved'}).waitFor();
 assert.match(await spatialLesson.innerText(),/total length 10/);
 const recallCard=page.getByRole('img',{name:'Visual study guide for Spatial Scanning'});
 await recallCard.waitFor();
 await page.waitForFunction(()=>document.querySelector('[data-cbat-lesson="spatial"] img').naturalWidth===480);
 assert.equal(await page.locator('[data-cbat-lesson="spatial"]').getAttribute('open'),'');
 await page.reload();
 await page.getByRole('heading',{name:'CBAT Detailed notes'}).waitFor();
 await page.getByRole('button',{name:'Practice sets',exact:true}).click();
 await page.getByRole('button',{name:'Read Intelligence notes'}).click();
 await page.getByText('Rotate A by one quarter-turn.').waitFor();
 await page.getByText('Answer: Figure C.', { exact:true }).waitFor();
 await page.getByRole('button',{name:'Practice sets',exact:true}).click();
 await page.getByRole('button',{name:'Start Intelligence Set 1'}).click();
 await checkExamRoom();
 assert.equal(await page.locator('#cbat-practice svg.cbat-shape').count(),5);
 assert.ok((await page.locator('#cbat-practice svg.cbat-shape').first().boundingBox()).width>=48);
 assert.ok(await page.locator('[data-cbat-view="notes"]').isHidden());
 assert.ok(await page.locator('[data-cbat-view="notes"]').isDisabled());
 await page.getByRole('button',{name:'Figure 1'}).click();
 await page.getByRole('button',{name:'Next',exact:true}).click();
 await page.getByRole('button',{name:'Previous',exact:true}).click();
 assert.equal(await page.locator('[data-cbat-option="0"]').getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Submit battery'}).click();
 await page.getByRole('heading',{name:'Intelligence results'}).waitFor();
 const batteryInsights=page.locator('[data-cbat-insights]');
 await batteryInsights.getByRole('heading',{name:'Question outcomes',exact:true}).waitFor();
 assert.equal(await batteryInsights.getByRole('heading',{name:'Marks breakdown',exact:true}).count(),0);
 assert.equal(await batteryInsights.locator('[data-insight-outcome="skipped"] strong').innerText(),'11');
 await page.waitForFunction(()=>!document.fullscreenElement && document.getElementById('layout-header').getClientRects().length>0);
 assert.ok(await page.getByRole('button',{name:'Detailed notes & syllabus'}).isEnabled());
 await review.getByRole('heading',{name:'Correct answer',exact:true}).waitFor();
 assert.equal(await review.locator('.review-answers .cbat-shape').count(),2);
 assert.ok(await review.locator('.review-steps li').count()>=3);
 assert.match(await review.locator('.review-method').innerText(),/Rule used[\s\S]+A turn keeps the squares joined/);
 await review.getByText('Picture turning a piece of cardboard',{exact:true}).waitFor();
 await review.locator('.review-final-answer .cbat-shape').waitFor();
 assert.equal(await review.locator('.review-steps').evaluate(el=>getComputedStyle(el).listStyleType),'none');
 await filterReview('skipped',11);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
 if(process.env.GATELABS_REVIEW_SCREENSHOTS){
  await page.evaluate(()=>document.documentElement.classList.add('dark'));
  await review.screenshot({path:path.join(process.env.GATELABS_REVIEW_SCREENSHOTS,'review-mobile.png')});
 }
 await page.getByRole('button',{name:'Back to batteries'}).click();
 await page.clock.install();
 await page.getByRole('button',{name:'Start Spatial Scanning Set 2'}).click();
 await page.getByRole('img',{name:/Street map/}).waitFor();
 await page.clock.fastForward(245_000);
 await page.getByText(/Time is up/).waitFor();
 await review.getByRole('img',{name:'Street map highlighting the shortest route from A to B'}).waitFor();
 await page.getByRole('button',{name:'Back to batteries'}).click();
 await page.getByRole('button',{name:'Start Personality Set 1'}).click();
 await page.locator('[data-cbat-option="0"]').click();
 await page.getByRole('button',{name:'Submit battery'}).click();
 await page.getByText(/1\/8 completed/).waitFor();
 assert.equal(await review.count(),0);
 await page.reload();
 await page.getByText('Set 1 · 1/8 completed').waitFor();
 await page.getByRole('button',{name:'Start Personality Set 1'}).click();
 await page.locator('[data-cbat-option="0"]').click();
 await page.getByRole('button',{name:'Submit battery'}).click();
 await page.getByRole('button',{name:'Back to batteries'}).click();
 const personality=page.locator('.mock-pick').filter({has:page.getByRole('heading',{name:'Personality',exact:true})});
 await personality.getByText('Completed 2 times',{exact:true}).waitFor();
 await personality.getByText('Recent sessions',{exact:true}).click();
 assert.equal(await personality.locator('details li:visible').count(),2);
 assert.match(await personality.locator('details li').first().textContent(),/1\/8 completed/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
 await page.getByRole('link',{name:'Stage 1 · CBT'}).click();
 await page.locator('#prep-rrb').waitFor();
 await page.evaluate(()=>{
   const key='gate_attempts:exam-test-user';
   const rows=JSON.parse(localStorage.getItem(key));
   const prior=rows.find(row=>row.examId==='rrb'&&row.responses.length===100);
   const responses=prior.responses.map(({markedForReview,...question})=>question);
   rows.push({...prior,id:'older-rrb-result',responses});
   localStorage.setItem(key,JSON.stringify(rows));
 });
 await page.goto('http://127.0.0.1:3011/#/mock-test?attempt=older-rrb-result');
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 assert.equal(await review.locator('.review-palette [data-review-marked]').count(),0);
 await page.locator('[data-review-question="30"]').click();
 await review.getByRole('button',{name:'Mark for review',exact:true}).click();
 await review.getByRole('button',{name:'Question 31, Unanswered, marked for review',exact:true}).waitFor();
 await page.reload();
 await review.getByRole('button',{name:'Question 31, Unanswered, marked for review',exact:true}).waitFor();
 await filterReview('marked',1);
 await review.getByRole('button',{name:'Unmark for review',exact:true}).click();
 await review.getByRole('heading',{name:'No questions marked for review'}).waitFor();
 await page.reload();
 await review.getByRole('heading',{name:'Answer review',exact:true}).waitFor();
 assert.equal(await review.locator('.review-palette [data-review-marked]').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS: CBT across all four exams, challenge drills and GATE marking, Station Master CBAT timing and results, Group 2 Mains routes, mobile layout and SBI locks. Firebase is stubbed.');
}finally{await browser.close();await vite.close();}
