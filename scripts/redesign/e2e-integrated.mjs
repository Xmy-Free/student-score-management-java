// 整合版端到端验证（需先启动应用 http://127.0.0.1:8081，并通过 SPRING_DATASOURCE_URL 指向可用 MySQL 库）
// 运行：node scripts/redesign/e2e-integrated.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('E:/code/vibe_coding/程序设计大作业/答辩PPT/node_modules/playwright-chromium');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = process.env.E2E_BASE || 'http://127.0.0.1:8081';
const runtimeDir = process.env.E2E_RUNTIME || 'E:/code/vibe_coding/.runtime/redesign-e2e';
fs.mkdirSync(runtimeDir, { recursive: true });

const suffix = String(Date.now()).slice(-6);
const names = {
  student: 'E2E学生' + suffix,
  teacher: 'E2E教师' + suffix,
  clazz: 'E2E班级' + suffix,
  course: 'E2E课程' + suffix,
  scoreStudent: 'E2E成绩生' + suffix,
  pwdTeacher: 'E2E改密师' + suffix
};

const results = [];
const consoleErrors = [];
const created = { studentIds: [], teacherIds: [], clazzIds: [], courseIds: [] };

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log('PASS | ' + name);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.log('FAIL | ' + name + ' | ' + String(error.message).split('\n')[0]);
    if (process.env.E2E_DEBUG) console.log(String(error.stack || '').split('\n').slice(0, 5).join('\n'));
  }
}

async function waitServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(BASE + '/redesign/login');
      if (res.ok) return;
    } catch (error) { /* retry */ }
    await new Promise(r => setTimeout(r, 400));
  }
  throw new Error('应用未就绪：' + BASE);
}

async function api(ctx, method, url, data) {
  const options = { method };
  if (data !== undefined) options.data = data;
  const res = await ctx.request.fetch(BASE + url, options);
  let body = null;
  if (res.status() !== 204) {
    try { body = await res.json(); } catch (error) { body = null; }
  }
  return { status: res.status(), body };
}

async function loginCtx(browser, role, username, password, viewport) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 1440, height: 900 }, locale: 'zh-CN', acceptDownloads: true });
  const res = await ctx.request.post(BASE + '/api/auth/login', { data: { username, password, type: role } });
  if (res.status() !== 200) throw new Error('API 登录失败: ' + username + ' -> ' + res.status());
  return ctx;
}

