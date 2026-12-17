// 整合版截图与响应式溢出检查（需先启动应用 http://127.0.0.1:8081）
// 运行：node scripts/redesign/shots-integrated.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('E:/code/vibe_coding/程序设计大作业/答辩PPT/node_modules/playwright-chromium');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = process.env.E2E_BASE || 'http://127.0.0.1:8081';
const outDir = path.join(root, 'docs/ui/shots/integrated');
fs.mkdirSync(outDir, { recursive: true });

const viewports = [['1440', 1440, 900], ['1024', 1024, 768], ['768', 768, 1024]];
const adminPages = ['index', 'students', 'teachers', 'classes', 'courses', 'scores', 'personal'];
const overflows = [];
const issues = [];

async function waitServer() {
  for (let i = 0; i < 40; i++) {
    try { const res = await fetch(BASE + '/redesign/login'); if (res.ok) return; } catch (e) { /* retry */ }
    await new Promise(r => setTimeout(r, 400));
  }
  throw new Error('应用未就绪: ' + BASE);
}

async function waitReady(page, name) {
  if (name === 'index') {
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-kpi]');
      return el && el.textContent !== '0' && el.textContent !== '' && !document.querySelector('.skeleton');
    }, null, { timeout: 15000 });
  } else if (name === 'personal') {
    await page.waitForTimeout(400);
  } else {
    await page.waitForFunction(() => {
      const s = document.getElementById('tableSummary');
      const busy = document.querySelector('.panel[aria-busy="true"]');
      const summaryOk = !s || s.textContent.trim().length > 0;
      return summaryOk && !busy && document.querySelectorAll('tbody tr').length > 0 && !document.querySelector('tbody .skeleton-row');
    }, null, { timeout: 15000 });
  }
  await page.waitForTimeout(450);
}

function attach(page, tag) {
  page.on('console', msg => { if (msg.type() === 'error') issues.push(`[${tag}] console: ${msg.text()}`); });
  page.on('pageerror', err => issues.push(`[${tag}] pageerror: ${err.message}`));
}

await waitServer();
const browser = await chromium.launch({ headless: true });

// 登录页（匿名）
for (const [vpName, width, height] of viewports) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'zh-CN' });
  const page = await ctx.newPage();
  attach(page, vpName + '/login');
  await page.goto(BASE + '/redesign/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (over > 1) overflows.push(`${vpName}/login overflow=${over}`);
  await page.screenshot({ path: path.join(outDir, `login-${vpName}.png`), fullPage: true });
  await ctx.close();
}

// 管理员 7 个页面 × 3 档宽度
for (const [vpName, width, height] of viewports) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'zh-CN' });
  const login = await ctx.request.post(BASE + '/api/auth/login', { data: { username: 'admin', password: '123456', type: '1' } });
  if (login.status() !== 200) throw new Error('admin api login failed');
  for (const name of adminPages) {
    const page = await ctx.newPage();
    attach(page, vpName + '/' + name);
    await page.goto(BASE + '/redesign/' + name, { waitUntil: 'domcontentloaded' });
    await waitReady(page, name);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) overflows.push(`${vpName}/${name} overflow=${over}`);
    await page.screenshot({ path: path.join(outDir, `${name}-${vpName}.png`), fullPage: true });
    await page.close();
  }
  await ctx.close();
}

// 学生视图（1440）
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
  const login = await ctx.request.post(BASE + '/api/auth/login', { data: { username: '张三纷', password: '123456', type: '2' } });
  if (login.status() !== 200) throw new Error('student api login failed');
  for (const name of ['index', 'students', 'scores']) {
    const page = await ctx.newPage();
    attach(page, 'student/' + name);
    await page.goto(BASE + '/redesign/' + name, { waitUntil: 'domcontentloaded' });
    await waitReady(page, name);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) overflows.push(`student/${name} overflow=${over}`);
    await page.screenshot({ path: path.join(outDir, `${name}-student-1440.png`), fullPage: true });
    await page.close();
  }
  await ctx.close();
}

await browser.close();
console.log('integrated shots dir:', path.relative(root, outDir), '| count:', fs.readdirSync(outDir).filter(f => f.endsWith('.png')).length);
console.log('page-level overflows:', overflows.length, overflows.slice(0, 6));
console.log('console/page issues:', issues.length, issues.slice(0, 6));
process.exitCode = overflows.length || issues.length ? 1 : 0;
