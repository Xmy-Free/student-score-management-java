/* 整合版接口层：统一处理 /api/** 的 ApiResponse 包装、401 跳转与错误文案 */
(function () {
  'use strict';

  function ApiError(message, status, payload) {
    var err = new Error(message || '请求失败');
    err.name = 'ApiError';
    err.status = status || 0;
    err.payload = payload || null;
    return err;
  }

  function buildUrl(url, params) {
    if (!params) return url;
    var qs = [];
    Object.keys(params).forEach(function (key) {
      var value = params[key];
      if (value === null || value === undefined || value === '') return;
      qs.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
    });
    if (!qs.length) return url;
    return url + (url.indexOf('?') === -1 ? '?' : '&') + qs.join('&');
  }

  function extractError(payload, status) {
    var message = '';
    if (payload && payload.message) message = payload.message;
    if (payload && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
      var keys = Object.keys(payload.data);
      if (keys.length && typeof payload.data[keys[0]] === 'string' && payload.data[keys[0]]) {
        message = payload.data[keys[0]];
      }
    }
    if (!message) {
      if (status === 403) message = '无权限执行该操作';
      else if (status === 404) message = '资源不存在';
      else if (status === 409) message = '操作与现有数据冲突';
      else if (status === 400) message = '提交的数据不符合要求';
      else message = '请求失败，请稍后重试';
    }
    return message;
  }

  async function request(url, options) {
    options = options || {};
    var method = options.method || 'GET';
    var headers = { Accept: 'application/json' };
    var init = { method: method, headers: headers, credentials: 'same-origin' };
    if (options.body !== undefined) {
      if (options.form) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
        init.body = new URLSearchParams(options.body).toString();
      } else {
        headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(options.body);
      }
    }
    var res;
    try {
      res = await fetch(url, init);
    } catch (error) {
      throw ApiError('网络异常，请检查连接后重试', 0);
    }
    if (res.status === 401) {
      if (options.noRedirect !== true) window.location.href = '/redesign/login';
      throw ApiError('登录已过期，请重新登录', 401);
    }
    var payload = null;
    if (res.status !== 204) {
      var contentType = res.headers.get('content-type') || '';
      if (contentType.indexOf('json') !== -1) {
        try { payload = await res.json(); } catch (error) { payload = null; }
      }
    }
    if (!res.ok) {
      throw ApiError(extractError(payload, res.status), res.status, payload);
    }
    if (payload && typeof payload === 'object' && !Array.isArray(payload) && 'code' in payload && 'data' in payload) {
      if (payload.code === 200 || payload.code === 201) return payload.data;
      throw ApiError(extractError(payload, res.status), payload.code || res.status, payload);
    }
    return payload;
  }

  window.Api = {
    request: request,
    get: function (url, params) { return request(buildUrl(url, params)); },
    post: function (url, body) { return request(url, { method: 'POST', body: body === undefined ? {} : body }); },
    put: function (url, body) { return request(url, { method: 'PUT', body: body === undefined ? {} : body }); },
    del: function (url) { return request(url, { method: 'DELETE' }); },
    buildUrl: buildUrl,
    ApiError: ApiError
  };
})();
