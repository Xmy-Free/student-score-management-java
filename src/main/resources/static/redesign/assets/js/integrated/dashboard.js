/* 整合版工作台：调用现有 /api/** 聚合真实数据（管理员/教师/学生三种视图） */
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
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;

    var body = document.body;
    var esc = UI.escapeHtml;
    var isStudent = body.getAttribute('data-student') === 'true';
    var userName = body.getAttribute('data-name') || '';
    var kpiGrid = document.getElementById('kpiGrid');
    var staffPanels = document.getElementById('staffPanels');
    var studentPanels = document.getElementById('studentPanels');
    var dashError = document.getElementById('dashError');
    var dashErrorText = document.getElementById('dashErrorText');
    var cachedClasses = null;

    document.getElementById('greetTitle').textContent = UI.greeting() + '，' + userName;
    document.getElementById('todayText').textContent = UI.today();
    document.getElementById('dashSubtitle').textContent = isStudent ? '你的成绩数据一览' : '教学运行数据一览';

    async function fetchAll(url, params) {
      var size = 100;
      var page = 1;
      var records = [];
      var total = 0;
      var pages = 1;
      do {
        var res = await Api.get(url, Object.assign({}, params || {}, { page: page, size: size }));
        var list = (res && res.records) || [];
        records = records.concat(list);
        total = res && typeof res.total === 'number' ? res.total : records.length;
        pages = res && typeof res.pages === 'number' ? res.pages : Math.ceil(total / size);
        page++;
      } while (page <= pages && page <= 25);
      return { records: records, total: total, pages: pages };
    }

    function hideError() {
      dashError.hidden = true;
      kpiGrid.hidden = false;
      if (staffPanels) staffPanels.hidden = false;
      if (studentPanels) studentPanels.hidden = false;
    }

    function showError(message) {
      dashErrorText.textContent = message || '请检查网络连接后重试。';
      dashError.hidden = false;
      kpiGrid.hidden = true;
      if (staffPanels) staffPanels.hidden = true;
      if (studentPanels) studentPanels.hidden = true;
    }

    function handleLoadError(error) {
      if (error && error.status === 401) return;
      showError((error && error.message) || '数据加载失败，请稍后重试。');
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
        '<span class="kpi-label"><span aria-hidden="true">' + UI.icon(item.icon, 16) + '</span>' + esc(item.label) + '</span>' +
        '<span class="kpi-value" data-kpi="' + item.key + '">0</span>' +
        '<span class="kpi-foot">' + esc(item.foot) + '</span>' + motif +
        '</div>';
    }

    function mountKpis(items) {
      kpiGrid.innerHTML = items.map(kpiHtml).join('');
      kpiGrid.setAttribute('aria-busy', 'false');
      items.forEach(function (item) {
        var el = kpiGrid.querySelector('[data-kpi="' + item.key + '"]');
        if (el) animateNumber(el, item.value, item.digits || 0, item.suffix || '');
      });
    }

    function chartWidth() {
      var host = document.getElementById('classChart');
      var w = host ? host.clientWidth - 24 : 625;
      if (!w || w < 100) w = 625;
      return Math.max(320, Math.min(960, Math.round(w)));
    }

    function renderChart(classes) {
      var host = document.getElementById('classChart');
      if (!host) return;
      var rows = classes.map(function (c) {
        return { name: c.name, short: SHORT_CLASS[c.name] || c.name, value: Number(c.studentCount) || 0 };
      });
      if (!rows.length) {
        host.innerHTML = '<div class="empty-state"><span class="empty-state-icon" aria-hidden="true">' + UI.icon('file', 24) + '</span>' +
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
      host.setAttribute('aria-busy', 'false');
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

    function renderRank(scores, courses) {
      var host = document.getElementById('courseRank');
      if (!host) return;
      var nameMap = {};
      (courses || []).forEach(function (c) { nameMap[c.id] = c.name; });
      var groups = {};
      scores.forEach(function (s) {
        if (!groups[s.courseId]) groups[s.courseId] = { sum: 0, count: 0, name: s.courseName || nameMap[s.courseId] || ('课程 #' + s.courseId) };
        groups[s.courseId].sum += Number(s.score) || 0;
        groups[s.courseId].count += 1;
      });
      var rows = Object.keys(groups).map(function (id) {
        var g = groups[id];
        return { name: g.name, count: g.count, avg: g.sum / g.count };
      }).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 8);

      if (!rows.length) {
        host.innerHTML = '<div class="empty-state"><span class="empty-state-icon" aria-hidden="true">' + UI.icon('file', 24) + '</span>' +
          '<p class="empty-state-title">暂无成绩数据</p><p class="empty-state-desc">录入成绩后，这里会展示课程平均分排行。</p></div>';
        return;
      }

      host.innerHTML = '<div class="rank-list">' + rows.map(function (row, i) {
        var width = Math.max(2, Math.min(100, row.avg));
        return '<div class="rank-item">' +
          '<span class="rank-no" aria-hidden="true">' + (i + 1 < 10 ? '0' + (i + 1) : (i + 1)) + '</span>' +
          '<div class="rank-head">' +
            '<span class="rank-name" title="' + esc(row.name) + '">' + esc(row.name) + '</span>' +
            '<span class="rank-count">' + row.count + ' 条</span>' +
            '<span class="rank-score">' + row.avg.toFixed(1) + '</span>' +
          '</div>' +
          '<div class="progress" role="img" aria-label="' + esc(row.name + ' 平均分 ' + row.avg.toFixed(1)) + '"><span class="progress-bar" style="display:block; width:' + width.toFixed(1) + '%"></span></div>' +
        '</div>';
      }).join('') + '</div>';
      host.setAttribute('aria-busy', 'false');
    }

    function renderRecentStudents(students, total) {
      var tbody = document.getElementById('recentStudentsBody');
      if (!tbody) return;
      var list = students.slice().sort(function (a, b) { return Number(b.id) - Number(a.id); }).slice(0, 5);
      if (!list.length) {
        tbody.innerHTML = UI.emptyRow(4, '还没有学生', '新增学生后，最新记录会显示在这里。');
      } else {
        tbody.innerHTML = list.map(function (s) {
          return '<tr>' +
            '<td><span class="name-cell"><span class="avatar avatar--sm" aria-hidden="true">' + esc(String(s.username || '').charAt(0)) + '</span>' +
              '<span class="cell-strong">' + esc(s.username) + '</span></span></td>' +
            '<td class="mono">' + esc(s.sn || '—') + '</td>' +
            '<td>' + esc(s.clazzName || '未分班') + '</td>' +
            '<td><span class="badge badge--neutral">' + esc(s.sex || '—') + '</span></td>' +
            '</tr>';
        }).join('');
      }
      var note = document.getElementById('recentStudentsNote');
      if (note) note.innerHTML = '<span>在册学生共 ' + (total || students.length) + ' 人</span><span>显示最近 5 位</span>';
    }

    function loadStaff() {
      Promise.all([
        fetchAll('/api/students'),
        fetchAll('/api/teachers'),
        fetchAll('/api/classes'),
        fetchAll('/api/courses'),
        fetchAll('/api/scores')
      ]).then(function (results) {
        var students = results[0];
        var teachers = results[1];
        var classes = results[2];
        var courses = results[3];
        var scores = results[4];
        cachedClasses = classes.records;

        mountKpis([
          { key: 'students', label: '学生总数', icon: 'students', value: students.total, foot: '全校在册学生', lead: true },
          { key: 'teachers', label: '教师总数', icon: 'teachers', value: teachers.total, foot: '授课教师' },
          { key: 'classes', label: '班级总数', icon: 'classes', value: classes.total, foot: '教学班级' },
          { key: 'courses', label: '课程总数', icon: 'courses', value: courses.total, foot: '开设课程' }
        ]);

        renderChart(classes.records);
        var overviewBody = document.getElementById('overviewBody');
        overviewBody.innerHTML = overviewHtml(scores.records);
        overviewBody.setAttribute('aria-busy', 'false');
        renderRank(scores.records, courses.records);
        renderRecentStudents(students.records, students.total);
        hideError();
      }).catch(handleLoadError);
    }

    function loadStudent() {
      fetchAll('/api/scores').then(function (scoresRes) {
        var scores = scoresRes.records;
        var total = scoresRes.total;
        var sum = 0, pass = 0, max = -Infinity;
        scores.forEach(function (s) {
          var v = Number(s.score) || 0;
          sum += v;
          if (v >= 60) pass += 1;
          if (v > max) max = v;
        });
        var has = scores.length > 0;
        mountKpis([
          { key: 'myCount', label: '我的成绩数', icon: 'scores', value: total, foot: '已录入成绩记录', lead: true },
          { key: 'myAvg', label: '平均分', icon: 'dashboard', value: has ? sum / scores.length : 0, digits: 1, foot: '个人成绩平均' },
          { key: 'myMax', label: '最高分', icon: 'scores', value: has ? max : 0, digits: 1, foot: '个人最好成绩' },
          { key: 'myPass', label: '及格率', icon: 'shield', value: has ? pass / scores.length * 100 : 0, digits: 1, suffix: '%', foot: '成绩合格占比' }
        ]);

        var stuOverviewBody = document.getElementById('stuOverviewBody');
        stuOverviewBody.innerHTML = overviewHtml(scores);
        stuOverviewBody.setAttribute('aria-busy', 'false');

        var recent = scores.slice().sort(function (a, b) { return Number(b.id) - Number(a.id); }).slice(0, 5);
        var tbody = document.getElementById('recentScoresBody');
        if (!recent.length) {
          tbody.innerHTML = UI.emptyRow(3, '暂无成绩记录', '老师录入成绩后，这里会显示最近记录。');
        } else {
          tbody.innerHTML = recent.map(function (s) {
            var meta = UI.scoreMeta(s.score);
            var num = Number(s.score);
            return '<tr>' +
              '<td class="cell-strong">' + esc(s.courseName || '—') + '</td>' +
              '<td><span class="score-cell"><span class="score-num' + (num < 60 ? ' is-fail' : '') + '">' + num.toFixed(1) + '</span>' +
                '<span class="badge badge--' + meta.cls + '">' + meta.label + '</span></span></td>' +
              '<td class="cell-muted">' + esc(s.remark || '—') + '</td>' +
              '</tr>';
          }).join('');
        }
        var scoreNote = document.getElementById('recentScoresNote');
        if (scoreNote) scoreNote.innerHTML = '<span>共 ' + total + ' 条成绩记录</span><span>显示最近 5 条</span>';
        hideError();
      }).catch(handleLoadError);
    }

    function load() {
      hideError();
      if (isStudent) loadStudent();
      else loadStaff();
    }

    var retry = document.getElementById('dashRetry');
    if (retry) retry.addEventListener('click', load);
    window.addEventListener('resize', UI.debounce(function () {
      if (!isStudent && cachedClasses) renderChart(cachedClasses);
    }, 160));

    load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
