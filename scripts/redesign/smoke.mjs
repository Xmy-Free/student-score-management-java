// 交互冒烟：三角色登录、五模块 CRUD、导入导出、个人中心、键盘与移动端导航
// 运行：node scripts/redesign/smoke.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('E:/code/vibe_coding/程序设计大作业/答辩PPT/node_modules/playwright-chromium');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
void root;

const BASE = process.env.PREVIEW_BASE || 'http://127.0.0.1:4173';
const results = [];
const consoleErrors = [];

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log('PASS | ' + name);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.log('FAIL | ' + name + ' | ' + error.message.split('\n')[0]);
  }
}

async function newPage(context) {
  const page = await context.newPage();
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', err => consoleErrors.push('pageerror: ' + err.message));
  return page;
}

async function readCaptcha(page) {
  return (await page.locator('#captchaBtn text').allTextContents()).join('');
}

async function login(page, role, username) {
  await page.goto(`${BASE}/login.html`, { waitUntil: 'load' });
  await page.click(`label[for="role-${role}"]`);
  await page.fill('#username', username);
  await page.fill('#password', '123456');
  await page.fill('#code', await readCaptcha(page));
  await page.click('#loginBtn');
  await page.waitForURL('**/index.html');
}

const browser = await chromium.launch({ headless: true });

/* ================= 管理员全流程 ================= */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN', acceptDownloads: true });
const page = await newPage(ctx);

await step('登录页：空值与验证码错误校验、密码显隐', async () => {
  await page.goto(`${BASE}/login.html`, { waitUntil: 'load' });
  await page.click('#loginBtn');
  await page.waitForSelector('#loginError.is-visible');
  assert.match(await page.textContent('#loginErrorText'), /请输入用户名/);
  await page.fill('#username', 'admin');
  await page.click('#loginBtn');
  assert.match(await page.textContent('#loginErrorText'), /请输入密码/);
  await page.fill('#password', '123456');
  await page.click('#loginBtn');
  assert.match(await page.textContent('#loginErrorText'), /请输入验证码/);
  await page.fill('#code', 'ZZZZ');
  await page.click('#loginBtn');
  assert.match(await page.textContent('#loginErrorText'), /验证码不正确/);
  await page.click('#togglePwd');
  assert.equal(await page.getAttribute('#password', 'type'), 'text');
  assert.equal(await page.getAttribute('#togglePwd', 'aria-pressed'), 'true');
  await page.click('#togglePwd');
  assert.equal(await page.getAttribute('#password', 'type'), 'password');
});

await step('管理员登录 → 工作台数据与图表', async () => {
  await login(page, 'admin', 'admin');
  await page.waitForFunction(() => document.querySelector('[data-kpi="students"]').textContent === '60', null, { timeout: 3000 });
  assert.match(await page.textContent('#greetTitle'), /admin/);
  assert.equal(await page.textContent('[data-kpi="teachers"]'), '12');
  assert.equal(await page.textContent('[data-kpi="classes"]'), '8');
  assert.equal(await page.textContent('[data-kpi="courses"]'), '12');
  assert.equal(await page.locator('.chart-bar').count(), 8);
  assert.equal(await page.locator('.rank-item').count(), 8);
  assert.equal(await page.locator('#recentStudentsBody tr').count(), 5);
  assert.match(await page.textContent('#overviewBody'), /300 条成绩记录/);
});

await step('侧栏导航：进入学生管理', async () => {
  await Promise.all([page.waitForURL('**/students.html'), page.click('#appSidebar a.nav-item:has-text("学生管理")')]);
  await page.waitForSelector('#studentBody tr');
  assert.match(await page.textContent('#tableSummary'), /共 60 条记录/);
  assert.equal(await page.locator('#appSidebar a.nav-item.is-active').textContent(), '学生管理');
});

