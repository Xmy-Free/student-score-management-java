/* ==========================================================================
   StudentManager · 共享前端运行时
   原生 JS，无第三方依赖。所有能力挂在 window.App 上。
   ========================================================================== */
(function () {
  'use strict';

  var App = {};
  var layerCount = 0;
  var mobileQuery = window.matchMedia('(max-width: 768px)');

  /* ------------------------------------------------------------------------
     内联 SVG 图标
     ------------------------------------------------------------------------ */
  var ICONS = {
    dashboard: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>',
    student: '<path d="M22 9.6 12 4.5 2 9.6l10 5.1 10-5.1Z"/><path d="M6 11.8v4.6c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.6"/>',
    teacher: '<rect x="3" y="3.5" width="18" height="12" rx="1.6"/><path d="M8 20.5h8"/><path d="M12 15.5v5"/>',
    clazz: '<path d="M3 20.5V8l9-4.5L21 8v12.5"/><path d="M9.5 20.5v-5.5h5v5.5"/>',
    course: '<path d="M4.8 4.5A1.8 1.8 0 0 1 6.6 2.7H20v14.6H6.6a1.8 1.8 0 0 0-1.8 1.8Z"/><path d="M8.2 6.6h7.6M8.2 10.2h5.6"/>',
    score: '<path d="M4 19V5"/><path d="M4 19h16"/><rect x="7.2" y="11.6" width="2.8" height="4.6" rx="1"/><rect x="13" y="8" width="2.8" height="8.2" rx="1"/>',
    chart: '<path d="M3 17.4l5-6.1 4 3.2 5.2-7.2 3.8 4"/><path d="M3 21h18"/>',
    user: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 8-4 4 4 4"/><path d="M6 12h10"/>',
    menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="m16.2 16.2 4.3 4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L18.6 9.4a2.8 2.8 0 0 0-4-4L4 16v4Z"/>',
    trash: '<path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="M6.2 7l.9 13h9.8l.9-13"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevron: '<path d="m9.5 6 6 6-6 6"/>',
    check: '<path d="m5 12.8 4.3 4.2L19 6.8"/>',
    upload: '<path d="M12 16V4.5"/><path d="m7 9.5 5-5 5 5"/><path d="M4.5 16v3.2a1.3 1.3 0 0 0 1.3 1.3h12.4a1.3 1.3 0 0 0 1.3-1.3V16"/>',
    eye: '<path d="M2.6 12S6.2 5.6 12 5.6 21.4 12 21.4 12 17.8 18.4 12 18.4 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M4 4l16 16"/><path d="M9.8 5.9A10.5 10.5 0 0 1 12 5.6c5.8 0 9.4 6.4 9.4 6.4a17.6 17.6 0 0 1-2.8 3.7"/><path d="M6.2 8.1A17 17 0 0 0 2.6 12S6.2 18.4 12 18.4a10 10 0 0 0 4.1-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
    filter: '<path d="M3.5 5h17l-6.8 7.7V19l-3.4 1.8v-8.1Z"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5"/><path d="M12 8.2h.01"/>',
    alert: '<path d="M12 4.6 21 20H3Z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    shield: '<path d="M12 3.2 20 6v6c0 4.3-3.3 7.4-8 9.2-4.7-1.8-8-4.9-8-9.2V6Z"/><path d="m9 12.2 2.2 2.2L15.4 10"/>'
  };

  App.icon = function (name, size) {
    var s = size || 18;
    var body = ICONS[name] || ICONS.user;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + body + '</svg>';
  };

  /* ------------------------------------------------------------------------
     通用工具
     ------------------------------------------------------------------------ */
  App.escapeHtml = function (value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  App.debounce = function (fn, wait) {
    var timer = null;
    var delay = wait === undefined ? 250 : wait;
    return function () {
      var ctx = this;
      var args = arguments;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        fn.apply(ctx, args);
      }, delay);
    };
  };

  App.formatNumber = function (value, digits) {
    if (value === null || value === undefined || value === '') return '—';
    var n = Number(value);
    if (!isFinite(n)) return String(value);
    var d = digits || 0;
    return n.toLocaleString('zh-CN', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  };

  App.formatDate = function (value, pattern) {
    if (value === null || value === undefined || value === '') return '—';
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return String(value);
    var p = pattern || 'YYYY-MM-DD HH:mm';
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return p
      .replace(/YYYY/g, String(date.getFullYear()))
      .replace(/MM/g, pad(date.getMonth() + 1))
      .replace(/DD/g, pad(date.getDate()))
      .replace(/HH/g, pad(date.getHours()))
      .replace(/mm/g, pad(date.getMinutes()))
      .replace(/ss/g, pad(date.getSeconds()));
  };

  App.skeletonRows = function (columns, rows) {
    var cols = columns || 5;
    var count = rows || 4;
    var html = '';
    for (var r = 0; r < count; r++) {
      html += '<tr class="skeleton-row">';
      for (var c = 0; c < cols; c++) {
        var width = c === 0 ? '42%' : (c % 3 === 1 ? '72%' : '56%');
        html += '<td><span class="skeleton skeleton-line" style="width:' + width + '"></span></td>';
      }
      html += '</tr>';
    }
    return html;
  };

  /* ------------------------------------------------------------------------
     请求
     ------------------------------------------------------------------------ */
  function appendQuery(url, params) {
    var qs = new URLSearchParams();
    Object.keys(params || {}).forEach(function (key) {
      var v = params[key];
      if (v === undefined || v === null) return;
      if (Array.isArray(v)) {
        v.forEach(function (item) { qs.append(key, item); });
      } else {
        qs.append(key, v);
      }
    });
    var query = qs.toString();
    if (!query) return url;
    return url + (url.indexOf('?') > -1 ? '&' : '?') + query;
  }

  App.request = function (url, options) {
    var opts = options || {};
    var method = (opts.method || 'GET').toUpperCase();
    var headers = Object.assign({}, opts.headers || {});
    var body = null;
    var finalUrl = url;

    if (opts.formData) {
      body = opts.formData;
    } else if (opts.data !== undefined && opts.data !== null) {
      if (opts.data instanceof FormData) {
        body = opts.data;
      } else if (method === 'GET' || method === 'HEAD') {
        finalUrl = appendQuery(url, opts.data);
      } else if (typeof opts.data === 'string' || opts.data instanceof URLSearchParams) {
        body = opts.data;
        if (!headers['Content-Type']) headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      } else {
        body = new URLSearchParams();
        Object.keys(opts.data).forEach(function (key) {
          var v = opts.data[key];
          if (v === undefined || v === null) return;
          if (Array.isArray(v)) {
            v.forEach(function (item) { body.append(key, item); });
          } else {
            body.append(key, v);
          }
        });
        body = body.toString();
        if (!headers['Content-Type']) headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      }
    }

    var init = { method: method, headers: headers, credentials: 'same-origin', body: body };
    if (opts.signal) init.signal = opts.signal;

    return fetch(finalUrl, init).then(function (res) {
      return res.text().then(function (text) {
        var payload = text;
        if (text) {
          try { payload = JSON.parse(text); } catch (e) { /* 非 JSON 原样返回 */ }
        }
        if (!res.ok) {
          var message = payload && payload.message ? payload.message : ('请求失败（HTTP ' + res.status + '）');
          var error = new Error(message);
          error.status = res.status;
          error.response = payload;
          throw error;
        }
        return payload;
      });
    });
  };

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  var TOAST_ICON = { success: 'check', error: 'alert', info: 'info' };

  App.toast = function (message, type) {
    var kind = type || 'info';
    var root = document.querySelector('.toast-root');
    if (!root) {
      root = document.createElement('div');
      root.className = 'toast-root';
      root.setAttribute('aria-live', 'polite');
      document.body.appendChild(root);
    }
    var el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon">' + App.icon(TOAST_ICON[kind] || 'info', 17) +
      '</span><span class="toast-msg"></span>';
    el.querySelector('.toast-msg').textContent = message === undefined ? '' : String(message);
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-in'); });
    setTimeout(function () {
      el.classList.remove('is-in');
      setTimeout(function () { el.remove(); }, 260);
    }, 3200);
    return el;
  };

  /* ------------------------------------------------------------------------
     浮层基础设施
     ------------------------------------------------------------------------ */
  function lockScroll() {
    layerCount += 1;
    document.body.classList.add('is-scroll-locked');
  }

  function unlockScroll() {
    layerCount = Math.max(0, layerCount - 1);
    if (layerCount === 0) document.body.classList.remove('is-scroll-locked');
  }

  function fillSlot(el, content) {
    if (!el || content === undefined || content === null) return;
    if (typeof content === 'string') {
      el.innerHTML = content;
    } else {
      el.appendChild(content);
    }
  }

  function openLayer(config) {
    var kind = config.kind || 'modal';
    var backdrop = document.createElement('div');
    backdrop.className = kind === 'drawer' ? 'drawer-backdrop' : 'modal-backdrop';

    var panel = document.createElement('section');
    panel.className = kind === 'drawer' ? 'drawer' : 'modal';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    if (config.width) {
      panel.style.width = typeof config.width === 'number' ? config.width + 'px' : config.width;
    }

    var headClass = kind === 'drawer' ? 'drawer-head' : 'modal-head';
    var bodyClass = kind === 'drawer' ? 'drawer-body' : 'modal-body';
    var footClass = kind === 'drawer' ? 'drawer-foot' : 'modal-foot';

    panel.innerHTML =
      '<div class="' + headClass + '">' +
        '<div class="layer-titles">' +
          '<h2 class="layer-title"></h2>' +
          (config.subtitle ? '<p class="layer-subtitle"></p>' : '') +
        '</div>' +
        '<button class="btn btn-icon btn-ghost layer-close" type="button" aria-label="关闭">' +
          App.icon('close', 18) +
        '</button>' +
      '</div>' +
      '<div class="' + bodyClass + '"></div>' +
      (config.footer ? '<div class="' + footClass + '"></div>' : '');

    panel.querySelector('.layer-title').textContent = config.title || '';
    if (config.subtitle) panel.querySelector('.layer-subtitle').textContent = config.subtitle;
    fillSlot(panel.querySelector('.' + bodyClass), config.body);
    if (config.footer) fillSlot(panel.querySelector('.' + footClass), config.footer);

    backdrop.appendChild(panel);
    document.body.appendChild(backdrop);
    lockScroll();

    var previousFocus = document.activeElement;
    var closed = false;

    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeydown);
      backdrop.classList.remove('is-open');
      unlockScroll();
      setTimeout(function () {
        backdrop.remove();
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
        if (typeof config.onClose === 'function') config.onClose();
      }, 240);
    }

    function onKeydown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        var focusables = panel.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    backdrop.addEventListener('mousedown', function (e) {
      if (e.target === backdrop) close();
    });
    panel.querySelector('.layer-close').addEventListener('click', close);
    document.addEventListener('keydown', onKeydown);

    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });

    setTimeout(function () {
      var target = panel.querySelector('input:not([type="hidden"]), select, textarea') ||
        panel.querySelector('.layer-close');
      if (target) target.focus();
    }, 60);

    return { el: panel, backdrop: backdrop, close: close, panel: panel };
  }

  App.modal = function (config) {
    return openLayer(Object.assign({ kind: 'modal' }, config || {}));
  };

  App.drawer = function (config) {
    return openLayer(Object.assign({ kind: 'drawer' }, config || {}));
  };

  App.confirm = function (options) {
    var opts = options || {};
    var danger = !!opts.danger;
    var resolved = false;

    return new Promise(function (resolve) {
      var layer = openLayer({
        kind: 'modal',
        title: opts.title || '确认操作',
        width: 412,
        body: '<div class="confirm' + (danger ? ' is-danger' : '') + '">' +
          '<div class="confirm-mark">' + App.icon(danger ? 'trash' : 'check', 20) + '</div>' +
          '<div class="confirm-copy">' +
            '<p class="confirm-title"></p>' +
            '<p class="confirm-message"></p>' +
          '</div>' +
        '</div>',
        footer: '<button class="btn btn-ghost" type="button" data-act="cancel"></button>' +
          '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-act="ok"></button>',
        onClose: function () {
          if (!resolved) {
            resolved = true;
            resolve(false);
          }
        }
      });

      var titleEl = layer.panel.querySelector('.confirm-title');
      var messageEl = layer.panel.querySelector('.confirm-message');
      var okBtn = layer.panel.querySelector('[data-act="ok"]');
      var cancelBtn = layer.panel.querySelector('[data-act="cancel"]');
      if (titleEl) titleEl.textContent = opts.title || '确认操作';
      if (messageEl) messageEl.textContent = opts.message || '';
      if (okBtn) okBtn.textContent = opts.confirmText || '确定';
      if (cancelBtn) cancelBtn.textContent = opts.cancelText || '取消';

      function settle(value) {
        if (resolved) return;
        resolved = true;
        resolve(value);
        layer.close();
      }

      okBtn.addEventListener('click', function () { settle(true); });
      cancelBtn.addEventListener('click', function () { settle(false); });
    });
  };

  /* ------------------------------------------------------------------------
     分页
     ------------------------------------------------------------------------ */
  function buildPageNumbers(current, pages) {
    var items = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - current) <= 1) {
        items.push(i);
      } else if (items[items.length - 1] !== '…') {
        items.push('…');
      }
    }
    return items;
  }

  App.pagination = function (container, options) {
    var opts = options || {};
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return null;

    var page = Math.max(1, opts.page || 1);
    var rows = opts.rows || 10;
    var total = opts.total || 0;
    var pages = Math.max(1, Math.ceil(total / rows));
    if (page > pages) page = pages;

    var sizeOptions = [10, 20, 30, 50, 100];
    if (sizeOptions.indexOf(rows) === -1) {
      sizeOptions.push(rows);
      sizeOptions.sort(function (a, b) { return a - b; });
    }

    var chevLeft = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
    var chevRight = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

    var html = '<span class="pager-info">共 <b class="num">' + App.escapeHtml(total) +
      '</b> 条 · 第 <b class="num">' + page + '</b> / <b class="num">' + pages + '</b> 页</span>';

    html += '<label class="page-size">每页 <select class="select">';
    sizeOptions.forEach(function (size) {
      html += '<option value="' + size + '"' + (size === rows ? ' selected' : '') + '>' + size + '</option>';
    });
    html += '</select></label>';

    html += '<button class="pager-btn" type="button" data-page="' + (page - 1) + '"' +
      (page <= 1 ? ' disabled' : '') + ' aria-label="上一页">' + chevLeft + '</button>';

    buildPageNumbers(page, pages).forEach(function (item) {
      if (item === '…') {
        html += '<span class="pager-ellipsis">…</span>';
      } else {
        html += '<button class="pager-btn' + (item === page ? ' is-active' : '') +
          '" type="button" data-page="' + item + '">' + item + '</button>';
      }
    });

    html += '<button class="pager-btn" type="button" data-page="' + (page + 1) + '"' +
      (page >= pages ? ' disabled' : '') + ' aria-label="下一页">' + chevRight + '</button>';

    el.classList.add('pager');
    el.innerHTML = html;

    function emit(nextPage, nextRows) {
      if (typeof opts.onChange === 'function') {
        opts.onChange({ page: nextPage, rows: nextRows });
      }
    }

    el.querySelectorAll('.pager-btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = parseInt(btn.getAttribute('data-page'), 10);
        if (!next || next === page || next < 1 || next > pages) return;
        emit(next, rows);
      });
    });

    var sizeSelect = el.querySelector('.page-size .select');
    if (sizeSelect) {
      sizeSelect.addEventListener('change', function () {
        emit(1, parseInt(sizeSelect.value, 10) || rows);
      });
    }

    return { page: page, rows: rows, total: total, pages: pages };
  };

  /* ------------------------------------------------------------------------
     顶栏搜索
     ------------------------------------------------------------------------ */
  App.bindGlobalSearch = function (callback) {
    var inputs = document.querySelectorAll('[data-global-search]');
    if (!inputs.length) return;

    var handler = App.debounce(function (value) {
      if (typeof callback === 'function') callback(value);
    }, 250);

    inputs.forEach(function (input) {
      input.addEventListener('input', function () { handler(input.value); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (typeof callback === 'function') callback(input.value);
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     侧栏：折叠记忆 / 移动抽屉 / 激活指示条
     ------------------------------------------------------------------------ */
  var SIDEBAR_KEY = 'app.sidebar.collapsed';

  function getSidebar() { return document.querySelector('.sidebar'); }

  function getBackdrop() {
    var backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', closeMobileNav);
    }
    return backdrop;
  }

  function openMobileNav() {
    var sidebar = getSidebar();
    if (!sidebar) return;
    sidebar.classList.add('is-open');
    getBackdrop().classList.add('is-open');
    document.body.classList.add('is-scroll-locked');
  }

  function closeMobileNav() {
    var sidebar = getSidebar();
    if (!sidebar) return;
    sidebar.classList.remove('is-open');
    var backdrop = document.querySelector('.sidebar-backdrop');
    if (backdrop) backdrop.classList.remove('is-open');
    document.body.classList.remove('is-scroll-locked');
  }

  function updateIndicator() {
    var sidebar = getSidebar();
    if (!sidebar) return;
    var indicator = sidebar.querySelector('.nav-indicator');
    if (!indicator) return;

    var active = sidebar.querySelector('.nav-item.is-active');
    var nav = sidebar.querySelector('.sidebar-nav');
    if (!active || !nav || sidebar.classList.contains('is-collapsed') || mobileQuery.matches) {
      indicator.classList.remove('is-on');
      return;
    }

    var activeRect = active.getBoundingClientRect();
    var navRect = nav.getBoundingClientRect();
    var top = activeRect.top - navRect.top + nav.scrollTop + (activeRect.height - 20) / 2;
    indicator.style.transform = 'translateY(' + Math.round(top) + 'px)';
    indicator.style.height = '20px';
    indicator.classList.add('is-on');
  }

  function initSidebar() {
    var sidebar = getSidebar();
    if (!sidebar) return;

    try {
      if (window.localStorage.getItem(SIDEBAR_KEY) === '1') {
        sidebar.classList.add('is-collapsed');
      }
    } catch (e) { /* 隐私模式下忽略 */ }

    document.querySelectorAll('[data-sidebar-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (mobileQuery.matches) {
          if (sidebar.classList.contains('is-open')) closeMobileNav();
          else openMobileNav();
          return;
        }
        sidebar.classList.toggle('is-collapsed');
        try {
          window.localStorage.setItem(SIDEBAR_KEY, sidebar.classList.contains('is-collapsed') ? '1' : '0');
        } catch (e) { /* ignore */ }
        setTimeout(updateIndicator, 300);
      });
    });

    sidebar.querySelectorAll('.nav-item').forEach(function (item) {
      item.addEventListener('click', function () {
        if (mobileQuery.matches) closeMobileNav();
      });
    });

    var nav = sidebar.querySelector('.sidebar-nav');
    if (nav) {
      nav.addEventListener('scroll', updateIndicator, { passive: true });
    }

    window.addEventListener('resize', App.debounce(function () {
      if (!mobileQuery.matches) closeMobileNav();
      updateIndicator();
    }, 150));

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) closeMobileNav();
    });

    updateIndicator();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateIndicator).catch(function () {});
    }
    window.addEventListener('load', updateIndicator);
  }

  /* ------------------------------------------------------------------------
     初始化
     ------------------------------------------------------------------------ */
  /* 头像图片容错：照片文件缺失时替换为内联占位图，避免 404 与破图 */
  var AVATAR_FALLBACK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">' +
    '<rect width="80" height="80" rx="40" fill="#EEF2FF"/>' +
    '<circle cx="40" cy="31" r="14" fill="#A5B4FC"/>' +
    '<path d="M16 72a24 24 0 0 1 48 0Z" fill="#A5B4FC"/></svg>'
  );
  function guardImageErrors(event) {
    var el = event.target;
    if (el && el.tagName === 'IMG' && el.getAttribute('src')) {
      var src = el.getAttribute('src');
      if (src.indexOf('data:') !== 0 && src.indexOf(AVATAR_FALLBACK) === -1) {
        el.setAttribute('src', AVATAR_FALLBACK);
      }
    }
  }
  document.addEventListener('error', guardImageErrors, true);

  App.init = function () {
    initSidebar();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
  } else {
    App.init();
  }

  window.App = App;
})();
