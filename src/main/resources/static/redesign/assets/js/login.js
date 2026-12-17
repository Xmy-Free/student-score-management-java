/* 登录页 · 静态原型交互（校验、验证码、演示登录） */
(function () {
  'use strict';

  var CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var captchaCode = '';

  function randomCode() {
    var out = '';
    for (var i = 0; i < 4; i++) out += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
    return out;
  }

  function captchaSvg(code) {
    var colors = ['#0D253D', '#533AFD', '#273951', '#4434D4'];
    var angles = [-10, 8, -6, 11];
    var xs = [20, 47, 74, 100];
    var chars = code.split('').map(function (ch, i) {
      return '<text x="' + xs[i] + '" y="27" text-anchor="middle" transform="rotate(' + angles[i] + ' ' + xs[i] + ' 21)" ' +
        'fill="' + colors[i % colors.length] + '" font-size="20" font-weight="600" font-family="ui-monospace, Consolas, monospace">' + ch + '</text>';
    }).join('');
    return '<svg width="122" height="42" viewBox="0 0 122 42" aria-hidden="true" focusable="false">' +
      '<rect width="122" height="42" fill="#F8FAFC"/>' +
      '<path d="M6 31 L114 9" stroke="rgba(13,37,61,0.16)" stroke-width="1" fill="none"/>' +
      '<path d="M10 11 L110 33" stroke="rgba(83,58,253,0.20)" stroke-width="1" fill="none"/>' +
      '<path d="M14 23 C 40 7, 78 37, 110 18" stroke="rgba(13,37,61,0.12)" stroke-width="1" fill="none"/>' +
      chars + '</svg>';
  }

  function renderCaptcha(btn) {
    captchaCode = randomCode();
    btn.innerHTML = captchaSvg(captchaCode);
  }

  function fillLedger() {
    var db = window.SMData ? window.SMData.db : null;
    if (!db || !db.scores.length) return;
    var scores = db.scores;
    var sum = 0, pass = 0, max = 0;
    scores.forEach(function (s) {
      var v = Number(s.score) || 0;
      sum += v;
      if (v >= 60) pass += 1;
      if (v > max) max = v;
    });
    document.getElementById('ledgerAvg').textContent = (sum / scores.length).toFixed(1);
    document.getElementById('ledgerPass').textContent = (pass / scores.length * 100).toFixed(1) + '%';
    document.getElementById('ledgerMax').textContent = max.toFixed(1);

    var groups = {};
    scores.forEach(function (s) {
      if (!groups[s.courseId]) groups[s.courseId] = { sum: 0, n: 0 };
      groups[s.courseId].sum += Number(s.score) || 0;
      groups[s.courseId].n += 1;
    });
    var rows = Object.keys(groups).map(function (id) {
      var g = groups[id];
      return { name: window.SMData.courseName(Number(id)), avg: g.sum / g.n };
    }).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 5);

    document.getElementById('ledgerRows').innerHTML = rows.map(function (row) {
      var meta = window.App.scoreMeta(row.avg);
      var width = Math.max(4, Math.min(100, row.avg));
      return '<div class="ledger-row">' +
        '<span class="ledger-row-name" title="' + window.App.escapeHtml(row.name) + '">' + window.App.escapeHtml(row.name) + '</span>' +
        '<span class="ledger-track" aria-hidden="true"><span class="ledger-fill" style="width:' + width.toFixed(1) + '%; display:block;"></span></span>' +
        '<span class="ledger-score">' + row.avg.toFixed(1) + '</span>' +
        '<span class="badge badge--on-dark">' + meta.label + '</span>' +
        '</div>';
    }).join('');
  }

  function resolveUser(role, input) {
    var db = window.SMData ? window.SMData.db : null;
    var name = String(input || '').trim();
    if (role === 1) {
      var admin = db ? db.admins.find(function (a) { return a.username === name; }) : null;
      return { role: 1, name: admin ? admin.username : (name || 'admin'), id: admin ? admin.id : 1 };
    }
    if (role === 3) {
      var teacher = db ? db.teachers.find(function (t) { return t.username === name || t.sn === name; }) : null;
      if (teacher) return { role: 3, name: teacher.username, id: teacher.id };
      return { role: 3, name: '陈建国', id: 19 };
    }
    var student = db ? db.students.find(function (s) { return s.username === name || s.sn === name; }) : null;
    if (student) return { role: 2, name: student.username, id: student.id };
    return { role: 2, name: '李思远', id: 10 };
  }

  function init() {
    var App = window.App;
    if (!App) return;

    document.getElementById('authLogo').innerHTML = App.logo(30, 'var(--brand-on-dark)');
    document.getElementById('authLogoSmall').innerHTML = App.logo(26, 'var(--brand-600)');
    document.getElementById('iconUser').innerHTML = App.icon('personal', 17);
    document.getElementById('iconLock').innerHTML = App.icon('lock', 17);
    document.getElementById('iconShield').innerHTML = App.icon('shield', 17);
    document.getElementById('loginErrorIcon').innerHTML = App.icon('alert', 16);
    document.getElementById('featCheck1').innerHTML = App.icon('check', 15);
    document.getElementById('featCheck2').innerHTML = App.icon('check', 15);
    document.getElementById('featCheck3').innerHTML = App.icon('check', 15);

    fillLedger();

    var form = document.getElementById('loginForm');
    var username = document.getElementById('username');
    var password = document.getElementById('password');
    var code = document.getElementById('code');
    var captchaBtn = document.getElementById('captchaBtn');
    var togglePwd = document.getElementById('togglePwd');
    var submitBtn = document.getElementById('loginBtn');
    var errorBox = document.getElementById('loginError');
    var errorText = document.getElementById('loginErrorText');
    var roles = Array.prototype.slice.call(form.querySelectorAll('input[name="type"]'));
    var submitting = false;

    renderCaptcha(captchaBtn);
    togglePwd.innerHTML = App.icon('eye', 17);

    function refreshCaptcha() {
      renderCaptcha(captchaBtn);
      code.value = '';
    }

    function showError(message) {
      errorText.textContent = message;
      errorBox.classList.add('is-visible');
    }
    function hideError() {
      errorBox.classList.remove('is-visible');
      errorText.textContent = '';
    }
    function markInvalid(input) {
      input.setAttribute('aria-invalid', 'true');
    }
    function clearInvalid() {
      [username, password, code].forEach(function (input) { input.removeAttribute('aria-invalid'); });
    }
    function selectedRole() {
      for (var i = 0; i < roles.length; i++) if (roles[i].checked) return Number(roles[i].value);
      return 2;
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
      code.focus();
      hideError();
    });

    togglePwd.addEventListener('click', function () {
      var visible = password.type === 'text';
      password.type = visible ? 'password' : 'text';
      togglePwd.setAttribute('aria-label', visible ? '显示密码' : '隐藏密码');
      togglePwd.setAttribute('aria-pressed', visible ? 'false' : 'true');
      togglePwd.innerHTML = App.icon(visible ? 'eye' : 'eye-off', 17);
      password.focus();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submitting) return;
      hideError();
      clearInvalid();

      var nameValue = username.value.trim();
      var pwdValue = password.value;
      var codeValue = code.value.trim().toUpperCase();

      if (!nameValue) { showError('请输入用户名'); markInvalid(username); username.focus(); return; }
      if (!pwdValue) { showError('请输入密码'); markInvalid(password); password.focus(); return; }
      if (!codeValue) { showError('请输入验证码'); markInvalid(code); code.focus(); return; }
      if (codeValue !== captchaCode) {
        showError('验证码不正确，请重新输入');
        markInvalid(code);
        refreshCaptcha();
        code.focus();
        return;
      }

      setLoading(true);
      var role = selectedRole();
      var user = resolveUser(role, nameValue);
      window.setTimeout(function () {
        App.setSession(user);
        window.location.href = 'index.html';
      }, 260);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
