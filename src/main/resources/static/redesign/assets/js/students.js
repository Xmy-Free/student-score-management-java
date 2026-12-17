/* 学生管理 / 我的信息 · 列表、筛选、抽屉表单与批量删除（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var session = App.session();
    var isStudent = session.role === 2;

    var tbody = document.getElementById('studentBody');
    var table = document.getElementById('studentTable');
    var searchInput = document.getElementById('searchInput');
    var clazzFilter = document.getElementById('clazzFilter');
    var checkAll = document.getElementById('checkAll');
    var btnBulkDelete = document.getElementById('btnBulkDelete');
    var btnAdd = document.getElementById('btnAdd');
    var pager = document.getElementById('pager');
    var summary = document.getElementById('tableSummary');
    var esc = App.escapeHtml;

    if (isStudent) {
      setupSelfView();
      return;
    }

    var state = { q: '', clazzId: '', page: 1, pageSize: 8, selected: {} };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function filtered() {
      var q = state.q.toLowerCase();
      return db.students.filter(function (s) {
        if (state.clazzId && String(s.clazzId) !== String(state.clazzId)) return false;
        if (q && String(s.username).toLowerCase().indexOf(q) === -1 && String(s.sn).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).sort(function (a, b) { return Number(a.id) - Number(b.id); });
    }

    function genSn() {
      var max = 20241000;
      db.students.forEach(function (s) {
        var m = /^SN(\d+)$/.exec(s.sn || '');
        if (m) max = Math.max(max, Number(m[1]));
      });
      return 'SN' + (max + 1);
    }

    function rowHtml(s) {
      var selected = !!state.selected[s.id];
      var cname = SMData.className(s.clazzId);
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + s.id + '">' +
        '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + s.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc(s.username) + '"></td>' +
        '<td class="mono">' + esc(s.sn || '—') + '</td>' +
        '<td><span class="cell-strong">' + esc(s.username) + '</span></td>' +
        '<td class="tabnum">' + (s.mobile ? esc(s.mobile) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="tabnum">' + (s.qq ? esc(s.qq) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td><span class="cell-truncate" title="' + esc(cname) + '">' + esc(cname) + '</span></td>' +
        '<td>' + App.initialTile(s.username) + '</td>' +
        '<td class="col-actions"><div class="row-actions">' +
          '<button class="row-btn" type="button" data-act="edit" data-id="' + s.id + '">' + App.icon('edit', 14) + '编辑</button>' +
          '<button class="row-btn row-btn--danger" type="button" data-act="delete" data-id="' + s.id + '">' + App.icon('trash', 14) + '删除</button>' +
        '</div></td>' +
        '</tr>';
    }

    function syncBulkButton() {
      var n = selectedIds().length;
      btnBulkDelete.disabled = n === 0;
      btnBulkDelete.textContent = n ? '批量删除（' + n + '）' : '批量删除';
    }

    function syncCheckAll(pageRows) {
      var pageIds = pageRows.map(function (s) { return s.id; });
      var checkedCount = pageIds.filter(function (id) { return state.selected[id]; }).length;
      checkAll.disabled = pageIds.length === 0;
      checkAll.checked = pageIds.length > 0 && checkedCount === pageIds.length;
      checkAll.indeterminate = checkedCount > 0 && checkedCount < pageIds.length;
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
        tbody.innerHTML = App.emptyRow(8, '暂无学生数据', hasFilter ? '调整搜索关键词或班级筛选后再试。' : '点击右上角「新增学生」创建第一条学生记录。',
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

    /* ---------- drawer form ---------- */
    function openForm(row) {
      var isEdit = !!row;
      var classes = db.classes;
      var clazzOptions = classes.map(function (c) {
        var sel = row ? c.id === row.clazzId : c.id === classes[0].id;
        return '<option value="' + c.id + '"' + (sel ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var body = '<form class="form-grid" id="studentForm" novalidate>' +
        '<div class="field span-full" data-field="username">' +
          '<label class="field-label" for="f-username">姓名 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-username" type="text" maxlength="20" autocomplete="off" placeholder="请输入学生姓名" data-autofocus value="' + esc(row ? row.username : '') + '" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        (isEdit ? '' :
        '<div class="field span-full" data-field="password">' +
          '<label class="field-label" for="f-password">登录密码 <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="f-password" type="password" maxlength="32" autocomplete="new-password" placeholder="设置初始登录密码" aria-required="true">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>') +
        '<div class="field" data-field="sex">' +
          '<label class="field-label" for="f-sex">性别</label>' +
          '<select class="select" id="f-sex"><option value="男"' + (row && row.sex === '女' ? '' : ' selected') + '>男</option><option value="女"' + (row && row.sex === '女' ? ' selected' : '') + '>女</option></select>' +
        '</div>' +
        '<div class="field" data-field="clazzId">' +
          '<label class="field-label" for="f-clazzId">班级 <span class="req" aria-hidden="true">*</span></label>' +
          '<select class="select" id="f-clazzId" aria-required="true">' + clazzOptions + '</select>' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="mobile">' +
          '<label class="field-label" for="f-mobile">电话</label>' +
          '<input class="input" id="f-mobile" type="tel" maxlength="20" autocomplete="off" placeholder="学生联系电话" value="' + esc(row ? (row.mobile || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="qq">' +
          '<label class="field-label" for="f-qq">QQ</label>' +
          '<input class="input" id="f-qq" type="text" inputmode="numeric" maxlength="20" autocomplete="off" placeholder="QQ 号码" value="' + esc(row ? (row.qq || '') : '') + '">' +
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
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '新增学生') + '</button>';

      var layer = App.openDrawer({
        title: isEdit ? '编辑学生' : '新增学生',
        subtitle: isEdit ? '更新学生基础档案与班级归属' : '填写学生基础档案并分配班级',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#studentForm');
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
              var control = wrap.querySelector('.input, .select, .textarea');
              if (control) control.setAttribute('aria-invalid', 'true');
            } else {
              wrap.classList.remove('has-error');
              if (err) err.textContent = '';
              var c = wrap.querySelector('.input, .select, .textarea');
              if (c) c.removeAttribute('aria-invalid');
            }
          }

          function readValue(name) {
            var el = panel.querySelector('[data-field="' + name + '"] .input, [data-field="' + name + '"] .select');
            return el ? el.value.trim() : '';
          }

          function validate() {
            var firstInvalid = null;
            var ok = true;
            function check(field, msg) {
              if (msg) {
                ok = false;
                setError(field, msg);
                if (!firstInvalid) firstInvalid = panel.querySelector('[data-field="' + field + '"] .input, [data-field="' + field + '"] .select');
              } else {
                setError(field, '');
              }
            }
            var name = readValue('username');
            check('username', !name ? '请输入学生姓名' : '');
            if (!isEdit) {
              var pwd = panel.querySelector('#f-password').value;
              check('password', !pwd ? '请设置初始登录密码' : '');
            }
            var mobile = readValue('mobile');
            check('mobile', mobile && !/^\d{7,20}$/.test(mobile) ? '电话号码应为 7–20 位数字' : '');
            var qq = readValue('qq');
            check('qq', qq && !/^\d{5,12}$/.test(qq) ? 'QQ 号应为 5–12 位数字' : '');
            var clazzVal = panel.querySelector('#f-clazzId').value;
            check('clazzId', !clazzVal ? '请选择班级' : '');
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
              var pwd = panel.querySelector('#f-password').value;
              var newRow = {
                id: SMData.nextId(db.students),
                sn: genSn(),
                username: payload.username,
                password: pwd,
                clazzId: payload.clazzId,
                sex: payload.sex,
                mobile: payload.mobile,
                qq: payload.qq,
                photo: null
              };
              db.students.push(newRow);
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
      return layer;
    }

    /* ---------- events ---------- */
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
      rows.forEach(function (s) { state.selected[s.id] = checkAll.checked; });
      render();
    });

    tbody.addEventListener('change', function (e) {
      var box = e.target.closest('.row-check');
      if (!box) return;
      var id = Number(box.getAttribute('data-id'));
      state.selected[id] = box.checked;
      render();
    });

    tbody.addEventListener('click', function (e) {
      var clearBtn = e.target.closest('[data-act="clear-filters"]');
      if (clearBtn) { clearFilters(); return; }
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = db.students.find(function (s) { return s.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        App.confirm({
          title: '删除学生',
          message: '将删除「' + row.username + '」及其关联成绩，确认继续？',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            db.students = db.students.filter(function (s) { return s.id !== id; });
            db.scores = db.scores.filter(function (s) { return s.studentId !== id; });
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
        title: '批量删除学生',
        message: '将删除所选 ' + ids.length + ' 名学生及其关联成绩，确认继续？',
        confirmText: '删除',
        danger: true,
        onConfirm: function () {
          db.students = db.students.filter(function (s) { return ids.indexOf(s.id) === -1; });
          db.scores = db.scores.filter(function (s) { return ids.indexOf(s.studentId) === -1; });
          state.selected = {};
          SMData.save();
          App.toast('删除成功', 'success');
          render();
        }
      });
    });

    /* ---------- initial ---------- */
    populateClassFilter();
    var urlQ = App.queryParam('q');
    if (urlQ) { state.q = urlQ; searchInput.value = urlQ; }
    render();
    if (App.queryParam('action') === 'add') openForm(null);

    function setupSelfView() {
      var me = db.students.find(function (s) { return s.id === session.id; }) ||
        db.students.find(function (s) { return s.username === session.name; }) || db.students[0];
      document.getElementById('pageTitle').textContent = '我的信息';
      document.getElementById('pageSubtitle').textContent = '查看我的学籍与联系方式。';
      document.getElementById('pageActions').hidden = true;
      document.getElementById('toolbar').hidden = true;
      table.classList.remove('data-table--students');
      table.classList.add('data-table--self');
      table.querySelector('thead tr').innerHTML = '<th>学号</th><th>姓名</th><th>电话</th><th>QQ</th><th>班级</th><th>照片</th>';
      document.getElementById('paginationBar').hidden = true;
      if (!me) {
        tbody.innerHTML = App.emptyRow(6, '暂无个人信息', '请联系教务管理员维护学籍档案。');
        return;
      }
      var cname = SMData.className(me.clazzId);
      tbody.innerHTML = '<tr>' +
        '<td class="mono">' + esc(me.sn) + '</td>' +
        '<td><span class="cell-strong">' + esc(me.username) + '</span></td>' +
        '<td class="tabnum">' + (me.mobile ? esc(me.mobile) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td class="tabnum">' + (me.qq ? esc(me.qq) : '<span class="cell-dash">—</span>') + '</td>' +
        '<td>' + esc(cname) + '</td>' +
        '<td>' + App.initialTile(me.username) + '</td>' +
        '</tr>';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
