/* 课程管理 · 列表、筛选、抽屉表单与批量删除（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var esc = App.escapeHtml;
    var tbody = document.getElementById('courseBody');
    var searchInput = document.getElementById('searchInput');
    var teacherFilter = document.getElementById('teacherFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');

    var state = { q: '', teacherId: '', page: 1, pageSize: 8, selected: {} };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function filtered() {
      var q = state.q.toLowerCase();
      return db.courses.filter(function (c) {
        if (state.teacherId && String(c.teacherId) !== String(state.teacherId)) return false;
        if (q && String(c.name).toLowerCase().indexOf(q) === -1 && String(c.info || '').toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }

    function progressCell(c) {
      var ratio = c.maxNum > 0 ? c.selectedNum / c.maxNum : 0;
      var pct = Math.max(0, Math.min(100, ratio * 100));
      var full = c.selectedNum >= c.maxNum;
      var cls = ratio >= 0.9 ? ' progress-bar--warning' : '';
      return '<div class="progress-cell">' +
        '<span class="progress" role="img" aria-label="' + esc(c.name + ' 已选 ' + c.selectedNum + ' 人，上限 ' + c.maxNum + ' 人') + '">' +
          '<span class="progress-bar' + cls + '" style="display:block; width:' + pct.toFixed(1) + '%"></span></span>' +
        '<span class="progress-text">' + c.selectedNum + ' / ' + c.maxNum + '</span>' +
        (full ? '<span class="badge badge--warning">已满</span>' : '') +
        '</div>';
    }

    function rowHtml(c) {
      var selected = !!state.selected[c.id];
      var info = c.info || '';
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + c.id + '">' +
        '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + c.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(c.name) + '"></td>' +
        '<td><span class="cell-strong">' + esc(c.name) + '</span></td>' +
        '<td>' + esc(SMData.teacherName(c.teacherId)) + '</td>' +
        '<td class="cell-muted">' + (c.courseDate ? esc(c.courseDate) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td>' + progressCell(c) + '</td>' +
        '<td>' + (info ? '<span class="cell-truncate cell-truncate--narrow cell-muted" title="' + esc(info) + '">' + esc(info) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + c.id + '">' + App.icon('edit', 14) + '编辑</button>' +
          '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + c.id + '">' + App.icon('trash', 14) + '删除</button>' +
        '</div></td>' +
        '</tr>';
    }

    function syncBulkButton() {
      var n = selectedIds().length;
      btnBulkDelete.disabled = n === 0;
      btnBulkDelete.textContent = n ? '批量删除（' + n + '）' : '批量删除';
    }

    function syncCheckAll(pageRows) {
      var ids = pageRows.map(function (c) { return c.id; });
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
      } else {
        var hasFilter = !!(state.q || state.teacherId);
        tbody.innerHTML = App.emptyRow(7, '暂无课程数据', hasFilter ? '调整搜索关键词或授课教师筛选后再试。' : '点击右上角「新增课程」创建第一门课程。',
          hasFilter ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
      }
      summary.textContent = rows.length ? '共 ' + rows.length + ' 条记录 · 第 ' + state.page + ' / ' + pages + ' 页' : '共 0 条记录';
      App.pagination(pager, {
        page: state.page,
        pageSize: state.pageSize,
        total: rows.length,
        onChange: function (p) { state.page = p; render(); }
      });
      syncCheckAll(pageRows);
      syncBulkButton();
    }

    function populateTeacherFilter() {
      teacherFilter.innerHTML = '<option value="">全部授课教师</option>' + db.teachers.map(function (t) {
        return '<option value="' + t.id + '">' + esc(t.username) + '</option>';
      }).join('');
    }

    function clearFilters() {
      state.q = '';
      state.teacherId = '';
      state.page = 1;
      state.selected = {};
      searchInput.value = '';
      teacherFilter.value = '';
      render();
    }

    function openForm(row) {
      var isEdit = !!row;
      var teacherOptions = '<option value="">请选择授课教师</option>' + db.teachers.map(function (t) {
        return '<option value="' + t.id + '"' + (row && row.teacherId === t.id ? ' selected' : '') + '>' + esc(t.username) + '</option>';
      }).join('');

      var body = '<form class="form-grid" id="courseForm" novalidate>' +
        '<div class="field span-full" data-field="name">' +
          '<label class="field-label" for="f-name">课程名称 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-name" type="text" maxlength="60" autocomplete="off" placeholder="如：数据结构" data-autofocus value="' + esc(row ? row.name : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="teacherId">' +
          '<label class="field-label" for="f-teacher">授课教师 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-teacher" aria-required="true">' + teacherOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="courseDate">' +
          '<label class="field-label" for="f-date">上课时间</label>' +
          '<input class="input" id="f-date" type="text" maxlength="60" autocomplete="off" placeholder="如：周一 1-2 节" value="' + esc(row ? (row.courseDate || '') : '') + '">' +
        '</div>' +
        '<div class="field span-full" data-field="maxNum">' +
          '<label class="field-label" for="f-max">最大人数</label>' +
          '<input class="input" id="f-max" type="number" min="1" step="1" inputmode="numeric" placeholder="50" value="' + (row ? row.maxNum : 50) + '">' +
          '<span class="field-hint">默认为 50 人，选课人数达到上限后不再接受选课。</span>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="info">' +
          '<label class="field-label" for="f-info">课程介绍</label>' +
          '<textarea class="textarea" id="f-info" maxlength="300" placeholder="简要介绍课程内容与考核方式">' + esc(row ? (row.info || '') : '') + '</textarea>' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '新增课程') + '</button>';

      App.openDrawer({
        title: isEdit ? '编辑课程' : '新增课程',
        subtitle: isEdit ? '修改课程设置、授课教师与选课容量' : '填写课程基础信息并指定授课教师',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#courseForm');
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
            var name = panel.querySelector('#f-name').value.trim();
            check('name', !name ? '请输入课程名称' : '');
            var teacherVal = panel.querySelector('#f-teacher').value;
            check('teacherId', !teacherVal ? '请选择授课教师' : '');
            var maxRaw = panel.querySelector('#f-max').value.trim();
            var maxNum = Number(maxRaw);
            var maxError = '';
            if (maxRaw !== '' && (!/^\d+$/.test(maxRaw) || maxNum < 1 || maxNum > 999)) maxError = '最大人数应为 1–999 的整数';
            else if (isEdit && maxNum < row.selectedNum) maxError = '最大人数不能小于当前已选人数（' + row.selectedNum + ' 人）';
            check('maxNum', maxError);
            if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

            var payload = {
              name: name,
              teacherId: Number(teacherVal),
              courseDate: panel.querySelector('#f-date').value.trim(),
              maxNum: maxRaw === '' ? 50 : maxNum,
              info: panel.querySelector('#f-info').value.trim()
            };
            var added = false;
            if (isEdit) {
              row.name = payload.name;
              row.teacherId = payload.teacherId;
              row.courseDate = payload.courseDate;
              row.maxNum = payload.maxNum;
              row.info = payload.info;
              App.toast('修改成功', 'success');
            } else {
              db.courses.push({
                id: SMData.nextId(db.courses),
                name: payload.name,
                teacherId: payload.teacherId,
                courseDate: payload.courseDate,
                selectedNum: 0,
                maxNum: payload.maxNum,
                info: payload.info
              });
              added = true;
              App.toast('添加成功', 'success');
            }
            SMData.save();
            layer.close();
            if (added) {
              clearFilters();
              state.page = Math.max(1, Math.ceil(filtered().length / state.pageSize));
            }
            render();
          }
        }
      });
    }

    searchInput.addEventListener('input', App.debounce(function () {
      state.q = searchInput.value.trim();
      state.page = 1;
      state.selected = {};
      render();
    }, 120));

    teacherFilter.addEventListener('change', function () {
      state.teacherId = teacherFilter.value;
      state.page = 1;
      state.selected = {};
      render();
    });

    document.getElementById('btnRefresh').addEventListener('click', function () {
      var btn = this;
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      render();
    });

    btnAdd.addEventListener('click', function () { openForm(null); });

    checkAll.addEventListener('change', function () {
      var rows = filtered().slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
      rows.forEach(function (c) { state.selected[c.id] = checkAll.checked; });
      render();
    });

    tbody.addEventListener('change', function (e) {
      var box = e.target.closest('.row-check');
      if (!box) return;
      state.selected[Number(box.getAttribute('data-id'))] = box.checked;
      render();
    });

    tbody.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="clear-filters"]')) { clearFilters(); return; }
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = db.courses.find(function (c) { return c.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        App.confirm({
          title: '删除课程',
          message: '将删除课程「' + row.name + '」及其相关成绩记录，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            db.courses = db.courses.filter(function (c) { return c.id !== id; });
            db.scores = db.scores.filter(function (s) { return s.courseId !== id; });
            delete state.selected[id];
            SMData.save();
            App.toast('删除成功', 'success');
            render();
          }
        });
      }
    });

    btnBulkDelete.addEventListener('click', function () {
      var ids = selectedIds();
      if (!ids.length) return;
      App.confirm({
        title: '删除课程',
        message: '将删除所选 ' + ids.length + ' 门课程及其相关成绩记录，确认继续？',
        confirmText: '删除',
        danger: true,
        onConfirm: function () {
          db.courses = db.courses.filter(function (c) { return ids.indexOf(c.id) === -1; });
          db.scores = db.scores.filter(function (s) { return ids.indexOf(s.courseId) === -1; });
          state.selected = {};
          SMData.save();
          App.toast('删除成功', 'success');
          render();
        }
      });
    });

    populateTeacherFilter();
    var urlQ = App.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    render();
    if (App.queryParam('action') === 'add') openForm(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
