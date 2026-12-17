/* 班级管理 · 列表、筛选、抽屉表单与批量删除（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var esc = App.escapeHtml;
    var tbody = document.getElementById('classBody');
    var searchInput = document.getElementById('searchInput');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');

    var state = { q: '', page: 1, pageSize: 8, selected: {} };

    function studentCount(clazzId) {
      return db.students.filter(function (s) { return s.clazzId === clazzId; }).length;
    }
    function teacherCount(clazzId) {
      return db.teachers.filter(function (t) { return t.clazzId === clazzId; }).length;
    }
    function hasMembers(clazzId) {
      return studentCount(clazzId) + teacherCount(clazzId) > 0;
    }
    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function filtered() {
      var q = state.q.toLowerCase();
      return db.classes.filter(function (c) {
        if (q && String(c.name).toLowerCase().indexOf(q) === -1 && String(c.info || '').toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }

    function rowHtml(c) {
      var selected = !!state.selected[c.id];
      var count = studentCount(c.id);
      var info = c.info || '';
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + c.id + '">' +
        '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + c.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(c.name) + '"></td>' +
        '<td class="col-num mono">' + c.id + '</td>' +
        '<td><span class="cell-strong">' + esc(c.name) + '</span></td>' +
        '<td>' + (info ? '<span class="cell-truncate cell-truncate--wide cell-muted" title="' + esc(info) + '">' + esc(info) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-num"><span class="cell-strong">' + count + '</span> 人</td>' +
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
        tbody.innerHTML = App.emptyRow(6, '暂无班级数据', state.q ? '调整搜索关键词后再试。' : '点击右上角「新增班级」创建第一个班级。',
          state.q ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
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

    function clearFilters() {
      state.q = '';
      state.page = 1;
      state.selected = {};
      searchInput.value = '';
      render();
    }

    function openForm(row) {
      var isEdit = !!row;
      var body = '<form class="form-grid" id="classForm" novalidate>' +
        '<div class="field span-full" data-field="name">' +
          '<label class="field-label" for="f-name">班级名称 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-name" type="text" maxlength="50" autocomplete="off" placeholder="请输入班级名称" data-autofocus value="' + esc(row ? row.name : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="info">' +
          '<label class="field-label" for="f-info">班级介绍</label>' +
          '<textarea class="textarea" id="f-info" maxlength="255" placeholder="选填，简要介绍该班级">' + esc(row ? (row.info || '') : '') + '</textarea>' +
          '<span class="field-hint">最多 255 个字符，将展示在班级列表中。</span>' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '创建班级') + '</button>';

      App.openDrawer({
        title: isEdit ? '编辑班级' : '新增班级',
        subtitle: isEdit ? '更新班级名称与介绍' : '填写班级基础信息',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#classForm');
          panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          panel.querySelector('[data-act="save"]').addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(message) {
            var wrap = panel.querySelector('[data-field="name"]');
            var err = wrap.querySelector('[data-error]');
            var input = panel.querySelector('#f-name');
            if (message) {
              wrap.classList.add('has-error');
              err.textContent = message;
              input.setAttribute('aria-invalid', 'true');
            } else {
              wrap.classList.remove('has-error');
              err.textContent = '';
              input.removeAttribute('aria-invalid');
            }
          }

          function save() {
            var name = panel.querySelector('#f-name').value.trim();
            if (!name) {
              setError('请输入班级名称');
              panel.querySelector('#f-name').focus();
              return;
            }
            setError('');
            var info = panel.querySelector('#f-info').value.trim();
            var added = false;
            if (isEdit) {
              row.name = name;
              row.info = info;
              App.toast('修改成功', 'success');
            } else {
              var maxId = db.classes.reduce(function (m, c) { return Math.max(m, Number(c.id) || 0); }, 0);
              db.classes.push({ id: maxId + 1, name: name, info: info });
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
      var row = db.classes.find(function (c) { return c.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        if (hasMembers(id)) {
          App.toast('该班级下仍有学生或教师，无法删除', 'error');
          return;
        }
        App.confirm({
          title: '删除班级',
          message: '将删除班级「' + row.name + '」，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            db.classes = db.classes.filter(function (c) { return c.id !== id; });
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
      var blocked = ids.some(function (id) { return hasMembers(id); });
      if (blocked) {
        App.toast('所选班级中仍有学生或教师，无法删除', 'error');
        return;
      }
      App.confirm({
        title: '批量删除班级',
        message: '将删除所选 ' + ids.length + ' 个班级，确认继续？',
        confirmText: '确认删除',
        danger: true,
        onConfirm: function () {
          db.classes = db.classes.filter(function (c) { return ids.indexOf(c.id) === -1; });
          state.selected = {};
          SMData.save();
          App.toast('删除成功', 'success');
          render();
        }
      });
    });

    var urlQ = App.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    render();
    if (App.queryParam('action') === 'add') openForm(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
