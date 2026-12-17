/* 整合版个人中心：修改密码提交现有 /system/editPassword，成功后调用 /api/auth/logout 并回登录页 */
(function () {
  'use strict';

  function init() {
    var UI = window.UI;
    var btn = document.getElementById('openPassword');
    if (!UI || !btn) return;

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

      var submitting = false;
      UI.openDrawer({
        title: '修改密码',
        subtitle: '为保障账户安全，修改成功后需要重新登录',
        body: body,
        footer: footer,
        onMount: function (layer) {
          var panel = layer.panel;
          var form = panel.querySelector('#passwordForm');
          var saveBtn = panel.querySelector('[data-act="save"]');
          panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
          saveBtn.addEventListener('click', save);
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

          function setLoading(loading) {
            submitting = loading;
            saveBtn.disabled = loading;
            saveBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>提交中…</span>' : '确认修改';
          }

          function save() {
            if (submitting) return;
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
            else if (newVal.length > 32) newMsg = '新密码不能超过 32 位字符';
            else if (newVal === oldVal) newMsg = '新密码不能与原密码相同';
            check('newPassword', '#p-new', newMsg);
            var confirmMsg = '';
            if (!confirmVal) confirmMsg = '请再次输入新密码';
            else if (confirmVal !== newVal) confirmMsg = '两次输入的新密码不一致';
            check('confirmPassword', '#p-confirm', confirmMsg);
            if (!ok) { if (firstInvalid) firstInvalid.focus(); return; }

            setLoading(true);
            var params = new URLSearchParams();
            params.set('password', oldVal);
            params.set('newpassword', newVal);
            fetch('/system/editPassword', {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'Accept': 'application/json' },
              credentials: 'same-origin',
              body: params.toString()
            }).then(function (res) {
              var ct = res.headers.get('content-type') || '';
              if (ct.indexOf('json') === -1) throw new Error('登录已过期，请重新登录');
              return res.json();
            }).then(function (result) {
              if (result && result.success) {
                layer.close();
                UI.toast(result.message || '修改成功，请重新登录', 'success');
                window.setTimeout(function () {
                  fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
                    .catch(function () { /* 忽略网络异常，直接回登录页 */ })
                    .then(function () { window.location.href = '/redesign/login'; });
                }, 900);
                return;
              }
              setLoading(false);
              var message = (result && result.message) || '修改失败，请稍后重试';
              if (message.indexOf('原密码') !== -1) {
                setError('oldPassword', '原密码错误，请重新输入');
                panel.querySelector('#p-old').focus();
                panel.querySelector('#p-old').select();
              } else if (message.indexOf('登录') !== -1) {
                setLoading(false);
                layer.close();
                UI.toast(message, 'error');
                window.setTimeout(function () { window.location.href = '/redesign/login'; }, 900);
              } else {
                UI.toast(message, 'error');
              }
            }).catch(function (error) {
              setLoading(false);
              UI.toast((error && error.message) || '网络异常，请稍后重试', 'error');
            });
          }
        }
      });
    }

    btn.addEventListener('click', openPassword);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
