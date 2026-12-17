// 从 sql.sql 真实种子提取班级 / 教师 / 学生 / 课程，并确定性生成成绩
// 运行：node scripts/redesign/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sql = fs.readFileSync(path.join(root, 'sql.sql'), 'utf8');

function parseTuples(sqlText, table, fieldCount) {
  const re = new RegExp('INSERT INTO `' + table + '`\\([^)]*\\) VALUES([\\s\\S]*?);', 'g');
  const out = [];
  let m;
  while ((m = re.exec(sqlText))) {
    const body = m[1];
    // split tuples at top level (values contain no parentheses)
    const tupleRe = /\(([^()]*)\)/g;
    let t;
    while ((t = tupleRe.exec(body))) {
      const parts = [];
      let cur = '';
      let quote = false;
      for (let i = 0; i < t[1].length; i++) {
        const ch = t[1][i];
        if (ch === "'" && !quote) { quote = true; continue; }
        if (ch === "'" && quote) {
          if (t[1][i + 1] === "'") { cur += "'"; i++; continue; }
          quote = false; continue;
        }
        if (ch === ',' && !quote) { parts.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      parts.push(cur.trim());
      if (parts.length === fieldCount) out.push(parts);
    }
  }
  return out;
}

const num = v => (v === 'NULL' ? null : Number(v));
const str = v => (v === 'NULL' ? null : v);

const classes = parseTuples(sql, 's_clazz', 3).map(([id, name, info]) => ({ id: num(id), name, info }));
const teacherRows = parseTuples(sql, 's_teacher', 9);
const studentRows = parseTuples(sql, 's_student', 9);
const courseRows = parseTuples(sql, 's_course', 7);
const selectedRows = parseTuples(sql, 's_selected_course', 2);
const selectedCount = {};
selectedRows.forEach(([studentId, courseId]) => {
  selectedCount[courseId] = (selectedCount[courseId] || 0) + 1;
});

const seenT = new Set();
const teachers = teacherRows
  .map(([id, sn, username, password, clazzId, sex, mobile, qq]) => ({
    id: num(id), sn, username, password, clazzId: num(clazzId), sex, mobile, qq, photo: null
  }))
  .filter(t => (seenT.has(t.id) ? false : seenT.add(t.id)));

const seenS = new Set();
const students = studentRows
  .map(([id, sn, username, password, clazzId, sex, mobile, qq]) => ({
    id: num(id), sn, username, password, clazzId: num(clazzId), sex, mobile, qq, photo: null
  }))
  .filter(s => (seenS.has(s.id) ? false : seenS.add(s.id)))
  .sort((a, b) => a.id - b.id);

const seenC = new Set();
const courses = courseRows
  .map(([id, name, teacherId, courseDate, selectedNum, maxNum, info]) => ({
    id: num(id), name, teacherId: num(teacherId), courseDate, selectedNum: selectedCount[String(id)] || 0, maxNum: num(maxNum), info
  }))
  .filter(c => (seenC.has(c.id) ? false : seenC.add(c.id)))
  .sort((a, b) => a.id - b.id);

// ---- deterministic scores ----
const scores = [];
let sid = 1;
const pickCourses = (i) => {
  const picked = [];
  let c = (i * 5 + 1) % courses.length;
  while (picked.length < 5) {
    if (!picked.includes(c)) picked.push(c);
    c = (c + 5 + (picked.length % 2)) % courses.length;
  }
  return picked.sort((a, b) => a - b);
};
students.forEach((s, i) => {
  let ability = 68 + ((i * 7) % 25); // 68..92
  if (i % 9 === 4) ability -= 14;
  pickCourses(i).forEach((ci) => {
    const c = courses[ci];
    let val = ability + (((i * 13 + c.id * 17) % 21) - 10);
    if ((i * 5 + c.id * 3) % 13 === 0) val -= 24;
    val = Math.max(38, Math.min(99, Math.round(val * 2) / 2));
    let remark = '';
    if (val < 60) remark = '需参加补考';
    else if ((i + c.id) % 19 === 0) remark = '平时分已计入';
    else if ((i * 2 + c.id) % 31 === 0) remark = '缓考补录';
    scores.push({ id: sid++, studentId: s.id, courseId: c.id, score: val, remark });
  });
});

const avg = scores.reduce((a, b) => a + b.score, 0) / scores.length;
const pass = scores.filter(s => s.score >= 60).length / scores.length * 100;
const max = Math.max(...scores.map(s => s.score));
const min = Math.min(...scores.map(s => s.score));

const data = {
  meta: { term: '2026 春季学期', generatedAt: '2026-12-17' },
  admins: [{ id: 1, username: 'admin' }, { id: 2, username: '梁奕琦' }],
  classes, teachers, students, courses, scores
};

const js = `/* 本文件由 scripts/redesign/build-data.mjs 生成；seed 来自 sql.sql，成绩为确定性演示数据。 */
(function () {
  'use strict';
  var SEED = ${JSON.stringify(data, null, 2).replace(/\n/g, '\n  ')};
  var STORAGE_KEY = 'sm_ledger_demo_v1';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.scores) && Array.isArray(parsed.classes)) {
          return parsed;
        }
      }
    } catch (error) { /* file:// 或无存储环境时退回内存 */ }
    return clone(SEED);
  }

  var db = load();

  function nextId(list) {
    return list.reduce(function (max, item) { return Math.max(max, Number(item.id) || 0); }, 0) + 1;
  }

  window.SMData = {
    meta: SEED.meta,
    get db() { return db; },
    nextId: nextId,
    save: function () {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (error) { /* 忽略 */ }
    },
    reset: function () {
      db = clone(SEED);
      this.save();
      return db;
    },
    className: function (clazzId) {
      var found = db.classes.find(function (c) { return c.id === Number(clazzId); });
      return found ? found.name : '未分班';
    },
    teacherName: function (teacherId) {
      var found = db.teachers.find(function (t) { return t.id === Number(teacherId); });
      return found ? found.username : '未指定';
    },
    studentName: function (studentId) {
      var found = db.students.find(function (s) { return s.id === Number(studentId); });
      return found ? found.username : '未知学生';
    },
    courseName: function (courseId) {
      var found = db.courses.find(function (c) { return c.id === Number(courseId); });
      return found ? found.name : '未知课程';
    }
  };
})();
`;
const outFile = path.join(root, 'src/main/resources/static/redesign/assets/js/data.js');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, js, 'utf8');
console.log(JSON.stringify({
  classes: classes.length,
  teachers: teachers.length,
  students: students.length,
  courses: courses.length,
  scores: scores.length,
  avg: avg.toFixed(1), pass: pass.toFixed(1), max, min,
  outFile
}, null, 2));