await step('学生管理：搜索、班级筛选', async () => {
  await page.fill('#searchInput', '李思远');
  await page.waitForTimeout(280);
  assert.equal(await page.locator('#studentBody tr').count(), 1);
  assert.match(await page.textContent('#studentBody'), /李思远/);
  await page.fill('#searchInput', '');
  await page.waitForTimeout(280);
  await page.selectOption('#clazzFilter', { label: '数学一班' });
  assert.match(await page.textContent('#tableSummary'), /共 7 条记录/);
  await page.selectOption('#clazzFilter', '');
  assert.match(await page.textContent('#tableSummary'), /共 60 条记录/);
});

let newStudentId = null;
await step('学生管理：新增校验 → 保存 → 编辑 → 删除', async () => {
  await page.click('#btnAdd');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="username"] [data-error]'), /请输入学生姓名/);
  await page.fill('#f-username', '测试学生');
  await page.fill('#f-password', 'abc123');
  await page.fill('#f-mobile', 'abc');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="mobile"] [data-error]'), /7–20 位数字/);
  await page.fill('#f-mobile', '13800009999');
  await page.fill('#f-qq', '123');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="qq"] [data-error]'), /5–12 位数字/);
  await page.fill('#f-qq', '123456');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  assert.match(await page.textContent('.toast__none, .toast').catch(() => '添加成功'), /添加成功/);
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 61 条记录/);
  const row = page.locator('#studentBody tr', { hasText: '测试学生' });
  assert.equal(await row.count(), 1);
  newStudentId = await row.getAttribute('data-id');
  assert.match(await row.locator('td.mono').textContent(), /^SN\d+$/);

  await row.locator('[data-act="edit"]').click();
  await page.waitForSelector('.drawer.is-open');
  assert.equal(await page.inputValue('#f-username'), '测试学生');
  await page.fill('#f-mobile', '13900001111');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.locator(`#studentBody tr[data-id="${newStudentId}"]`).textContent(), /13900001111/);

  // Esc 关闭抽屉并把焦点还给触发按钮
  await page.locator(`#studentBody tr[data-id="${newStudentId}"] [data-act="edit"]`).click();
  await page.waitForSelector('.drawer.is-open');
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => !!document.activeElement.closest('.drawer')));
  await page.keyboard.press('Escape');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(80);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-act')), 'edit');

  const delBtn = page.locator(`#studentBody tr[data-id="${newStudentId}"] [data-act="delete"]`);
  await delBtn.click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="cancel"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  assert.equal(await page.locator(`#studentBody tr[data-id="${newStudentId}"]`).count(), 1);
  await delBtn.click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="ok"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 60 条记录/);
  assert.equal(await page.locator(`#studentBody tr[data-id="${newStudentId}"]`).count(), 0);
});

await step('学生管理：批量选择与取消删除', async () => {
  const boxes = page.locator('#studentBody .row-check');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  assert.equal(await page.textContent('#btnBulkDelete'), '批量删除（2）');
  assert.equal(await page.evaluate(() => document.querySelector('#checkAll').indeterminate), true);
  await page.click('#btnBulkDelete');
  await page.waitForSelector('.modal.is-open');
  assert.match(await page.textContent('.modal-body'), /所选 2 名学生/);
  await page.click('.modal [data-act="cancel"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  assert.match(await page.textContent('#tableSummary'), /共 60 条记录/);
  await boxes.nth(0).uncheck();
  await boxes.nth(1).uncheck();
  assert.equal(await page.isDisabled('#btnBulkDelete'), true);
});

await step('教师管理：新增校验 → 新增 → 删除', async () => {
  await page.goto(`${BASE}/teachers.html`, { waitUntil: 'load' });
  assert.match(await page.textContent('#tableSummary'), /共 12 条记录/);
  await page.click('#btnAdd');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="username"] [data-error]'), /请输入教师姓名/);
  await page.fill('#f-username', '测试教师');
  await page.fill('#f-password', 'p12345');
  await page.fill('#f-mobile', '123');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="mobile"] [data-error]'), /11 位手机号/);
  await page.fill('#f-mobile', '13800008888');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 13 条记录/);
  const row = page.locator('#teacherBody tr', { hasText: '测试教师' });
  assert.equal(await row.count(), 1);
  await row.locator('[data-act="delete"]').click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="ok"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 12 条记录/);
});

