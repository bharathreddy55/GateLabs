export const railReadingRevision = 'rail-reading-v1';

export const hasRailwayReadingVariant = paper => paper.full!==false &&
  /^RRB Station Master CBT · Practice model (?:8|11|14|17|20)$/.test(paper.title);

// Original fictional passages. Each quoted clue is copied from its own passage.
const blocks = {
  8: {
    passage: 'At Bellwood Junction, the Station Master kept a record of questions passengers asked during a week of building work. Most were about reaching the temporary entrance. The team had placed a large notice beside that entrance, but by then passengers had already chosen a route. The Station Master moved a second copy to the point where the two paths separated. The next day, fewer people came to the help desk for directions. She kept the notice at the entrance as well, since it confirmed to arriving passengers that they had reached the right place. The two notices carried the same message but helped readers make different decisions.',
    items: [
      ['What is the main idea of the passage?',['The usefulness of a notice depends partly on where readers encounter it.','Large notices make staff assistance unnecessary.','Passengers usually ignore information about building work.','Every notice at a temporary entrance should carry a different message.'],0,'The two notices carried the same message but helped readers make different decisions.','The information stayed the same. Moving a copy to where people chose a path helped them decide where to go.'],
      ['Which observation led the Station Master to focus on directions?',['The entrance had become too crowded.','Most passenger questions concerned the temporary entrance.','The notice could not be read from the entrance.','Construction workers had changed the paths again.'],1,'Most were about reaching the temporary entrance.','The pronoun “Most” refers to the passenger questions she recorded.'],
      ['Where would the same principle suggest placing a sign for an alternative waiting room?',['Inside the waiting room.','On the covered wall nearest the help desk.','Where passengers choose between the two routes.','Only at the station exit.'],2,'where the two paths separated','The reader needs directions before making the choice, just as passengers did on the way to the entrance.'],
      ['What does the final sentence do?',['It introduces a second complaint.','It announces another change to the route.','It questions whether the number of inquiries fell.','It explains why both copies were useful.'],3,'helped readers make different decisions','One notice helped people choose a route. The other confirmed that they had arrived.']
    ]
  },
  11: {
    passage: 'When a late train arrived at Cedar Road, some passengers went straight to the enquiry counter and asked about a connecting service. The first announcement had mentioned the length of the delay. It had said nothing about the connection because the Station Master was still waiting for confirmation. Instead of repeating the same message, he asked the announcer to tell passengers what was known and to say when another update would follow. This did not make the delayed train run any faster. It did give passengers a reason to stay near the information point rather than hurry between platforms in search of an answer.',
    items: [
      ['Why had the first announcement left out the connecting service?',['The announcer thought nobody needed it.','The service had already left.','Its status was still being confirmed.','Passengers could see its status at every platform.'],2,'the Station Master was still waiting for confirmation','The passage gives uncertainty as the reason for the omission.'],
      ['Which statement best expresses the author’s point?',['Giving an update time can reduce confusion even while information is pending.','A connection should only be announced after its passengers leave.','Repeating a message changes the train’s arrival time.','Announcements should include only confirmed train times.'],0,'to tell passengers what was known and to say when another update would follow','Passengers learned what to expect next, even though the connection itself was uncertain.'],
      ['Which response follows the same approach if a platform number is pending?',['Predict a platform and update it later.','Repeat the previous platform number.','Wait silently until the number is known.','Say the number is pending and give a time for the next update.'],3,'to say when another update would follow','State the uncertainty openly and give passengers a clear point at which to expect more information.'],
      ['Why does the author include the sentence about the train running no faster?',['To argue that the announcement increased the delay.','To distinguish improved information from improved punctuality.','To blame staff for repeating announcements.','To show that all passengers missed their connection.'],1,'This did not make the delayed train run any faster.','The next sentence names the actual benefit. The update changed passenger decisions while the delay continued.']
    ]
  },
  14: {
    passage: 'For a month, the cleaning team at Linden Halt logged every overflowing bin. The station’s largest bin appeared in the log most often, so replacing it with a larger one looked like the obvious solution. The Station Master asked when the reports came in. Most followed the arrival of two closely spaced evening trains. On quieter days the same bin rarely filled. The team tested a change to the collection timetable before ordering new equipment. When collection took place immediately before the evening rush, reports dropped. The station kept its original bin and continued to record whether the improvement lasted during holiday travel.',
    items: [
      ['Which fact made a change to the collection timetable worth trying?',['The largest bin was closest to the platform.','Most overflows followed two evening arrivals close together.','A larger bin was already on order.','Reports were equally frequent at every hour.'],1,'Most followed the arrival of two closely spaced evening trains.','The overflows were concentrated around a predictable rush, so the timing of collection could matter.'],
      ['What is the main idea?',['The largest bin should be replaced first.','Passenger numbers remain constant during holidays.','The timing of a recurring problem can suggest a better remedy.','Collecting more reports automatically fixes a problem.'],2,'The team tested a change to the collection timetable before ordering new equipment.','The team used the timing of the reports to decide what to test. The reports fell after a timetable change.'],
      ['Which next step is most consistent with the last sentence?',['Compare reports from the next holiday period with reports from ordinary weeks.','Stop keeping the log once the first improvement is observed.','Replace every bin before the holidays.','Measure only how long the team takes to collect one bin.'],0,'continued to record whether the improvement lasted during holiday travel','The team wanted evidence from a different travel period to see whether the result held up.'],
      ['How is the passage organised?',['An instruction is followed by a list of exceptions.','A successful result is followed by unrelated examples.','A railway rule is compared with a cleaning rule.','An apparent solution is reconsidered after examining the evidence.'],3,'replacing it with a larger one looked like the obvious solution','The initial idea was a larger bin. Checking when the overflows happened led to a different test.']
    ]
  },
  17: {
    passage: 'The outgoing Station Master at Juniper Station handed over a list of work that the next shift would need to continue. An entry about a waiting-room door said that the repair team had visited. The incoming supervisor asked whether this meant the door could be reopened. The list gave no answer. The two staff members rewrote the entry to show three things: the visit had taken place, the door remained closed, and confirmation of reopening was still outstanding. The revised entry was slightly longer, but anyone reading it could see exactly what was known and what still needed attention without calling the previous shift.',
    items: [
      ['What information was missing from the original entry?',['The name of the repair team.','The time at which the team arrived.','The reason the list was handed over.','Whether the visit had cleared the door to reopen.'],3,'whether this meant the door could be reopened','The entry recorded an action but gave no decision about what could happen afterward.'],
      ['What principle does the revised entry illustrate?',['Keep completed actions, current conditions and pending decisions distinct.','Record every repair visit as permission to reopen.','Replace written handovers with calls between shifts.','Use the shortest entry possible for every job.'],0,'the visit had taken place, the door remained closed, and confirmation of reopening was still outstanding','The three clauses distinguish the past action, current state and unresolved decision.'],
      ['Which entry applies that principle to a faulty display?',['“Display checked.”','“Engineer will know.”','“Display inspected. It is still blank. Replacement time is awaiting confirmation.”','“Display should be fine by the next shift.”'],2,'what was known and what still needed attention','This entry gives an action already taken, a present condition and a decision still pending.'],
      ['Why does the author mention that the revised entry was longer?',['To suggest that long handovers are difficult to use.','To highlight that extra detail made the handover more useful.','To show that the original entry was more accurate.','To imply that a phone call would have taken less time.'],1,'The revised entry was slightly longer, but anyone reading it could see exactly what was known','The contrast after “but” shows what the extra words gained for the incoming shift.']
    ]
  },
  20: {
    passage: 'At Rowan Station, the Station Master noticed that complaints about the station clock rose just after a new display was installed. Both displays showed the correct time when staff checked them from directly below. A passenger explained that the smaller numerals on the new display were difficult to read from the benches. Instead of adjusting the clock, the team moved one bench and asked passengers there to read the new display. They also asked passengers at the original benches to try. The difference in responses pointed to viewing distance. It was possible for the equipment to work correctly while still failing some of the people who relied on it.',
    items: [
      ['What did the staff checks directly below the displays establish?',['Both displays showed the correct time from that position.','The old display had been removed.','Every passenger could read the smaller numerals.','The benches were equally far from the displays.'],0,'Both displays showed the correct time when staff checked them from directly below.','The checks established accuracy at one position. The later exercise tested readability at different distances.'],
      ['Why did the team ask people at the original benches to try too?',['To increase the number of complaints in the log.','To establish whether the clock was slowing down.','To compare how readable the display was from different places.','To find out which passengers arrived first.'],2,'The difference in responses pointed to viewing distance.','The two seating positions provided the comparison that linked readability to distance.'],
      ['Which action applies the passage’s lesson to a new platform map?',['Check the map’s spelling only.','Ask passengers to read it from where they normally wait or walk.','Check it from the same spot as the person who installed it.','Use a larger clock to draw attention to it.'],1,'some of the people who relied on it','The lesson is to check whether people can actually use the information from their usual positions.'],
      ['What role does the last sentence play?',['It describes a second fault with the display.','It rules out all explanations involving equipment.','It gives instructions for moving the remaining benches.','It draws a general distinction between working correctly and being usable.'],3,'the equipment to work correctly while still failing some of the people who relied on it','The sentence broadens the point beyond this clock. Technical accuracy and usability are different tests.']
    ]
  }
};

export function railwayReadingVariant(paper) {
  if (!hasRailwayReadingVariant(paper)) return paper;
  const model = Number(paper.title.match(/\d+$/)[0]);
  const {passage,items}=blocks[model];
  const reading=paper.questions.filter(q=>q.topic==='English reading comprehension' && q.passage);
  if (reading.length!==items.length) return paper;
  const replacements=new Map(reading.map((question,index)=>{
    const [prompt,options,key,quote,explanation]=items[index];
    return [question.id,{
      id:`rrb-rail-reading-${model}-${index+1}`, section:question.section, subject:question.subject,
      topic:question.topic, type:'MCQ', marks:1, passage, question:prompt, options,
      correctAnswer:key, explanation, source:'GateLabs original model question · Fictional railway scenario',
      solution:{steps:[{title:'Find the clue',text:'Read this part of the passage.',quote},{title:'Connect it to the answer',text:explanation}]}
    }];
  }));
  return {...paper, revision:railReadingRevision,questions:paper.questions.map(q=>replacements.get(q.id) ?? q)};
}
