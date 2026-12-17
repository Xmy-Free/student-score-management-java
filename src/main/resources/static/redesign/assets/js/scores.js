/* 成绩管理 / 我的成绩 · 列表、筛选、录入表单、导入导出（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var session = App.session();
    var isStudent = session.role === 2;
    var esc = App.escapeHtml;

    var tbody = document.getElementById('scoreBody');
    var table = document.getElementById('scoreTable');
    var filterStudent = document.getElementById('filterStudent');
    var filterCourse = document.getElementById('filterCourse');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var btnSearch = document.getElementById('btnSearch');
    var btnReset = document.getElementById('btnReset');
    var btnImport = document.getElementById('btnImport');
    var btnExport = document.getElementById('btnExport');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');

    var state = { studentId: '', courseId: '', page: 1, pageSize: 8, selected: {} };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function filtered() {
      var me = isStudent ? currentStudent() : null;
      return db.scores.filter(function (s) {
        if (isStudent && (!me || s.studentId !== me.id)) return false;
        if (state.studentId && String(s.studentId) !== String(state.studentId)) return false;
        if (state.courseId && String(s.courseId) !== String(state.courseId)) return false;
        return true;
      }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }

    function currentStudent() {
      return db.students.find(function (s) { return s.id === session.id; }) ||
        db.students.find(function (s) { return s.username === session.name; }) || db.students[0];
    }

    function scoreCell(score) {
      var meta = App.scoreMeta(score);
      var num = Number(score);
      return '<span class="score-cell"><span class="score-num' + (num < 60 ? ' is-fail' : '') + '">' + num.toFixed(1) + '</span>' +
        '<span class="badge badge--' + meta.cls + '">' + meta.label + '</span></span>';
    }

    function rowHtml(s) {
      var selected = !!state.selected[s.id];
      var sname = SMData.studentName(s.studentId);
      var cname = SMData.courseName(s.courseId);
      var remark = s.remark || '';
      if (isStudent) {
        return '<tr data-id="' + s.id + '">' +
          '<td><span class="cell-strong">' + esc(cname) + '</span></td>' +
          '<td>' + scoreCell(s.score) + '</td>' +
          '<td class="cell-muted">' + (remark ? esc(remark) : '<span class="cell-dash">—</span>') + '</td>' +
          '</tr>';
      }
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + s.id + '">' +
        '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + s.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(sname + ' 的 ' + cname + ' 成绩') + '"></td>' +
        '<td><span class="name-cell"><span class="avatar avatar--sm" aria-hidden="true">' + esc(String(sname).charAt(0)) + '</span>' +
          '<span class="cell-strong">' + esc(sname) + '</span></span></td>' +
        '<td>' + esc(cname) + '</td>' +
        '<td>' + scoreCell(s.score) + '</td>' +
        '<td class="cell-muted">' + (remark ? '<span class="cell-truncate cell-truncate--narrow" title="' + esc(remark) + '">' + esc(remark) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + s.id + '">' + App.icon('edit', 14) + '编辑</button>' +
          '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + s.id + '">' + App.icon('trash', 14) + '删除</button>' +
        '</div></td>' +
        '</tr>';
    }

    function syncBulkButton() {
      if (!btnBulkDelete) return;
      var n = selectedIds().length;
      btnBulkDelete.disabled = n === 0;
      btnBulkDelete.textContent = n ? '批量删除（' + n + '）' : '批量删除';
    }

    function syncCheckAll(pageRows) {
      if (!checkAll) return;
      var ids = pageRows.map(function (s) { return s.id; });
      var checked = ids.filter(function (id) { return state.selected[id]; }).length;
      checkAll.disabled = ids.length === 0;
      checkAll.checked = ids.length > 0 && checked === ids.length;
      checkAll.indeterminate = checked > 0 && checked < ids.length;
    }

    function render() {
      var rows = filtered();
      var pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * state.pageSize;
      var pageRows = rows.slice(start, start + state.pageSize);

      if (pageRows.length) {
        tbody.innerHTML = pageRows.map(rowHtml).join('');
      } else if (isStudent) {
        tbody.innerHTML = App.emptyRow(3, '暂无成绩记录', '老师录入成绩后，这里会显示你的课程成绩。');
      } else {
        var hasFilter = !!(state.studentId || state.courseId);
        tbody.innerHTML = App.emptyRow(6, '暂无成绩数据', hasFilter ? '调整学生或课程筛选后再试。' : '点击右上角「新增成绩」录入第一条成绩记录。',
          hasFilter ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
      }

      if (isStudent) {
        summary.textContent = rows.length ? '共 ' + rows.length + ' 条成绩记录' : '共 0 条成绩记录';
      } else {
        var filteredNow = !!(state.studentId || state.courseId);
        summary.textContent = (filteredNow ? '筛选出 ' + rows.length + ' 条 / 共 ' + db.scores.length + ' 条' : '共 ' + rows.length + ' 条记录') +
          (rows.length ? ' · 第 ' + state.page + ' / ' + pages + ' 页' : '');
      }
      App.pagination(pager, {
        page: state.page,
        pageSize: state.pageSize,
        total: rows.length,
        onChange: function (p) { state.page = p; render(); }
      });
      syncCheckAll(pageRows);
      syncBulkButton();
    }

    function syncSelects() {
      filterStudent.value = state.studentId;
      filterCourse.value = state.courseId;
    }

    function applyFilters() {
      state.studentId = filterStudent.value;
      state.courseId = filterCourse.value;
      state.page = 1;
      state.selected = {};
      render();
    }

    function resetFilters() {
      state.studentId = '';
      state.courseId = '';
      state.page = 1;
      state.selected = {};
      syncSelects();
      render();
    }

    function populateFilters() {
      if (!isStudent) {
        filterStudent.innerHTML = '<option value="">全部学生</option>' + db.students.slice().sort(function (a, b) { return a.id - b.id; }).map(function (s) {
          return '<option value="' + s.id + '">' + esc(s.username) + '</option>';
        }).join('');
      }
      filterCourse.innerHTML = '<option value="">全部课程</option>' + db.courses.map(function (c) {
        return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
      }).join('');
    }

    /* ---------- 录入 / 编辑 ---------- */
    function openForm(row) {
      var isEdit = !!row;
      var studentOptions = '<option value="">请选择学生</option>' + db.students.slice().sort(function (a, b) { return a.id - b.id; }).map(function (s) {
        return '<option value="' + s.id + '"' + (row && row.studentId === s.id ? ' selected' : '') + '>' + esc(s.username + '（' + s.sn + '）') + '</option>';
      }).join('');
      var courseOptions = '<option value="">请选择课程</option>' + db.courses.map(function (c) {
        return '<option value="' + c.id + '"' + (row && row.courseId === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var body = '<form class="form-grid" id="scoreForm" novalidate>' +
        '<div class="field span-full" data-field="studentId">' +
          '<label class="field-label" for="f-student">学生 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-student" aria-required="true" data-autofocus>' + studentOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="courseId">' +
          '<label class="field-label" for="f-course">课程 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-course" aria-required="true">' + courseOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="score">' +
          '<label class="field-label" for="f-score">成绩 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-score" type="number" min="0" max="100" step="0.5" inputmode="decimal" placeholder="0 - 100" aria-required="true" value="' + (row ? Number(row.score).toFixed(1) : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="remark">' +
          '<label class="field-label" for="f-remark">备注</label>' +
          '<input class="input" id="f-remark" type="text" maxlength="100" autocomplete="off" placeholder="可选" value="' + esc(row ? (row.remark || '') : '') + '">' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '录入成绩') + '</button>';

      App.openDrawer({
        title: isEdit ? '编辑成绩' : '新增成绩',
        subtitle: isEdit ? '修改学生成绩与备注' : '选择学生与课程，录入 0–100 分的成绩',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#scoreForm');
          panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          panel.querySelector('[data-act="save"]').addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(field, message) {
            var wrap = panel.querySelector('[data-field="' + field + '"]');
            if (!wrap) return;
            var err = wrap.querySelector('[data-error]');
            if (message) {
              wrap.classList.add('has-error');
              if (err) err.textContent = message;
              var control = wrap.querySelector('.input, .select');
              if (control) control.setAttribute('aria-invalid', 'true');
            } else {
              wrap.classList.remove('has-error');
              if (err) err.textContent = '';
              var c = wrap.querySelector('.input, .select');
              if (c) c.removeAttribute('aria-invalid');
            }
          }

          function save() {
            var ok = true;
            var firstInvalid = null;
            function check(field, msg) {
              if (msg) {
                ok = false;
                setError(field, msg);
                if (!firstInvalid) firstInvalid = panel.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select');
              } else setError(field, '');
            }
            var studentVal = panel.querySelector('#f-student').value;
            check('studentId', !studentVal ? '请选择学生' : '');
            var courseVal = panel.querySelector('#f-course').value;
            check('courseId', !courseVal ? '请选择课程' : '');
            var scoreRaw = panel.querySelector('#f-score').value.trim();
            var scoreNum = Number(scoreRaw);
            var scoreError = '';
            if (scoreRaw === '') scoreError = '请输入成绩';
            else if (!isFinite(scoreNum) || scoreNum < 0 || scoreNum > 100) scoreError = '成绩范围为 0–100';
            check('score', scoreError);
            if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

            var remark = panel.querySelector('#f-remark').value.trim();
            var payload = {
              studentId: Number(studentVal),
              courseId: Number(courseVal),
              score: Math.round(scoreNum * 100) / 100,
              remark: remark
            };
            var added = false;
            if (isEdit) {
              row.studentId = payload.studentId;
              row.courseId = payload.courseId;
              row.score = payload.score;
              row.remark = payload.remark;
              App.toast('修改成功', 'success');
            } else {
              db.scores.push({ id: SMData.nextId(db.scores), studentId: payload.studentId, courseId: payload.courseId, score: payload.score, remark: payload.remark });
              added = true;
              App.toast('添加成功', 'success');
            }
            SMData.save();
            layer.close();
            if (added) {
              resetFilters();
              state.page = Math.max(1, Math.ceil(filtered().length / state.pageSize));
            }
            render();
          }
        }
      });
    }

    /* ---------- 导入 / 导出 ---------- */
    function openImport() {
      var body = '<div class="stack">' +
        '<label class="upload-zone" for="importFile">' +
          '<span class="upload-zone-icon" aria-hidden="true">' + App.icon('upload', 18) + '</span>' +
          '<span class="upload-zone-text"><strong>选择需要导入的表格文件</strong><span id="importFileName">支持 .xlsx / .xls / .csv，静态原型不上传文件</span></span>' +
          '<input type="file" id="importFile" accept=".xlsx,.xls,.csv">' +
        '</label>' +
        '<p class="field-hint" style="margin-top:12px;">表格需包含「学生姓名、课程名称、成绩、备注」四列；静态原型只演示选择文件与校验流程，不会写入数据库。</p>' +
        '<p class="field-hint" id="importResult" role="alert" style="margin-top:10px;"></p>' +
        '</div>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="import">开始导入</button>';

      App.openDrawer({
        title: '导入成绩',
        subtitle: '批量导入学生成绩记录',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var fileInput = panel.querySelector('#importFile');
          var nameEl = panel.querySelector('#importFileName');
          var result = panel.querySelector('#importResult');
          panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          fileInput.addEventListener('change', function () {
            result.textContent = '';
            nameEl.textContent = fileInput.files && fileInput.files[0] ? '已选择：' + fileInput.files[0].name : '支持 .xlsx / .xls / .csv，静态原型不上传文件';
          });
          panel.querySelector('[data-act="import"]').addEventListener('click', function () {
            var file = fileInput.files && fileInput.files[0];
            if (!file) {
              result.style.color = 'var(--danger-600)';
              result.textContent = '请选择需要导入的表格文件';
              fileInput.focus();
              return;
            }
            var ext = (file.name.split('.').pop() || '').toLowerCase();
            if (['xlsx', 'xls', 'csv'].indexOf(ext) === -1) {
              result.style.color = 'var(--danger-600)';
              result.textContent = '文件格式不支持，请选择 .xlsx / .xls / .csv 文件';
              return;
            }
            result.style.color = 'var(--success-600)';
            result.textContent = '已读取「' + file.name + '」（' + Math.max(1, Math.round(file.size / 1024)) + ' KB）。静态原型不写入数据库；接入后端后将提交至成绩导入接口。';
            App.toast('文件校验通过（演示模式，未写入数据库）', 'success');
          });
        }
      });
    }

    function exportCsv() {
      var rows = filtered();
      if (!rows.length) {
        App.toast('当前没有可导出的成绩记录', 'info');
        return;
      }
      function csvCell(v) {
        var text = String(v === null || v === undefined ? '' : v);
        return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
      }
      var lines = [['学生姓名', '课程名称', '成绩', '备注'].join(',')];
      rows.forEach(function (s) {
        lines.push([SMData.studentName(s.studentId), SMData.courseName(s.courseId), Number(s.score).toFixed(1), s.remark || ''].map(csvCell).join(','));
      });
      var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '成绩导出_' + String(db.meta && db.meta.term ? db.meta.term.replace(/\s+/g, '') : '成绩') + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      App.toast('已导出 ' + rows.length + ' 条成绩记录（CSV）', 'success');
    }

    /* ---------- 事件 ---------- */
    filterStudent.addEventListener('change', applyFilters);
    filterCourse.addEventListener('change', applyFilters);
    btnSearch.addEventListener('click', function () {
      applyFilters();
      btnSearch.classList.remove('is-spinning');
      void btnSearch.offsetWidth;
      btnSearch.classList.add('is-spinning');
    });
    btnReset.addEventListener('click', resetFilters);
    btnAdd.addEventListener('click', function () { openForm(null); });
    btnImport.addEventListener('click', openImport);
    btnExport.addEventListener('click', exportCsv);

    document.getElementById('btnRefresh').addEventListener('click', function () {
      var btn = this;
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      render();
    });

    if (!isStudent) {
      checkAll.addEventListener('change', function () {
        var rows = filtered().slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
        rows.forEach(function (s) { state.selected[s.id] = checkAll.checked; });
        render();
      });

      tbody.addEventListener('change', function (e) {
        var box = e.target.closest('.row-check');
        if (!box) return;
        state.selected[Number(box.getAttribute('data-id'))] = box.checked;
        render();
      });

      btnBulkDelete.addEventListener('click', function () {
        var ids = selectedIds();
        if (!ids.length) return;
        App.confirm({
          title: '删除成绩',
          message: '确定删除选中的 ' + ids.length + ' 条成绩记录吗？该操作不可撤销。',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            db.scores = db.scores.filter(function (s) { return ids.indexOf(s.id) === -1; });
            state.selected = {};
            SMData.save();
            App.toast('删除成功', 'success');
            render();
          }
        });
      });
    }

    tbody.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="clear-filters"]')) { resetFilters(); return; }
      if (isStudent) return;
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = db.scores.find(function (s) { return s.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        App.confirm({
          title: '删除成绩',
          message: '确定删除「' + SMData.studentName(row.studentId) + ' · ' + SMData.courseName(row.courseId) + '」的成绩记录吗？该操作不可撤销。',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            db.scores = db.scores.filter(function (s) { return s.id !== id; });
            delete state.selected[id];
            SMData.save();
            App.toast('删除成功', 'success');
            render();
          }
        });
      }
    });

    /* ---------- 学生只读视图 ---------- */
    if (isStudent) {
      document.getElementById('pageTitle').textContent = '我的成绩';
      document.getElementById('pageSubtitle').textContent = '查看我的课程成绩与备注。';
      document.getElementById('pageActions').hidden = true;
      document.getElementById('studentFilterWrap').hidden = true;
      document.getElementById('toolbar').querySelectorAll('#btnBulkDelete, #btnImport, #btnExport').forEach(function (el) { el.hidden = true; });
      table.classList.remove('data-table--scores');
      table.classList.add('data-table--recent');
      table.querySelector('thead tr').innerHTML = '<th>课程名称</th><th>成绩</th><th>备注</th>';
    }

    populateFilters();

    var initialCourse = App.queryParam('courseId');
    if (initialCourse) state.courseId = initialCourse;
    syncSelects();
    render();

    if (!isStudent && App.queryParam('action') === 'add') openForm(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
