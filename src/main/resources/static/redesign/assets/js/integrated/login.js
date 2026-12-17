/* 整合版登录页：真实验证码（/system/checkCode）+ 现有 /system/login（会话登录） */
(function () {
  'use strict';

  function init() {
    var form = document.getElementById('loginForm');
    if (!form) return;
    var body = document.body;
    var username = document.getElementById('username');
    var password = document.getElementById('password');
    var code = document.getElementById('code');
    var captchaBtn = document.getElementById('captchaBtn');
    var captchaImg = document.getElementById('captchaImg');
    var togglePwd = document.getElementById('togglePwd');
    var submitBtn = document.getElementById('loginBtn');
    var errorBox = document.getElementById('loginError');
    var errorText = document.getElementById('loginErrorText');
    var roles = Array.prototype.slice.call(form.querySelectorAll('input[name="type"]'));
    var loginUrl = body.getAttribute('data-login-url') || '/system/login';
    var indexUrl = body.getAttribute('data-index-url') || '/redesign/index';
    var captchaUrl = body.getAttribute('data-captcha-url') || '/system/checkCode';
    var submitting = false;

    togglePwd.innerHTML = window.UI ? UI.icon('eye', 17) : '';

    function refreshCaptcha() {
      captchaImg.src = captchaUrl + '?w=120&h=40&t=' + Date.now();
    }
    function showError(message) {
      errorText.textContent = message || '登录失败，请重试';
      errorBox.classList.add('is-visible');
    }
    function hideError() {
      errorBox.classList.remove('is-visible');
      errorText.textContent = '';
    }
    function clearInvalid() {
      [username, password, code].forEach(function (input) { input.removeAttribute('aria-invalid'); });
    }
    function markInvalid(input) {
      input.setAttribute('aria-invalid', 'true');
    }
    function selectedType() {
      for (var i = 0; i < roles.length; i++) if (roles[i].checked) return roles[i].value;
      return '2';
    }
    function setLoading(loading) {
      submitting = loading;
      submitBtn.disabled = loading;
      submitBtn.innerHTML = loading ? '<span class="spinner" aria-hidden="true"></span><span>正在登录…</span>' : '登录';
    }

    [username, password, code].forEach(function (input) {
      input.addEventListener('input', function () {
        hideError();
        input.removeAttribute('aria-invalid');
      });
    });
    roles.forEach(function (radio) {
      radio.addEventListener('change', function () {
        hideError();
        clearInvalid();
      });
    });
    captchaBtn.addEventListener('click', function () {
      refreshCaptcha();
      code.value = '';
      code.focus();
      hideError();
    });
    togglePwd.addEventListener('click', function () {
      var visible = password.type === 'text';
      password.type = visible ? 'password' : 'text';
      togglePwd.setAttribute('aria-label', visible ? '显示密码' : '隐藏密码');
      togglePwd.setAttribute('aria-pressed', visible ? 'false' : 'true');
      if (window.UI) togglePwd.innerHTML = UI.icon(visible ? 'eye' : 'eye-off', 17);
      password.focus();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submitting) return;
      hideError();
      clearInvalid();

      var nameValue = username.value.trim();
      var pwdValue = password.value;
      var codeValue = code.value.trim();

      if (!nameValue) { showError('请输入用户名'); markInvalid(username); username.focus(); return; }
      if (!pwdValue) { showError('请输入密码'); markInvalid(password); password.focus(); return; }
      if (!codeValue) { showError('请输入验证码'); markInvalid(code); code.focus(); return; }

      setLoading(true);
      var params = new URLSearchParams();
      params.set('username', nameValue);
      params.set('password', pwdValue);
      params.set('code', codeValue);
      params.set('type', selectedType());

      fetch(loginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'Accept': 'application/json' },
        credentials: 'same-origin',
        body: params.toString()
      }).then(function (res) {
        if (!res.ok) throw new Error('登录失败，请稍后重试');
        return res.json();
      }).then(function (result) {
        if (result && result.success) {
          window.location.href = indexUrl;
          return;
        }
        showError(result && result.message ? result.message : '登录失败，请重试');
        refreshCaptcha();
        code.value = '';
        setLoading(false);
        code.focus();
      }).catch(function (error) {
        showError(error && error.message ? error.message : '网络异常，请稍后重试');
        refreshCaptcha();
        code.value = '';
        setLoading(false);
        code.focus();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
