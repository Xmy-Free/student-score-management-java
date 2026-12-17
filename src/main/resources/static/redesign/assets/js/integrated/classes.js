/* 整合版班级管理：复用 /api/classes、/api/teachers 与 /college/getCollegeList（人数由后端聚合；学院与班主任按同一学院校验；有学生时删除返回 409） */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;
    var body = document.body;
    var tbody = document.getElementById('classBody');
    if (!tbody) return;

    var esc = UI.escapeHtml;
    var canDelete = body.getAttribute('data-admin') === 'true';
    var colCount = canDelete ? 8 : 7;
    var searchInput = document.getElementById('searchInput');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');
    var panel = tbody.closest('.panel');

    var state = { q: '', page: 1, pageSize: 8, selected: {}, rows: [], total: 0, pages: 1, loaded: false, colleges: [], teachers: [] };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function rowHtml(c) {
      var selected = !!state.selected[c.id];
      var info = c.info || '';
      var college = c.collegeName ? esc(c.collegeName) : (c.collegeId ? '学院 #' + esc(c.collegeId) : '<span class="cell-dash">—</span>');
      var head = c.headTeacherName ? '<span class="cell-truncate cell-truncate--narrow" title="' + esc(c.headTeacherName) + '">' + esc(c.headTeacherName) + '</span>' : '<span class="cell-dash">未指定</span>';
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + c.id + '">' +
        (canDelete ? '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + c.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(c.name) + '"></td>' : '') +
        '<td class="col-num mono">' + c.id + '</td>' +
        '<td><span class="cell-strong">' + esc(c.name) + '</span></td>' +
        '<td>' + college + '</td>' +
        '<td>' + head + '</td>' +
        '<td>' + (info ? '<span class="cell-truncate cell-truncate--wide cell-muted" title="' + esc(info) + '">' + esc(info) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-num"><span class="cell-strong">' + (Number(c.studentCount) || 0) + '</span> 人</td>' +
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
        tbody.innerHTML = UI.emptyRow(colCount, '暂无班级数据',
          state.q ? '调整搜索关键词后再试。' : '点击右上角「新增班级」创建第一个班级。',
          state.q ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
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
      if (!state.loaded) tbody.innerHTML = UI.skeletonRows(colCount, 6);
      if (panel) panel.setAttribute('aria-busy', 'true');
      var params = { page: state.page, size: state.pageSize };
      if (state.q) params.name = state.q;
      Api.get('/api/classes', params).then(function (res) {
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

    function loadMeta() {
      var collegeReq = Api.request('/college/getCollegeList', { method: 'POST', body: {} }).then(function (res) {
        var list = Array.isArray(res) ? res : ((res && res.data) || []);
        state.colleges = list.filter(function (c) { return c && c.id != null; }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
      }).catch(function () { state.colleges = []; });

      var teacherReq = Api.get('/api/teachers', { page: 1, size: 100 }).then(function (res) {
        var rows = (res && res.records) || [];
        state.teachers = rows.filter(function (t) { return t && t.id != null; }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
      }).catch(function () { state.teachers = []; });

      return Promise.all([collegeReq, teacherReq]);
    }

    function goLastPageAfterCreate() {
      searchInput.value = '';
      state.q = '';
      state.page = 1;
      state.selected = {};
      Api.get('/api/classes', { page: 1, size: 1 }).then(function (res) {
        var total = (res && res.total) || 0;
        state.page = Math.max(1, Math.ceil(total / state.pageSize));
        load();
      }).catch(function () { state.page = 1; load(); });
    }

    function headTeacherOptionsHtml(collegeId, selectedId, currentClazzId) {
      var html = '<option value="">未指定</option>';
      if (!collegeId) return html;
      state.teachers.forEach(function (t) {
        if (String(t.collegeId) !== String(collegeId)) return;
        // 一人最多带一个班：已被其他班级选为班主任的教师不再出现
        if (t.headClazzId && String(t.headClazzId) !== String(currentClazzId == null ? '' : currentClazzId)) return;
        var selected = String(t.id) === String(selectedId);
        html += '<option value="' + t.id + '"' + (selected ? ' selected' : '') + '>' + esc(t.username) + (t.title ? '（' + esc(t.title) + '）' : '') + '</option>';
      });
      return html;
    }

    function collegeOptionsHtml(selectedId) {
      var html = '<option value="">请选择学院</option>';
      state.colleges.forEach(function (c) {
        html += '<option value="' + c.id + '"' + (String(c.id) === String(selectedId) ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      });
      return html;
    }

    function openForm(row) {
      var isEdit = !!row;
      var currentCollegeId = row && row.collegeId != null ? String(row.collegeId) : '';
      var currentHeadId = isEdit && row.headTeacherId != null ? String(row.headTeacherId) : '';
      var bodyHtml = '<form class="form-grid" id="classForm" novalidate>' +
        '<div class="field span-full" data-field="name">' +
          '<label class="field-label" for="f-name">班级名称 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-name" type="text" maxlength="32" autocomplete="off" placeholder="请输入班级名称" data-autofocus value="' + esc(row ? row.name : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="collegeId">' +
          '<label class="field-label" for="f-collegeId">所属学院 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-collegeId" aria-required="true">' + collegeOptionsHtml(currentCollegeId) + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="headTeacherId">' +
          '<label class="field-label" for="f-headTeacherId">班主任</label>' +
          '<select class="select" id="f-headTeacherId">' + headTeacherOptionsHtml(currentCollegeId, currentHeadId, isEdit ? row.id : '') + '</select>' +
          '<span class="field-hint">可选；仅列出所属学院相同且尚未担任其他班级班主任的教师。</span>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="info">' +
          '<label class="field-label" for="f-info">班级介绍</label>' +
          '<textarea class="textarea" id="f-info" maxlength="128" placeholder="选填，简要介绍该班级">' + esc(row ? (row.info || '') : '') + '</textarea>' +
          '<span class="field-hint">最多 128 个字符，将展示在班级列表中。</span>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '创建班级') + '</button>';

      UI.openDrawer({
        title: isEdit ? '编辑班级' : '新增班级',
        subtitle: isEdit ? '更新班级信息、所属学院与班主任' : '填写班级信息并选择所属学院；带 * 为必填项',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var form = p.querySelector('#classForm');
          var saveBtn = p.querySelector('[data-act="save"]');
          var busy = false;
          p.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          saveBtn.addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(field, message) {
            var wrap = p.querySelector('[data-field="' + field + '"]');
            if (!wrap) return;
            var err = wrap.querySelector('[data-error]');
            var control = wrap.querySelector('.input, .textarea, .select');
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
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>保存中…</span>' : (isEdit ? '保存修改' : '创建班级');
          }

          var collegeSelect = p.querySelector('#f-collegeId');
          var headSelect = p.querySelector('#f-headTeacherId');
          collegeSelect.addEventListener('change', function () {
            setError('collegeId', '');
            setError('headTeacherId', '');
            headSelect.innerHTML = headTeacherOptionsHtml(collegeSelect.value, '', isEdit ? row.id : '');
          });

          function save() {
            if (busy) return;
            var name = p.querySelector('#f-name').value.trim();
            var info = p.querySelector('#f-info').value.trim();
            var collegeId = collegeSelect.value;
            if (!name) {
              setError('name', '请输入班级名称');
              p.querySelector('#f-name').focus();
              return;
            }
            if (name.length > 32) {
              setError('name', '班级名称不能超过 32 个字符');
              p.querySelector('#f-name').focus();
              return;
            }
            if (!collegeId) {
              setError('collegeId', '请选择所属学院');
              collegeSelect.focus();
              return;
            }
            if (info.length > 128) {
              setError('info', '班级简介不能超过 128 个字符');
              p.querySelector('#f-info').focus();
              return;
            }
            setError('name', '');
            setError('info', '');
            setError('collegeId', '');
            setError('headTeacherId', '');
            var payload = {
              name: name,
              info: info,
              collegeId: Number(collegeId),
              headTeacherId: headSelect.value ? Number(headSelect.value) : null
            };
            setBusy(true);
            var req = isEdit ? Api.put('/api/classes/' + row.id, payload) : Api.post('/api/classes', payload);
            req.then(function () {
              layer.close();
              UI.toast(isEdit ? '修改成功' : '添加成功', 'success');
              if (isEdit) load();
              else goLastPageAfterCreate();
            }).catch(function (error) {
              setBusy(false);
              if (error && error.status === 401) return;
              var data = error && error.payload && error.payload.data;
              if (data && typeof data === 'object' && !Array.isArray(data)) {
                var mapped = false;
                Object.keys(data).forEach(function (key) {
                  if (p.querySelector('[data-field="' + key + '"]')) {
                    setError(key, data[key]);
                    mapped = true;
                  }
                });
                var first = p.querySelector('.has-error .input, .has-error .textarea, .has-error .select');
                if (first) first.focus();
                else if (!mapped) UI.toast((error && error.message) || '保存失败', 'error');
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
      if (e.target.closest('[data-act="clear-filters"]')) {
        searchInput.value = '';
        state.q = '';
        state.page = 1;
        state.selected = {};
        load();
        return;
      }
      var btn = e.target.closest('[data-act="edit"], [data-act="delete"]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = state.rows.find(function (c) { return c.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        UI.confirm({
          title: '删除班级',
          message: '将删除班级「' + row.name + '」，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            Api.del('/api/classes/' + id).then(function () {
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
          title: '批量删除班级',
          message: '将删除所选 ' + ids.length + ' 个班级，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            UI.bulkDelete('/api/classes', ids).then(function (result) {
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
    loadMeta().then(function () {
      load();
      if (UI.queryParam('action') === 'add') openForm(null);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
