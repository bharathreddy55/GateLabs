import { icon } from '../config/navigation.js';
import { escapeHtml } from '../utils/examEngine.js';
import { readStored } from '../utils/safeStorage.js';

export const shortNotes = {
  title: 'Choose a subject',
  children: [
    {
      title: 'Basic Science and Mathematics',
      prompt: 'Choose a subject.',
      children: [
        {
          title: 'Maths',
          prompt: 'Choose a topic.',
          children: [
            {
              title: 'Number System',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 1 · Number System', notionId: '42ba289da24f81c0a551dbb70ecd7841' },
                { title: 'Lesson 2 · Number System – Advanced Question Models', notionId: '42ba289da24f81f7983be5db851c7132' },
                { title: 'Lesson 3 · Number System – Prime Factorisation and Factors', notionId: '42ba289da24f818bb3ace72d665faabe' },
                { title: 'Lesson 4 · Number System – Consecutive Integers & Divisibility Patterns', notionId: '42ba289da24f818899d0d24ddb7a4eb0' },
                { title: 'Lesson 5 · Number System – Fractions, Decimals & BODMAS', notionId: '42ba289da24f81c784adca9ca0338b17' },
                { title: 'Lesson 6 · Number System – Advanced Models & Complete Chapter Revision', notionId: '42ba289da24f81ed9a09f584dda3b1fd' },
              ],
            },
            {
              title: 'Ratios & Proportions',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 7 · Ratio and Proportion – Complete Foundation to Advanced', notionId: '42ba289da24f810c8737e5a2a229faed' },
                { title: 'Lesson 8 · Advanced Ratio and Proportion', notionId: '42ba289da24f8101bf5cfdca3feab9db' },
              ],
            },
            {
              title: 'Averages',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 9 · Averages – Basic to Advanced', notionId: '42ba289da24f811b8f61e2b566d1b885' },
              ],
            },
            {
              title: 'Percentages',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 10 · Percentages – Basic to Advanced', notionId: '42ba289da24f8137898df50c64e93ca7' },
              ],
            },
            {
              title: 'Profit, Loss & Discounts',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 11 · Profit and Loss – Basic to Advanced', notionId: '42ca289da24f8141aa93cc5d91c0c269' },
                { title: 'Lesson 12 · Discounts and Marked Price – Basic to Advanced', notionId: '42ca289da24f817faeacef6c3acc9802' },
              ],
            },
            {
              title: 'Simple & Compound Interest',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 13 · Simple Interest and Compound Interest', notionId: '42ca289da24f815ea4a9f5f75f8a4ab2' },
              ],
            },
            {
              title: 'Time and Work',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 14 · Time and Work – Basic to Advanced', notionId: '42ca289da24f81f0996ed40264f4a294' },
              ],
            },
            {
              title: 'Speed and Distance',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 15 · Speed, Time and Distance – Basic to Advanced', notionId: '42ca289da24f8136af64f21698ab0fe0' },
              ],
            },
            {
              title: 'Algebra',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 16 · Algebra and Linear Equations – Basic to Advanced', notionId: '42ca289da24f81438359e41530787edd' },
                { title: 'Lesson 17 · Arithmetic Progressions (AP) – Basic to Advanced', notionId: '42ca289da24f81c7a03ad1faa0652db0' },
              ],
            },
            {
              title: 'LCM & HCF',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 1 · Number System', notionId: '42ba289da24f81c0a551dbb70ecd7841' },
                { title: 'Lesson 23 · Number System, Arithmetic & Mixed Revision', notionId: '42ca289da24f814f8fecd392c1db761b' },
              ],
            },
            {
              title: 'Geometry & Trigonometry',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 19 · Geometry – Basic Concepts, Lines, Angles and Shapes', notionId: '42ca289da24f8159a7fbd465b106a9e2' },
                { title: 'Lesson 21 · Trigonometry – Basic to Advanced', notionId: '42ca289da24f816a9ae5ea1a4e3682b7' },
              ],
            },
            {
              title: 'Area and Volume',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 20 · Mensuration – 2D and 3D Shapes', notionId: '42ca289da24f81ea9b7bc9810f2a4337' },
              ],
            },
            {
              title: 'Basic Probability & Statistics',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 22 · Statistics and Probability – Basic to Advanced', notionId: '42ca289da24f814db5c8e5bc7f7173c3' },
              ],
            },
            {
              title: 'Revision and Mock Tests',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 23 · Number System, Arithmetic & Mixed Revision', notionId: '42ca289da24f814f8fecd392c1db761b' },
                { title: 'Lesson 24 · Advanced Mixed Practice & Exam-Level Problem Solving', notionId: '42ca289da24f81f78709cd6f877af783' },
                { title: 'Lesson 54 · Complete Mathematics Mock Test – RRB Station Master', notionId: '42da289da24f8189a761f2ad1d57c58f' },
                { title: 'Lesson 55 · Full RRB Station Master Mathematics + Physics Mock Test', notionId: '42da289da24f818d8aead6771ca12d32' },
              ],
            },
          ],
        },
        {
          title: 'Science',
          prompt: 'Choose a topic.',
          children: [
            {
              title: 'Units & Measurements',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 25 · Units, Measurements, Mass, Weight and Density', notionId: '42ca289da24f81d3b948c888775200df' },
              ],
            },
            {
              title: 'Mass, Weight & Density',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 25 · Units, Measurements, Mass, Weight and Density', notionId: '42ca289da24f81d3b948c888775200df' },
              ],
            },
            {
              title: 'Work, Power & Energy',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 26 · Work – Definition, Formula, SI Unit and Numerical Problems', notionId: '42ca289da24f81f1a710db126c484fad' },
                { title: 'Lesson 27 · Power – Rate of Doing Work, SI Unit, Horsepower and Numericals', notionId: '42ca289da24f81efbcabd04d9cb348ea' },
                { title: 'Lesson 28 · Energy – Forms, Transformation and Conservation', notionId: '42ca289da24f8109befcf41521017cf5' },
                { title: 'Lesson 49 · Work, Power, Energy and Motion – RRB Exam Practice Test', notionId: '42da289da24f8186bf81de76400919fc' },
              ],
            },
            {
              title: 'Kinetic Energy',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 29 · Kinetic Energy and Potential Energy – Advanced Numericals and Applications', notionId: '42ca289da24f813aa6d3f37e09e7a7e3' },
              ],
            },
            {
              title: 'Friction',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 30 · Friction – Types, Causes, Advantages and Disadvantages', notionId: '42ca289da24f81d0b50bcf9e72873c1d' },
              ],
            },
            {
              title: 'Speed, Velocity & Relative Velocity',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 31 · Speed, Velocity and Acceleration', notionId: '42ca289da24f8124ba8bcc1d02f434c6' },
                { title: 'Lesson 32 · Distance, Displacement and Motion Graphs – Advanced Practice', notionId: '42ca289da24f8186addcc9f9e8ae7d36' },
                { title: 'Lesson 33 · Relative Speed and Relative Velocity', notionId: '42ca289da24f817cac2ce04f72f91730' },
                { title: 'Lesson 49 · Work, Power, Energy and Motion – RRB Exam Practice Test', notionId: '42da289da24f8186bf81de76400919fc' },
              ],
            },
            {
              title: 'Heat and Temperature',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 34 · Heat and Temperature – Basic Concepts', notionId: '42ca289da24f812c8cd4fb13cd1ae4b4' },
                { title: 'Lesson 35 · Temperature Scales and Conversions', notionId: '42ca289da24f8178953de1efa60f4408' },
                { title: 'Lesson 36 · Heat Transfer – Conduction, Convection and Radiation', notionId: '42ca289da24f810aaeacd53432875f2a' },
                { title: 'Lesson 37 · Effects of Heat and Thermal Expansion', notionId: '42ca289da24f81729d02fc659f62c3ec' },
                { title: 'Lesson 50 · Heat and Temperature – RRB Exam Practice Test', notionId: '42da289da24f8150b8a0c13405abc8af' },
              ],
            },
            {
              title: 'Basic Electricity',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 38 · Electric Charge and Electric Current', notionId: '42ca289da24f8196bb9ef1f09980cf12' },
                { title: 'Lesson 39 · Voltage, Resistance and Conductors', notionId: '42ca289da24f8165b434e0d86d7e3868' },
                { title: "Lesson 40 · Ohm's Law and Numerical Problems", notionId: '42da289da24f810bab60da2a500b0155' },
                { title: 'Lesson 41 · Series and Parallel Electrical Circuits', notionId: '42da289da24f81e490d5fcb1db3feb30' },
                { title: 'Lesson 42 · Electrical Power and Electrical Energy', notionId: '42da289da24f81828425ec9408ae8cc3' },
                { title: 'Lesson 43 · Electrical Safety, Fuses, Earthing and Short Circuits', notionId: '42da289da24f81bba5fad093ca2c2171' },
                { title: 'Lesson 51 · Electricity – Topic-wise RRB Exam Practice Test', notionId: '42da289da24f81a8b795d66fe891f9c6' },
              ],
            },
            {
              title: 'Levers & Simple Machines',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 44 · Simple Machines – Introduction, Types and Mechanical Principles', notionId: '42da289da24f81409983ef6e15c79383' },
                { title: 'Lesson 45 · Levers and Their Three Classes', notionId: '42da289da24f814e8832d6c8f5da4d4d' },
                { title: 'Lesson 46 · Mechanical Advantage, Velocity Ratio and Efficiency', notionId: '42da289da24f8157be70eab1541a79b7' },
                { title: 'Lesson 47 · Pulleys, Inclined Planes and Wheel & Axle', notionId: '42da289da24f8167a655c25f5c187231' },
                { title: 'Lesson 52 · Simple Machines – Topic-wise RRB Exam Practice Test', notionId: '42da289da24f815199bbcd578d0b904a' },
              ],
            },
            {
              title: 'Revision and Mock Tests',
              prompt: 'Choose a lesson.',
              children: [
                { title: 'Lesson 48 · Complete Physics Formula Revision', notionId: '42da289da24f81eab722cd99003840d3' },
                { title: 'Lesson 53 · Complete General Science Mock Test – Physics', notionId: '42da289da24f8111bfa3cfe1e8304783' },
                { title: 'Lesson 55 · Full RRB Station Master Mathematics + Physics Mock Test', notionId: '42da289da24f818d8aead6771ca12d32' },
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Data Analysis and Interpretation',
      prompt: 'Choose a module.',
      children: [
        {
          title: 'Module 1 · Tabular Data Interpretation',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Data Analysis', notionId: '42aa289da24f81d8ab20c914eafd0300' },
            { title: 'Lesson 2 · Advanced Tabular Data Interpretation', notionId: '42aa289da24f8164b852cf7639fe2661' },
          ],
        },
        {
          title: 'Module 2 · Bar and Line Graphs',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Bar Graph Interpretation', notionId: '42aa289da24f81a5842ce6a32e3ce006' },
            { title: 'Lesson 2 · Multiple Bar Graph Interpretation', notionId: '42aa289da24f8122aed9f20404bc70b0' },
            { title: 'Lesson 3 · Stacked Bar Graph Interpretation', notionId: '42aa289da24f81a88588d3277624fdda' },
            { title: 'Lesson 4 · Percentage Bar Graph Interpretation', notionId: '42aa289da24f810cbd26d5bc2fb525af' },
            { title: 'Lesson 5 · Line Graph Interpretation', notionId: '42aa289da24f81ee90fecc7c63758133' },
          ],
        },
        {
          title: 'Module 3 · Pie Charts',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Pie Chart Interpretation', notionId: '42ba289da24f81848c70f4433f984734' },
          ],
        },
        {
          title: 'Module 4 · Mixed Data Interpretation',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Caselet DI', notionId: '42ba289da24f8132ab2ee8fdb632e16f' },
            { title: 'Lesson 2 · Combined Charts', notionId: '42ba289da24f81d6bd4fd0ba410b8afb' },
            { title: 'Lesson 3 · Advanced Mixed DI & Complex Caselets', notionId: '42ba289da24f812f9954e204fb06417e' },
          ],
        },
        {
          title: 'Module 5 · Statistical Distributions',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Understanding Statistical Distributions', notionId: '42ba289da24f8191b850f87c057e7433' },
            { title: 'Lesson 2 · Mean of Grouped Frequency Distributions', notionId: '42ba289da24f81829033d7815ebc2319' },
            { title: 'Lesson 3 · Median of Grouped Frequency Distributions', notionId: '42ba289da24f8118967ac05e8e28cf9a' },
            { title: 'Lesson 4 · Mode of Grouped Frequency Distributions', notionId: '42ba289da24f813bad67f88d431b343d' },
            { title: 'Lesson 5 · Missing Frequency Problems and Combined Applications', notionId: '42ba289da24f8180966afe5b73aae0c3' },
            { title: 'Lesson 6 · Histograms, Frequency Polygons and Ogives', notionId: '42ba289da24f814db0d5d8eea1704ffa' },
            { title: 'Lesson 7 · Exam-Level Mixed Statistical DI Practice', notionId: '42ba289da24f81219775d74ca74d2c92' },
          ],
        },
        {
          title: 'Module 6 · Scatter Plots',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Understanding Scatter Plots', notionId: '42ba289da24f81589e82f08ef23c469d' },
            { title: 'Lesson 2 · Advanced Correlation Interpretation', notionId: '42ba289da24f81e8b4a7d552edf3b35a' },
            { title: 'Lesson 3 · Scatter Plot Calculations and Data-Based Questions', notionId: '42ba289da24f81c499bfddd3dee78772' },
            { title: 'Lesson 4 · Exam-Level Scatter Plot Data Interpretation', notionId: '42ba289da24f811681ebf8a1332438c8' },
            { title: 'Lesson 5 · Full-Length Scatter Plot Assessment', notionId: '42ba289da24f81a494c9f1b2555be839' },
          ],
        },
        {
          title: 'Module 7 · Advanced Data Interpretation',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 2 · Missing Data in Complex Tables', notionId: '42ca289da24f8131ac69ed9c63a751f7' },
            { title: 'Lesson 3 · Missing Data Using Multiple Conditions', notionId: '42ca289da24f81a9ab76e4c9fab50cf4' },
            { title: 'Lesson 4 · Advanced Missing Data Caselets', notionId: '42ca289da24f81da82ede36c6d199e42' },
            { title: 'Lesson 5 · Missing Data – Advanced Exam Mock Test', notionId: '42ca289da24f81d99ac9f3bdff1cb81b' },
          ],
        },
        {
          title: 'Module 8 · Data Sufficiency and Analytical Interpretation',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Introduction to Data Sufficiency', notionId: '42ca289da24f818196ced334a96790f9' },
            { title: 'Lesson 2 · Numbers, Ratios, Percentages and Averages', notionId: '42ca289da24f816aa674c0be44d00bb2' },
            { title: 'Lesson 3 · Equations, Ages, Speed, Time and Work', notionId: '42ca289da24f810a8a0bc342afec6a51' },
            { title: 'Lesson 4 · Logical Traps, Inequalities and Number Properties', notionId: '42ca289da24f81918e69da9b59c109c5' },
            { title: 'Lesson 5 · Full-Length Data Sufficiency Mock Test', notionId: '42ca289da24f811aad89d8ba3762eaf7' },
          ],
        },
        {
          title: 'Module 9 · Advanced Data Interpretation',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 1 · Data Comparison and Quantity Comparison', notionId: '42ca289da24f81b9bf4bd91e597b4be9' },
            { title: 'Lesson 2 · Advanced Comparison of Tables, Bar Graphs and Pie Charts', notionId: '42ca289da24f81668aeedea92fb7d699' },
            { title: 'Lesson 3 · Advanced Percentage Change and Comparative Data Interpretation', notionId: '42ca289da24f81409efdcecb3374af15' },
            { title: 'Lesson 4 · Advanced Ratio, Proportion and Comparative Data Interpretation', notionId: '42ca289da24f8182a3a9d493fd1eceb4' },
            { title: 'Lesson 5 · Advanced Average-Based Comparative Data Interpretation', notionId: '42ca289da24f8187bbcffaee6f45c6e9' },
            { title: 'Lesson 6 · Advanced Mixed DI Caselets and Multi-Step Calculations', notionId: '42ca289da24f815b8b2ac82795988c0e' },
            { title: 'Lesson 7 · Full-Length Advanced Mixed Data Interpretation Mock Test', notionId: '42ca289da24f81a59cedd7aa3d88a8d6' },
          ],
        },
      ],
    },
    {
      title: 'Logical Capability',
      prompt: 'Choose a topic.',
      children: [
        {
          title: '1. Binary Logic',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 01 – BINARY LOGIC', notionId: '42ca289da24f8170bdb2f5dd1812239b' },
          ],
        },
        {
          title: '2. Syllogisms',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 02 – SYLLOGISMS', notionId: '42ca289da24f814fad01e72de15ae904' },
          ],
        },
        {
          title: '3. Clocks and Calendars',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 03 – CLOCKS (Part A)', notionId: '42ca289da24f81e6af1be1dbe4f6b868' },
            { title: 'LESSON 03 – CALENDARS (Part B)', notionId: '42ca289da24f8111a3e6eea3ae4f4620' },
          ],
        },
        {
          title: '4. Assumptions',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 04 – ASSUMPTIONS', notionId: '42ca289da24f816b8af1fb43244a9b59' },
          ],
        },
        {
          title: '5. Blood Relations',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 05 – BLOOD RELATIONS', notionId: '42ca289da24f81fa96b3eef106082da2' },
          ],
        },
        {
          title: '6. Family Trees',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 06 – FAMILY TREES', notionId: '42ca289da24f81bfbda0f9109ed3fd59' },
          ],
        },
        {
          title: '7. Logic Puzzles',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 07 – LOGIC PUZZLES', notionId: '42ca289da24f81a4b842ffbc3096f06f' },
          ],
        },
        {
          title: 'English Reading Comprehension',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'Lesson 08 – English Reading Comprehension: Main Idea and Central Theme', notionId: '42ca289da24f8183b885e9dd876f9ee3' },
            { title: 'Lesson 09 – Supporting Details, Facts and Inferences', notionId: '42ca289da24f8169ba75d4344289b592' },
            { title: "Lesson 10 – Author's Purpose, Tone and Attitude", notionId: '42da289da24f819882cbed76b328c197' },
            { title: 'Lesson 11 – Passage Organisation and Structure', notionId: '42da289da24f81d0a6d9d8c2b46ca2a5' },
            { title: 'Lesson 12 – Applying Ideas from Passages', notionId: '42da289da24f81db9f36d75a4b562971' },
            { title: 'Lesson 13 – Mixed Reading Comprehension Practice', notionId: '42da289da24f8103ae07f36fa3c13889' },
            { title: 'Lesson 14 – Full Reading Comprehension Mock Test', notionId: '42da289da24f81278a8efa22e05dcab0' },
          ],
        },
        {
          title: 'Sectional Test Series',
          prompt: 'Choose a test.',
          children: [
            { title: 'Lesson 15 – Logical Reasoning Sectional Mock Test 01', notionId: '42da289da24f818585a1cf76851a34f4' },
          ],
        },
      ],
    },
    {
      title: 'Mental Reasoning',
      prompt: 'Choose a topic.',
      children: [
        {
          title: '1. Analogy',
          prompt: 'Choose a lesson.',
          children: [
            { title: 'LESSON 01 – ANALOGY', notionId: '42da289da24f81ad829ac53574503339' },
            { title: 'Mental Reasoning – Lesson 02: Word Analogy', notionId: '42da289da24f8113bff7c2be99a2f6a5' },
            { title: 'Mental Reasoning – Lesson 03: Number Analogy', notionId: '42da289da24f81ab9fe2c3fa80dd35ff' },
            { title: 'Mental Reasoning – Lesson 04: Advanced Number Analogy', notionId: '42da289da24f81eaa8c6cf885c0f3ff3' },
            { title: 'Mental Reasoning – Lesson 05: Alphabet Analogy', notionId: '42da289da24f81ada441f6e4a71ac664' },
            { title: 'Mental Reasoning – Lesson 06: Mixed Letter-Number Analogy', notionId: '42da289da24f81f5a99cd71124364acd' },
            { title: 'Mental Reasoning – Lesson 07: General Knowledge & Conceptual Analogy', notionId: '42da289da24f817aa906e63a99625c3c' },
            { title: 'Mental Reasoning – Lesson 08: Figure Analogy (Non-Verbal Reasoning)', notionId: '42da289da24f812ca22ddbd3987ae2de' },
            { title: 'Mental Reasoning – Lesson 09: Advanced & Tricky Analogy', notionId: '42da289da24f812284dafc6aac066c03' },
            { title: 'Mental Reasoning – Lesson 10: Complete Analogy Mock Test', notionId: '42da289da24f81669aa8e6a83a1724c3' },
          ],
        },
      ],
    },
  ],
};

