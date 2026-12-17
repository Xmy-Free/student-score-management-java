/* 整合版学生管理：复用 /api/students 与 /api/classes（学生角色页面为服务端只读视图） */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;
    var body = document.body;
    if (body.getAttribute('data-student') === 'true') return;
    var tbody = document.getElementById('studentBody');
    if (!tbody) return;

    var esc = UI.escapeHtml;
    var canDelete = body.getAttribute('data-admin') === 'true';
    var colCount = canDelete ? 8 : 7;
    var searchInput = document.getElementById('searchInput');
    var clazzFilter = document.getElementById('clazzFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');
    var panel = tbody.closest('.panel');

    var state = { q: '', clazzId: '', page: 1, pageSize: 8, selected: {}, rows: [], total: 0, pages: 1, loaded: false, classes: [] };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function rowHtml(s) {
      var selected = !!state.selected[s.id];
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + s.id + '">' +
        (canDelete ? '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + s.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(s.username) + '"></td>' : '') +
        '<td class="mono">' + esc(s.sn || '—') + '</td>' +
        '<td><span class="cell-strong">' + esc(s.username) + '</span></td>' +
        '<td class="tabnum">' + (s.mobile ? esc(s.mobile) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="tabnum">' + (s.qq ? esc(s.qq) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td><span class="cell-truncate" title="' + esc(s.clazzName || '') + '">' + esc(s.clazzName || '未分班') + '</span></td>' +
        '<td>' + UI.photoTile(s.username, s.photo) + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + s.id + '">' + UI.icon('edit', 14) + '编辑</button>' +
          (canDelete ? '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + s.id + '">' + UI.icon('trash', 14) + '删除</button>' : '') +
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
      var ids = state.rows.map(function (s) { return s.id; });
      var checked = ids.filter(function (id) { return state.selected[id]; }).length;
      checkAll.disabled = ids.length === 0;
      checkAll.checked = ids.length > 0 && checked === ids.length;
      checkAll.indeterminate = checked > 0 && checked < ids.length;
    }

    function render() {
      if (state.rows.length) {
        tbody.innerHTML = state.rows.map(rowHtml).join('');
      } else {
        var hasFilter = !!(state.q || state.clazzId);
        tbody.innerHTML = UI.emptyRow(colCount, '暂无学生数据',
          hasFilter ? '调整搜索关键词或班级筛选后再试。' : '点击右上角「新增学生」创建第一条学生记录。',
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
      if (state.clazzId) params.clazzId = state.clazzId;
      Api.get('/api/students', params).then(function (res) {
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

    function loadClasses() {
      return Api.get('/api/classes', { page: 1, size: 100 }).then(function (res) {
        state.classes = (res && res.records) || [];
        clazzFilter.innerHTML = '<option value="">全部班级</option>' + state.classes.map(function (c) {
          return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
        }).join('');
      }).catch(function () { state.classes = []; });
    }

    function applyFilter() {
      state.q = searchInput.value.trim();
      state.clazzId = clazzFilter.value;
      state.page = 1;
      state.selected = {};
      load();
    }

    function clearFilters() {
      searchInput.value = '';
      clazzFilter.value = '';
      state.q = '';
      state.clazzId = '';
      state.page = 1;
      state.selected = {};
    }

    function goFirstPageAfterCreate() {
      // 学生/教师列表接口按 id 倒序，新建记录位于第 1 页
      clearFilters();
      state.page = 1;
      load();
    }

    function handleError(error) {
      if (error && error.status === 401) return;
      UI.toast((error && error.message) || '操作失败，请稍后重试', 'error');
    }

    /* ---------- drawer form ---------- */
    function openForm(row) {
      var isEdit = !!row;
      var clazzOptions = state.classes.map(function (c) {
        var sel = row ? c.id === row.clazzId : c.id === (state.classes[0] && state.classes[0].id);
        return '<option value="' + c.id + '"' + (sel ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var bodyHtml = '<form class="form-grid" id="studentForm" novalidate>' +
        '<div class="field span-full" data-field="username">' +
          '<label class="field-label" for="f-username">姓名 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-username" type="text" maxlength="32" autocomplete="off" placeholder="请输入学生姓名" data-autofocus value="' + esc(row ? row.username : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        (isEdit ? '' :
        '<div class="field span-full" data-field="password">' +
          '<label class="field-label" for="f-password">登录密码 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-password" type="password" maxlength="32" autocomplete="new-password" placeholder="6–32 位登录密码" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>') +
        '<div class="field" data-field="sex">' +
          '<label class="field-label" for="f-sex">性别 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-sex"><option value="男"' + (row && row.sex === '女' ? '' : ' selected') + '>男</option><option value="女"' + (row && row.sex === '女' ? ' selected' : '') + '>女</option></select>' +
        '</div>' +
        '<div class="field" data-field="clazzId">' +
          '<label class="field-label" for="f-clazzId">班级 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-clazzId" aria-required="true">' + clazzOptions + '</select>' +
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
        (isEdit ? '<div class="field span-full"><span class="field-label">照片</span><p class="field-hint">照片沿用旧版页面维护，本页保存不会修改现有照片。</p></div>' : '') +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '新增学生') + '</button>';

      UI.openDrawer({
        title: isEdit ? '编辑学生' : '新增学生',
        subtitle: isEdit ? '更新学生基础档案与班级归属' : '填写学生基础档案并分配班级；带 * 为必填项',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var form = p.querySelector('#studentForm');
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
            check('username', !readValue('username') ? '请输入学生姓名' : '');
            if (!isEdit) {
              var pwd = p.querySelector('#f-password').value;
              check('password', !pwd ? '请设置初始登录密码' : (pwd.length < 6 || pwd.length > 32 ? '密码长度必须为 6–32 位' : ''));
            }
            var mobile = readValue('mobile');
            check('mobile', mobile && !/^1\d{10}$/.test(mobile) ? '请输入 11 位手机号' : '');
            var qq = readValue('qq');
            check('qq', qq && qq.length > 18 ? 'QQ 长度不能超过 18 位' : '');
            check('clazzId', !p.querySelector('#f-clazzId').value ? '请选择班级' : '');
            if (!ok && firstInvalid) firstInvalid.focus();
            return ok;
          }

          function setBusy(loading) {
            busy = loading;
            saveBtn.disabled = loading;
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>保存中…</span>' : (isEdit ? '保存修改' : '新增学生');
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
            else UI.toast((error && error.message) || '保存失败，请稍后重试', 'error');
          }

          function save() {
            if (busy) return;
            if (!validate()) return;
            var payload = {
              username: readValue('username'),
              clazzId: Number(p.querySelector('#f-clazzId').value),
              sex: p.querySelector('#f-sex').value,
              mobile: readValue('mobile'),
              qq: readValue('qq'),
              photo: isEdit ? (row.photo || null) : null
            };
            if (!isEdit) payload.password = p.querySelector('#f-password').value;
            setBusy(true);
            var req = isEdit ? Api.put('/api/students/' + row.id, payload) : Api.post('/api/students', payload);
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

    /* ---------- events ---------- */
    searchInput.addEventListener('input', UI.debounce(applyFilter, 240));
    clazzFilter.addEventListener('change', applyFilter);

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
        state.rows.forEach(function (s) { state.selected[s.id] = checkAll.checked; });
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
      var row = state.rows.find(function (s) { return s.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        UI.confirm({
          title: '删除学生',
          message: '将删除「' + row.username + '」及其关联成绩，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            Api.del('/api/students/' + id).then(function () {
              UI.toast('删除成功', 'success');
              delete state.selected[id];
              if (state.rows.length === 1 && state.page > 1) state.page--;
              load();
            }).catch(function (error) {
              handleError(error);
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
          title: '批量删除学生',
          message: '将删除所选 ' + ids.length + ' 名学生及其关联成绩，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            UI.bulkDelete('/api/students', ids).then(function (result) {
              state.selected = {};
              if (result.errors.length) UI.toast('已删除 ' + result.ok + ' 条，' + result.errors.length + ' 条失败：' + result.errors[0], 'error');
              else UI.toast('删除成功', 'success');
              load();
            });
          }
        });
      });
    }

    /* ---------- initial ---------- */
    var urlQ = UI.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    var openAdd = UI.queryParam('action') === 'add';
    loadClasses().then(function () {
      load();
      if (openAdd) openForm(null);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
