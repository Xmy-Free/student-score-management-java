/* 整合版教师管理：复用 /api/teachers、/api/classes 与 /college/getCollegeList（删除仅管理员；有授课课程时提示后端 409 文案） */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;
    var body = document.body;
    var tbody = document.getElementById('teacherBody');
    if (!tbody) return;

    var esc = UI.escapeHtml;
    var canDelete = body.getAttribute('data-admin') === 'true';
    var colCount = canDelete ? 11 : 10;
    var searchInput = document.getElementById('searchInput');
    var collegeFilter = document.getElementById('collegeFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');
    var panel = tbody.closest('.panel');
    var TITLES = ['助教', '讲师', '副教授', '教授'];
    var EDUCATIONS = ['专科', '本科', '硕士', '博士'];

    var state = { q: '', collegeId: '', page: 1, pageSize: 8, selected: {}, rows: [], total: 0, pages: 1, loaded: false, colleges: [] };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function friendlyError(error) {
      var message = (error && error.message) || '操作失败，请稍后重试';
      if (message.indexOf('force=true') !== -1) return '该教师存在授课课程，请先转移课程后再删除';
      return message;
    }

    function collegeLabel(t) {
      if (t.collegeName) return esc(t.collegeName);
      if (t.collegeId) return '学院 #' + esc(t.collegeId);
      return '<span class="cell-dash">—</span>';
    }

    function rowHtml(t) {
      var selected = !!state.selected[t.id];
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + t.id + '">' +
        (canDelete ? '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + t.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(t.username) + '"></td>' : '') +
        '<td class="mono">' + esc(t.sn || '—') + '</td>' +
        '<td><div class="cell-person">' + UI.photoTile(t.username, t.photo) + '<span class="cell-strong">' + esc(t.username) + '</span></div></td>' +
        '<td><span class="badge badge--neutral">' + esc(t.sex || '—') + '</span></td>' +
        '<td>' + collegeLabel(t) + '</td>' +
        '<td>' + (t.title ? '<span class="badge badge--neutral">' + esc(t.title) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
        '<td>' + (t.education ? esc(t.education) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td>' + (t.headClazzName ? '<span class="cell-truncate cell-truncate--narrow" title="' + esc(t.headClazzName) + '">' + esc(t.headClazzName) + '</span>' : '<span class="cell-dash">未带班</span>') + '</td>' +
        '<td class="tabnum">' + (t.mobile ? esc(t.mobile) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="tabnum">' + (t.qq ? esc(t.qq) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + t.id + '">' + UI.icon('edit', 14) + '编辑</button>' +
          (canDelete ? '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + t.id + '">' + UI.icon('trash', 14) + '删除</button>' : '') +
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
      var ids = state.rows.map(function (t) { return t.id; });
      var checked = ids.filter(function (id) { return state.selected[id]; }).length;
      checkAll.disabled = ids.length === 0;
      checkAll.checked = ids.length > 0 && checked === ids.length;
      checkAll.indeterminate = checked > 0 && checked < ids.length;
    }

    function render() {
      if (state.rows.length) {
        tbody.innerHTML = state.rows.map(rowHtml).join('');
      } else {
        var hasFilter = !!(state.q || state.collegeId);
        tbody.innerHTML = UI.emptyRow(colCount, '暂无教师数据',
          hasFilter ? '调整搜索关键词或学院筛选后再试。' : '点击右上角「新增教师」创建第一条教师记录。',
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
      if (state.collegeId) params.collegeId = state.collegeId;
      Api.get('/api/teachers', params).then(function (res) {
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
        tbody.innerHTML = UI.errorRow(colCount, friendlyError(error));
        summary.textContent = '';
        pager.innerHTML = '';
        if (panel) panel.setAttribute('aria-busy', 'false');
      });
    }

    function loadColleges() {
      return Api.request('/college/getCollegeList', { method: 'POST', body: {} }).then(function (res) {
        var list = Array.isArray(res) ? res : ((res && res.data) || []);
        state.colleges = list.filter(function (c) { return c && c.id != null; }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
        collegeFilter.innerHTML = '<option value="">全部学院</option>' + state.colleges.map(function (c) {
          return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
        }).join('');
      }).catch(function () {
        state.colleges = [];
        collegeFilter.innerHTML = '<option value="">全部学院</option>';
      });
    }

    function applyFilter() {
      state.q = searchInput.value.trim();
      state.collegeId = collegeFilter.value;
      state.page = 1;
      state.selected = {};
      load();
    }

    function clearFilters() {
      searchInput.value = '';
      collegeFilter.value = '';
      state.q = '';
      state.collegeId = '';
      state.page = 1;
      state.selected = {};
    }

    function goFirstPageAfterCreate() {
      // 教师列表接口按 id 倒序，新建记录位于第 1 页
      clearFilters();
      state.page = 1;
      load();
    }

    function selectOptions(values, selectedValue, placeholder) {
      var html = '<option value="">' + placeholder + '</option>';
      values.forEach(function (value) {
        html += '<option value="' + value + '"' + (value === selectedValue ? ' selected' : '') + '>' + value + '</option>';
      });
      return html;
    }

    function openForm(row) {
      var isEdit = !!row;
      var currentCollegeId = row && row.collegeId != null ? String(row.collegeId) : '';
      var collegeOptions = '<option value="">请选择学院</option>' + state.colleges.map(function (c) {
        return '<option value="' + c.id + '"' + (String(c.id) === currentCollegeId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var bodyHtml = '<form class="form-grid" id="teacherForm" novalidate>' +
        '<div class="field span-full" data-field="username">' +
          '<label class="field-label" for="f-username">姓名 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-username" type="text" maxlength="32" autocomplete="off" placeholder="请输入教师姓名" data-autofocus value="' + esc(row ? row.username : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        (isEdit ? '' :
        '<div class="field span-full" data-field="password">' +
          '<label class="field-label" for="f-password">密码 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-password" type="password" maxlength="32" autocomplete="new-password" placeholder="6–32 位登录密码" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>') +
        '<div class="field span-full" data-field="collegeId">' +
          '<label class="field-label" for="f-collegeId">所属学院 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-collegeId" aria-required="true">' + collegeOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="sex">' +
          '<label class="field-label" for="f-sex">性别 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-sex"><option value="男"' + (row && row.sex === '女' ? '' : ' selected') + '>男</option><option value="女"' + (row && row.sex === '女' ? ' selected' : '') + '>女</option></select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="title">' +
          '<label class="field-label" for="f-title">职称</label>' +
          '<select class="select" id="f-title">' + selectOptions(TITLES, row ? (row.title || '') : '', '未设置') + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="education">' +
          '<label class="field-label" for="f-education">学历</label>' +
          '<select class="select" id="f-education">' + selectOptions(EDUCATIONS, row ? (row.education || '') : '', '未设置') + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="mobile">' +
          '<label class="field-label" for="f-mobile">电话</label>' +
          '<input class="input" id="f-mobile" type="tel" maxlength="11" autocomplete="off" placeholder="选填，11 位手机号" value="' + esc(row ? (row.mobile || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="qq">' +
          '<label class="field-label" for="f-qq">QQ</label>' +
          '<input class="input" id="f-qq" type="text" maxlength="18" autocomplete="off" placeholder="选填，QQ 号码" value="' + esc(row ? (row.qq || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        (isEdit ? '<div class="field span-full"><span class="field-label">班主任班级</span><p class="field-hint">' + (row.headClazzName ? '当前担任「' + esc(row.headClazzName) + '」班主任，可在班级管理中调整。' : '当前未担任班主任，可在班级管理中将该教师设为班主任。') + '</p></div>' : '') +
        (isEdit ? '<div class="field span-full"><span class="field-label">照片</span><p class="field-hint">照片沿用旧版页面维护，本页保存不会修改现有照片。</p></div>' : '') +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '创建教师') + '</button>';

      UI.openDrawer({
        title: isEdit ? '编辑教师' : '新增教师',
        subtitle: isEdit ? '修改教师档案、学院归属与职称学历' : '填写教师基础信息并分配学院；带 * 为必填项',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var form = p.querySelector('#teacherForm');
          var saveBtn = p.querySelector('[data-act="save"]');
          var busy = false;
          p.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          saveBtn.addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(field, message) {
            var wrap = p.querySelector('[data-field="' + field + '"]');
            if (!wrap) return;
            var err = wrap.querySelector('[data-error]');
            var control = wrap.querySelector('.input, .select');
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

          function readValue(field) {
            var el = p.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select');
            return el ? el.value.trim() : '';
          }

          function validate() {
            var ok = true;
            var firstInvalid = null;
            function check(field, msg) {
              if (msg) {
                ok = false;
                setError(field, msg);
                if (!firstInvalid) firstInvalid = p.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select');
              } else setError(field, '');
            }
            check('username', !readValue('username') ? '请输入教师姓名' : '');
            if (!isEdit) {
              var pwd = p.querySelector('#f-password').value;
              check('password', !pwd ? '请输入登录密码' : (pwd.length < 6 || pwd.length > 32 ? '密码长度必须为 6–32 位' : ''));
            }
            check('collegeId', !readValue('collegeId') ? '请选择所属学院' : '');
            var mobile = readValue('mobile');
            check('mobile', mobile && !/^1\d{10}$/.test(mobile) ? '请输入 11 位手机号' : '');
            var qq = readValue('qq');
            check('qq', qq && qq.length > 18 ? 'QQ 长度不能超过 18 位' : '');
            if (!ok && firstInvalid) firstInvalid.focus();
            return ok;
          }

          function setBusy(loading) {
            busy = loading;
            saveBtn.disabled = loading;
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>保存中…</span>' : (isEdit ? '保存修改' : '创建教师');
          }

          function applyServerErrors(error) {
            var data = error && error.payload && error.payload.data;
            var first = null;
            if (data && typeof data === 'object' && !Array.isArray(data)) {
              Object.keys(data).forEach(function (key) {
                if (p.querySelector('[data-field="' + key + '"]')) {
                  setError(key, data[key]);
                  if (!first) first = p.querySelector('[data-field="' + key + '"] .input, [data-field="' + key + '"] .select');
                }
              });
            }
            if (first) first.focus();
            else UI.toast(friendlyError(error), 'error');
          }

          function save() {
            if (busy) return;
            if (!validate()) return;
            var payload = {
              username: readValue('username'),
              collegeId: Number(readValue('collegeId')),
              sex: p.querySelector('#f-sex').value,
              title: readValue('title'),
              education: readValue('education'),
              mobile: readValue('mobile'),
              qq: readValue('qq'),
              photo: isEdit ? (row.photo || null) : null
            };
            if (!isEdit) payload.password = p.querySelector('#f-password').value;
            setBusy(true);
            var req = isEdit ? Api.put('/api/teachers/' + row.id, payload) : Api.post('/api/teachers', payload);
            req.then(function () {
              layer.close();
              UI.toast(isEdit ? '修改成功' : '添加成功', 'success');
              if (isEdit) load();
              else goFirstPageAfterCreate();
            }).catch(function (error) {
              setBusy(false);
              if (error && error.status === 401) return;
              applyServerErrors(error);
            });
          }
        }
      });
    }

    searchInput.addEventListener('input', UI.debounce(applyFilter, 240));
    collegeFilter.addEventListener('change', applyFilter);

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
        state.rows.forEach(function (t) { state.selected[t.id] = checkAll.checked; });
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
      var row = state.rows.find(function (t) { return t.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        UI.confirm({
          title: '删除教师',
          message: '将删除「' + row.username + '」及其相关数据，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            Api.del('/api/teachers/' + id).then(function () {
              UI.toast('删除成功', 'success');
              delete state.selected[id];
              if (state.rows.length === 1 && state.page > 1) state.page--;
              load();
            }).catch(function (error) {
              if (error && error.status !== 401) UI.toast(friendlyError(error), 'error');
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
          title: '批量删除教师',
          message: '将删除所选 ' + ids.length + ' 名教师及其相关数据，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            UI.bulkDelete('/api/teachers', ids).then(function (result) {
              state.selected = {};
              if (result.errors.length) {
                UI.toast('已删除 ' + result.ok + ' 条，' + result.errors.length + ' 条失败：' + friendlyError({ message: result.errors[0] }), 'error');
              } else UI.toast('删除成功', 'success');
              load();
            });
          }
        });
      });
    }

    var urlQ = UI.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    var openAdd = UI.queryParam('action') === 'add';
    loadColleges().then(function () {
      load();
      if (openAdd) openForm(null);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