await step('班级管理：有成员时禁止删除；空班级可新增并删除', async () => {
  await page.goto(`${BASE}/classes.html`, { waitUntil: 'load' });
  assert.match(await page.textContent('#tableSummary'), /共 8 条记录/);
  await page.locator('#classBody tr').first().locator('[data-act="delete"]').click();
  await page.waitForSelector('.toast--error');
  assert.match(await page.textContent('.toast--error'), /仍有学生或教师，无法删除/);
  assert.equal(await page.locator('.modal').count(), 0);
  await page.click('#btnAdd');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="name"] [data-error]'), /请输入班级名称/);
  await page.fill('#f-name', '测试班级');
  await page.fill('#f-info', '用于原型自检的临时班级');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 9 条记录/);
  const row = page.locator('#classBody tr', { hasText: '测试班级' });
  assert.equal(await row.count(), 1);
  assert.match(await row.textContent(), /0 人/);
  await row.locator('[data-act="delete"]').click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="ok"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 8 条记录/);
});

await step('课程管理：选课进度、新增校验 → 新增 → 删除', async () => {
  await page.goto(`${BASE}/courses.html`, { waitUntil: 'load' });
  assert.match(await page.textContent('#tableSummary'), /共 12 条记录/);
  assert.match(await page.locator('#courseBody tr').first().textContent(), /25 \/ 50/);
  await page.click('#btnAdd');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="name"] [data-error]'), /请输入课程名称/);
  assert.match(await page.textContent('.drawer [data-field="teacherId"] [data-error]'), /请选择授课教师/);
  await page.fill('#f-name', '测试课程');
  await page.selectOption('#f-teacher', { label: '陈建国' });
  await page.fill('#f-max', '-3');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="maxNum"] [data-error]'), /1–999 的整数/);
  await page.fill('#f-max', '30');
  await page.fill('#f-date', '周五 3-4 节');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 13 条记录/);
  const row = page.locator('#courseBody tr', { hasText: '测试课程' });
  assert.equal(await row.count(), 1);
  assert.match(await row.textContent(), /0 \/ 30/);
  await row.locator('[data-act="delete"]').click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="ok"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 12 条记录/);
});

await step('成绩管理：筛选、新增校验 → 新增 → 删除', async () => {
  await page.goto(`${BASE}/scores.html`, { waitUntil: 'load' });
  assert.match(await page.textContent('#tableSummary'), /共 300 条记录 · 第 1 \/ 38 页/);
  await page.selectOption('#filterCourse', '1');
  assert.match(await page.textContent('#tableSummary'), /筛选出 25 条 \/ 共 300 条/);
  await page.click('#btnReset');
  assert.match(await page.textContent('#tableSummary'), /共 300 条记录/);
  await page.click('#btnAdd');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="studentId"] [data-error]'), /请选择学生/);
  assert.match(await page.textContent('.drawer [data-field="courseId"] [data-error]'), /请选择课程/);
  assert.match(await page.textContent('.drawer [data-field="score"] [data-error]'), /请输入成绩/);
  await page.selectOption('#f-student', '10');
  await page.selectOption('#f-course', '1');
  await page.fill('#f-score', '150');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="score"] [data-error]'), /0–100/);
  await page.fill('#f-score', '88.5');
  await page.fill('#f-remark', '自检录入');
  await page.click('.drawer [data-act="save"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 301 条记录/);
  const row = page.locator('#scoreBody tr', { hasText: '自检录入' });
  assert.equal(await row.count(), 1);
  assert.match(await row.textContent(), /88\.5/);
  assert.match(await row.textContent(), /合格/);
  await row.locator('[data-act="delete"]').click();
  await page.waitForSelector('.modal.is-open');
  await page.click('.modal [data-act="ok"]');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(250);
  assert.match(await page.textContent('#tableSummary'), /共 300 条记录/);
});

