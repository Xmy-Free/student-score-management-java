/* 工作台 · 数据总览（管理员 / 教师 / 学生三种视图） */
(function () {
  'use strict';

  var SHORT_CLASS = {
    '计算机科学与技术一班': '计科一班',
    '计算机科学与技术二班': '计科二班',
    '数据科学与大数据技术一班': '大数据一班'
  };
  var LINE_CLASS = {
    '人工智能一班': ['人工智能', '一班'],
    '网络工程一班': ['网络工程', '一班'],
    '大数据一班': ['大数据', '一班']
  };

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var session = App.session();
    var isStudent = session.role === 2;

    document.getElementById('greetTitle').textContent = App.greeting() + '，' + session.name;
    document.getElementById('todayText').textContent = App.today();
    document.getElementById('dashSubtitle').textContent = isStudent ? '你的成绩数据一览' : '教学运行数据一览';

    var staffPanels = document.getElementById('staffPanels');
    var studentPanels = document.getElementById('studentPanels');
    var actions = document.getElementById('dashActions');

    if (isStudent) {
      if (actions) actions.hidden = true;
      staffPanels.hidden = true;
      studentPanels.hidden = false;
      renderStudent(db, session);
    } else {
      renderStaff(db);
      window.addEventListener('resize', App.debounce(function () { renderChart(db.students, db.classes); }, 160));
    }

    function animateNumber(el, target, digits, suffix) {
      var tail = suffix || '';
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = Number(target).toFixed(digits) + tail;
        return;
      }
      var start = null;
      var duration = 480;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(digits) + tail;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = Number(target).toFixed(digits) + tail;
      }
      requestAnimationFrame(step);
    }

    function kpiHtml(item) {
      var motif = item.lead ?
        '<svg class="kpi-motif" width="76" height="46" viewBox="0 0 76 46" fill="none" aria-hidden="true">' +
          '<path d="M8 10h60M8 23h46M8 36h30" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.5"/>' +
          '<circle cx="62" cy="36" r="5" fill="currentColor"/>' +
        '</svg>' : '';
      return '<div class="kpi' + (item.lead ? ' kpi--lead' : '') + '">' +
        '<span class="kpi-label"><span aria-hidden="true">' + App.icon(item.icon, 16) + '</span>' + App.escapeHtml(item.label) + '</span>' +
        '<span class="kpi-value" data-kpi="' + item.key + '">0</span>' +
        '<span class="kpi-foot">' + App.escapeHtml(item.foot) + '</span>' + motif +
        '</div>';
    }

    function mountKpis(items) {
      var grid = document.getElementById('kpiGrid');
      grid.innerHTML = items.map(kpiHtml).join('');
      items.forEach(function (item) {
        var el = grid.querySelector('[data-kpi="' + item.key + '"]');
        if (el) animateNumber(el, item.value, item.digits || 0, item.suffix || '');
      });
    }

    function renderStaff(data) {
      var students = data.students;
      var teachers = data.teachers;
      var classes = data.classes;
      var courses = data.courses;
      var scores = data.scores;

      mountKpis([
        { key: 'students', label: '学生总数', icon: 'students', value: students.length, foot: '全校在册学生', lead: true },
        { key: 'teachers', label: '教师总数', icon: 'teachers', value: teachers.length, foot: '授课教师' },
        { key: 'classes', label: '班级总数', icon: 'classes', value: classes.length, foot: '教学班级' },
        { key: 'courses', label: '课程总数', icon: 'courses', value: courses.length, foot: '开设课程' }
      ]);

      renderChart(students, classes);
      renderOverview(document.getElementById('overviewBody'), scores);
      renderRank(scores);
      renderRecentStudents(students);
      var note = document.getElementById('recentStudentsNote');
      if (note) note.innerHTML = '<span>在册学生共 ' + students.length + ' 人 · ' + classes.length + ' 个班级</span><span>显示最近 5 位</span>';
    }

    function chartWidth() {
      var host = document.getElementById('classChart');
      var w = host ? host.clientWidth - 24 : 625;
      if (!w || w < 100) w = 625;
      return Math.max(320, Math.min(960, Math.round(w)));
    }

    function renderChart(students, classes) {
      var host = document.getElementById('classChart');
      var esc = App.escapeHtml;
      var counts = {};
      students.forEach(function (s) { counts[s.clazzId] = (counts[s.clazzId] || 0) + 1; });
      var rows = classes.map(function (c) {
        return { name: c.name, short: SHORT_CLASS[c.name] || c.name, value: counts[c.id] || 0 };
      });

      if (!rows.length) {
        host.innerHTML = '<div class="empty-state"><span class="empty-state-icon" aria-hidden="true">' + App.icon('file', 24) + '</span>' +
          '<p class="empty-state-title">暂无班级数据</p><p class="empty-state-desc">新增班级与学生后，这里会展示人数分布。</p></div>';
        return;
      }

      var W = chartWidth();
      var narrow = W < 480;
      var H = narrow ? 300 : 280;
      var left = 34, right = 8, top = 24;
      var bottom = narrow ? 70 : 56;
      var plotW = W - left - right;
      var plotH = H - top - bottom;
      var maxVal = Math.max.apply(null, rows.map(function (r) { return r.value; }));
      var yMax = Math.max(2, Math.ceil(maxVal / 2) * 2);
      var ticks = 4;
      var slot = plotW / rows.length;
      var barW = Math.min(40, Math.max(14, slot * 0.42));
      var parts = [];

      for (var t = 0; t <= ticks; t++) {
        var val = yMax * t / ticks;
        var y = top + plotH - (t / ticks) * plotH;
        parts.push('<line class="chart-grid-line" x1="' + left + '" y1="' + y.toFixed(1) + '" x2="' + (W - right) + '" y2="' + y.toFixed(1) + '"/>');
        parts.push('<text class="chart-axis-text" x="' + (left - 9) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + (Number.isInteger(val) ? val : val.toFixed(1)) + '</text>');
      }

      rows.forEach(function (row, i) {
        var cx = left + slot * i + slot / 2;
        var h = row.value / yMax * plotH;
        var yTop = top + plotH - h;
        var x = cx - barW / 2;
        var labelY = H - 16;
        var labelHtml;
        if (narrow) {
          labelHtml = '<text class="chart-axis-text" x="' + cx.toFixed(1) + '" y="' + labelY + '" text-anchor="end" transform="rotate(-32 ' + cx.toFixed(1) + ' ' + labelY + ')">' + esc(row.short) + '</text>';
        } else if (row.short.length > 4) {
          var lines = LINE_CLASS[row.short] || [row.short.slice(0, Math.ceil(row.short.length / 2)), row.short.slice(Math.ceil(row.short.length / 2))];
          labelHtml = '<text class="chart-axis-text" x="' + cx.toFixed(1) + '" y="' + (labelY - 14) + '" text-anchor="middle">' + esc(lines[0]) +
            '<tspan x="' + cx.toFixed(1) + '" dy="15">' + esc(lines[1]) + '</tspan></text>';
        } else {
          labelHtml = '<text class="chart-axis-text" x="' + cx.toFixed(1) + '" y="' + (labelY - 2) + '" text-anchor="middle">' + esc(row.short) + '</text>';
        }
        parts.push('<g class="chart-bar-group" tabindex="0" role="img" aria-label="' + esc(row.name + '：' + row.value + ' 人') + '">' +
          '<title>' + esc(row.name + '：' + row.value + ' 人') + '</title>' +
          '<rect class="chart-bar" x="' + x.toFixed(1) + '" y="' + yTop.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, h).toFixed(1) + '" rx="4"/>' +
          '<text class="chart-value-text" x="' + cx.toFixed(1) + '" y="' + (yTop - 7).toFixed(1) + '" text-anchor="middle">' + row.value + '</text>' +
          labelHtml +
          '</g>');
      });

      var summary = rows.map(function (r) { return r.name + ' ' + r.value + ' 人'; }).join('，');
      host.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="班级人数分布柱状图：' + esc(summary) + '">' +
        '<title>班级人数分布</title>' + parts.join('') + '</svg>';
    }

    function overviewHtml(scores) {
      var sum = 0, pass = 0, max = -Infinity, min = Infinity;
      scores.forEach(function (s) {
        var v = Number(s.score) || 0;
        sum += v;
        if (v >= 60) pass += 1;
        if (v > max) max = v;
        if (v < min) min = v;
      });
      var has = scores.length > 0;
      var avg = has ? (sum / scores.length).toFixed(1) : '—';
      var passRate = has ? (pass / scores.length * 100).toFixed(1) + '%' : '—';
      var maxText = has ? max.toFixed(1) : '—';
      var minText = has ? min.toFixed(1) : '—';
      function cell(label, value, unit) {
        return '<div class="stat-cell"><div class="stat-label">' + label + '</div>' +
          '<div class="stat-value">' + value + (unit && value !== '—' ? '<span class="stat-unit">' + unit + '</span>' : '') + '</div></div>';
      }
      return '<div class="stat-grid">' +
        cell('平均分', avg, '分') +
        cell('及格率', passRate, '') +
        cell('最高分', maxText, '分') +
        cell('最低分', minText, '分') +
        '</div>' +
        '<div class="panel-note"><span>共 ' + scores.length + ' 条成绩记录</span><span>实时聚合</span></div>';
    }

    function renderOverview(host, scores) {
      host.innerHTML = overviewHtml(scores);
    }

    function renderRank(scores) {
      var host = document.getElementById('courseRank');
      var groups = {};
      scores.forEach(function (s) {
        if (!groups[s.courseId]) groups[s.courseId] = { sum: 0, count: 0 };
        groups[s.courseId].sum += Number(s.score) || 0;
        groups[s.courseId].count += 1;
      });
      var rows = Object.keys(groups).map(function (id) {
        var g = groups[id];
        return { name: SMData.courseName(Number(id)), count: g.count, avg: g.sum / g.count };
      }).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 8);

      if (!rows.length) {
        host.innerHTML = '<div class="empty-state"><span class="empty-state-icon" aria-hidden="true">' + App.icon('file', 24) + '</span>' +
          '<p class="empty-state-title">暂无成绩数据</p><p class="empty-state-desc">录入成绩后，这里会展示课程平均分排行。</p></div>';
        return;
      }

      host.innerHTML = '<div class="rank-list">' + rows.map(function (row, i) {
        var width = Math.max(2, Math.min(100, row.avg));
        return '<div class="rank-item">' +
          '<span class="rank-no" aria-hidden="true">' + (i + 1 < 10 ? '0' + (i + 1) : (i + 1)) + '</span>' +
          '<div class="rank-head">' +
            '<span class="rank-name" title="' + App.escapeHtml(row.name) + '">' + App.escapeHtml(row.name) + '</span>' +
            '<span class="rank-count">' + row.count + ' 条</span>' +
            '<span class="rank-score">' + row.avg.toFixed(1) + '</span>' +
          '</div>' +
          '<div class="progress" role="img" aria-label="' + App.escapeHtml(row.name + ' 平均分 ' + row.avg.toFixed(1)) + '"><span class="progress-bar" style="display:block; width:' + width.toFixed(1) + '%"></span></div>' +
        '</div>';
      }).join('') + '</div>';
    }

    function renderRecentStudents(students) {
      var body = document.getElementById('recentStudentsBody');
      var list = students.slice().sort(function (a, b) { return Number(b.id) - Number(a.id); }).slice(0, 5);
      if (!list.length) {
        body.innerHTML = App.emptyRow(4, '还没有学生', '新增学生后，最新记录会显示在这里。');
        return;
      }
      body.innerHTML = list.map(function (s) {
        return '<tr>' +
          '<td><span class="name-cell"><span class="avatar avatar--sm" aria-hidden="true">' + App.escapeHtml(String(s.username).charAt(0)) + '</span>' +
            '<span class="cell-strong">' + App.escapeHtml(s.username) + '</span></span></td>' +
          '<td class="mono">' + App.escapeHtml(s.sn) + '</td>' +
          '<td>' + App.escapeHtml(SMData.className(s.clazzId)) + '</td>' +
          '<td><span class="badge badge--neutral">' + App.escapeHtml(s.sex || '—') + '</span></td>' +
          '</tr>';
      }).join('');
    }

    function renderStudent(data, sess) {
      var me = data.students.find(function (s) { return s.id === sess.id; }) ||
        data.students.find(function (s) { return s.username === sess.name; }) || data.students[0];
      var myScores = me ? data.scores.filter(function (s) { return s.studentId === me.id; }) : [];

      var sum = 0, pass = 0, max = -Infinity, min = Infinity;
      myScores.forEach(function (s) {
        var v = Number(s.score) || 0;
        sum += v;
        if (v >= 60) pass += 1;
        if (v > max) max = v;
        if (v < min) min = v;
      });
      var has = myScores.length > 0;
      mountKpis([
        { key: 'myCount', label: '我的成绩数', icon: 'scores', value: myScores.length, foot: '已录入成绩记录', lead: true },
        { key: 'myAvg', label: '平均分', icon: 'dashboard', value: has ? sum / myScores.length : 0, digits: 1, foot: '个人成绩平均' },
        { key: 'myMax', label: '最高分', icon: 'scores', value: has ? max : 0, digits: 1, foot: '个人最好成绩' },
        { key: 'myPass', label: '及格率', icon: 'shield', value: has ? pass / myScores.length * 100 : 0, digits: 1, suffix: '%', foot: '成绩合格占比' }
      ]);

      document.getElementById('stuOverviewBody').innerHTML = overviewHtml(myScores);

      var recent = myScores.slice().sort(function (a, b) { return Number(b.id) - Number(a.id); }).slice(0, 5);
      var scoreNote = document.getElementById('recentScoresNote');
      if (scoreNote) scoreNote.innerHTML = '<span>共 ' + myScores.length + ' 条成绩记录</span><span>显示最近 5 条</span>';
      var tbody = document.getElementById('recentScoresBody');
      if (!recent.length) {
        tbody.innerHTML = App.emptyRow(3, '暂无成绩记录', '老师录入成绩后，这里会显示最近记录。');
        return;
      }
      tbody.innerHTML = recent.map(function (s) {
        var meta = App.scoreMeta(s.score);
        return '<tr>' +
          '<td class="cell-strong">' + App.escapeHtml(SMData.courseName(s.courseId)) + '</td>' +
          '<td><span class="score-cell"><span class="score-num' + (Number(s.score) < 60 ? ' is-fail' : '') + '">' + Number(s.score).toFixed(1) + '</span>' +
            '<span class="badge badge--' + meta.cls + '">' + meta.label + '</span></span></td>' +
          '<td class="cell-muted">' + App.escapeHtml(s.remark || '—') + '</td>' +
          '</tr>';
      }).join('');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
