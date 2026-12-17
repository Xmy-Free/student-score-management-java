/* StudentManager Redesign · 共享壳层与交互（无依赖、无外链） */
(function () {
  'use strict';

  var SESSION_KEY = 'sm_ledger_session';
  var COLLAPSE_KEY = 'sm_ledger_sidebar_collapsed';
  var ROLE_LABELS = { 1: '管理员', 2: '学生', 3: '教师' };

  var ICONS = {
    dashboard: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    students: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.4-3 2.9-4.7 6-4.7s5.6 1.7 6 4.7"/><path d="M16 5.4a3 3 0 0 1 0 5.4"/><path d="M18 14.8c1.8.5 3 1.9 3.3 4.2"/>',
    teachers: '<rect x="3.5" y="4" width="17" height="11.5" rx="1.8"/><path d="M8 20.5h8M12 15.5v5"/><path d="M7.5 8.2h5M7.5 11.2h3"/>',
    classes: '<path d="M4 20.5V6.2l8-3v17.3"/><path d="M12 9.2l8 2.6v8.7"/><path d="M2.8 20.5h18.4"/><path d="M7.4 9.2h1.2M7.4 12.6h1.2M7.4 16h1.2M15.4 13.4h1.2M15.4 16.4h1.2"/>',
    courses: '<path d="M5 4.5A2 2 0 0 1 7 2.5h12v15.6H7a2 2 0 0 0-2 2Z"/><path d="M5 20.1a2 2 0 0 0 2 1.9h12"/><path d="M9 6.6h6.2M9 10h4.4"/>',
    scores: '<path d="M4 20V4.5"/><path d="M4 20h16"/><rect x="7.6" y="12.2" width="3" height="4.8" rx="0.8"/><rect x="13.2" y="7.6" width="3" height="9.4" rx="0.8"/>',
    personal: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20.2a7.2 7.2 0 0 1 14.4 0"/>',
    logout: '<path d="M14.5 4.5h3.8a1.7 1.7 0 0 1 1.7 1.7v11.6a1.7 1.7 0 0 1-1.7 1.7h-3.8"/><path d="m9.5 8-4 4 4 4"/><path d="M5.8 12h9.4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="11" cy="11" r="6.3"/><path d="m15.8 15.8 4.2 4.2"/>',
    'chevron-down': '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    'chevron-left': '<path d="m14.5 6-6 6 6 6"/>',
    'chevron-right': '<path d="m9.5 6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.8v4.4h-4.4"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.2 7V5.2A1.2 1.2 0 0 1 10.4 4h3.2a1.2 1.2 0 0 1 1.2 1.2V7"/><path d="M6.4 7l.8 11.6a1.6 1.6 0 0 0 1.6 1.4h6.4a1.6 1.6 0 0 0 1.6-1.4L17.6 7"/><path d="M10.2 10.8v5.4M13.8 10.8v5.4"/>',
    edit: '<path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-3-3l-10 10Z"/><path d="m13.8 8.2 2.9 2.9"/>',
    eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    'eye-off': '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.8 9.8 0 0 1 12 5.8c5.8 0 9.2 6.2 9.2 6.2a15.6 15.6 0 0 1-2.6 3.4"/><path d="M6.4 7.5A15.5 15.5 0 0 0 2.8 12s3.4 6.2 9.2 6.2c1.3 0 2.5-.3 3.6-.7"/><path d="M10 10a2.8 2.8 0 0 0 4 4"/>',
    lock: '<rect x="4.8" y="10.4" width="14.4" height="9.6" rx="2"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/>',
    shield: '<path d="M12 3.2 19.5 6v5.6c0 4.2-3.1 7.2-7.5 9.2-4.4-2-7.5-5-7.5-9.2V6Z"/><path d="m9 12.2 2.1 2.1 3.9-4"/>',
    download: '<path d="M12 4v11"/><path d="m7.8 11.2 4.2 4.2 4.2-4.2"/><path d="M4.5 19.5h15"/>',
    upload: '<path d="M12 16V5"/><path d="m7.8 8.8 4.2-4.2 4.2 4.2"/><path d="M4.5 19.5h15"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    alert: '<path d="M12 4.2 21 19.8H3Z"/><path d="M12 10v4.2M12 17.1h.01"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5M12 7.8h.01"/>',
    file: '<path d="M6 3.5h8l4 4v13H6Z"/><path d="M14 3.5v4h4"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'
  };

  function icon(name, size) {
    var s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  function logoSvg(size, accent) {
    var s = size || 30;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false">' +
      '<path d="M5.6 6.4h9.8a3 3 0 0 1 3 3v12.4H8.6a3 3 0 0 1-3-3V6.4Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M5.6 18.8a3 3 0 0 1 3-3h9.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M9.2 9.8h5.2M9.2 13.1h3.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="20.6" cy="8" r="4.8" fill="none" stroke="' + (accent || 'var(--brand-600)') + '" stroke-opacity="0.45" stroke-width="1.2"/>' +
      '<circle cx="20.6" cy="8" r="3.1" fill="' + (accent || 'var(--brand-600)') + '"/>' +
      '</svg>';
  }

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- session ---------- */
  var currentSession = null;

  function loadSession() {
    if (currentSession) return currentSession;
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && (s.role === 1 || s.role === 2 || s.role === 3)) {
          currentSession = s;
          return s;
        }
      }
    } catch (e) { /* ignore */ }
    currentSession = { role: 1, name: 'admin', id: 1 };
    return currentSession;
  }

  function setSession(s) {
    currentSession = s;
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }

  function clearSession() {
    currentSession = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
  }

  /* ---------- toast ---------- */
  function toast(message, type) {
    var root = document.getElementById('toastRoot');
    if (!root) return;
    var kind = type === 'success' || type === 'error' ? type : 'info';
    var el = document.createElement('div');
    el.className = 'toast toast--' + kind;
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon">' + icon(kind === 'success' ? 'check' : kind === 'error' ? 'alert' : 'info', 16) +
      '</span><span class="toast-text">' + escapeHtml(message) + '</span>' +
      '<button class="toast-close" type="button" aria-label="关闭提示">' + icon('close', 14) + '</button>';
    root.appendChild(el);
    var timer = setTimeout(remove, 4200);
    function remove() {
      clearTimeout(timer);
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    el.querySelector('.toast-close').addEventListener('click', remove);
  }

  /* ---------- layers (drawer / modal) ---------- */
  var layerSeq = 0;
  var layers = [];

  function focusables(root) {
    var sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(root.querySelectorAll(sel)).filter(function (el) {
      return el.getClientRects().length > 0 && !el.hasAttribute('inert');
    });
  }

  function openLayer(panelClass, html, opts) {
    opts = opts || {};
    var lastFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.className = 'layer-overlay';
    var panel = document.createElement('div');
    panel.className = panelClass;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('tabindex', '-1');
    if (opts.labelledBy) panel.setAttribute('aria-labelledby', opts.labelledBy);
    else if (opts.label) panel.setAttribute('aria-label', opts.label);
    panel.innerHTML = html;
    document.body.appendChild(overlay);
    document.body.appendChild(panel);
    document.body.classList.add('has-layer');

    var closed = false;
    var layer = { panel: panel, overlay: overlay, close: close };
    layers.push(layer);

    overlay.addEventListener('click', function () { if (!opts.staticBackdrop) close(); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('[data-layer-close]')) close();
    });

    function onKey(e) {
      if (layers[layers.length - 1] !== layer) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        var items = focusables(panel);
        if (!items.length) {
          e.preventDefault();
          panel.focus();
          return;
        }
        var first = items[0];
        var last = items[items.length - 1];
        var active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || active === panel || !panel.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !panel.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', onKey, true);

    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey, true);
      overlay.classList.remove('is-visible');
      panel.classList.remove('is-open');
      var idx = layers.indexOf(layer);
      if (idx !== -1) layers.splice(idx, 1);
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (panel.parentNode) panel.parentNode.removeChild(panel);
        if (!layers.length) document.body.classList.remove('has-layer');
        if (opts.onClose) opts.onClose();
        if (lastFocus && document.contains(lastFocus) && typeof lastFocus.focus === 'function') {
          try { lastFocus.focus(); } catch (e) { /* ignore */ }
        }
      }, 200);
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        overlay.classList.add('is-visible');
        panel.classList.add('is-open');
      });
    });
    var auto = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
    setTimeout(function () { try { auto.focus(); } catch (e) { /* ignore */ } }, 30);
    return layer;
  }

  function openDrawer(opts) {
    opts = opts || {};
    var id = 'layerTitle' + (++layerSeq);
    var html = '<div class="drawer-head"><div><h2 class="drawer-title" id="' + id + '">' + escapeHtml(opts.title || '') + '</h2>' +
      (opts.subtitle ? '<p class="drawer-sub">' + escapeHtml(opts.subtitle) + '</p>' : '') +
      '</div><button class="btn btn-icon btn-ghost btn-sm" type="button" data-layer-close aria-label="关闭">' + icon('close', 16) + '</button></div>' +
      '<div class="drawer-body">' + (opts.body || '') + '</div>' +
      '<div class="drawer-foot">' + (opts.footer || '') + '</div>';
    var layer = openLayer('drawer', html, { labelledBy: id, onClose: opts.onClose });
    if (opts.onMount) opts.onMount(layer);
    return layer;
  }

  function confirmDialog(opts) {
    opts = opts || {};
    var id = 'confirmTitle' + (++layerSeq);
    var html = '<div class="modal-head"><h2 class="modal-title" id="' + id + '">' + escapeHtml(opts.title || '确认操作') + '</h2>' +
      '<button class="btn btn-icon btn-ghost btn-sm" type="button" data-layer-close aria-label="关闭">' + icon('close', 16) + '</button></div>' +
      '<div class="modal-body"><p>' + escapeHtml(opts.message || '') + '</p></div>' +
      '<div class="modal-foot"><button class="btn btn-secondary" type="button" data-act="cancel" data-autofocus>' + escapeHtml(opts.cancelText || '取消') + '</button>' +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-act="ok">' + escapeHtml(opts.confirmText || '确认') + '</button></div>';
    var layer = openLayer('modal', html, { labelledBy: id, onClose: opts.onClose });
    layer.panel.querySelector('[data-act="cancel"]').addEventListener('click', layer.close);
    layer.panel.querySelector('[data-act="ok"]').addEventListener('click', function () {
      var cb = opts.onConfirm;
      layer.close();
      if (cb) cb();
    });
    return layer;
  }

  /* ---------- pagination ---------- */
  function pagination(container, opts) {
    if (!container) return;
    var total = Math.max(0, Number(opts.total) || 0);
    var pageSize = Number(opts.pageSize) || 8;
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var page = Math.min(Math.max(1, Number(opts.page) || 1), pages);
    var html = '<button class="page-btn" type="button" data-page="' + (page - 1) + '" aria-label="上一页"' + (page <= 1 ? ' disabled' : '') + '>' + icon('chevron-left', 16) + '</button>';
    var tokens = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) tokens.push(i);
      else if (tokens[tokens.length - 1] !== '…') tokens.push('…');
    }
    tokens.forEach(function (n) {
      if (n === '…') {
        html += '<span class="page-ellipsis" aria-hidden="true">…</span>';
      } else {
        html += '<button class="page-btn' + (n === page ? ' is-active' : '') + '" type="button" data-page="' + n + '"' +
          (n === page ? ' aria-current="page"' : '') + ' aria-label="第 ' + n + ' 页">' + n + '</button>';
      }
    });
    html += '<button class="page-btn" type="button" data-page="' + (page + 1) + '" aria-label="下一页"' + (page >= pages ? ' disabled' : '') + '>' + icon('chevron-right', 16) + '</button>';
    container.innerHTML = html;
    Array.prototype.forEach.call(container.querySelectorAll('button[data-page]'), function (btn) {
      btn.addEventListener('click', function () {
        var p = Number(btn.getAttribute('data-page'));
        if (p >= 1 && p <= pages && p !== page && opts.onChange) opts.onChange(p);
      });
    });
  }

  /* ---------- small helpers ---------- */
  function initialOf(name) {
    var text = String(name === null || name === undefined ? '' : name).trim();
    return text ? text.charAt(0) : '?';
  }

  function avatar(name, extraClass) {
    return '<span class="avatar ' + (extraClass || '') + '" aria-hidden="true">' + escapeHtml(initialOf(name)) + '</span>';
  }

  function initialTile(name) {
    var ch = initialOf(name);
    var tints = ['tint-brand', 'tint-success', 'tint-warning', 'tint-neutral'];
    var idx = (ch.charCodeAt(0) || 0) % tints.length;
    return '<span class="photo-tile ' + tints[idx] + '" aria-hidden="true">' + escapeHtml(ch) + '</span>';
  }

  function scoreMeta(score) {
    var n = Number(score);
    if (n >= 90) return { label: '优秀', cls: 'brand' };
    if (n >= 60) return { label: '合格', cls: 'success' };
    return { label: '不及格', cls: 'danger' };
  }

  function emptyRow(colspan, title, desc, actionHtml) {
    return '<tr class="is-empty"><td colspan="' + colspan + '"><div class="empty-state">' +
      '<span class="empty-state-icon" aria-hidden="true">' + icon('file', 24) + '</span>' +
      '<p class="empty-state-title">' + escapeHtml(title) + '</p>' +
      (desc ? '<p class="empty-state-desc">' + escapeHtml(desc) + '</p>' : '') +
      (actionHtml || '') + '</div></td></tr>';
  }

  function queryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (e) {
      return null;
    }
  }

  function greetingWord() {
    var hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '上午好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  }

  function todayLabel() {
    var now = new Date();
    var weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    var m = now.getMonth() + 1;
    var d = now.getDate();
    return now.getFullYear() + '年' + (m < 10 ? '0' + m : m) + '月' + (d < 10 ? '0' + d : d) + '日 ' + weekdays[now.getDay()];
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait || 150);
    };
  }

  /* ---------- shell ---------- */
  var NAV_STAFF = [
    { label: '概览', items: [{ key: 'dashboard', text: '工作台', href: 'index.html', icon: 'dashboard' }] },
    { label: '教务管理', items: [
      { key: 'students', text: '学生管理', href: 'students.html', icon: 'students' },
      { key: 'classes', text: '班级管理', href: 'classes.html', icon: 'classes' },
      { key: 'teachers', text: '教师管理', href: 'teachers.html', icon: 'teachers' },
      { key: 'courses', text: '课程管理', href: 'courses.html', icon: 'courses' },
      { key: 'scores', text: '成绩列表', href: 'scores.html', icon: 'scores' }
    ] },
    { label: '账户', items: [{ key: 'personal', text: '个人中心', href: 'personal.html', icon: 'personal' }] }
  ];
  var NAV_STUDENT = [
    { label: '概览', items: [{ key: 'dashboard', text: '工作台', href: 'index.html', icon: 'dashboard' }] },
    { label: '我的学习', items: [
      { key: 'students', text: '我的信息', href: 'students.html', icon: 'students' },
      { key: 'scores', text: '我的成绩', href: 'scores.html', icon: 'scores' }
    ] },
    { label: '账户', items: [{ key: 'personal', text: '个人中心', href: 'personal.html', icon: 'personal' }] }
  ];

  function renderSidebar(page, session, isStudent) {
    var groups = isStudent ? NAV_STUDENT : NAV_STAFF;
    var groupsHtml = groups.map(function (group) {
      var items = group.items.map(function (item) {
        var active = item.key === page;
        return '<a class="nav-item' + (active ? ' is-active' : '') + '" href="' + item.href + '" title="' + escapeHtml(item.text) + '"' +
          (active ? ' aria-current="page"' : '') + '>' +
          '<span class="nav-icon" aria-hidden="true">' + icon(item.icon, 18) + '</span>' +
          '<span class="nav-text">' + escapeHtml(item.text) + '</span></a>';
      }).join('');
      return '<div class="nav-group"><p class="nav-label">' + escapeHtml(group.label) + '</p>' + items + '</div>';
    }).join('');
    return '<aside class="sidebar" id="appSidebar" aria-label="侧边导航">' +
      '<a class="sidebar-brand" href="index.html" aria-label="StudentManager 学生成绩管理系统">' +
        '<span class="brand-mark" aria-hidden="true">' + logoSvg(30, 'var(--brand-on-dark)') + '</span>' +
        '<span class="brand-text"><span class="brand-name">StudentManager</span><span class="brand-sub">学生成绩管理系统</span></span>' +
      '</a>' +
      '<nav class="sidebar-nav" aria-label="主导航">' + groupsHtml + '</nav>' +
      '<div class="sidebar-footer">' +
        '<div class="sidebar-user">' +
          '<span class="avatar avatar--dark" aria-hidden="true">' + escapeHtml(initialOf(session.name)) + '</span>' +
          '<span class="sidebar-user-text"><span class="sidebar-user-name">' + escapeHtml(session.name) + '</span>' +
          '<span class="sidebar-user-role">' + escapeHtml(ROLE_LABELS[session.role] || '访客') + '</span></span>' +
        '</div>' +
        '<a class="sidebar-logout" href="login.html" data-logout title="退出登录" aria-label="退出登录">' + icon('logout', 18) + '</a>' +
      '</div>' +
    '</aside>';
  }

  function renderTopbar(pageTitle, subtitle, session, roleLabel, isStudent) {
    var search = isStudent ? '' :
      '<div class="topbar-search" role="search">' + icon('search', 16) +
        '<input type="search" id="globalSearch" placeholder="搜索学生、班级、课程…" aria-label="全局搜索" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="searchPop" aria-autocomplete="list">' +
        '<div class="search-pop" id="searchPop" hidden></div>' +
      '</div>';
    return '<header class="topbar" id="appTopbar">' +
      '<button class="btn btn-icon btn-ghost topbar-toggle" type="button" id="navToggle" aria-label="收起侧边栏" aria-expanded="true" aria-controls="appSidebar">' + icon('menu', 18) + '</button>' +
      '<nav class="breadcrumb" aria-label="面包屑"><a href="index.html">首页</a><span class="crumb-sep" aria-hidden="true">/</span>' +
        '<span class="crumb-current" aria-current="page">' + escapeHtml(pageTitle) + '</span></nav>' +
      (subtitle ? '<span class="topbar-sub">' + escapeHtml(subtitle) + '</span>' : '') +
      '<span class="topbar-spacer"></span>' + search +
      '<span class="role-chip">' + escapeHtml(roleLabel) + '</span>' +
      '<span class="topbar-user">' + avatar(session.name, 'avatar--sm') + '<span class="topbar-user-name">' + escapeHtml(session.name) + '</span></span>' +
      '<a class="btn btn-icon btn-ghost" href="login.html" data-logout title="退出登录" aria-label="退出登录">' + icon('logout', 18) + '</a>' +
    '</header>';
  }

  function initSearch() {
    var input = document.getElementById('globalSearch');
    var pop = document.getElementById('searchPop');
    if (!input || !pop) return;

    function buildResults(term) {
      var q = term.toLowerCase();
      var db = window.SMData ? window.SMData.db : null;
      if (!db) return [];
      function match(text) { return String(text || '').toLowerCase().indexOf(q) !== -1; }
      var groups = [];
      var students = db.students.filter(function (s) { return match(s.username) || match(s.sn); }).slice(0, 4);
      if (students.length) {
        groups.push({ label: '学生', items: students.map(function (s) {
          return { name: s.username, meta: s.sn + ' · ' + window.SMData.className(s.clazzId), href: 'students.html?q=' + encodeURIComponent(s.username), iconName: 'students' };
        }) });
      }
      var classes = db.classes.filter(function (c) { return match(c.name) || match(c.info); }).slice(0, 3);
      if (classes.length) {
        groups.push({ label: '班级', items: classes.map(function (c) {
          return { name: c.name, meta: '班级 ID ' + c.id, href: 'classes.html?q=' + encodeURIComponent(c.name), iconName: 'classes' };
        }) });
      }
      var courses = db.courses.filter(function (c) { return match(c.name) || match(c.info); }).slice(0, 3);
      if (courses.length) {
        groups.push({ label: '课程', items: courses.map(function (c) {
          return { name: c.name, meta: window.SMData.teacherName(c.teacherId) + ' · ' + c.courseDate, href: 'courses.html?q=' + encodeURIComponent(c.name), iconName: 'courses' };
        }) });
      }
      var teachers = db.teachers.filter(function (t) { return match(t.username) || match(t.sn); }).slice(0, 3);
      if (teachers.length) {
        groups.push({ label: '教师', items: teachers.map(function (t) {
          return { name: t.username, meta: t.sn + ' · ' + window.SMData.className(t.clazzId), href: 'teachers.html?q=' + encodeURIComponent(t.username), iconName: 'teachers' };
        }) });
      }
      return groups;
    }

    function render() {
      var term = input.value.trim();
      if (!term) { closePop(); return; }
      var groups = buildResults(term);
      if (!groups.length) {
        pop.innerHTML = '<div class="search-empty">没有找到与「' + escapeHtml(term) + '」相关的记录</div>';
      } else {
        pop.innerHTML = groups.map(function (group) {
          return '<div class="search-group"><p class="search-group-label">' + escapeHtml(group.label) + '</p>' +
            group.items.map(function (item) {
              return '<a class="search-result" href="' + item.href + '">' +
                '<span class="search-result-icon" aria-hidden="true">' + icon(item.iconName, 16) + '</span>' +
                '<span class="search-result-name">' + escapeHtml(item.name) + '</span>' +
                '<span class="search-result-meta">' + escapeHtml(item.meta) + '</span></a>';
            }).join('') + '</div>';
        }).join('');
      }
      pop.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function closePop() {
      pop.hidden = true;
      pop.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
    }

    input.addEventListener('input', render);
    input.addEventListener('focus', function () { if (input.value.trim()) render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePop(); input.blur(); }
      else if (e.key === 'Enter') {
        var first = pop.querySelector('.search-result');
        if (first) { e.preventDefault(); first.click(); }
      } else if (e.key === 'ArrowDown') {
        var firstItem = pop.querySelector('.search-result');
        if (firstItem) { e.preventDefault(); firstItem.focus(); }
      }
    });
    pop.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(pop.querySelectorAll('.search-result'));
      var idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[idx + 1] || items[0]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (idx <= 0) input.focus(); else items[idx - 1].focus(); }
      else if (e.key === 'Escape') { closePop(); input.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.topbar-search')) closePop();
    });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (e.key !== '/' || tag === 'input' || tag === 'textarea' || tag === 'select' || document.body.classList.contains('has-layer')) return;
      e.preventDefault();
      input.focus();
      input.select();
    });
  }

  function initShell() {
    var body = document.body;
    if (!body.classList.contains('app-body')) return;
    var page = body.getAttribute('data-page') || '';
    var session = loadSession();
    var isStudent = session.role === 2;
    var staffOnly = ['teachers', 'classes', 'courses'];
    if (isStudent && staffOnly.indexOf(page) !== -1) {
      window.location.replace('index.html');
      return;
    }

    var pageTitle = body.getAttribute('data-title') || '';
    var subtitle = body.getAttribute('data-subtitle') || '';
    if (isStudent) {
      if (page === 'students') { pageTitle = '我的信息'; subtitle = '查看我的学籍与联系方式'; }
      else if (page === 'scores') { pageTitle = '我的成绩'; subtitle = '查看我的课程成绩与备注'; }
      else if (page === 'dashboard') { pageTitle = '工作台'; subtitle = '你的成绩数据一览'; }
    }
    var roleLabel = ROLE_LABELS[session.role] || '访客';

    var sideHost = document.getElementById('shellSidebar');
    var topHost = document.getElementById('shellTopbar');
    if (sideHost) sideHost.outerHTML = renderSidebar(page, session, isStudent);
    if (topHost) topHost.outerHTML = renderTopbar(pageTitle, subtitle, session, roleLabel, isStudent);
    document.title = pageTitle + ' · 学生成绩管理系统';

    var overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    overlay.id = 'navOverlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', closeMobileNav);

    var toggle = document.getElementById('navToggle');
    var sidebar = document.getElementById('appSidebar');
    var mqMobile = window.matchMedia('(max-width: 960px)');
    var bodyEl = document.body;

    function readCollapsed() {
      try {
        var raw = localStorage.getItem(COLLAPSE_KEY);
        if (raw === '1') return true;
        if (raw === '0') return false;
      } catch (e) { /* ignore */ }
      // 尚未手动切换过：961–1180px 默认收为图标轨（与方向提案一致）
      return window.innerWidth <= 1180;
    }
    function hasExplicitCollapsed() {
      try { return localStorage.getItem(COLLAPSE_KEY) !== null; } catch (e) { return false; }
    }
    function writeCollapsed(val) {
      try { localStorage.setItem(COLLAPSE_KEY, val ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    if (!mqMobile.matches && readCollapsed()) bodyEl.classList.add('is-collapsed');

    function syncToggle() {
      if (!toggle) return;
      if (mqMobile.matches) {
        var open = bodyEl.classList.contains('nav-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
      } else {
        var collapsed = bodyEl.classList.contains('is-collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
        toggle.setAttribute('aria-label', collapsed ? '展开侧边栏' : '收起侧边栏');
      }
    }

    function closeMobileNav() {
      if (!bodyEl.classList.contains('nav-open')) return;
      bodyEl.classList.remove('nav-open');
      syncToggle();
      if (toggle) toggle.focus();
    }

    function onViewportChange() {
      if (!mqMobile.matches) {
        bodyEl.classList.remove('nav-open');
        if (hasExplicitCollapsed()) {
          bodyEl.classList.toggle('is-collapsed', readCollapsed());
        } else {
          bodyEl.classList.toggle('is-collapsed', window.innerWidth <= 1180);
        }
      } else {
        bodyEl.classList.remove('is-collapsed');
      }
      syncToggle();
    }
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onViewportChange);
    else if (mqMobile.addListener) mqMobile.addListener(onViewportChange);
    window.addEventListener('resize', debounce(function () {
      if (mqMobile.matches || hasExplicitCollapsed()) return;
      var shouldCollapse = window.innerWidth <= 1180;
      if (bodyEl.classList.contains('is-collapsed') !== shouldCollapse) {
        bodyEl.classList.toggle('is-collapsed', shouldCollapse);
        syncToggle();
      }
    }, 120));

    if (toggle) {
      toggle.addEventListener('click', function () {
        if (mqMobile.matches) {
          var open = bodyEl.classList.toggle('nav-open');
          syncToggle();
          if (open && sidebar) {
            var active = sidebar.querySelector('.nav-item.is-active') || sidebar.querySelector('.nav-item');
            if (active) active.focus();
          }
        } else {
          var collapsed = bodyEl.classList.toggle('is-collapsed');
          writeCollapsed(collapsed);
          syncToggle();
        }
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bodyEl.classList.contains('nav-open')) closeMobileNav();
    });
    if (sidebar) {
      sidebar.addEventListener('click', function (e) {
        if (e.target.closest('.nav-item') && bodyEl.classList.contains('nav-open')) bodyEl.classList.remove('nav-open');
      });
    }
    syncToggle();
    initSearch();
  }

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('[data-logout]') : null;
    if (link) clearSession();
  });

  window.App = {
    icon: icon,
    logo: logoSvg,
    escapeHtml: escapeHtml,
    session: loadSession,
    setSession: setSession,
    clearSession: clearSession,
    roleLabel: function (role) { return ROLE_LABELS[role] || '访客'; },
    toast: toast,
    openDrawer: openDrawer,
    confirm: confirmDialog,
    closeLayer: function () { if (layers.length) layers[layers.length - 1].close(); },
    pagination: pagination,
    avatar: avatar,
    initialTile: initialTile,
    scoreMeta: scoreMeta,
    emptyRow: emptyRow,
    queryParam: queryParam,
    greeting: greetingWord,
    today: todayLabel,
    debounce: debounce
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShell);
  else initShell();
})();
