/* 教师管理 · 列表、筛选、抽屉表单与批量删除（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var esc = App.escapeHtml;
    var tbody = document.getElementById('teacherBody');
    var searchInput = document.getElementById('searchInput');
    var clazzFilter = document.getElementById('clazzFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');

    var state = { q: '', clazzId: '', page: 1, pageSize: 8, selected: {} };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function filtered() {
      var q = state.q.toLowerCase();
      return db.teachers.filter(function (t) {
        if (state.clazzId && String(t.clazzId) !== String(state.clazzId)) return false;
        if (q && String(t.username).toLowerCase().indexOf(q) === -1 && String(t.sn).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }

    function genSn() {
      var max = 0;
      db.teachers.forEach(function (t) {
        var m = /^T2026(\d+)$/.exec(t.sn || '');
        if (m) max = Math.max(max, Number(m[1]));
      });
      return 'T2026' + String(max + 1).padStart(3, '0');
    }

    function rowHtml(t) {
      var selected = !!state.selected[t.id];
      var cname = SMData.className(t.clazzId);
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + t.id + '">' +
        '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + t.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(t.username) + '"></td>' +
        '<td class="mono">' + esc(t.sn || '—') + '</td>' +
        '<td><span class="cell-strong">' + esc(t.username) + '</span></td>' +
        '<td><span class="badge badge--neutral">' + esc(t.sex || '—') + '</span></td>' +
        '<td class="tabnum">' + (t.mobile ? esc(t.mobile) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="tabnum">' + (t.qq ? esc(t.qq) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td><span class="cell-truncate" title="' + esc(cname) + '">' + esc(cname) + '</span></td>' +
        '<td>' + App.initialTile(t.username) + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + t.id + '">' + App.icon('edit', 14) + '编辑</button>' +
          '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + t.id + '">' + App.icon('trash', 14) + '删除</button>' +
        '</div></td>' +
        '</tr>';
    }

    function syncBulkButton() {
      var n = selectedIds().length;
      btnBulkDelete.disabled = n === 0;
      btnBulkDelete.textContent = n ? '批量删除（' + n + '）' : '批量删除';
    }

    function syncCheckAll(pageRows) {
      var ids = pageRows.map(function (t) { return t.id; });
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
        var hasFilter = !!(state.q || state.clazzId);
        tbody.innerHTML = App.emptyRow(9, '暂无教师数据', hasFilter ? '调整搜索关键词或班级筛选后再试。' : '点击右上角「新增教师」创建第一条教师记录。',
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

    function populateClassFilter() {
      clazzFilter.innerHTML = '<option value="">全部班级</option>' + db.classes.map(function (c) {
        return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
      }).join('');
    }

    function clearFilters() {
      state.q = '';
      state.clazzId = '';
      state.page = 1;
      state.selected = {};
      searchInput.value = '';
      clazzFilter.value = '';
      render();
    }

    function openForm(row) {
      var isEdit = !!row;
      var classes = db.classes;
      var clazzOptions = classes.map(function (c) {
        var sel = row ? c.id === row.clazzId : c.id === classes[0].id;
        return '<option value="' + c.id + '"' + (sel ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var body = '<form class="form-grid" id="teacherForm" novalidate>' +
        '<div class="field span-full" data-field="username">' +
          '<label class="field-label" for="f-username">姓名 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-username" type="text" maxlength="30" autocomplete="off" placeholder="请输入教师姓名" data-autofocus value="' + esc(row ? row.username : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        (isEdit ? '' :
        '<div class="field span-full" data-field="password">' +
          '<label class="field-label" for="f-password">密码 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-password" type="password" maxlength="30" autocomplete="new-password" placeholder="请输入登录密码" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>') +
        '<div class="field" data-field="sex">' +
          '<label class="field-label" for="f-sex">性别</label>' +
          '<select class="select" id="f-sex"><option value="男"' + (row && row.sex === '女' ? '' : ' selected') + '>男</option><option value="女"' + (row && row.sex === '女' ? ' selected' : '') + '>女</option></select>' +
        '</div>' +
        '<div class="field" data-field="clazzId">' +
          '<label class="field-label" for="f-clazzId">所属班级</label>' +
          '<select class="select" id="f-clazzId">' + clazzOptions + '</select>' +
        '</div>' +
        '<div class="field" data-field="mobile">' +
          '<label class="field-label" for="f-mobile">电话</label>' +
          '<input class="input" id="f-mobile" type="tel" maxlength="11" autocomplete="off" placeholder="选填，11 位手机号" value="' + esc(row ? (row.mobile || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="qq">' +
          '<label class="field-label" for="f-qq">QQ</label>' +
          '<input class="input" id="f-qq" type="text" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="选填，QQ 号码" value="' + esc(row ? (row.qq || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field span-full" data-field="photo">' +
          '<span class="field-label">照片</span>' +
          '<label class="upload-zone" for="f-photo">' +
            '<span class="upload-zone-icon" aria-hidden="true">' + App.icon('upload', 18) + '</span>' +
            '<span class="upload-zone-text"><strong>选择照片</strong><span id="photoName">支持 JPG / PNG，可选；静态原型不实际上传</span></span>' +
            '<input type="file" id="f-photo" accept="image/*">' +
          '</label>' +
        '</div>' +
        '</form>';

      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '创建教师') + '</button>';

      App.openDrawer({
        title: isEdit ? '编辑教师' : '新增教师',
        subtitle: isEdit ? '修改教师档案与班级归属' : '填写教师基础信息并分配班级',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#teacherForm');
          var photo = panel.querySelector('#f-photo');
          var photoName = panel.querySelector('#photoName');
          photo.addEventListener('change', function () {
            photoName.textContent = photo.files && photo.files[0] ? '已选择：' + photo.files[0].name + '（演示模式，不会上传）' : '支持 JPG / PNG，可选；静态原型不实际上传';
          });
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

          function readValue(name) {
            var el = panel.querySelector('[data-field="' + name + '"] .input, [data-field="' + name + '"] .select');
            return el ? el.value.trim() : '';
          }

          function validate() {
            var ok = true;
            var firstInvalid = null;
            function check(field, msg) {
              if (msg) {
                ok = false;
                setError(field, msg);
                if (!firstInvalid) firstInvalid = panel.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select');
              } else {
                setError(field, '');
              }
            }
            check('username', !readValue('username') ? '请输入教师姓名' : '');
            if (!isEdit) check('password', !panel.querySelector('#f-password').value ? '请输入登录密码' : '');
            var mobile = readValue('mobile');
            check('mobile', mobile && !/^1\d{10}$/.test(mobile) ? '请输入 11 位手机号' : '');
            var qq = readValue('qq');
            check('qq', qq && !/^\d{5,12}$/.test(qq) ? 'QQ 号应为 5–12 位数字' : '');
            if (!ok && firstInvalid) firstInvalid.focus();
            return ok;
          }

          function save() {
            if (!validate()) return;
            var payload = {
              username: readValue('username'),
              sex: panel.querySelector('#f-sex').value,
              clazzId: Number(panel.querySelector('#f-clazzId').value),
              mobile: readValue('mobile'),
              qq: readValue('qq')
            };
            var added = false;
            if (isEdit) {
              ['username', 'sex', 'clazzId', 'mobile', 'qq'].forEach(function (k) { row[k] = payload[k]; });
              App.toast('修改成功', 'success');
            } else {
              db.teachers.push({
                id: SMData.nextId(db.teachers),
                sn: genSn(),
                username: payload.username,
                password: panel.querySelector('#f-password').value,
                clazzId: payload.clazzId,
                sex: payload.sex,
                mobile: payload.mobile,
                qq: payload.qq,
                photo: null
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

    clazzFilter.addEventListener('change', function () {
      state.clazzId = clazzFilter.value;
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
      rows.forEach(function (t) { state.selected[t.id] = checkAll.checked; });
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
      var row = db.teachers.find(function (t) { return t.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        App.confirm({
          title: '删除教师',
          message: '将删除「' + row.username + '」及其相关数据，确认继续？',
          confirmText: '确认删除',
          danger: true,
          onConfirm: function () {
            db.teachers = db.teachers.filter(function (t) { return t.id !== id; });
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
        title: '批量删除教师',
        message: '将删除所选 ' + ids.length + ' 名教师及其相关数据，确认继续？',
        confirmText: '确认删除',
        danger: true,
        onConfirm: function () {
          db.teachers = db.teachers.filter(function (t) { return ids.indexOf(t.id) === -1; });
          state.selected = {};
          SMData.save();
          App.toast('删除成功', 'success');
          render();
        }
      });
    });

    populateClassFilter();
    var urlQ = App.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    render();
    if (App.queryParam('action') === 'add') openForm(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
