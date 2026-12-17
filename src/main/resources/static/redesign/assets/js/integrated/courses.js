/* 整合版课程管理：复用 /api/courses 与 /api/teachers（选课进度由后端聚合；删除仅管理员） */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;
    var body = document.body;
    var tbody = document.getElementById('courseBody');
    if (!tbody) return;

    var esc = UI.escapeHtml;
    var canDelete = body.getAttribute('data-admin') === 'true';
    var colCount = canDelete ? 7 : 6;
    var searchInput = document.getElementById('searchInput');
    var teacherFilter = document.getElementById('teacherFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');
    var panel = tbody.closest('.panel');

    var state = { q: '', teacherId: '', page: 1, pageSize: 8, selected: {}, rows: [], total: 0, pages: 1, loaded: false, teachers: [] };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function progressCell(c) {
      var selected = Number(c.selectedNum) || 0;
      var max = Number(c.maxNum) || 0;
      var ratio = max > 0 ? selected / max : 0;
      var pct = Math.max(0, Math.min(100, ratio * 100));
      var full = max > 0 && selected >= max;
      var cls = ratio >= 0.9 ? ' progress-bar--warning' : '';
      return '<div class="progress-cell">' +
        '<span class="progress" role="img" aria-label="' + esc(c.name + ' 已选 ' + selected + ' 人，上限 ' + max + ' 人') + '">' +
          '<span class="progress-bar' + cls + '" style="display:block; width:' + pct.toFixed(1) + '%"></span></span>' +
        '<span class="progress-text">' + selected + ' / ' + max + '</span>' +
        (full ? '<span class="badge badge--warning">已满</span>' : '') +
        '</div>';
    }

    function rowHtml(c) {
      var isSelected = !!state.selected[c.id];
      var info = c.info || '';
      return '<tr' + (isSelected ? ' class="is-selected"' : '') + ' data-id="' + c.id + '">' +
        (canDelete ? '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + c.id + '"' + (isSelected ? ' checked' : '') + ' aria-label="选择 ' + esc(c.name) + '"></td>' : '') +
        '<td><span class="cell-strong">' + esc(c.name) + '</span></td>' +
        '<td>' + esc(c.teacherName || '未指定') + '</td>' +
        '<td class="cell-muted">' + (c.courseDate ? esc(c.courseDate) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td>' + progressCell(c) + '</td>' +
        '<td>' + (info ? '<span class="cell-truncate cell-truncate--narrow cell-muted" title="' + esc(info) + '">' + esc(info) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + c.id + '">' + UI.icon('edit', 14) + '编辑</button>' +
          (canDelete ? '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + c.id + '">' + UI.icon('trash', 14) + '删除</button>' : '') +
        '</div></td>' +
        '</tr>';
    }

    function syncBulkButton() {
      if (!btnBulkDelete) return;
      var n = selectedIds().length;
      btnBulkDelete.disabled = n === 0;
      btnBulkDelete.textContent = n ? '批量删除（' + n + '）' : '批量删除';
    }

    function syncCheckAll() {
      if (!checkAll) return;
      var ids = state.rows.map(function (c) { return c.id; });
      var checked = ids.filter(function (id) { return state.selected[id]; }).length;
      checkAll.disabled = ids.length === 0;
      checkAll.checked = ids.length > 0 && checked === ids.length;
      checkAll.indeterminate = checked > 0 && checked < ids.length;
    }

    function render() {
      if (state.rows.length) {
        tbody.innerHTML = state.rows.map(rowHtml).join('');
      } else {
        var hasFilter = !!(state.q || state.teacherId);
        tbody.innerHTML = UI.emptyRow(colCount, '暂无课程数据',
          hasFilter ? '调整搜索关键词或授课教师筛选后再试。' : '点击右上角「新增课程」创建第一门课程。',
          hasFilter ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
      }
      summary.textContent = state.total ? '共 ' + state.total + ' 条记录 · 第 ' + state.page + ' / ' + state.pages + ' 页' : '共 0 条记录';
      UI.pagination(pager, {
        page: state.page,
        pageSize: state.pageSize,
        total: state.total,
        onChange: function (p) { state.page = p; load(); }
      });
      syncCheckAll();
      syncBulkButton();
      if (panel) panel.setAttribute('aria-busy', 'false');
    }

    function load() {
      if (!state.loaded) tbody.innerHTML = UI.skeletonRows(colCount, 7);
      if (panel) panel.setAttribute('aria-busy', 'true');
      var params = { page: state.page, size: state.pageSize };
      if (state.q) params.name = state.q;
      if (state.teacherId) params.teacherId = state.teacherId;
      Api.get('/api/courses', params).then(function (res) {
        state.loaded = true;
        var total = res.total || 0;
        var pages = Math.max(1, res.pages || Math.ceil(total / state.pageSize));
        if (state.page > pages) { state.page = pages; return load(); }
        state.rows = res.records || [];
        state.total = total;
        state.pages = pages;
        render();
      }).catch(function (error) {
        state.loaded = false;
        if (error && error.status === 401) return;
        tbody.innerHTML = UI.errorRow(colCount, error.message);
        summary.textContent = '';
        pager.innerHTML = '';
        if (panel) panel.setAttribute('aria-busy', 'false');
      });
    }

    function loadTeachers() {
      return Api.get('/api/teachers', { page: 1, size: 100 }).then(function (res) {
        state.teachers = (res && res.records) || [];
        teacherFilter.innerHTML = '<option value="">全部授课教师</option>' + state.teachers.map(function (t) {
          return '<option value="' + t.id + '">' + esc(t.username) + '</option>';
        }).join('');
      }).catch(function () { state.teachers = []; });
    }

    function clearFilters() {
      searchInput.value = '';
      teacherFilter.value = '';
      state.q = '';
      state.teacherId = '';
      state.page = 1;
      state.selected = {};
    }

    function goLastPageAfterCreate() {
      clearFilters();
      Api.get('/api/courses', { page: 1, size: 1 }).then(function (res) {
        var total = (res && res.total) || 0;
        state.page = Math.max(1, Math.ceil(total / state.pageSize));
        load();
      }).catch(function () { state.page = 1; load(); });
    }

    function openForm(row) {
      var isEdit = !!row;
      var teacherOptions = '<option value="">请选择授课教师</option>' + state.teachers.map(function (t) {
        return '<option value="' + t.id + '"' + (row && row.teacherId === t.id ? ' selected' : '') + '>' + esc(t.username) + '</option>';
      }).join('');

      var bodyHtml = '<form class="form-grid" id="courseForm" novalidate>' +
        '<div class="field span-full" data-field="name">' +
          '<label class="field-label" for="f-name">课程名称 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-name" type="text" maxlength="32" autocomplete="off" placeholder="如：数据结构" data-autofocus value="' + esc(row ? row.name : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="teacherId">' +
          '<label class="field-label" for="f-teacher">授课教师 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-teacher" aria-required="true">' + teacherOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="courseDate">' +
          '<label class="field-label" for="f-date">上课时间</label>' +
          '<input class="input" id="f-date" type="text" maxlength="32" autocomplete="off" placeholder="如：周一 1-2 节" value="' + esc(row ? (row.courseDate || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="maxNum">' +
          '<label class="field-label" for="f-max">最大人数 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-max" type="number" min="1" max="200" step="1" inputmode="numeric" placeholder="1–200" value="' + (row ? row.maxNum : 50) + '" aria-required="true">' +
          '<span class="field-hint">1–200 人，默认为 50 人；不得小于当前已选人数，达到上限后不再接受选课。</span>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="info">' +
          '<label class="field-label" for="f-info">课程介绍</label>' +
          '<textarea class="textarea" id="f-info" maxlength="128" placeholder="简要介绍课程内容与考核方式">' + esc(row ? (row.info || '') : '') + '</textarea>' +
          '<span class="field-hint">最多 128 个字符。</span>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '新增课程') + '</button>';

      UI.openDrawer({
        title: isEdit ? '编辑课程' : '新增课程',
        subtitle: isEdit ? '修改课程设置、授课教师与选课容量' : '填写课程基础信息并指定授课教师；带 * 为必填项',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var form = p.querySelector('#courseForm');
          var saveBtn = p.querySelector('[data-act="save"]');
          var busy = false;
          p.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          saveBtn.addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(field, message) {
            var wrap = p.querySelector('[data-field="' + field + '"]');
            if (!wrap) return;
            var err = wrap.querySelector('[data-error]');
            var control = wrap.querySelector('.input, .select, .textarea');
            if (message) {
              wrap.classList.add('has-error');
              if (err) err.textContent = message;
              if (control) control.setAttribute('aria-invalid', 'true');
            } else {
              wrap.classList.remove('has-error');
              if (err) err.textContent = '';
              if (control) control.removeAttribute('aria-invalid');
            }
          }

          function setBusy(loading) {
            busy = loading;
            saveBtn.disabled = loading;
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>保存中…</span>' : (isEdit ? '保存修改' : '新增课程');
          }

          function validate() {
            var ok = true;
            var firstInvalid = null;
            function check(field, msg) {
              if (msg) {
                ok = false;
                setError(field, msg);
                if (!firstInvalid) firstInvalid = p.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select, [data-field="' + field + '"] .textarea');
              } else setError(field, '');
            }
            var name = p.querySelector('#f-name').value.trim();
            check('name', !name ? '请输入课程名称' : '');
            check('teacherId', !p.querySelector('#f-teacher').value ? '请选择授课教师' : '');
            var date = p.querySelector('#f-date').value.trim();
            check('courseDate', date.length > 32 ? '上课时间不能超过 32 个字符' : '');
            var maxRaw = p.querySelector('#f-max').value.trim();
            var maxNum = Number(maxRaw);
            var maxError = '';
            if (maxRaw === '') maxError = '请输入最大人数';
            else if (!/^\d+$/.test(maxRaw) || maxNum < 1 || maxNum > 200) maxError = '最大人数应为 1–200 的整数';
            else if (isEdit && maxNum < (Number(row.selectedNum) || 0)) maxError = '最大人数不能小于当前已选人数（' + row.selectedNum + ' 人）';
            check('maxNum', maxError);
            var info = p.querySelector('#f-info').value.trim();
            check('info', info.length > 128 ? '课程简介不能超过 128 个字符' : '');
            if (!ok && firstInvalid) firstInvalid.focus();
            return ok;
          }

          function save() {
            if (busy) return;
            if (!validate()) return;
            var payload = {
              name: p.querySelector('#f-name').value.trim(),
              teacherId: Number(p.querySelector('#f-teacher').value),
              courseDate: p.querySelector('#f-date').value.trim(),
              maxNum: Number(p.querySelector('#f-max').value.trim()),
              info: p.querySelector('#f-info').value.trim()
            };
            setBusy(true);
            var req = isEdit ? Api.put('/api/courses/' + row.id, payload) : Api.post('/api/courses', payload);
            req.then(function () {
              layer.close();
              UI.toast(isEdit ? '修改成功' : '添加成功', 'success');
              if (isEdit) load();
              else goLastPageAfterCreate();
            }).catch(function (error) {
              setBusy(false);
              if (error && error.status === 401) return;
              var data = error && error.payload && error.payload.data;
              var matched = false;
              if (data && typeof data === 'object' && !Array.isArray(data)) {
                Object.keys(data).forEach(function (key) {
                  if (p.querySelector('[data-field="' + key + '"]')) {
                    setError(key, data[key]);
                    matched = true;
                  }
                });
              }
              if (matched) {
                var first = p.querySelector('.has-error .input, .has-error .select, .has-error .textarea');
                if (first) first.focus();
              } else {
                UI.toast((error && error.message) || '保存失败，请稍后重试', 'error');
              }
            });
          }
        }
      });
    }

    searchInput.addEventListener('input', UI.debounce(function () {
      state.q = searchInput.value.trim();
      state.page = 1;
      state.selected = {};
      load();
    }, 240));

    teacherFilter.addEventListener('change', function () {
      state.q = searchInput.value.trim();
      state.teacherId = teacherFilter.value;
      state.page = 1;
      state.selected = {};
      load();
    });

    document.getElementById('btnRefresh').addEventListener('click', function () {
      var btn = this;
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      load();
    });

    btnAdd.addEventListener('click', function () { openForm(null); });

    if (checkAll) {
      checkAll.addEventListener('change', function () {
        state.rows.forEach(function (c) { state.selected[c.id] = checkAll.checked; });
        render();
      });
    }

    tbody.addEventListener('change', function (e) {
      var box = e.target.closest('.row-check');
      if (!box) return;
      state.selected[Number(box.getAttribute('data-id'))] = box.checked;
      render();
    });

    tbody.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="retry"]')) { load(); return; }
      if (e.target.closest('[data-act="clear-filters"]')) { clearFilters(); load(); return; }
      var btn = e.target.closest('[data-act="edit"], [data-act="delete"]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = state.rows.find(function (c) { return c.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        UI.confirm({
          title: '删除课程',
          message: '将删除课程「' + row.name + '」及其相关成绩记录，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            Api.del('/api/courses/' + id).then(function () {
              UI.toast('删除成功', 'success');
              delete state.selected[id];
              if (state.rows.length === 1 && state.page > 1) state.page--;
              load();
            }).catch(function (error) {
              if (error && error.status !== 401) UI.toast((error && error.message) || '删除失败', 'error');
              load();
            });
          }
        });
      }
    });

    if (btnBulkDelete) {
      btnBulkDelete.addEventListener('click', function () {
        var ids = selectedIds();
        if (!ids.length) return;
        UI.confirm({
          title: '删除课程',
          message: '将删除所选 ' + ids.length + ' 门课程及其相关成绩记录，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            UI.bulkDelete('/api/courses', ids).then(function (result) {
              state.selected = {};
              if (result.errors.length) UI.toast('已删除 ' + result.ok + ' 条，' + result.errors.length + ' 条失败：' + result.errors[0], 'error');
              else UI.toast('删除成功', 'success');
              load();
            });
          }
        });
      });
    }

    var urlQ = UI.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    var openAdd = UI.queryParam('action') === 'add';
    loadTeachers().then(function () {
      load();
      if (openAdd) openForm(null);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