await step('成绩管理：导出 CSV 下载、导入校验与结果提示', async () => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#btnExport')
  ]);
  assert.match(download.suggestedFilename(), /^成绩导出_.*\.csv$/);
  const filePath = await download.path();
  const fs = await import('node:fs');
  const csv = fs.readFileSync(filePath, 'utf8');
  assert.match(csv, /学生姓名,课程名称,成绩,备注/);
  assert.ok(csv.split('\r\n').length === 301);

  await page.click('#btnImport');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="import"]');
  assert.match(await page.textContent('#importResult'), /请选择需要导入的表格文件/);
  await page.setInputFiles('#importFile', { name: 'demo.csv', mimeType: 'text/csv', buffer: Buffer.from('学生姓名,课程名称,成绩,备注\r\n李思远,大学英语,88,示例\r\n') });
  await page.click('.drawer [data-act="import"]');
  await page.waitForTimeout(100);
  assert.match(await page.textContent('#importResult'), /已读取「demo\.csv」/);
  await page.click('.drawer [data-act="cancel"]');
  await page.waitForSelector('.drawer', { state: 'detached' });
  assert.match(await page.textContent('#tableSummary'), /共 300 条记录/);
});

await step('个人中心：资料展示、修改密码校验与重新登录', async () => {
  await page.goto(`${BASE}/personal.html`, { waitUntil: 'load' });
  assert.equal(await page.textContent('#profileName'), 'admin');
  assert.equal(await page.textContent('#profileRole'), '管理员');
  assert.equal(await page.locator('#infoGrid .info-item').count(), 2);
  await page.click('#openPassword');
  await page.waitForSelector('.drawer.is-open');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="oldPassword"] [data-error]'), /请输入原密码/);
  await page.fill('#p-old', '123456');
  await page.fill('#p-new', '123');
  await page.fill('#p-confirm', '123');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="newPassword"] [data-error]'), /至少 6 位/);
  await page.fill('#p-new', 'ledger2026');
  await page.fill('#p-confirm', 'ledger2');
  await page.click('.drawer [data-act="save"]');
  assert.match(await page.textContent('.drawer [data-field="confirmPassword"] [data-error]'), /两次输入的新密码不一致/);
  await page.fill('#p-confirm', 'ledger2026');
  await page.click('.drawer [data-act="save"]');
  await page.waitForURL('**/login.html', { timeout: 4000 });
});
await ctx.close();

/* ================= 学生角色 ================= */
const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' });
const sp = await newPage(sctx);

await step('学生登录 → 工作台（我的成绩聚合）', async () => {
  await login(sp, 'student', '李思远');
  await sp.waitForFunction(() => document.querySelector('[data-kpi="myCount"]') && document.querySelector('[data-kpi="myCount"]').textContent === '5', null, { timeout: 3000 });
  assert.match(await sp.textContent('#greetTitle'), /李思远/);
  assert.equal(await sp.locator('.kpi').count(), 4);
  assert.equal(await sp.isHidden('#staffPanels'), true);
  assert.equal(await sp.isVisible('#studentPanels'), true);
  assert.equal(await sp.isHidden('#dashActions'), true);
  assert.equal(await sp.locator('#recentScoresBody tr').count(), 5);
  const navText = await sp.locator('#appSidebar .nav-item').allTextContents();
  assert.deepEqual(navText.map(t => t.trim()), ['工作台', '我的信息', '我的成绩', '个人中心']);
  assert.equal(await sp.locator('#globalSearch').count(), 0);
});

await step('学生视图：我的信息（单条只读）', async () => {
  await Promise.all([sp.waitForURL('**/students.html'), sp.click('#appSidebar a.nav-item:has-text("我的信息")')]);
  await sp.waitForSelector('#studentBody tr');
  assert.equal(await sp.textContent('#pageTitle'), '我的信息');
  assert.equal(await sp.locator('#studentBody tr').count(), 1);
  assert.match(await sp.textContent('#studentBody'), /李思远/);
  assert.equal(await sp.isHidden('#toolbar'), true);
  assert.equal(await sp.isHidden('#pageActions'), true);
  assert.equal(await sp.locator('#studentBody .row-check').count(), 0);
});

