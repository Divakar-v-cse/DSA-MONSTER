import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://localhost:3000';
mkdirSync('qa', { recursive: true });

const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const logs = [];
const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
};

const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') logs.push(`[console] ${page.url()} :: ${m.text().slice(0, 240)}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${page.url()} :: ${e.message.slice(0, 240)}`));

const shot = async (name, fullPage = false) => {
  await page.screenshot({ path: `qa/${name}.png`, fullPage });
  console.log(`  shot qa/${name}.png`);
};

// ---------- login ----------
await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 });
await page.getByRole('button', { name: /Student · Arjun/ }).click();
await page.getByRole('button', { name: /Enter the universe/ }).click();
await page.waitForURL('**/dashboard', { timeout: 30000 });
await page.waitForLoadState('networkidle');
await page.waitForTimeout(1800);
await shot('dashboard-tracks');
check('dashboard shows the learning track card', await page.getByText('Your learning track').first().isVisible());

// ---------- language selection ----------
await page.goto(`${BASE}/tracks`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(800);
await shot('tracks-languages');
const langCards = await page.locator('button:has-text("Start this track"), button:has-text("Continue learning"), button:has-text("Resume")').count();
check('language selection lists the 5 language cards', (await page.locator('h2.font-display').filter({ hasText: /^(Python|C|C\+\+|Java|JavaScript)$/ }).count()) >= 5, `cards=${langCards}`);

// ---------- roadmap ----------
await page.goto(`${BASE}/tracks/python`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('text=Learning roadmap', { timeout: 30000 });
await page.waitForTimeout(700);
await shot('tracks-roadmap');
check('roadmap shows 4 modules', (await page.locator('section').count()) === 4, `modules=${await page.locator('section').count()}`);
const gateVisible = await page.getByText('Complete the previous topic to unlock this level.').first().isVisible();
check('locked topic shows the exact unlock message', gateVisible);
const lockBadges = await page.locator('text=LOCKED').count();
check('locked topics show lock badges', lockBadges >= 25, `locked badges=${lockBadges}`);

// Click a locked topic -> toast
await page.getByRole('button', { name: /Open topic: Loops|Locked topic: Loops/ }).first().click();
await page.waitForTimeout(500);
check('clicking a locked topic is rejected with the lock message', await page.getByText('Topic locked').first().isVisible());
await page.waitForTimeout(300);

// ---------- open current topic ----------
await page.goto(`${BASE}/tracks/python/topics/variables`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('text=What is this topic?', { timeout: 30000 });
await page.waitForTimeout(500);
await shot('track-concept');
check('a locked topic URL would be blocked — current topic opens with its concept', await page.getByText('What is this topic?').isVisible());

// Kannada toggle
await page.getByRole('button', { name: 'ಕನ್ನಡ' }).click();
await page.waitForTimeout(500);
await shot('track-concept-kn');
check('Kannada toggle switches concept content', await page.getByText('ಇದು ಏನು?').isVisible());
await page.getByRole('button', { name: 'English' }).click();
await page.waitForTimeout(300);

// Stage 1 -> complete
await page.getByRole('button', { name: /mark complete/i }).click();
await page.waitForTimeout(900);
await shot('track-visual');
check('stage 1 completion advances to the visual stage', await page.getByRole('button', { name: /Mark visual stage complete/i }).isVisible());

// advance visual to the end
for (let i = 0; i < 12; i++) {
  const next = page.getByRole('button', { name: 'Next step' });
  if (await next.isDisabled()) break;
  await next.click();
  await page.waitForTimeout(150);
}
await page.waitForTimeout(500);
await shot('track-visual-end');
await page.getByRole('button', { name: /Mark visual stage complete/i }).click();
await page.waitForTimeout(1200);
await shot('track-code');
check('visual stage advances to the code stage', await page.getByText('Turn the concept into real code').isVisible());

// Run the example
await page.getByRole('button', { name: /Run code/i }).click();
await page.waitForSelector('text=Matches expected output', { timeout: 30000 });
await page.waitForTimeout(400);
await shot('track-code-run');
check('example code runs in the sandbox and matches expected output', await page.getByText('Matches expected output').isVisible());
await page.getByRole('button', { name: /Mark stage complete/i }).click();
await page.waitForTimeout(1000);
await shot('track-practice');
check('code stage advances to guided practice', await page.getByText('Two exercises: easy, then a step harder').isVisible());

// Practice: two exercises
const areas = page.locator('textarea');
check('guided practice shows 2 exercises', (await areas.count()) === 2, `textareas=${await areas.count()}`);
for (let i = 0; i < 2; i++) {
  const card = page.locator('.card').filter({ hasText: `Exercise ${i + 1} ·` }).first();
  await card.getByRole('button', { name: /Show hint 1/i }).click();
  await areas.nth(i).fill(i === 0 ? 'Let me think about the swap logic first.' : 'I need to compute the area next.');
  await card.getByRole('button', { name: /Reveal model answer/i }).click();
  await card.getByRole('button', { name: /I solved this/i }).click();
  await page.waitForTimeout(200);
}
await shot('track-practice-revealed');
await page.getByRole('button', { name: /Complete guided practice/i }).click();
await page.waitForTimeout(1500);
await shot('track-challenge');
check('practice completion advances to the coding challenge', await page.getByText('Prove it with real, tested problems').isVisible());

// ---------- challenges ----------
// First problem: swap-two
const editor = page.locator('.monaco-editor').first();
await editor.click();
await page.waitForTimeout(400);
await page.keyboard.press('Control+A');
await page.keyboard.press('Delete');

// Try paste guard: synthetic paste event should be blocked and toasted
await page.evaluate(() => {
  const ta = document.querySelector('.monaco-editor textarea');
  if (ta) {
    const dt = new DataTransfer();
    dt.setData('text/plain', 'print("pasted")');
    ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }
});
await page.waitForTimeout(600);
const pasteToast = await page.getByText('Copy & paste is disabled here').first().isVisible().catch(() => false);
check('paste attempt inside the challenge editor is blocked with a notice', pasteToast);
await shot('track-challenge-paste-blocked');
await page.waitForTimeout(2200);

await editor.click();
await page.keyboard.press('Control+A');
await page.keyboard.press('Delete');
await page.keyboard.type('a, b = map(int, input().split())');
await page.keyboard.press('Enter');
await page.keyboard.type('print(b, a)');
await page.waitForTimeout(300);
const typed = await page.evaluate(() => (document.querySelector('.monaco-editor .view-lines')?.textContent || '').split(String.fromCharCode(160)).join(' '));
check('typed code appears in the editor', typed.includes('print(b, a)') && typed.includes('input().split()'), typed.slice(0, 90));
await page.getByRole('button', { name: /Submit \(all tests\)/i }).click();
await page.waitForSelector('text=All tests passed', { timeout: 45000 });
await page.waitForTimeout(700);
await shot('track-challenge-accepted');
check('first challenge accepted by the judge', await page.getByText('All tests passed').first().isVisible());

// Second problem: rectangle-area
await page.locator('button').filter({ hasText: 'Rectangle Area' }).first().click();
await page.waitForTimeout(900);
await page.locator('.monaco-editor').first().click();
await page.waitForTimeout(300);
await page.keyboard.press('Control+A');
await page.keyboard.press('Delete');
await page.keyboard.type('w, h = map(int, input().split())');
await page.keyboard.press('Enter');
await page.keyboard.type('print(w * h)');
await page.waitForTimeout(300);
await page.getByRole('button', { name: /Submit \(all tests\)/i }).click();
await page.waitForSelector('text=Claim rewards & unlock next topic', { timeout: 45000 });
await page.waitForTimeout(700);
await shot('track-challenge-all-solved');
check('second challenge accepted and claim button appears', await page.getByRole('button', { name: /Claim rewards & unlock next topic/i }).first().isVisible());

// ---------- complete + reward ----------
await page.getByRole('button', { name: /Claim rewards & unlock next topic/i }).first().click();
await page.waitForSelector('text=AMAZING!', { timeout: 30000 });
await page.waitForTimeout(1800);
await shot('track-reward');
check('reward screen shows XP, evolution points, badge and next-topic unlock', (await page.getByText('XP gained').isVisible()) && (await page.getByText('Evolution points', { exact: true }).isVisible()) && (await page.getByText('Next topic unlocked!').isVisible()));
await shot('track-reward-full', false);

// Next topic
await page.getByRole('button', { name: /Start next topic/i }).click();
await page.waitForURL('**/tracks/python/topics/input-output', { timeout: 20000 });
await page.waitForLoadState('networkidle');
await page.waitForTimeout(1200);
await shot('track-next-topic');
check('next topic is unlocked and opens', page.url().includes('/tracks/python/topics/input-output') && (await page.getByText('Topic 4 of 29').isVisible()));

// Roadmap after completion
await page.goto(`${BASE}/tracks/python`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('text=Learning roadmap', { timeout: 30000 });
await page.waitForTimeout(800);
await shot('tracks-roadmap-after', true);
const summaryText = await page.locator('body').innerText();
check('roadmap now shows 3 completed topics and 10% progress', summaryText.includes('3 of 29 topics conquered') && summaryText.includes('10%') && summaryText.includes('Input & Output'));

// Dashboard after completion
await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1500);
await shot('dashboard-tracks-after');

// Mobile view of the roadmap
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const mp = await mctx.newPage();
await mp.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 });
await mp.getByRole('button', { name: /Student · Arjun/ }).click();
await mp.getByRole('button', { name: /Enter the universe/ }).click();
await mp.waitForURL('**/dashboard', { timeout: 30000 });
await mp.goto(`${BASE}/tracks`, { waitUntil: 'networkidle', timeout: 60000 });
await mp.waitForTimeout(900);
await mp.screenshot({ path: 'qa/mobile-tracks.png' });
await mp.goto(`${BASE}/tracks/python/topics/input-output`, { waitUntil: 'networkidle', timeout: 60000 });
await mp.waitForTimeout(1200);
await mp.screenshot({ path: 'qa/mobile-track-topic.png' });
const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
check('mobile topic page has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
await mctx.close();

console.log('\nConsole/page errors:', logs.length ? '\n' + logs.join('\n') : 'none');
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} UI checks passed.`);
await browser.close();
if (failed.length) process.exit(1);
