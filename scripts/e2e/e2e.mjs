/**
 * 浏览器 E2E + 真实运行截图
 * 运行：node scripts/e2e/e2e.mjs [--screens] [--round=1|2]
 *
 * 流程：
 * 1) 通过 /api/auth/login 获取 JSESSIONID（无验证码），注入浏览器上下文；
 * 2) 访问真实页面并截图（登录页 / 工作台 / 5 模块 / 个人中心 / 移动端）；
 * 3) 在浏览器内用 fetch 复用同一 session，逐模块执行 新增→检索→编辑→删除 闭环，
 *    每步输出 PASS/FAIL，收集 console error；
 * 4) 测试数据用唯一后缀，结束清理；支持连续两轮。
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = 'http://localhost:8081';
const SHOT_DIR = process.env.SHOT_DIR || '大作业报告/截图';
const args = process.argv.slice(2);
const round = (args.find(a => a.startsWith('--round=')) || '--round=1').split('=')[1];
const wantScreens = args.includes('--screens');
const suffix = `E2E${Date.now()}`;

function log(ok, name, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ' | ' + detail : ''}`);
  if (!ok) process.exitCode = 1;
}

async function apiLogin(username, password, type) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, type })
  });
  const json = await res.json();
  if (json.code !== 200) throw new Error(`登录失败 ${username}: ${JSON.stringify(json)}`);
  const cookie = res.headers.get('set-cookie') || '';
  const m = cookie.match(/JSESSIONID=([^;]+)/);
  if (!m) throw new Error('未取得 JSESSIONID');
  return m[1];
}

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const jsession = await apiLogin('admin', '123456', '1');
  // 使用系统已安装的 QQ 浏览器，避免额外下载 Chromium
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'D:/Software/QQBrowser/QQBrowser.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([{
    name: 'JSESSIONID', value: jsession, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax'
  }]);
  const page = await context.newPage();
  const consoleErrors = [];
  const asset404s = [];
  // 页面资源加载失败（图片/脚本/样式）真实计入；fetch 的 404 由测试断言消费，单独排除
  page.on('response', r => {
    if (r.status() === 404 && r.request().resourceType() !== 'fetch') {
      asset404s.push(r.url());
    }
  });
  page.on('console', msg => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (text.includes('Failed to load resource') && text.includes('404')) return; // 预期 404 断言
    consoleErrors.push(text);
  });
  page.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message));

  // 页面端 fetch 辅助：在浏览器上下文内带 cookie 调 API
  const api = (path, method = 'GET', body) => page.evaluate(async ({ path, method, body }) => {
    const init = { method, headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' };
    if (body !== undefined) init.body = JSON.stringify(body);
    const r = await fetch(path, init);
    const text = await r.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch (_) {}
    return { status: r.status, json };
  }, { path, method, body });

  // ---------- 页面可达性与截图 ----------
  const pages = [
    ['system/index', '工作台'],
    ['student/student_list', '学生管理'],
    ['clazz/clazz_list', '班级管理'],
    ['teacher/teacher_list', '教师管理'],
    ['course/course_list', '课程管理'],
    ['score/score_list', '成绩列表'],
    ['system/personalView', '个人中心']
  ];
  for (const [route, name] of pages) {
    const resp = await page.goto(`${BASE}/${route}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    log(resp.status() === 200, `页面可访问-${name}`, `HTTP ${resp.status()}`);
    if (wantScreens) {
      await page.screenshot({ path: `${SHOT_DIR}/${round}-${name}.png`, fullPage: true });
    }
  }

  // 移动端截图
  if (wantScreens) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/student/student_list`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    log(overflow <= 2, '移动端无横向溢出-390px', `overflow=${overflow}px`);
    await page.screenshot({ path: `${SHOT_DIR}/${round}-移动端学生管理.png`, fullPage: true });
    await page.setViewportSize({ width: 1440, height: 900 });
  }

  // ---------- 登录页截图（另开无 cookie 上下文）----------
  if (wantScreens) {
    const anon = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p2 = await anon.newPage();
    await p2.goto(`${BASE}/system/login`, { waitUntil: 'networkidle' });
    await p2.screenshot({ path: `${SHOT_DIR}/${round}-登录页.png`, fullPage: true });
    await anon.close();
  }

  // ---------- 5 模块 CRUD 闭环（浏览器内 fetch）----------
  const classId = 1;
  const teacherId = 9;

  // 学生
  {
    const body = { username: `${suffix}stu`, password: '123456', clazzId: classId, sex: '男', mobile: '13800000000' };
    let r = await api('/api/students', 'POST', body);
    log(r.status === 201, '学生-新增', `status=${r.status}`);
    const id = r.json?.data?.id;
    r = await api(`/api/students?name=${encodeURIComponent(body.username)}`);
    log(r.status === 200 && r.json?.data?.records?.some(x => x.id === id), '学生-检索');
    r = await api(`/api/students/${id}`, 'PUT', { ...body, username: `${suffix}stu2`, mobile: '13900000000' });
    log(r.status === 200, '学生-编辑');
    r = await api(`/api/students/${id}`, 'DELETE');
    log(r.status === 204, '学生-删除');
    r = await api(`/api/students/${id}`);
    log(r.status === 404, '学生-删除后404');
  }

  // 班级
  {
    const body = { name: `${suffix}班`, info: 'e2e' };
    let r = await api('/api/classes', 'POST', body);
    log(r.status === 201, '班级-新增', `status=${r.status}`);
    const id = r.json?.data?.id;
    r = await api(`/api/classes?name=${encodeURIComponent(body.name)}`);
    log(r.status === 200 && r.json?.data?.records?.some(x => x.id === id), '班级-检索');
    r = await api(`/api/classes/${id}`, 'PUT', { name: `${suffix}班改`, info: 'e2e2' });
    log(r.status === 200, '班级-编辑');
    r = await api(`/api/classes/${id}`, 'DELETE');
    log(r.status === 204, '班级-删除');
    r = await api(`/api/classes/${id}`);
    log(r.status === 404, '班级-删除后404');
  }

  // 教师
  {
    const body = { username: `${suffix}tea`, password: '123456', clazzId: classId, sex: '男', mobile: '13800000000' };
    let r = await api('/api/teachers', 'POST', body);
    log(r.status === 201, '教师-新增', `status=${r.status}`);
    const id = r.json?.data?.id;
    r = await api(`/api/teachers?name=${encodeURIComponent(body.username)}`);
    log(r.status === 200 && r.json?.data?.records?.some(x => x.id === id), '教师-检索');
    r = await api(`/api/teachers/${id}`, 'PUT', { ...body, username: `${suffix}tea2` });
    log(r.status === 200, '教师-编辑');
    r = await api(`/api/teachers/${id}`, 'DELETE');
    log(r.status === 204, '教师-删除');
    r = await api(`/api/teachers/${id}`);
    log(r.status === 404, '教师-删除后404');
  }

  // 课程
  {
    const body = { name: `${suffix}课`, teacherId, maxNum: 60, courseDate: '周五3-4节', info: 'e2e' };
    let r = await api('/api/courses', 'POST', body);
    log(r.status === 201, '课程-新增', `status=${r.status}`);
    const id = r.json?.data?.id;
    r = await api(`/api/courses?name=${encodeURIComponent(body.name)}`);
    log(r.status === 200 && r.json?.data?.records?.some(x => x.id === id), '课程-检索');
    r = await api(`/api/courses/${id}`, 'PUT', { ...body, name: `${suffix}课改` });
    log(r.status === 200, '课程-编辑');
    r = await api(`/api/courses/${id}`, 'DELETE');
    log(r.status === 204, '课程-删除');
    r = await api(`/api/courses/${id}`);
    log(r.status === 404, '课程-删除后404');
  }

  // 成绩
  {
    // 找一对未录入成绩的学生+课程
    const pairRes = await fetch(`${BASE}/api/students?page=1&size=1`, { headers: { Cookie: `JSESSIONID=${jsession}` } });
    const sid = (await pairRes.json()).data.records[0].id;
    const body = { studentId: sid, courseId: 2, score: 88, remark: 'e2e' };
    let r = await api('/api/scores', 'POST', body);
    if (r.status === 409) { // 已存在则改用另一门课
      body.courseId = 3;
      r = await api('/api/scores', 'POST', body);
    }
    log(r.status === 201, '成绩-新增', `status=${r.status}`);
    const id = r.json?.data?.id;
    r = await api(`/api/scores?studentId=${sid}`);
    log(r.status === 200 && r.json?.data?.records?.some(x => x.id === id), '成绩-检索');
    r = await api(`/api/scores/${id}`, 'PUT', { ...body, score: 92, remark: 'e2e2' });
    log(r.status === 200, '成绩-编辑');
    r = await api(`/api/scores/${id}`, 'DELETE');
    log(r.status === 204, '成绩-删除');
    r = await api(`/api/scores/${id}`);
    log(r.status === 404, '成绩-删除后404');
  }

  // ---------- 控制台错误检查 ----------
  log(asset404s.length === 0, '页面资源无404', asset404s.length ? asset404s.join(' ; ') : '0 missing assets');
  log(consoleErrors.length === 0, '浏览器控制台无报错', consoleErrors.length ? consoleErrors.join(' ; ') : '0 errors');

  await browser.close();
}

main().catch(e => { console.error('E2E ERROR:', e); process.exit(1); });
