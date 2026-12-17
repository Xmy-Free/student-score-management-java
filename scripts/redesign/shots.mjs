// 截图 + 响应式溢出检查：node scripts/redesign/shots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('E:/code/vibe_coding/程序设计大作业/答辩PPT/node_modules/playwright-chromium');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const shotDir = path.join(root, 'docs/ui/shots');
fs.mkdirSync(shotDir, { recursive: true });

const BASE = process.env.PREVIEW_BASE || 'http://127.0.0.1:4173';
const pages = [
  ['login', 'login.html'],
  ['index', 'index.html'],
  ['students', 'students.html'],
  ['teachers', 'teachers.html'],
  ['classes', 'classes.html'],
  ['courses', 'courses.html'],
  ['scores', 'scores.html'],
  ['personal', 'personal.html']
];
const viewports = [
  ['1440', 1440, 900],
  ['1024', 1024, 768],
  ['768', 768, 1024]
];

const browser = await chromium.launch({ headless: true });
const results = [];
const consoleIssues = [];

for (const [vpName, width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'zh-CN' });
  for (const [name, file] of pages) {
    const page = await context.newPage();
    page.on('console', msg => { if (msg.type() === 'error') consoleIssues.push(`[${vpName}/${name}] console: ${msg.text()}`); });
    page.on('pageerror', err => consoleIssues.push(`[${vpName}/${name}] pageerror: ${err.message}`));
    await page.goto(`${BASE}/${file}`, { waitUntil: 'load' });
    await page.waitForTimeout(750);
    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const over = doc.scrollWidth - window.innerWidth;
      const bad = [];
      if (over > 1) {
        document.querySelectorAll('body *').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.right > window.innerWidth + 1 && r.width > 0) {
            const style = getComputedStyle(el);
            if (style.position !== 'fixed') bad.push(el.tagName.toLowerCase() + '.' + (el.className && String(el.className).split(' ')[0] || ''));
          }
        });
      }
      return { over, bad: bad.slice(0, 5), title: document.title, h1: (document.querySelector('h1') || {}).textContent || '' };
    });
    await page.screenshot({ path: path.join(shotDir, `${name}-${vpName}.png`), fullPage: true });
    results.push({ vpName, name, over: metrics.over, bad: metrics.bad, title: metrics.title });
    await page.close();
  }
  await context.close();
}

// 390px 手机抽查（登录、工作台、学生列表、成绩列表）
{
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'zh-CN' });
  for (const [name, file] of [['login', 'login.html'], ['index', 'index.html'], ['students', 'students.html'], ['scores', 'scores.html']]) {
    const page = await mctx.newPage();
    page.on('console', msg => { if (msg.type() === 'error') consoleIssues.push(`[390/${name}] console: ${msg.text()}`); });
    page.on('pageerror', err => consoleIssues.push(`[390/${name}] pageerror: ${err.message}`));
    await page.goto(`${BASE}/${file}`, { waitUntil: 'load' });
    await page.waitForTimeout(750);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: path.join(shotDir, `${name}-390.png`), fullPage: true });
    results.push({ vpName: '390', name, over, bad: [] });
    await page.close();
  }
  await mctx.close();
}

// 学生视图截图（1440）
const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const sp = await sctx.newPage();
await sp.goto(`${BASE}/login.html`, { waitUntil: 'load' });
await sp.click('label[for="role-student"]');
await sp.fill('#username', '李思远');
await sp.fill('#password', '123456');
const captcha = (await sp.locator('#captchaBtn text').allTextContents()).join('');
await sp.fill('#code', captcha);
await sp.click('#loginBtn');
await sp.waitForURL('**/index.html');
for (const [name, file] of [['index', 'index.html'], ['students', 'students.html'], ['scores', 'scores.html']]) {
  await sp.goto(`${BASE}/${file}`, { waitUntil: 'load' });
  await sp.waitForTimeout(750);
  await sp.screenshot({ path: path.join(shotDir, `${name}-student-1440.png`), fullPage: true });
}
await sctx.close();

// 交互状态截图：抽屉、确认模态、移动端导航展开
const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const dp = await dctx.newPage();
await dp.goto(`${BASE}/students.html`, { waitUntil: 'load' });
await dp.waitForTimeout(500);
await dp.click('#btnAdd');
await dp.waitForSelector('.drawer.is-open');
await dp.waitForTimeout(350);
await dp.screenshot({ path: path.join(shotDir, 'state-drawer-add-student-1440.png') });
await dp.keyboard.press('Escape');
await dp.waitForSelector('.drawer', { state: 'detached' });
await dp.locator('#studentBody [data-act="delete"]').first().click();
await dp.waitForSelector('.modal.is-open');
await dp.waitForTimeout(300);
await dp.screenshot({ path: path.join(shotDir, 'state-confirm-delete-1440.png') });
await dctx.close();

const mctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const mpx = await mctx.newPage();
await mpx.goto(`${BASE}/index.html`, { waitUntil: 'load' });
await mpx.waitForTimeout(650);
await mpx.click('#navToggle');
await mpx.waitForTimeout(350);
await mpx.screenshot({ path: path.join(shotDir, 'state-nav-open-768.png') });
await mctx.close();

await browser.close();

let badCount = 0;
for (const r of results) {
  if (r.over > 1) badCount++;
  console.log(`${r.vpName.padEnd(5)} ${r.name.padEnd(10)} overflow=${String(r.over).padStart(4)}px  ${r.over > 1 ? 'BAD ' + r.bad.join(',') : 'ok'}`);
}
console.log('--- console issues:', consoleIssues.length);
consoleIssues.forEach(i => console.log(i));
console.log(`--- shots written to docs/ui/shots (${results.length + 6} files incl. student & state shots), page-level overflow count=${badCount}`);
process.exitCode = badCount || consoleIssues.length ? 1 : 0;
