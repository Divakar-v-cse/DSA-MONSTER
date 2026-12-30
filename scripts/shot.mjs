import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://localhost:3000';
mkdirSync('qa', { recursive: true });

const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const logs = [];

async function newPage(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') logs.push(`[console] ${page.url()} :: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${page.url()} :: ${e.message.slice(0, 300)}`));
  return { ctx, page };
}

// Landing (desktop)
{
  const { ctx, page } = await newPage({ width: 1440, height: 960 });
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'qa/landing.png' });
  await page.screenshot({ path: 'qa/landing-full.png', fullPage: true });
  await ctx.close();
}

// Student flow
{
  const { ctx, page } = await newPage({ width: 1440, height: 960 });
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.screenshot({ path: 'qa/login.png' });
  await page.getByRole('button', { name: /Student · Arjun/ }).click();
  await page.getByRole('button', { name: /Enter the universe/ }).click();
  await page.waitForURL('**/dashboard', { timeout: 25000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'qa/dashboard.png' });
  await page.screenshot({ path: 'qa/dashboard-full.png', fullPage: true });

  const routes = [
    ['worlds', '/worlds'],
    ['world', '/worlds/sorting-desert'],
    ['lesson', '/learn/binary-search-on-answers'],
    ['arena', '/arena'],
    ['problem', '/arena/min-eating-speed'],
    ['mentor', '/mentor'],
    ['leaderboard', '/leaderboard'],
    ['multiplayer', '/multiplayer'],
    ['profile', '/profile'],
  ];
  for (const [name, path] of routes) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => logs.push(`[goto] ${path} :: ${e.message}`));
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `qa/${name}.png` });
  }
  await ctx.close();
}

// Admin flow
{
  const { ctx, page } = await newPage({ width: 1440, height: 960 });
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('button', { name: /Admin · Monster HQ/ }).click();
  await page.getByRole('button', { name: /Enter the universe/ }).click();
  await page.waitForURL('**/dashboard', { timeout: 25000 });
  await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: 'qa/admin.png' });
  await ctx.close();
}

// Mobile landing + dashboard
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'qa/mobile-landing.png' });
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('button', { name: /Student · Arjun/ }).click();
  await page.getByRole('button', { name: /Enter the universe/ }).click();
  await page.waitForURL('**/dashboard', { timeout: 25000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'qa/mobile-dashboard.png' });
  await ctx.close();
}

await browser.close();
console.log('LOGS', logs.length);
for (const l of logs.slice(0, 30)) console.log(l);
