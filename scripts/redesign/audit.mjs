// 浏览器级审核：对比度、最小字号、可访问名称、标题层级、目标尺寸、横向溢出
// 运行：node scripts/redesign/audit.mjs
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('E:/code/vibe_coding/程序设计大作业/答辩PPT/node_modules/playwright-chromium');
const BASE = process.env.PREVIEW_BASE || 'http://127.0.0.1:4173';
const pages = ['login', 'index', 'students', 'teachers', 'classes', 'courses', 'scores', 'personal'];
const viewports = [['1440', 1440, 900], ['1024', 1024, 768], ['768', 768, 1024]];

const browser = await chromium.launch({ headless: true });
const totals = { contrast: [], tiny: [], names: [], headings: [], targets: [], overflow: [] };

for (const [vp, width, height] of viewports) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'zh-CN' });
  for (const name of pages) {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/${name === 'login' ? 'login.html' : name + '.html'}`, { waitUntil: 'load' });
    await page.waitForTimeout(650);
    const out = await page.evaluate(() => {
      function parseColor(str) {
        const m = /rgba?\(([^)]+)\)/.exec(str || '');
        if (!m) return null;
        const parts = m[1].split(',').map(s => parseFloat(s.trim()));
        return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
      }
      function blend(top, bottom) {
        const a = top.a + bottom.a * (1 - top.a);
        if (a === 0) return { r: 255, g: 255, b: 255, a: 0 };
        return { r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / a, g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / a, b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / a, a };
      }
      function lum(c) {
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      }
      function ratio(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
      function bgOf(el) {
        let stack = [];
        let node = el;
        let imageNote = false;
        while (node && node.nodeType === 1) {
          const style = getComputedStyle(node);
          if (style.backgroundImage && style.backgroundImage !== 'none' && node !== el) imageNote = true;
          const c = parseColor(style.backgroundColor);
          if (c && c.a > 0) stack.push(c);
          node = node.parentElement;
        }
        let base = { r: 255, g: 255, b: 255, a: 1 };
        for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base);
        return { color: base, imageNote };
      }
      function visible(el) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return false;
        const s = getComputedStyle(el);
        return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05;
      }
      const contrast = [];
      const tiny = [];
      const seenText = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let t;
      while ((t = walker.nextNode())) {
        const text = (t.textContent || '').trim();
        if (!text) continue;
        const el = t.parentElement;
        if (!el || !visible(el) || seenText.has(el)) continue;
        seenText.add(el);
        const style = getComputedStyle(el);
        const fs = parseFloat(style.fontSize);
        const fw = parseInt(style.fontWeight, 10) || 400;
        const fgRaw = parseColor(style.color);
        const bg = bgOf(el);
        if (!fgRaw) continue;
        const fg = blend(fgRaw, bg.color);
        const r = ratio(fg, bg.color);
        const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
        const need = large ? 3 : 4.5;
        if (r + 0.02 < need) {
          contrast.push({ text: text.slice(0, 22), ratio: +r.toFixed(2), need, fs, fw, cls: el.className && String(el.className).slice(0, 40), bgImage: bg.imageNote });
        }
        if (fs < 12) tiny.push({ text: text.slice(0, 18), fs, cls: el.className && String(el.className).slice(0, 40) });
      }

      // accessible names + target sizes
      const names = [];
      const targets = [];
      const interactive = document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea');
      interactive.forEach(el => {
        if (!visible(el)) return;
        const tag = el.tagName.toLowerCase();
        let name = '';
        if (tag === 'input' || tag === 'textarea') {
          name = el.getAttribute('aria-label') || '';
          if (!name && el.id) {
            const lbl = document.querySelector('label[for="' + el.id + '"]');
            if (lbl && lbl.textContent.trim()) name = lbl.textContent.trim();
          }
          if (!name) { const wrap = el.closest('label'); if (wrap && wrap.textContent.trim()) name = wrap.textContent.trim(); }
        } else if (tag === 'select') {
          name = el.getAttribute('aria-label') || '';
          if (!name && el.id) { const lbl = document.querySelector('label[for="' + el.id + '"]'); if (lbl && lbl.textContent.trim()) name = lbl.textContent.trim(); }
        } else {
          name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim();
        }
        if (!name) names.push({ tag, id: el.id, cls: String(el.className || '').slice(0, 30), html: el.outerHTML.slice(0, 90) });
        const rect = el.getBoundingClientRect();
        const isInline = tag === 'a' && getComputedStyle(el).display === 'inline';
        if (!isInline && (rect.width < 24 || rect.height < 24) && !(tag === 'input' && el.type === 'checkbox')) {
          targets.push({ tag, id: el.id, text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 14), w: Math.round(rect.width), h: Math.round(rect.height), cls: String(el.className || '').slice(0, 30) });
        }
      });

      // heading order
      const headings = [];
      let last = 0;
      document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
        if (!visible(h)) return;
        const lvl = Number(h.tagName[1]);
        if (last && lvl > last + 1) headings.push({ from: last, to: lvl, text: h.textContent.trim().slice(0, 20) });
        last = lvl;
      });
      const h1s = Array.from(document.querySelectorAll('h1')).filter(visible).length;
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      return { contrast, tiny, names, targets, headings, h1s, overflow };
    });
    const tag = `${vp}/${name}`;
    out.contrast.forEach(x => totals.contrast.push({ page: tag, ...x }));
    out.tiny.forEach(x => totals.tiny.push({ page: tag, ...x }));
    out.names.forEach(x => totals.names.push({ page: tag, ...x }));
    out.headings.forEach(x => totals.headings.push({ page: tag, ...x }));
    out.targets.forEach(x => totals.targets.push({ page: tag, ...x }));
    if (out.overflow > 1) totals.overflow.push({ page: tag, overflow: out.overflow });
    if (out.h1s !== 1) totals.headings.push({ page: tag, h1Count: out.h1s });
    await page.close();
  }
  await ctx.close();
}
await browser.close();

const summarize = (label, arr, limit = 14) => {
  console.log(`\n== ${label}: ${arr.length}`);
  arr.slice(0, limit).forEach(x => console.log('  ' + JSON.stringify(x)));
  if (arr.length > limit) console.log('  ... +' + (arr.length - limit));
};
summarize('contrast failures', totals.contrast);
summarize('font-size < 12px', totals.tiny);
summarize('missing accessible names', totals.names);
summarize('heading issues', totals.headings);
summarize('small targets (<24px)', totals.targets);
summarize('page horizontal overflow', totals.overflow);
process.exitCode = totals.contrast.length || totals.tiny.length || totals.names.length || totals.headings.length || totals.overflow.length ? 1 : 0;
