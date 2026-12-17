/* 整合版壳层与通用组件：图标、Toast、抽屉/模态、分页、侧栏开合、退出登录、全局搜索 */
(function () {
  'use strict';

  var COLLAPSE_KEY = 'sm_ledger_sidebar_collapsed';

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
    file: '<path d="M6 3.5h8l4 4v13H6Z"/><path d="M14 3.5v4h4"/>'
  };

  function icon(name, size) {
    var s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
    var okBtn = layer.panel.querySelector('[data-act="ok"]');
    okBtn.addEventListener('click', function () {
      var pending = okBtn.disabled;
      if (pending) return;
      var cb = opts.onConfirm;
      if (opts.closeOnConfirm === false) {
        if (cb) cb(layer);
      } else {
        layer.close();
        if (cb) cb();
      }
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

  function skeletonRows(colspan, count) {
    var html = '';
    var widths = ['72%', '56%', '64%', '48%', '60%', '52%'];
    for (var i = 0; i < (count || 6); i++) {
      html += '<tr><td colspan="' + colspan + '" style="padding:0"><div class="skeleton-row"><span class="skeleton skeleton-line" style="width:' + widths[i % widths.length] + '"></span></div></td></tr>';
    }
    return html;
  }

  function errorRow(colspan, message) {
    return '<tr class="is-empty"><td colspan="' + colspan + '"><div class="empty-state">' +
      '<span class="empty-state-icon" aria-hidden="true">' + icon('alert', 24) + '</span>' +
      '<p class="empty-state-title">数据加载失败</p>' +
      '<p class="empty-state-desc">' + escapeHtml(message || '请稍后重试。') + '</p>' +
      '<button class="btn btn-sm btn-secondary" type="button" data-act="retry">重新加载</button></div></td></tr>';
  }

  function bulkDelete(baseUrl, ids) {
    var ok = 0;
    var errors = [];
    return Promise.all(ids.map(function (id) {
      return Api.del(baseUrl + '/' + id).then(function () { ok++; }).catch(function (error) {
        errors.push((error && error.message) || '删除失败');
      });
    })).then(function () { return { ok: ok, errors: errors }; });
  }

  function photoTile(name, photo) {
    if (photo) {
      var src = '/upload/imgs/' + encodeURIComponent(photo);
      return '<img class="photo-tile" src="' + src + '" alt="" width="32" height="32" loading="lazy" style="object-fit:cover" onerror="this.style.display=\'none\'">';
    }
    return initialTile(name);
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

  /* ---------- 退出登录 ---------- */
  function logout() {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
      .then(function (res) {
        if (res.ok || res.status === 204) {
          window.location.href = '/redesign/login';
        } else {
          toast('退出登录失败，请重试', 'error');
        }
      })
      .catch(function () { toast('网络异常，退出登录失败', 'error'); });
  }

  /* ---------- 侧栏开合与移动端导航 ---------- */
  function initNav() {
    var bodyEl = document.body;
    var toggle = document.getElementById('navToggle');
    var sidebar = document.getElementById('appSidebar');
    var overlay = document.getElementById('navOverlay');
    if (!toggle || !sidebar) return;
    var mqMobile = window.matchMedia('(max-width: 960px)');

    function readCollapsed() {
      try {
        var raw = localStorage.getItem(COLLAPSE_KEY);
        if (raw === '1') return true;
        if (raw === '0') return false;
      } catch (e) { /* ignore */ }
      return window.innerWidth <= 1180;
    }
    function hasExplicitCollapsed() {
      try { return localStorage.getItem(COLLAPSE_KEY) !== null; } catch (e) { return false; }
    }
    function writeCollapsed(val) {
      try { localStorage.setItem(COLLAPSE_KEY, val ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    function syncToggle() {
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
      toggle.focus();
    }
    if (!mqMobile.matches && readCollapsed()) bodyEl.classList.add('is-collapsed');

    toggle.addEventListener('click', function () {
      if (mqMobile.matches) {
        var open = bodyEl.classList.toggle('nav-open');
        syncToggle();
        if (open) {
          var active = sidebar.querySelector('.nav-item.is-active') || sidebar.querySelector('.nav-item');
          if (active) active.focus();
        }
      } else {
        var collapsed = bodyEl.classList.toggle('is-collapsed');
        writeCollapsed(collapsed);
        syncToggle();
      }
    });
    if (overlay) overlay.addEventListener('click', closeMobileNav);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bodyEl.classList.contains('nav-open')) closeMobileNav();
    });
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('.nav-item') && bodyEl.classList.contains('nav-open')) bodyEl.classList.remove('nav-open');
    });
    function onViewportChange() {
      if (!mqMobile.matches) {
        bodyEl.classList.remove('nav-open');
        if (hasExplicitCollapsed()) bodyEl.classList.toggle('is-collapsed', readCollapsed());
        else bodyEl.classList.toggle('is-collapsed', window.innerWidth <= 1180);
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
    syncToggle();
  }

  /* ---------- 全局搜索（复用现有列表接口） ---------- */
  function initSearch() {
    var input = document.getElementById('globalSearch');
    var pop = document.getElementById('searchPop');
    if (!input || !pop || !window.Api) return;
    var seq = 0;
    var lastGroups = [];

    function renderResults(term, groups) {
      if (!term) { closePop(); return; }
      lastGroups = groups || [];
      if (!lastGroups.length) {
        pop.innerHTML = '<div class="search-empty">没有找到与「' + escapeHtml(term) + '」相关的记录</div>';
      } else {
        pop.innerHTML = lastGroups.map(function (group) {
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

    var runSearch = debounce(function () {
      var term = input.value.trim();
      if (!term) { closePop(); return; }
      var current = ++seq;
      pop.innerHTML = '<div class="search-loading">正在搜索…</div>';
      pop.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      Promise.all([
        Api.get('/api/students', { page: 1, size: 4, name: term }),
        Api.get('/api/classes', { page: 1, size: 3, name: term }),
        Api.get('/api/courses', { page: 1, size: 3, name: term }),
        Api.get('/api/teachers', { page: 1, size: 3, name: term })
      ]).then(function (results) {
        if (current !== seq) return;
        var students = results[0].records || [];
        var classes = results[1].records || [];
        var courses = results[2].records || [];
        var teachers = results[3].records || [];
        var groups = [];
        if (students.length) {
          groups.push({ label: '学生', items: students.map(function (s) {
            return { name: s.username, meta: (s.sn || '') + ' · ' + (s.clazzName || ''), href: '/redesign/students?q=' + encodeURIComponent(s.username), iconName: 'students' };
          }) });
        }
        if (classes.length) {
          groups.push({ label: '班级', items: classes.map(function (c) {
            return { name: c.name, meta: '班级 ID ' + c.id + ' · ' + c.studentCount + ' 人', href: '/redesign/classes?q=' + encodeURIComponent(c.name), iconName: 'classes' };
          }) });
        }
        if (courses.length) {
          groups.push({ label: '课程', items: courses.map(function (c) {
            return { name: c.name, meta: (c.teacherName || '') + ' · ' + (c.courseDate || ''), href: '/redesign/courses?q=' + encodeURIComponent(c.name), iconName: 'courses' };
          }) });
        }
        if (teachers.length) {
          groups.push({ label: '教师', items: teachers.map(function (t) {
            return { name: t.username, meta: (t.sn || '') + ' · ' + (t.clazzName || ''), href: '/redesign/teachers?q=' + encodeURIComponent(t.username), iconName: 'teachers' };
          }) });
        }
        renderResults(term, groups);
      }).catch(function (error) {
        if (current !== seq) return;
        if (error && error.status === 401) return;
        pop.innerHTML = '<div class="search-empty">搜索失败：' + escapeHtml((error && error.message) || '请稍后重试') + '</div>';
        pop.hidden = false;
        input.setAttribute('aria-expanded', 'true');
      });
    }, 200);

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', function () { if (input.value.trim()) runSearch(); });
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-logout]'), function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); logout(); });
    });
    initNav();
    initSearch();
  }

  window.UI = {
    icon: icon,
    escapeHtml: escapeHtml,
    toast: toast,
    openDrawer: openDrawer,
    confirm: confirmDialog,
    closeLayer: function () { if (layers.length) layers[layers.length - 1].close(); },
    pagination: pagination,
    avatar: avatar,
    initialTile: initialTile,
    scoreMeta: scoreMeta,
    emptyRow: emptyRow,
    skeletonRows: skeletonRows,
    errorRow: errorRow,
    bulkDelete: bulkDelete,
    photoTile: photoTile,
    queryParam: queryParam,
    greeting: greetingWord,
    today: todayLabel,
    debounce: debounce,
    logout: logout
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShell);
  else initShell();
})();
