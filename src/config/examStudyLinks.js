const prelimNotes={
  'european-arrival':'colonial-nationalist-andhra',
  'british-consolidation':'colonial-nationalist-andhra',
  'revolt-1857':'colonial-nationalist-andhra',
  'social-religious-reform':'colonial-nationalist-andhra',
  'national-movement':'colonial-nationalist-andhra',
  'post-independence-reorganisation':'andhra-pradesh-reorganisation'
};

export function mainsConnection({note, question}={}) {
  const id=(Object.hasOwn(prelimNotes,note)?prelimNotes[note]:null) ??
    (/^group2-model1-(?:24|25|26|27|28|29)$/.test(question?.id)?'colonial-nationalist-andhra':
      question?.id==='group2-model1-30'?'andhra-state-movement':null);
  if (!id) return null;
  return {href:`#/group2/mains?tab=notes&note=${id}`,label:'Study the related Andhra topic in Mains Paper I'};
}

export const gateNotePractice={
  'cache-mapping':{title:'Cache memory mapping',subject:'Computer Organization & Architecture (COA)',ids:[
    'q_text_adb71d38','q_text_a687638d','q_text_6366df0c','q_text_57bd46d9','q_text_ee3205e8'
  ]},
  'searching-sorting':{title:'Searching and sorting',subject:'Algorithms',ids:[
    'q_text_3df9ae48','q_text_a31d6e2f','q_text_f193731f','q_text_f350d8a5','q_text_18f13ff2'
  ]}
};
