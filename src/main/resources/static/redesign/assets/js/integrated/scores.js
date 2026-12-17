/* 整合版成绩管理：复用 /api/scores 与既有 /score 导入导出接口（学生角色只读本人） */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var Api = window.Api;
    if (!UI || !Api) return;
    var body = document.body;
    var tbody = document.getElementById('scoreBody');
    if (!tbody) return;

    var esc = UI.escapeHtml;
    var isStudent = body.getAttribute('data-student') === 'true';
    var canDelete = body.getAttribute('data-admin') === 'true';
    var colCount = isStudent ? 3 : (canDelete ? 6 : 5);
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
    var panel = tbody.closest('.panel');

    var state = {
      studentId: '', courseId: '', page: 1, pageSize: 8, selected: {},
      rows: [], total: 0, pages: 1, loaded: false, students: [], courses: []
    };

    function selectedIds() {
      return Object.keys(state.selected).filter(function (k) { return state.selected[k]; }).map(Number);
    }

    function scoreCell(score) {
      var meta = UI.scoreMeta(score);
      var num = Number(score);
      return '<span class="score-cell"><span class="score-num' + (num < 60 ? ' is-fail' : '') + '">' + num.toFixed(1) + '</span>' +
        '<span class="badge badge--' + meta.cls + '">' + meta.label + '</span></span>';
    }

    function rowHtml(s) {
      var selected = !!state.selected[s.id];
      var remark = s.remark || '';
      if (isStudent) {
        return '<tr data-id="' + s.id + '">' +
          '<td><span class="cell-strong">' + esc(s.courseName || '—') + '</span></td>' +
          '<td>' + scoreCell(s.score) + '</td>' +
          '<td class="cell-muted">' + (remark ? '<span class="cell-truncate cell-truncate--narrow" title="' + esc(remark) + '">' + esc(remark) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
          '</tr>';
      }
      return '<tr' + (selected ? ' class="is-selected"' : '') + ' data-id="' + s.id + '">' +
        (canDelete ? '<td class="col-check"><input class="check row-check" type="checkbox" data-id="' + s.id + '"' + (selected ? ' checked' : '') + ' aria-label="选择 ' + esc((s.studentName || '') + ' 的 ' + (s.courseName || '') + ' 成绩') + '"></td>' : '') +
        '<td><span class="name-cell"><span class="avatar avatar--sm" aria-hidden="true">' + esc(String(s.studentName || '').charAt(0)) + '</span>' +
          '<span class="cell-strong">' + esc(s.studentName || '—') + '</span></span></td>' +
        '<td>' + esc(s.courseName || '—') + '</td>' +
        '<td>' + scoreCell(s.score) + '</td>' +
        '<td class="cell-muted">' + (remark ? '<span class="cell-truncate cell-truncate--narrow" title="' + esc(remark) + '">' + esc(remark) + '</span>' : '<span class="cell-dash">—</span>') + '</td>' +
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
      var hasFilter = !!(state.studentId || state.courseId);
      if (state.rows.length) {
        tbody.innerHTML = state.rows.map(rowHtml).join('');
      } else if (isStudent) {
        tbody.innerHTML = UI.emptyRow(3, '暂无成绩记录', hasFilter ? '当前课程筛选下没有成绩记录，可重置后再试。' : '老师录入成绩后，这里会显示你的课程成绩。',
          hasFilter ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
      } else {
        tbody.innerHTML = UI.emptyRow(colCount, '暂无成绩数据',
          hasFilter ? '调整学生或课程筛选后再试。' : '点击右上角「新增成绩」录入第一条成绩记录。',
          hasFilter ? '<button class="btn btn-sm btn-secondary" type="button" data-act="clear-filters">清空筛选</button>' : '');
      }
      if (state.total) {
        summary.textContent = (hasFilter ? '筛选出 ' + state.total + ' 条记录' : '共 ' + state.total + ' 条记录') + ' · 第 ' + state.page + ' / ' + state.pages + ' 页';
      } else {
        summary.textContent = '共 0 条记录';
      }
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
      if (state.studentId) params.studentId = state.studentId;
      if (state.courseId) params.courseId = state.courseId;
      Api.get('/api/scores', params).then(function (res) {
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

    function loadFilters() {
      var tasks = [
        Api.get('/api/courses', { page: 1, size: 100 }).then(function (res) {
          state.courses = (res && res.records) || [];
          filterCourse.innerHTML = '<option value="">全部课程</option>' + state.courses.map(function (c) {
            return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
          }).join('');
        }).catch(function () { state.courses = []; })
      ];
      if (!isStudent) {
        tasks.push(Api.get('/api/students', { page: 1, size: 100 }).then(function (res) {
          state.students = (res && res.records) || [];
          filterStudent.innerHTML = '<option value="">全部学生</option>' + state.students.map(function (s) {
            return '<option value="' + s.id + '">' + esc(s.username) + '</option>';
          }).join('');
        }).catch(function () { state.students = []; }));
      }
      return Promise.all(tasks);
    }

    function applyFilters() {
      if (filterStudent) state.studentId = filterStudent.value;
      state.courseId = filterCourse.value;
      state.page = 1;
      state.selected = {};
      load();
    }

    function resetFilters() {
      if (filterStudent) { filterStudent.value = ''; state.studentId = ''; }
      filterCourse.value = '';
      state.courseId = '';
      state.page = 1;
      state.selected = {};
    }

    function goFirstPageAfterCreate() {
      // 成绩列表接口按 id 倒序，新建记录位于第 1 页
      resetFilters();
      state.page = 1;
      load();
    }

    /* ---------- 录入 / 编辑 ---------- */
    function openForm(row) {
      var isEdit = !!row;
      var studentOptions = '<option value="">请选择学生</option>' + state.students.map(function (s) {
        return '<option value="' + s.id + '"' + (row && row.studentId === s.id ? ' selected' : '') + '>' + esc(s.username + '（' + (s.sn || '') + '）') + '</option>';
      }).join('');
      var courseOptions = '<option value="">请选择课程</option>' + state.courses.map(function (c) {
        return '<option value="' + c.id + '"' + (row && row.courseId === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');

      var bodyHtml = '<form class="form-grid" id="scoreForm" novalidate>' +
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
          '<input class="input" id="f-score" type="number" min="0" max="100" step="0.05" inputmode="decimal" placeholder="0 - 100" aria-required="true" value="' + (row ? Number(row.score).toFixed(1) : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '<div class="field" data-field="remark">' +
          '<label class="field-label" for="f-remark">备注</label>' +
          '<input class="input" id="f-remark" type="text" maxlength="128" autocomplete="off" placeholder="可选" value="' + esc(row ? (row.remark || '') : '') + '">' +
          '<p class="form-error" data-error role="alert"></p>' +
        '</div>' +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">' + (isEdit ? '保存修改' : '录入成绩') + '</button>';

      UI.openDrawer({
        title: isEdit ? '编辑成绩' : '新增成绩',
        subtitle: isEdit ? '修改学生成绩与备注' : '选择学生与课程，录入 0–100 分的成绩；带 * 为必填项',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var form = p.querySelector('#scoreForm');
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

          function setBusy(loading) {
            busy = loading;
            saveBtn.disabled = loading;
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>保存中…</span>' : (isEdit ? '保存修改' : '录入成绩');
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
            check('studentId', !p.querySelector('#f-student').value ? '请选择学生' : '');
            check('courseId', !p.querySelector('#f-course').value ? '请选择课程' : '');
            var scoreRaw = p.querySelector('#f-score').value.trim();
            var scoreNum = Number(scoreRaw);
            var scoreError = '';
            if (scoreRaw === '') scoreError = '请输入成绩';
            else if (!isFinite(scoreNum) || scoreNum < 0 || scoreNum > 100) scoreError = '成绩范围为 0–100';
            check('score', scoreError);
            var remark = p.querySelector('#f-remark').value.trim();
            check('remark', remark.length > 128 ? '备注不能超过 128 个字符' : '');
            if (!ok && firstInvalid) firstInvalid.focus();
            return ok;
          }

          function save() {
            if (busy) return;
            if (!validate()) return;
            var payload = {
              studentId: Number(p.querySelector('#f-student').value),
              courseId: Number(p.querySelector('#f-course').value),
              score: Number(p.querySelector('#f-score').value.trim()),
              remark: p.querySelector('#f-remark').value.trim()
            };
            setBusy(true);
            var req = isEdit ? Api.put('/api/scores/' + row.id, payload) : Api.post('/api/scores', payload);
            req.then(function () {
              layer.close();
              UI.toast(isEdit ? '修改成功' : '添加成功', 'success');
              if (isEdit) load();
              else goFirstPageAfterCreate();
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
                var first = p.querySelector('.has-error .input, .has-error .select');
                if (first) first.focus();
              } else {
                UI.toast((error && error.message) || '保存失败，请稍后重试', 'error');
              }
            });
          }
        }
      });
    }

    /* ---------- 导入（复用现有 /score/importScore） ---------- */
    function openImport() {
      var bodyHtml = '<div class="stack">' +
        '<label class="upload-zone" for="importFile">' +
          '<span class="upload-zone-icon" aria-hidden="true">' + UI.icon('upload', 18) + '</span>' +
          '<span class="upload-zone-text"><strong>选择需要导入的 Excel 文件</strong><span id="importFileName">支持 .xlsx / .xls（第一行表头，依次为学生、课程、成绩、备注）</span></span>' +
          '<input type="file" id="importFile" accept=".xlsx,.xls">' +
        '</label>' +
        '<p class="field-hint" style="margin-top:12px;">第 1 列为学生姓名，第 2 列为课程名称，第 3 列为成绩（数字），第 4 列为备注（可选）；已录入的学生与课程不会重复导入。</p>' +
        '<p class="field-hint" id="importResult" role="alert" style="margin-top:10px; white-space:pre-line;"></p>' +
        '</div>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="import">开始导入</button>';

      UI.openDrawer({
        title: '导入成绩',
        subtitle: '通过现有成绩导入接口批量录入（Excel）',
        body: bodyHtml,
        footer: footer,
        onMount: function (layer) {
          var p = layer.panel;
          var fileInput = p.querySelector('#importFile');
          var nameEl = p.querySelector('#importFileName');
          var result = p.querySelector('#importResult');
          var importBtn = p.querySelector('[data-act="import"]');
          var busy = false;
          p.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          fileInput.addEventListener('change', function () {
            result.textContent = '';
            nameEl.textContent = fileInput.files && fileInput.files[0] ? '已选择：' + fileInput.files[0].name : '支持 .xlsx / .xls（第一行表头，依次为学生、课程、成绩、备注）';
          });
          importBtn.addEventListener('click', function () {
            if (busy) return;
            var file = fileInput.files && fileInput.files[0];
            if (!file) {
              result.style.color = 'var(--danger-600)';
              result.textContent = '请选择需要导入的 Excel 文件';
              fileInput.focus();
              return;
            }
            var ext = (file.name.split('.').pop() || '').toLowerCase();
            if (['xlsx', 'xls'].indexOf(ext) === -1) {
              result.style.color = 'var(--danger-600)';
              result.textContent = '文件格式不支持，请选择 .xlsx / .xls 文件';
              return;
            }
            busy = true;
            importBtn.disabled = true;
            importBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>导入中…</span>';
            result.style.color = '';
            result.textContent = '正在导入，请稍候…';
            var formData = new FormData();
            formData.append('importScore', file);
            fetch('/score/importScore', { method: 'POST', credentials: 'same-origin', body: formData })
              .then(function (res) {
                if (!res.ok) throw new Error('导入请求失败（' + res.status + '）');
                return res.text();
              })
              .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                var node = doc.querySelector('#message');
                if (!node) throw new Error('登录状态可能已过期，请刷新页面后重试');
                var message = (node.textContent || '').trim();
                var failed = message.indexOf('上传错误') !== -1 || message.indexOf('缺失') !== -1 || message.indexOf('失败') !== -1;
                result.style.color = failed ? 'var(--danger-600)' : 'var(--success-600)';
                result.textContent = message;
                UI.toast(message.split('\n')[0], failed ? 'error' : 'success');
                if (message.indexOf('成功录入') !== -1) load();
              })
              .catch(function (error) {
                result.style.color = 'var(--danger-600)';
                result.textContent = '导入失败：' + ((error && error.message) || '请检查文件格式后重试');
                UI.toast('导入失败，请检查文件格式', 'error');
              })
              .then(function () {
                busy = false;
                importBtn.disabled = false;
                importBtn.textContent = '开始导入';
              });
          });
        }
      });
    }

    /* ---------- 导出（复用现有 /score/exportScore） ---------- */
    function exportScores() {
      var url = '/score/exportScore';
      var params = [];
      if (state.studentId) params.push('studentId=' + encodeURIComponent(state.studentId));
      if (state.courseId) params.push('courseId=' + encodeURIComponent(state.courseId));
      if (params.length) url += '?' + params.join('&');
      window.location.href = url;
    }

    /* ---------- events ---------- */
    if (filterStudent) filterStudent.addEventListener('change', applyFilters);
    filterCourse.addEventListener('change', applyFilters);
    btnSearch.addEventListener('click', function () {
      applyFilters();
      btnSearch.classList.remove('is-spinning');
      void btnSearch.offsetWidth;
      btnSearch.classList.add('is-spinning');
    });
    btnReset.addEventListener('click', function () {
      resetFilters();
      load();
    });
    document.getElementById('btnRefresh').addEventListener('click', function () {
      var btn = this;
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      load();
    });
    if (btnAdd) btnAdd.addEventListener('click', function () { openForm(null); });
    if (btnImport) btnImport.addEventListener('click', openImport);
    if (btnExport) btnExport.addEventListener('click', exportScores);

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
      if (e.target.closest('[data-act="clear-filters"]')) { resetFilters(); load(); return; }
      if (isStudent) return;
      var btn = e.target.closest('[data-act="edit"], [data-act="delete"]');
      if (!btn) return;
      var id = Number(btn.getAttribute('data-id'));
      var row = state.rows.find(function (s) { return s.id === id; });
      if (!row) return;
      if (btn.getAttribute('data-act') === 'edit') {
        openForm(row);
      } else if (btn.getAttribute('data-act') === 'delete') {
        UI.confirm({
          title: '删除成绩',
          message: '确定删除「' + (row.studentName || '') + ' · ' + (row.courseName || '') + '」的成绩记录吗？该操作不可撤销。',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            Api.del('/api/scores/' + id).then(function () {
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
          title: '删除成绩',
          message: '确定删除选中的 ' + ids.length + ' 条成绩记录吗？该操作不可撤销。',
          confirmText: '删除',
          danger: true,
          onConfirm: function () {
            UI.bulkDelete('/api/scores', ids).then(function (result) {
              state.selected = {};
              if (result.errors.length) UI.toast('已删除 ' + result.ok + ' 条，' + result.errors.length + ' 条失败：' + result.errors[0], 'error');
              else UI.toast('删除成功', 'success');
              load();
            });
          }
        });
      });
    }

    var openAdd = UI.queryParam('action') === 'add' && !isStudent;
    loadFilters().then(function () {
      load();
      if (openAdd) openForm(null);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