export const stationMasterShortNotes = `
  <section class="rrb-short-notes" aria-label="Short notes">
    <button type="button" class="ui-button short-notes-trigger" data-short-notes-open
      aria-haspopup="dialog" aria-controls="rrb-short-notes-dialog">
      <span class="short-notes-emblem" aria-hidden="true">${icon('book')}</span>
      <span>Short notes</span>${icon('arrow')}
    </button>
    <dialog class="short-notes-dialog" id="rrb-short-notes-dialog" aria-labelledby="rrb-short-notes-title">
      <header class="short-notes-header">
        <h2 id="rrb-short-notes-title">Short notes</h2>
        <form method="dialog"><button class="ui-button" type="submit">Close</button></form>
      </header>
      <div data-short-notes-content></div>
    </dialog>
  </section>`;

function lessonIds(node) {
  return new Set(node.notionId ? [node.notionId] : node.children?.flatMap(child => [...lessonIds(child)]));
}

export function shortNotesProgress(node, completed) {
  const ids = lessonIds(node);
  const done = [...ids].filter(id => completed.has(id)).length;
  return { done, total: ids.size, percent: ids.size ? Math.round(done / ids.size * 100) : 0 };
}

function progressMarkup(node, completed, id = '') {
  const { done, total, percent } = shortNotesProgress(node, completed);
  return `<div class="short-notes-coverage" ${id ? `id="${id}"` : ''}>
    ${total ? `<span class="progress-ring short-notes-ring" style="--ring-progress:${100 * done / total}%"><strong>${percent}%</strong></span>
      <span>${done} of ${total} complete</span>` : '<span>No published lessons</span>'}
  </div>`;
}

