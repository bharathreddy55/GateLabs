# GateLabs

[![Verify GateLabs](https://github.com/bharathreddy55/GateLabs/actions/workflows/ci.yml/badge.svg)](https://github.com/bharathreddy55/GateLabs/actions/workflows/ci.yml)

[**Open sample results**](https://gatelabs-taupe.vercel.app/#/demo) · [Run locally](#development) · [Testing](#verification) · [Configuration](docs/ai-proxy-configuration.md)

GateLabs helps candidates decide what to revise after a timed practice paper. Each attempt links the score to individual answers, explanations and topics.

Supported exams include GATE CS & IT, APPSC Group 2 Prelims and Mains, RRB Station Master CBT and CBAT, and SBI Clerk Prelims.

Choose an exam to find its pattern, official source links, syllabus checklist, target countdown, practice papers and progress. Each runner uses the configured exam's marking rules. Full papers and section practice are distinguished. GATE study questions support MCQ, MSQ and numeric answers.

Results support review links, wrong/unanswered/bookmarked filters, missed-question revision and explicit device/cloud save status. Personal study notes and uploaded questions are account-scoped device data. Back up personal material regularly. AI is optional and requires a configured provider; generated explanations require checking.

## Try GateLabs without an account

Open the demo while signed out, or select **Try the guest demo** on the landing page. The workspace starts with three sample Station Master attempts and some syllabus progress. Select **Open sample result** to explore the charts and worked answers, or run a timed mock from any exam’s preparation page. Guest progress stays in your browser. The study assistant, study planner and backup, and personal study notes are available with an account.

### Screenshots

![Guest workspace with sample results and exam preparation options](public/demo/workspace.png)

| Timed mock | Answer review |
| --- | --- |
| ![Full-screen CBT room with a timer, answers, and a question palette](public/demo/mock-room.png) | ![Answer review with the selected option, correct answer, and worked solution](public/demo/answer-review.png) |

### Short walkthroughs

- [Start and navigate a timed mock](public/demo/timed-mock.webm). Open a Station Master practice paper, choose an answer, mark it for review, and submit.
- [Explore a sample result](public/demo/sample-result.webm). Open a completed attempt, inspect the results, and see how an incorrect answer is explained.

Both walkthroughs have English captions in the app’s landing-page player.

## How an attempt becomes a result

```mermaid
flowchart TD
  A["Choose exam and paper"] --> B["Timed exam runner"]
  B --> C["Apply marking rules"]
  C --> D["Save attempt"]
  D --> E["Guest browser storage"]
  D --> F["Account history and sync status"]
  E --> G["Review answers and topic trends"]
  F --> G
```

The application uses JavaScript, Vite, Tailwind CSS, Chart.js and Firebase. See the [exam engine](src/utils/examEngine.js), [attempt repository](src/utils/attemptRepository.js), [guest fixtures](src/utils/guestDemo.js) and [Firestore rules](firestore.rules).

## Development

Use Node.js 24.12 or newer and npm:

```sh
npm ci
npm run dev
npm test
npm run build
```

## Verification

Install Chromium after `npm ci`. Build first because the guest test serves the compiled app.

```sh
npx playwright install chromium
npm run build
node tests/guestDemo.browser.mjs
npm run test:browser:all
npm run test:rules
```

The guest test checks the seeded attempts, answer review, mock submission and storage isolation. The separate Firestore emulator job uses Java 21. See the [CI workflow](.github/workflows/ci.yml) for Linux browser dependencies.

**Edition regression** · Run `npm run test:workspace` to compare an original saved attempt (model 14), an existing reading revision (model 11) and a fresh paper (model 17). The test waits for the exam route before reading the selected paper. See [edition selection](src/utils/railwayPaperEdition.js) and [the browser test](tests/workspace.browser.mjs).

[Run 52699740686](https://github.com/bharathreddy55/GateLabs/actions/runs/52699740686) passed the guest flow and Firestore checks. The workspace check showed four railway items in the current edition but expected an older revision. Use the workflow badge for the latest full result.

## Deployment

Publish the Vite output in `dist/` at the site root. Check `/#/demo` in a new browser profile and open a sample result. For hosted AI, deploy [the optional endpoint](api/gemini.js) separately from static assets and configure [server variables](docs/ai-proxy-configuration.md). Guest practice requires no model credentials.

## Content and operations

- [Question bank publishing](docs/question-bank-publishing.md)
- [Content corrections and provenance](docs/content-corrections.md)
- [Protected AI proxy configuration](docs/ai-proxy-configuration.md)
- [QA review](docs/qa-review-2026-11-17.md)
- [QA remediation and remaining release checks](docs/qa-resolution-2026-11-18.md)

Model papers and memory-based reconstructions are labelled. Validation checks structure and marking rules; educational accuracy, current notification rules and syllabus coverage require independent review. User target dates are not official schedules.