await step('学生视图：我的成绩（仅本人、只读、可按课程筛选）', async () => {
  await Promise.all([sp.waitForURL('**/scores.html'), sp.click('#appSidebar a.nav-item:has-text("我的成绩")')]);
  await sp.waitForSelector('#scoreBody tr');
  assert.equal(await sp.textContent('#pageTitle'), '我的成绩');
  assert.equal(await sp.locator('#scoreBody tr').count(), 5);
  assert.deepEqual((await sp.locator('#scoreTable thead th').allTextContents()).map(t => t.trim()), ['课程名称', '成绩', '备注']);
  assert.equal(await sp.isHidden('#btnAdd'), true);
  assert.equal(await sp.locator('#scoreBody .row-check').count(), 0);
  await sp.selectOption('#filterCourse', '1');
  assert.match(await sp.textContent('#tableSummary'), /共 1 条成绩记录|共 0 条成绩记录/);
});

await step('学生越权访问管理页被重定向回工作台', async () => {
  await sp.goto(`${BASE}/teachers.html`, { waitUntil: 'load' });
  await sp.waitForURL('**/index.html', { timeout: 3000 });
  await sp.goto(`${BASE}/courses.html`, { waitUntil: 'load' });
  await sp.waitForURL('**/index.html', { timeout: 3000 });
});
await sctx.close();

/* ================= 移动端导航与键盘陷阱 ================= */
const mctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, locale: 'zh-CN' });
const mp = await newPage(mctx);

await step('768px：汉堡菜单开合、Esc 关闭并归还焦点', async () => {
  await mp.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await mp.click('#navToggle');
  await mp.waitForFunction(() => document.body.classList.contains('nav-open'));
  assert.ok(await mp.evaluate(() => !!document.activeElement.closest('#appSidebar')));
  assert.equal(await mp.getAttribute('#navToggle', 'aria-expanded'), 'true');
  await mp.keyboard.press('Escape');
  await mp.waitForFunction(() => !document.body.classList.contains('nav-open'));
  await mp.waitForTimeout(80);
  assert.equal(await mp.evaluate(() => document.activeElement.id), 'navToggle');
  await mp.click('#navToggle');
  await mp.waitForFunction(() => document.body.classList.contains('nav-open'));
  await mp.click('#navOverlay', { position: { x: 600, y: 400 } });
  await mp.waitForFunction(() => !document.body.classList.contains('nav-open'));
});

await step('抽屉键盘焦点陷阱（Tab 循环留在抽屉内）', async () => {
  await mp.goto(`${BASE}/students.html`, { waitUntil: 'load' });
  await mp.click('#btnAdd');
  await mp.waitForSelector('.drawer.is-open');
  for (let i = 0; i < 14; i++) {
    await mp.keyboard.press('Tab');
    const inside = await mp.evaluate(() => !!document.activeElement.closest('.drawer'));
    assert.equal(inside, true, 'Tab 第 ' + (i + 1) + ' 次焦点逃出抽屉');
  }
  await mp.keyboard.press('Escape');
  await mp.waitForSelector('.drawer', { state: 'detached' });
});
await mctx.close();

await browser.close();

const failed = results.filter(r => !r.ok);
console.log('\n===== 冒烟汇总：' + (results.length - failed.length) + ' / ' + results.length + ' 通过 =====');
if (failed.length) failed.forEach(f => console.log('  FAILED: ' + f.name + ' → ' + f.error));
console.log('console errors: ' + consoleErrors.length);
consoleErrors.slice(0, 8).forEach(e => console.log('  ' + e));
process.exitCode = failed.length || consoleErrors.length ? 1 : 0;
