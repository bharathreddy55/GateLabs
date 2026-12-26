import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, launchOptions } from './browserRuntime.mjs';
import { guestUser } from '../src/utils/guestDemo.js';

const origin = 'http://127.0.0.1:3011';
const capture = process.env.GATELABS_CAPTURE_DEMO === '1';
const media = path.resolve('public/demo');
const viewport = { width: 1440, height: 1000 };
const contentTypes = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.woff2': 'font/woff2', '.md': 'text/plain', '.webm': 'video/webm', '.vtt': 'text/vtt',
};
const attemptKey = `gate_attempts:${guestUser.uid}`;
const personalKey = 'gate_attempts:existing-user';
const browser = await chromium.launch(launchOptions);

async function openPage() {
  const context = await browser.newContext({
    viewport,
    ...(capture && { recordVideo: { dir: media, size: viewport } }),
  });
  const remote = [];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      remote.push(url.hostname);
      return route.abort();
    }
    const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).slice(1);
    for (const directory of ['dist', 'public']) {
      const root = path.resolve(directory);
      const file = path.resolve(root, relative);
      if (!file.startsWith(root + path.sep)) continue;
      const body = await fs.readFile(file).catch(() => null);
      if (body) return route.fulfill({ contentType: contentTypes[path.extname(file)] || 'application/octet-stream', body });
    }
    return route.fulfill({ status: 404 });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  return { context, page, errors, remote };
}

async function hold(page, ms) {
  if (capture) await page.waitForTimeout(ms);
}

async function saveRecording(context, page, name) {
  const video = page.video();
  await context.close();
  if (!video) return;
  await fs.copyFile(await video.path(), path.join(media, name));
  await video.delete();
}

try {
  if (capture) await fs.mkdir(media, { recursive: true });
  const result = await openPage();
  const { page } = result;
  await page.addInitScript(key => localStorage.setItem(key, 'account-data-sentinel'), personalKey);
  await page.goto(origin);
  if (!capture) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('heading', { name: 'GateLabs walkthroughs' }).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const durations = await page.locator('video').evaluateAll(videos => Promise.all(videos.map(video => new Promise((resolve, reject) => {
      video.addEventListener('loadedmetadata', () => resolve(video.duration), { once: true });
      video.addEventListener('error', () => reject(new Error('Walkthrough failed to load')), { once: true });
      video.load();
    }))));
    assert.ok(durations.length === 2 && durations.every(duration => duration >= 8 && duration <= 35));
    await page.setViewportSize(viewport);
  }
  await page.getByRole('link', { name: 'Try the guest demo' }).click();
  await page.getByRole('heading', { name: 'Explore GateLabs' }).waitFor();
  await page.getByRole('link', { name: 'Open sample result' }).waitFor();
  assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).length, attemptKey), 3);
  assert.equal(await page.getByRole('button', { name: 'AI settings' }).count(), 0);
  assert.equal(await page.getByRole('link', { name: 'Study assistant' }).count(), 0);
  if (capture) await page.screenshot({ path: path.join(media, 'workspace.png'), animations: 'disabled' });
  await hold(page, 3000);
  await page.getByRole('link', { name: 'Open sample result' }).click();
  await page.getByRole('heading', { name: 'Exam complete' }).waitFor();
  await page.getByRole('heading', { name: 'Result breakdown' }).waitFor();
  await hold(page, 3500);
  await page.getByRole('button', { name: 'Review answers', exact: true }).click();
  await page.locator('[data-review-question="1"]').click();
  await page.locator('.review-solution').waitFor();
  await page.locator('.review-card').scrollIntoViewIfNeeded();
  if (capture) await page.screenshot({ path: path.join(media, 'answer-review.png'), animations: 'disabled' });
  await hold(page, 5200);
  assert.deepEqual(result.errors, []);
  assert.ok(!result.remote.some(host => /firestore|identitytoolkit|securetoken/i.test(host)));
  assert.equal(await page.evaluate(key => localStorage.getItem(key), personalKey), 'account-data-sentinel');
  await saveRecording(result.context, page, 'sample-result.webm');

  const mock = await openPage();
  const mockPage = mock.page;
  await mockPage.goto(origin + '/#/demo');
  await mockPage.getByRole('heading', { name: 'Explore GateLabs' }).waitFor();
  await mockPage.locator('.sidebar-nav').getByRole('link', { name: 'Station Master', exact: true }).click();
  await mockPage.getByRole('tab', { name: 'Mock tests' }).click();
  const start = mockPage.getByRole('button', { name: 'Start full mock' }).first();
  await start.scrollIntoViewIfNeeded();
  await hold(mockPage, 3500);
  await start.click();
  await mockPage.getByRole('button', { name: 'Begin test', exact: true }).waitFor();
  await hold(mockPage, 3000);
  await mockPage.getByRole('button', { name: 'Begin test', exact: true }).click();
  await mockPage.locator('[data-exam-session]').waitFor();
  assert.equal(await mockPage.locator('#sidebar-container').isHidden(), true);
  assert.equal(await mockPage.locator('.demo-mode-notice').isHidden(), true);
  if (capture) await mockPage.screenshot({ path: path.join(media, 'mock-room.png'), animations: 'disabled' });
  await hold(mockPage, 3400);
  await mockPage.locator('input[data-answer]').first().check();
  await mockPage.getByRole('button', { name: 'Mark for review', exact: true }).click();
  await hold(mockPage, 2500);
  await mockPage.getByRole('button', { name: 'Submit test', exact: true }).click();
  await mockPage.getByRole('heading', { name: 'Exam complete' }).waitFor();
  await mockPage.waitForFunction(key => JSON.parse(localStorage.getItem(key)).length === 4, attemptKey);
  await hold(mockPage, 3000);
  if (capture) await saveRecording(mock.context, mockPage, 'timed-mock.webm');
  else {
    await mockPage.goto(origin + '/#/assistant');
    await mockPage.getByRole('heading', { name: 'Explore GateLabs' }).waitFor();
    await mockPage.reload();
    await mockPage.getByRole('heading', { name: 'Explore GateLabs' }).waitFor();
    await mockPage.locator('#exit-demo-btn').click();
    await mockPage.getByRole('link', { name: 'Try the guest demo' }).waitFor();
    assert.equal(await mockPage.evaluate(() => sessionStorage.getItem('gatelabs-guest-active')), null);
    assert.equal(await mockPage.evaluate(key => JSON.parse(localStorage.getItem(key)).length, attemptKey), 4);
  }
  assert.deepEqual(mock.errors, []);
  assert.ok(!mock.remote.some(host => /firestore|identitytoolkit|securetoken/i.test(host)));
  console.log('PASS: guest entry, sample results, answer review, timed mock submission, isolated storage and no cloud account requests');
} finally {
  await browser.close();
}