function newPage(ctx) {
  return ctx.newPage().then(page => {
    page.on('console', msg => {
      if (msg.type() !== 'error') return;
      // 负向用例会主动触发 400/403/409，浏览器会记录资源加载失败，不计入脚本错误
      if (/Failed to load resource: the server responded with a status of (400|403|409)/.test(msg.text())) return;
      consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => consoleErrors.push('pageerror: ' + err.message));
    return page;
  });
}

async function clearToasts(page) {
  await page.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
}

async function waitToast(page, type, pattern, timeout = 8000) {
  await page.waitForFunction(({ type, src }) => {
    return Array.from(document.querySelectorAll('.toast--' + type)).some(t => new RegExp(src).test(t.textContent || ''));
  }, { type, src: pattern.source }, { timeout });
}

async function waitSummary(page, pattern, timeout = 8000) {
  await page.waitForFunction((src) => {
    const el = document.getElementById('tableSummary');
    return el && new RegExp(src).test(el.textContent || '');
  }, pattern.source, { timeout });
}

async function waitDrawerClosed(page) {
  await page.waitForSelector('.drawer', { state: 'detached', timeout: 8000 });
}

const browser = await chromium.launch({ headless: true });
let adminCtx = null;

async function forceCleanup() {
  if (!adminCtx) return;
  try {
    for (const [key, url] of [['courseIds', '/api/courses'], ['clazzIds', '/api/classes'], ['studentIds', '/api/students'], ['teacherIds', '/api/teachers']]) {
      for (const id of created[key]) await api(adminCtx, 'DELETE', url + '/' + id);
    }
    const queries = [
      ['/api/students', names.student, 'studentIds'],
      ['/api/students', names.scoreStudent, 'studentIds'],
      ['/api/teachers', names.teacher, 'teacherIds'],
      ['/api/teachers', names.pwdTeacher, 'teacherIds'],
      ['/api/classes', names.clazz, 'clazzIds'],
      ['/api/courses', names.course, 'courseIds']
    ];
    for (const [url, keyword, bucket] of queries) {
      const res = await api(adminCtx, 'GET', url + '?page=1&size=50&name=' + encodeURIComponent(keyword));
      const records = (res.body && res.body.data && res.body.data.records) || [];
      for (const rec of records) {
        if (String(rec.username || rec.name || '').indexOf(keyword) !== -1) {
          await api(adminCtx, 'DELETE', url + '/' + rec.id);
        }
      }
    }
  } catch (error) { /* 清理尽力而为 */ }
}

try {
  await waitServer();

  /* ================= 0. 登录页与匿名访问 ================= */
  await step('登录页：匿名访问、真实验证码、错误提示、已登录跳转', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' });
    const page = await newPage(ctx);
    const res = await page.goto(BASE + '/redesign/students', { waitUntil: 'domcontentloaded' });
    assert.ok(res.status() === 200);
    assert.ok(page.url().endsWith('/redesign/login'), '未登录应跳到 /redesign/login，实际: ' + page.url());
    assert.ok(!page.url().includes('jsessionid'), 'URL 不应包含 jsessionid');
    assert.ok((await page.locator('.ledger-row-name').count()) >= 1, '登录页摘录卡应有真实课程');
    const stats = await page.locator('.ledger-stat-value').allTextContents();
    assert.ok(stats.every(v => v.trim() !== '—'), '真实聚合数值不应为占位符: ' + stats.join(','));
    await page.waitForFunction(() => { const img = document.getElementById('captchaImg'); return img && img.complete && img.naturalWidth > 0; }, null, { timeout: 8000 });
    const captcha = await page.evaluate(() => { const img = document.getElementById('captchaImg'); return { w: img.naturalWidth, h: img.naturalHeight }; });
    assert.ok(captcha.w > 0 && captcha.h > 0, '真实验证码图片应加载成功');

    await page.click('#loginBtn');
    assert.match(await page.textContent('#loginErrorText'), /请输入用户名/);
    await page.fill('#username', 'admin');
    await page.fill('#password', '123456');
    await page.fill('#code', 'ZZZZ');
    await page.click('#loginBtn');
    await page.waitForFunction(() => /验证码/.test(document.getElementById('loginErrorText').textContent || ''));
    assert.match(await page.textContent('#loginErrorText'), /验证码错误/);

    // 静态原型仍可访问
    const proto = await page.request.get(BASE + '/redesign/login.html');
    assert.equal(proto.status(), 200);
    const legacyLogin = await page.request.get(BASE + '/system/login');
    assert.equal(legacyLogin.status(), 200);
    await ctx.close();
  });

  /* ================= 1. 管理员上下文 ================= */
  adminCtx = await loginCtx(browser, '1', 'admin', '123456');
  const page = await newPage(adminCtx);

  await step('管理员工作台：KPI、图表、概览、排行、最近学生', async () => {
    await page.goto(BASE + '/redesign/index', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('[data-kpi="students"]') && document.querySelector('[data-kpi="students"]').textContent === '66', null, { timeout: 10000 });
    assert.equal(await page.textContent('[data-kpi="teachers"]'), '12');
    assert.equal(await page.textContent('[data-kpi="classes"]'), '8');
    assert.equal(await page.textContent('[data-kpi="courses"]'), '12');
    assert.equal(await page.locator('.chart-bar').count(), 8);
    assert.equal(await page.locator('.rank-item').count(), 8);
    assert.equal(await page.locator('#recentStudentsBody tr').count(), 5);
    assert.match(await page.textContent('#overviewBody'), /共 325 条成绩记录/);
  });

  let addedStudentId = null;
  await step('学生管理：搜索/筛选、新增校验、新增、编辑、删除', async () => {
    await page.goto(BASE + '/redesign/students', { waitUntil: 'domcontentloaded' });
    await waitSummary(page, /共 66 条记录/);
    await page.fill('#searchInput', '张三纷');
    await waitSummary(page, /共 1 条记录/);
    assert.match(await page.textContent('#studentBody'), /张三纷/);
    await page.fill('#searchInput', '');
    await waitSummary(page, /共 66 条记录/);
    await page.selectOption('#clazzFilter', { label: '软件一班' });
    await waitSummary(page, /共 14 条记录/);
    await page.selectOption('#clazzFilter', '');
    await waitSummary(page, /共 66 条记录/);

    await clearToasts(page);
    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="username"] [data-error]'), /请输入学生姓名/);
    await page.fill('#f-username', names.student);
    await page.fill('#f-password', 'abc');
    await page.fill('#f-mobile', '13800001234');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="password"] [data-error]'), /6–32/);
    await page.fill('#f-password', 'pass1234');
    await page.fill('#f-mobile', '123');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="mobile"] [data-error]'), /11 位手机号/);
    await page.fill('#f-mobile', '13800001234');
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /添加成功/);
    await page.waitForFunction((n) => document.getElementById('studentBody').textContent.indexOf(n) !== -1, names.student, { timeout: 8000 });
    await waitSummary(page, /共 67 条记录/);

    await page.fill('#searchInput', names.student);
    await waitSummary(page, /共 1 条记录/);
    const row = page.locator('#studentBody tr', { hasText: names.student });
    addedStudentId = Number(await row.getAttribute('data-id'));
    created.studentIds.push(addedStudentId);
    assert.match(await row.locator('td.mono').textContent(), /^S\d+$/);

    await row.locator('[data-act="edit"]').click();
    await page.waitForSelector('.drawer.is-open');
    assert.equal(await page.inputValue('#f-username'), names.student);
    await page.fill('#f-mobile', '13900005678');
    await page.fill('#f-qq', '12345678');
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /修改成功/);
    await page.waitForFunction((n) => {
      const tr = Array.from(document.querySelectorAll('#studentBody tr')).find(x => x.textContent.indexOf(n) !== -1);
      return tr && tr.textContent.indexOf('13900005678') !== -1;
    }, names.student, { timeout: 8000 });

    await clearToasts(page);
    await row.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'success', /删除成功/);
    await waitSummary(page, /共 0 条记录/);
    assert.equal(await page.locator('#studentBody tr', { hasText: names.student }).count(), 0);
    await page.fill('#searchInput', '');
    await waitSummary(page, /共 66 条记录/);
  });

  await step('教师管理：学院/职称学历校验、筛选、新增、编辑、删除；有授课课程时删除提示 409', async () => {
    await clearToasts(page);
    await page.goto(BASE + '/redesign/teachers', { waitUntil: 'domcontentloaded' });
    await waitSummary(page, /共 12 条记录/);
    const firstRow = page.locator('#teacherBody tr').first();
    assert.match(await firstRow.textContent(), /软件学院|计算机学院|数学学院/);

    // 按学院筛选：结果全部属于所选学院，且汇总数与行数一致
    await page.selectOption('#collegeFilter', { label: '软件学院' });
    await page.waitForFunction(() => {
      const rows = Array.from(document.querySelectorAll('#teacherBody tr'));
      return rows.length > 0 && rows.every(tr => tr.textContent.indexOf('软件学院') !== -1);
    }, null, { timeout: 8000 });
    const swCount = await page.locator('#teacherBody tr').count();
    assert.ok((await page.textContent('#tableSummary')).includes('共 ' + swCount + ' 条记录'), '学院筛选后的汇总数应与行数一致');
    await page.selectOption('#collegeFilter', '');
    await waitSummary(page, /共 12 条记录/);

    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="username"] [data-error]'), /请输入教师姓名/);
    await page.fill('#f-username', names.teacher);
    await page.fill('#f-password', 'pass1234');
    await page.fill('#f-mobile', '13800005678');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="collegeId"] [data-error]'), /请选择所属学院/);
    await page.selectOption('#f-collegeId', { label: '软件学院' });
    await page.selectOption('#f-title', '讲师');
    await page.selectOption('#f-education', '硕士');
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /添加成功/);
    await waitSummary(page, /共 13 条记录/);
    const row = page.locator('#teacherBody tr', { hasText: names.teacher });
    assert.equal(await row.count(), 1);
    const rowText = await row.textContent();
    assert.match(rowText, /软件学院/);
    assert.match(rowText, /讲师/);
    assert.match(rowText, /硕士/);
    const teacherId = Number(await row.getAttribute('data-id'));
    created.teacherIds.push(teacherId);

    await row.locator('[data-act="edit"]').click();
    await page.waitForSelector('.drawer.is-open');
    assert.equal(await page.inputValue('#f-collegeId'), '1');
    assert.equal(await page.inputValue('#f-title'), '讲师');
    await page.selectOption('#f-education', '博士');
    await page.fill('#f-qq', '87654321');
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /修改成功/);
    await page.waitForFunction((n) => {
      const tr = Array.from(document.querySelectorAll('#teacherBody tr')).find(x => x.textContent.indexOf(n) !== -1);
      return tr && tr.textContent.indexOf('87654321') !== -1 && tr.textContent.indexOf('博士') !== -1;
    }, names.teacher, { timeout: 8000 });

    await clearToasts(page);
    await row.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'success', /删除成功/);
    await waitSummary(page, /共 12 条记录/);

    // 张三有授课课程，删除应被后端 409 拦截并给出可读提示
    await clearToasts(page);
    await page.fill('#searchInput', '张三');
    await waitSummary(page, /共 1 条记录/);
    const zhang = page.locator('#teacherBody tr', { hasText: '张三' });
    await zhang.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'error', /授课课程/);
    assert.match(await page.textContent('.toast--error'), /请先转移课程/);
    await page.fill('#searchInput', '');
    await waitSummary(page, /共 12 条记录/);
  });

  await step('班级管理：学院/班主任校验、新增、编辑、删除；有学生删除被 409 拦截；重名提示', async () => {
    await clearToasts(page);
    await page.goto(BASE + '/redesign/classes', { waitUntil: 'domcontentloaded' });
    await waitSummary(page, /共 8 条记录/);
    const first = page.locator('#classBody tr').first();
    assert.match(await first.textContent(), /软件一班[\s\S]*软件学院[\s\S]*夏青松/);
    await first.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'error', /无法删除|合并或转移/);
    await waitSummary(page, /共 8 条记录/);

    await clearToasts(page);
    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="name"] [data-error]'), /请输入班级名称/);
    await page.fill('#f-name', names.clazz);
    await page.fill('#f-info', '临时测试班级');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="collegeId"] [data-error]'), /请选择所属学院/);

    // 班主任候选仅来自同学院且尚未带班的教师（软件学院=陈建国）
    await page.selectOption('#f-collegeId', { label: '软件学院' });
    await page.waitForFunction(() => Array.from(document.querySelectorAll('#f-headTeacherId option')).some(o => /陈建国/.test(o.textContent)), null, { timeout: 5000 });
    const headOptions = await page.locator('#f-headTeacherId option').allTextContents();
    assert.ok(headOptions.every(o => o === '未指定' || /陈建国/.test(o)), '班主任候选应仅包含本学院未带班教师：' + headOptions.join(','));
    const headValue = await page.evaluate(() => {
      const option = Array.from(document.querySelectorAll('#f-headTeacherId option')).find(o => /陈建国/.test(o.textContent));
      return option ? option.value : '';
    });
    assert.ok(headValue, '应能选择本学院未带班教师陈建国');
    await page.selectOption('#f-headTeacherId', headValue);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /添加成功/);
    await waitSummary(page, /共 9 条记录/);
    const row = page.locator('#classBody tr', { hasText: names.clazz });
    assert.equal(await row.count(), 1);
    const rowText = await row.textContent();
    assert.match(rowText, /软件学院/);
    assert.match(rowText, /陈建国/);
    assert.match(rowText, /0 人/);
    const clazzId = Number(await row.getAttribute('data-id'));
    created.clazzIds.push(clazzId);

    await row.locator('[data-act="edit"]').click();
    await page.waitForSelector('.drawer.is-open');
    assert.equal(await page.inputValue('#f-collegeId'), '1');
    await page.fill('#f-info', '临时测试班级（已更新）');
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /修改成功/);
    await page.waitForFunction((n) => {
      const tr = Array.from(document.querySelectorAll('#classBody tr')).find(x => x.textContent.indexOf(n) !== -1);
      return tr && tr.textContent.indexOf('已更新') !== -1;
    }, names.clazz, { timeout: 8000 });

    await clearToasts(page);
    await row.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'success', /删除成功/);
    await waitSummary(page, /共 8 条记录/);

    // 重名：后端 409，抽屉保持打开
    await clearToasts(page);
    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.fill('#f-name', '软件一班');
    await page.selectOption('#f-collegeId', { label: '软件学院' });
    await page.click('.drawer [data-act="save"]');
    await waitToast(page, 'error', /已存在|班级名称/);
    assert.equal(await page.locator('.drawer.is-open').count(), 1);
    await page.click('.drawer [data-act="cancel"]');
    await waitDrawerClosed(page);
  });

  await step('课程管理：进度展示、新增、编辑、删除', async () => {
    await clearToasts(page);
    await page.goto(BASE + '/redesign/courses', { waitUntil: 'domcontentloaded' });
    await waitSummary(page, /共 12 条记录/);
    assert.match(await page.locator('#courseBody tr').first().textContent(), /27 \/ 50/);

    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="name"] [data-error]'), /请输入课程名称/);
    assert.match(await page.textContent('.drawer [data-field="teacherId"] [data-error]'), /请选择授课教师/);
    await page.fill('#f-name', names.course);
    await page.selectOption('#f-teacher', { label: '陈建国' });
    await page.fill('#f-date', '周五 3-4 节');
    await page.fill('#f-max', '30');
    await page.fill('#f-info', '临时测试课程');
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /添加成功/);
    await waitSummary(page, /共 13 条记录/);
    const row = page.locator('#courseBody tr', { hasText: names.course });
    assert.equal(await row.count(), 1);
    const courseId = Number(await row.getAttribute('data-id'));
    created.courseIds.push(courseId);
    assert.match(await row.textContent(), /0 \/ 30/);

    await row.locator('[data-act="edit"]').click();
    await page.waitForSelector('.drawer.is-open');
    await page.fill('#f-max', '10');
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /修改成功/);
    await page.waitForFunction((n) => {
      const tr = Array.from(document.querySelectorAll('#courseBody tr')).find(x => x.textContent.indexOf(n) !== -1);
      return tr && tr.textContent.indexOf('0 / 10') !== -1;
    }, names.course, { timeout: 8000 });

    await clearToasts(page);
    await row.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'success', /删除成功/);
    await waitSummary(page, /共 12 条记录/);
  });

  const scoreRemark = 'E2E备注' + suffix;
  await step('成绩管理：筛选、新增/重复校验、编辑、删除、Excel 导入、导出下载', async () => {
    const createdStu = await api(adminCtx, 'POST', '/api/students', { username: names.scoreStudent, password: 'pass1234', clazzId: 1, sex: '男', mobile: '', qq: '', photo: null });
    assert.equal(createdStu.status, 201);
    const scoreStudentId = createdStu.body.data.id;
    created.studentIds.push(scoreStudentId);
    await clearToasts(page);
    await page.goto(BASE + '/redesign/scores', { waitUntil: 'domcontentloaded' });
    await waitSummary(page, /共 325 条记录/);
    await page.selectOption('#filterCourse', '1');
    await waitSummary(page, /筛选出 27 条记录/);
    await page.click('#btnReset');
    await waitSummary(page, /共 325 条记录/);

    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="studentId"] [data-error]'), /请选择学生/);
    assert.match(await page.textContent('.drawer [data-field="courseId"] [data-error]'), /请选择课程/);
    assert.match(await page.textContent('.drawer [data-field="score"] [data-error]'), /请输入成绩/);
    await page.selectOption('#f-student', String(scoreStudentId));
    await page.selectOption('#f-course', '1');
    await page.fill('#f-score', '150');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="score"] [data-error]'), /0–100/);
    await page.fill('#f-score', '88.5');
    await page.fill('#f-remark', scoreRemark);
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /添加成功/);
    await waitSummary(page, /共 326 条记录/);
    const row = page.locator('#scoreBody tr', { hasText: scoreRemark });
    assert.equal(await row.count(), 1);
    assert.match(await row.textContent(), /88\.5/);
    assert.match(await row.textContent(), /合格/);

    // 重复录入 → 后端 409
    await clearToasts(page);
    await page.click('#btnAdd');
    await page.waitForSelector('.drawer.is-open');
    await page.selectOption('#f-student', String(scoreStudentId));
    await page.selectOption('#f-course', '1');
    await page.fill('#f-score', '70');
    await page.click('.drawer [data-act="save"]');
    await waitToast(page, 'error', /重复/);
    assert.equal(await page.locator('.drawer.is-open').count(), 1);
    await page.click('.drawer [data-act="cancel"]');
    await waitDrawerClosed(page);

    await row.locator('[data-act="edit"]').click();
    await page.waitForSelector('.drawer.is-open');
    await page.fill('#f-score', '92.5');
    await clearToasts(page);
    await page.click('.drawer [data-act="save"]');
    await waitDrawerClosed(page);
    await waitToast(page, 'success', /修改成功/);
    await page.waitForFunction((n) => {
      const tr = Array.from(document.querySelectorAll('#scoreBody tr')).find(x => x.textContent.indexOf(n) !== -1);
      return tr && tr.textContent.indexOf('92.5') !== -1 && tr.textContent.indexOf('优秀') !== -1;
    }, scoreRemark, { timeout: 8000 });

    await clearToasts(page);
    await row.locator('[data-act="delete"]').click();
    await page.waitForSelector('.modal.is-open');
    await page.click('.modal [data-act="ok"]');
    await waitToast(page, 'success', /删除成功/);
    await waitSummary(page, /共 325 条记录/);

    // Excel 导入（复用 /score/importScore）
    const fixture = path.join(runtimeDir, 'import-' + suffix + '.xlsx');
    execFileSync('python', [path.join(root, 'scripts/redesign/make-import-xlsx.py'), names.scoreStudent, '大学英语', '77.5', '导入' + suffix, fixture]);
    await clearToasts(page);
    await page.click('#btnImport');
    await page.waitForSelector('.drawer.is-open');
    await page.click('.drawer [data-act="import"]');
    assert.match(await page.textContent('#importResult'), /请选择需要导入的 Excel 文件/);
    await page.setInputFiles('#importFile', fixture);
    await page.click('.drawer [data-act="import"]');
    await page.waitForFunction(() => /成功录入|失败|错误/.test(document.getElementById('importResult').textContent || ''), null, { timeout: 15000 });
    const importText = await page.textContent('#importResult');
    assert.match(importText, /成功录入\s*1\s*条/);
    await page.click('.drawer [data-act="cancel"]');
    await waitDrawerClosed(page);

    await page.selectOption('#filterStudent', String(scoreStudentId));
    await waitSummary(page, /筛选出 1 条记录/);
    const importedRow = page.locator('#scoreBody tr').first();
    assert.match(await importedRow.textContent(), /77\.5/);
    assert.match(await importedRow.textContent(), /导入/);

    // 导出（复用 /score/exportScore）
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('#btnExport')
    ]);
    assert.match(download.suggestedFilename(), /score_list_sid_.*\.xls$/);
    await page.click('#btnReset');
    await waitSummary(page, /共 326 条记录/);

    // 清理临时学生（级联删除成绩）
    const del = await api(adminCtx, 'DELETE', '/api/students/' + scoreStudentId);
    assert.equal(del.status, 204);
    created.studentIds = created.studentIds.filter(id => id !== scoreStudentId);
    const check = await api(adminCtx, 'GET', '/api/scores?page=1&size=1');
    assert.equal(check.body.data.total, 325);
  });

  await step('个人中心：管理员资料由服务端渲染', async () => {
    await page.goto(BASE + '/redesign/personal', { waitUntil: 'domcontentloaded' });
    assert.match(await page.textContent('#infoGrid'), /用户名[\s\S]*admin[\s\S]*角色[\s\S]*管理员/);
    assert.equal(await page.locator('#infoGrid .info-item').count(), 2);
  });

  /* ================= 2. 临时教师改密流程 ================= */
  await step('修改密码：原密码错误提示 → 正确旧密码提交 → 强制重新登录', async () => {
    const createdTea = await api(adminCtx, 'POST', '/api/teachers', { username: names.pwdTeacher, password: 'pass1234', collegeId: 1, sex: '女', mobile: '13800002222', qq: '223344', title: '讲师', education: '硕士', photo: null });
    assert.equal(createdTea.status, 201);
    const pwdTeacherId = createdTea.body.data.id;
    created.teacherIds.push(pwdTeacherId);
    const tctx = await loginCtx(browser, '3', names.pwdTeacher, 'pass1234');
    const tp = await newPage(tctx);
    await tp.goto(BASE + '/redesign/personal', { waitUntil: 'domcontentloaded' });
    const info = await tp.textContent('#infoGrid');
    assert.match(info, /所属学院[\s\S]*软件学院/);
    assert.match(info, /职称[\s\S]*讲师/);
    assert.match(info, /学历[\s\S]*硕士/);
    assert.match(info, /学号\/工号[\s\S]*T\d+/);
    await tp.click('#openPassword');
    await tp.waitForSelector('.drawer.is-open');
    await tp.click('.drawer [data-act="save"]');
    assert.match(await tp.textContent('.drawer [data-field="oldPassword"] [data-error]'), /请输入原密码/);
    await tp.fill('#p-old', 'wrong-pass');
    await tp.fill('#p-new', 'ledger2026');
    await tp.fill('#p-confirm', 'ledger2026');
    await tp.click('.drawer [data-act="save"]');
    await tp.waitForFunction(() => /原密码错误/.test((document.querySelector('.drawer [data-field="oldPassword"] [data-error]') || {}).textContent || ''), null, { timeout: 8000 });
    await tp.fill('#p-old', 'pass1234');
    await tp.click('.drawer [data-act="save"]');
    await tp.waitForURL('**/redesign/login', { timeout: 8000 });

    const oldLogin = await tctx.request.post(BASE + '/api/auth/login', { data: { username: names.pwdTeacher, password: 'pass1234', type: '3' } });
    assert.equal(oldLogin.status(), 401);
    const newLogin = await tctx.request.post(BASE + '/api/auth/login', { data: { username: names.pwdTeacher, password: 'ledger2026', type: '3' } });
    assert.equal(newLogin.status(), 200);
    await tctx.close();
    const del = await api(adminCtx, 'DELETE', '/api/teachers/' + pwdTeacherId);
    assert.equal(del.status, 204);
    created.teacherIds = created.teacherIds.filter(id => id !== pwdTeacherId);
  });

  await step('管理员：修改密码抽屉校验（不提交真实修改）', async () => {
    await page.goto(BASE + '/redesign/personal', { waitUntil: 'domcontentloaded' });
    await page.click('#openPassword');
    await page.waitForSelector('.drawer.is-open');
    await page.fill('#p-old', '123456');
    await page.fill('#p-new', '123');
    await page.fill('#p-confirm', '123');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="newPassword"] [data-error]'), /至少 6 位/);
    await page.fill('#p-new', 'ledger2026');
    await page.fill('#p-confirm', 'ledger2');
    await page.click('.drawer [data-act="save"]');
    assert.match(await page.textContent('.drawer [data-field="confirmPassword"] [data-error]'), /不一致/);
    await page.keyboard.press('Escape');
    await waitDrawerClosed(page);
  });

  /* ================= 3. 教师角色 ================= */
  await step('教师角色：可增改、无删除入口；直接调删除 API 返回 403', async () => {
    const tctx = await loginCtx(browser, '3', '张三', '123456');
    const tp = await newPage(tctx);
    for (const path of ['students', 'teachers', 'classes', 'courses', 'scores']) {
      await tp.goto(BASE + '/redesign/' + path, { waitUntil: 'domcontentloaded' });
      await tp.waitForFunction(() => document.querySelectorAll('tbody tr').length > 0 && !document.querySelector('tbody .skeleton'), null, { timeout: 8000 });
      assert.equal(await tp.locator('.row-check').count(), 0, path + ' 教师不应看到复选框');
      assert.equal(await tp.locator('[data-act="delete"]').count(), 0, path + ' 教师不应看到删除按钮');
      assert.equal(await tp.locator('#btnBulkDelete').count(), 0);
      assert.equal(await tp.locator('#btnAdd').count(), 1, path + ' 教师应保留新增入口');
      assert.equal(await tp.locator('[data-act="edit"]').count() > 0, true, path + ' 教师应保留编辑入口');
    }
    const resp = await api(tctx, 'DELETE', '/api/students/2');
    assert.equal(resp.status, 403);
    await tctx.close();
  });

  /* ================= 4. 学生角色 ================= */
  await step('学生角色：仅 4 个导航、我的信息与我的成绩只读、管理页重定向、API 403', async () => {
    const sctx = await loginCtx(browser, '2', '张三纷', '123456');
    const sp = await newPage(sctx);
    await sp.goto(BASE + '/redesign/index', { waitUntil: 'domcontentloaded' });
    await sp.waitForFunction(() => document.querySelector('[data-kpi="myCount"]') && document.querySelector('[data-kpi="myCount"]').textContent !== '0', null, { timeout: 10000 });
    const nav = (await sp.locator('#appSidebar .nav-item').allTextContents()).map(s => s.trim());
    assert.deepEqual(nav, ['工作台', '我的信息', '我的成绩', '个人中心']);
    assert.equal(await sp.locator('#globalSearch').count(), 0);
    assert.equal(await sp.locator('.page-actions').count(), 0);

    await sp.goto(BASE + '/redesign/students', { waitUntil: 'domcontentloaded' });
    assert.equal((await sp.textContent('h1')).trim(), '我的信息');
    assert.equal(await sp.locator('tbody tr').count(), 1);
    const infoText = await sp.textContent('tbody');
    assert.match(infoText, /张三纷/);
    assert.match(infoText, /软件一班/);
    assert.equal(await sp.locator('#btnAdd').count(), 0);

    await sp.goto(BASE + '/redesign/scores', { waitUntil: 'domcontentloaded' });
    assert.equal((await sp.textContent('h1')).trim(), '我的成绩');
    await sp.waitForFunction(() => document.querySelectorAll('#scoreBody tr').length > 0 && !document.querySelector('#scoreBody .skeleton-row'), null, { timeout: 8000 });
    assert.equal(await sp.locator('#btnAdd').count(), 0);
    assert.equal(await sp.locator('#btnImport').count(), 0);
    assert.equal(await sp.locator('#btnExport').count(), 0);
    assert.equal(await sp.locator('.row-check').count(), 0);
    assert.equal(await sp.locator('[data-act="edit"]').count(), 0);

    await sp.goto(BASE + '/redesign/teachers', { waitUntil: 'domcontentloaded' });
    assert.ok(sp.url().endsWith('/redesign/index'), '学生访问教师管理应重定向回工作台，实际: ' + sp.url());
    await sp.goto(BASE + '/redesign/courses', { waitUntil: 'domcontentloaded' });
    assert.ok(sp.url().endsWith('/redesign/index'));
    const resp = await api(sctx, 'GET', '/api/students');
    assert.equal(resp.status, 403);
    await sctx.close();
  });

  await step('原页面回归：登录页、工作台、五模块列表、个人中心仍可访问', async () => {
    const checks = [
      ['/system/index', 'StudentManager'],
      ['/student/student_list', '学生管理'],
      ['/teacher/teacher_list', '教师管理'],
      ['/clazz/clazz_list', '班级管理'],
      ['/course/course_list', '课程管理'],
      ['/score/score_list', '成绩管理'],
      ['/system/personalView', '个人中心']
    ];
    for (const [url, marker] of checks) {
      const resp = await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
      assert.equal(resp.status(), 200, url + ' 应返回 200');
      const html = await page.content();
      assert.ok(html.indexOf(marker) !== -1, url + ' 页面应包含「' + marker + '」');
    }
  });
} finally {
  await forceCleanup().catch(() => {});
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log('\n===== 整合版 E2E：' + (results.length - failed.length) + ' / ' + results.length + ' 通过 =====');
failed.forEach(f => console.log('  FAILED: ' + f.name + ' → ' + String(f.error).split('\n')[0]));
console.log('console errors: ' + consoleErrors.length);
consoleErrors.slice(0, 8).forEach(e => console.log('  ' + e));
process.exitCode = failed.length || consoleErrors.length ? 1 : 0;
