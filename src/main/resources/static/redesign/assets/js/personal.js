/* 个人中心 · 账户资料与修改密码（本地 mock） */
(function () {
  'use strict';

  function init() {
    var App = window.App;
    var SMData = window.SMData;
    if (!App || !SMData) return;

    var db = SMData.db;
    var session = App.session();
    var esc = App.escapeHtml;
    var roleLabel = App.roleLabel(session.role);

    var profile = { name: session.name, role: roleLabel, sn: '', sex: '', mobile: '', qq: '', clazzName: '' };

    if (session.role === 3) {
      var teacher = db.teachers.find(function (t) { return t.id === session.id; }) ||
        db.teachers.find(function (t) { return t.username === session.name; });
      if (teacher) {
        profile.name = teacher.username;
        profile.sn = teacher.sn;
        profile.sex = teacher.sex;
        profile.mobile = teacher.mobile;
        profile.qq = teacher.qq;
        profile.clazzName = SMData.className(teacher.clazzId);
      }
    } else if (session.role === 2) {
      var student = db.students.find(function (s) { return s.id === session.id; }) ||
        db.students.find(function (s) { return s.username === session.name; });
      if (student) {
        profile.name = student.username;
        profile.sn = student.sn;
        profile.sex = student.sex;
        profile.mobile = student.mobile;
        profile.qq = student.qq;
        profile.clazzName = SMData.className(student.clazzId);
      }
    } else {
      var admin = db.admins.find(function (a) { return a.username === session.name; });
      profile.name = admin ? admin.username : (session.name || 'admin');
    }

    document.getElementById('profileAvatar').textContent = String(profile.name || '?').charAt(0);
    document.getElementById('profileName').textContent = profile.name;
    document.getElementById('profileRole').textContent = profile.role;
    if (profile.sn) {
      var snEl = document.getElementById('profileSn');
      snEl.hidden = false;
      snEl.textContent = (session.role === 2 ? '学号 ' : '工号 ') + profile.sn;
    }
    document.getElementById('securityAccount').textContent = profile.name;
    document.getElementById('securityRole').textContent = profile.role;

    var fields = [
      ['用户名', profile.name],
      ['角色', profile.role]
    ];
    if (session.role === 2 || session.role === 3) {
      fields.push(['学号/工号', profile.sn]);
      fields.push(['性别', profile.sex]);
      fields.push(['电话', profile.mobile]);
      fields.push(['QQ', profile.qq]);
      fields.push(['所属班级', profile.clazzName]);
    }
    document.getElementById('infoGrid').innerHTML = fields.map(function (f) {
      var value = f[1] ? esc(f[1]) : '<span class="cell-dash">未填写</span>';
      return '<div class="info-item"><dt>' + esc(f[0]) + '</dt><dd>' + value + '</dd></div>';
    }).join('');

    /* ---------- 修改密码 ---------- */
    function openPassword() {
      function field(id, name, label, autocomplete, placeholder) {
        return '<div class="field span-full" data-field="' + name + '">' +
          '<label class="field-label" for="' + id + '">' + label + ' <span class="req" aria-hidden="true">*</span></label>' +
          '<input class="input" id="' + id + '" type="password" autocomplete="' + autocomplete + '" placeholder="' + placeholder + '" aria-required="true"' + (name === 'oldPassword' ? ' data-autofocus' : '') + '>' +
          '<p class="form-error" data-error role="alert"></p>' +
          '</div>';
      }
      var body = '<form class="form-grid" id="passwordForm" novalidate>' +
        field('p-old', 'oldPassword', '原密码', 'current-password', '请输入当前密码') +
        field('p-new', 'newPassword', '新密码', 'new-password', '至少 6 位字符') +
        field('p-confirm', 'confirmPassword', '确认新密码', 'new-password', '请再次输入新密码') +
        '</form>';
      var footer = '<button class="btn btn-secondary" type="button" data-act="cancel">取消</button>' +
        '<button class="btn btn-primary" type="button" data-act="save">确认修改</button>';

      App.openDrawer({
        title: '修改密码',
        subtitle: '为保障账户安全，修改成功后需要重新登录',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#passwordForm');
          panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          panel.querySelector('[data-act="save"]').addEventListener('click', save);
          form.addEventListener('submit', function (e) { e.preventDefault(); save(); });

          function setError(fieldName, message) {
            var wrap = panel.querySelector('[data-field="' + fieldName + '"]');
            if (!wrap) return;
            var err = wrap.querySelector('[data-error]');
            var input = wrap.querySelector('.input');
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
            var oldVal = panel.querySelector('#p-old').value;
            var newVal = panel.querySelector('#p-new').value;
            var confirmVal = panel.querySelector('#p-confirm').value;
            var ok = true;
            var firstInvalid = null;
            function check(name, id, msg) {
              setError(name, msg || '');
              if (msg) {
                ok = false;
                if (!firstInvalid) firstInvalid = panel.querySelector(id);
              }
            }
            check('oldPassword', '#p-old', !oldVal ? '请输入原密码' : '');
            var newMsg = '';
            if (!newVal) newMsg = '请输入新密码';
            else if (newVal.length < 6) newMsg = '新密码至少 6 位字符';
            else if (newVal === oldVal) newMsg = '新密码不能与原密码相同';
            check('newPassword', '#p-new', newMsg);
            var confirmMsg = '';
            if (!confirmVal) confirmMsg = '请再次输入新密码';
            else if (confirmVal !== newVal) confirmMsg = '两次输入的新密码不一致';
            check('confirmPassword', '#p-confirm', confirmMsg);
            if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

            layer.close();
            App.toast('密码修改成功，请重新登录', 'success');
            App.clearSession();
            window.setTimeout(function () { window.location.href = 'login.html'; }, 1000);
          }
        }
      });
    }

    document.getElementById('openPassword').addEventListener('click', openPassword);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
