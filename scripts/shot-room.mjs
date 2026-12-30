import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => logs.push(`PAGEERROR ${e.message.slice(0, 200)}`));
await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Student · Arjun/ }).click();
await page.getByRole('button', { name: /Enter the universe/ }).click();
await page.waitForURL('**/dashboard', { timeout: 25000 });
await page.goto('http://localhost:3000/multiplayer', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.screenshot({ path: 'qa/multiplayer.png' });
const joinBtn = page.getByRole('button', { name: /Join room|Enter your room/ }).first();
if (await joinBtn.count()) {
  await joinBtn.click();
  await page.waitForURL('**/multiplayer/**', { timeout: 15000 }).catch(() => {});
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'qa/room.png' });
  console.log('ROOM URL', page.url());
} else {
  console.log('NO JOIN BUTTON');
}
console.log('LOGS', logs.length, logs.slice(0, 8));
await browser.close();