export function bindStationMasterShortNotes(root, progressKey) {
  const trigger = root.querySelector('[data-short-notes-open]');
  const dialog = root.querySelector('#rrb-short-notes-dialog');
  const content = dialog.querySelector('[data-short-notes-content]');
  const trail = [shortNotes];
  let completed = new Set();

  function render(focusHeading = true) {
    const current = trail.at(-1);
    const parents = trail.slice(1, -1);
    const options = current.children ?? [];
    const rows = options.map((option, index) => {
      const { title, notionId } = option;
      const label = `<strong>${escapeHtml(title)}</strong>`;
      const progressId = `short-notes-coverage-${index}`;
      return notionId
        ? `<div class="short-notes-lesson"><a class="short-notes-choice" href="https://app.notion.com/p/${notionId}" target="_blank" rel="noopener">
            ${label}<span class="short-notes-link-label">Open in Notion ↗</span>
          </a><label class="short-notes-complete"><input type="checkbox" data-lesson-complete="${notionId}" ${completed.has(notionId) ? 'checked' : ''}
            aria-label="Mark ${escapeHtml(title)} complete"><span>Done</span></label></div>`
        : `<div class="short-notes-branch"><button type="button" class="short-notes-choice" data-short-notes-choice="${index}" aria-describedby="${progressId}">
            ${label}${icon('arrow')}
          </button>${progressMarkup(option, completed, progressId)}</div>`;
    }).join('');

    content.innerHTML = `
      ${trail.length > 1 ? '<button class="ui-button short-notes-back" type="button" data-short-notes-back>← Back</button>' : ''}
      ${parents.length ? `<p class="short-notes-path">${parents.map(({ title }) => escapeHtml(title)).join(' › ')}</p>` : ''}
      <h3 tabindex="-1">${escapeHtml(current.title)}</h3>
      ${current.prompt ? `<p>${escapeHtml(current.prompt)}</p>` : ''}
      ${trail.length > 1 ? progressMarkup(current, completed) : '<p class="muted">Mark lessons done to track your progress through the published notes. Saved on this device for your account.</p>'}
      <p class="short-notes-save-status" role="status" hidden></p>
      ${rows ? `<div class="short-notes-choices">${rows}</div>` : '<p>No short notes are available for this subject yet.</p>'}`;

    if (focusHeading && dialog.open) content.querySelector('h3').focus();
  }

  trigger.addEventListener('click', () => {
    completed = new Set(readStored(progressKey));
    trail.length = 1;
    render();
    dialog.showModal();
    content.querySelector('h3').focus();
  });
  content.addEventListener('change', event => {
    const input = event.target;
    const id = input.dataset.lessonComplete;
    if (!id) return;
    const updated = new Set(readStored(progressKey));
    if (input.checked) updated.add(id);
    else updated.delete(id);
    try {
      localStorage.setItem(progressKey, JSON.stringify([...updated]));
    } catch {
      input.checked = completed.has(id);
      const status = content.querySelector('.short-notes-save-status');
      status.hidden = false;
      status.textContent = 'Could not save lesson progress on this device.';
      return;
    }
    completed = updated;
    render(false);
    content.querySelector(`[data-lesson-complete="${id}"]`).focus({ preventScroll: true });
  });
  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-short-notes-back')) {
      trail.pop();
    } else if (button?.hasAttribute('data-short-notes-choice')) {
      trail.push(trail.at(-1).children[Number(button.dataset.shortNotesChoice)]);
    } else {
      return;
    }
    render();
  });
  dialog.addEventListener('close', () => trigger.focus());
}
