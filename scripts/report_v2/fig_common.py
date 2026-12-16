# -*- coding: utf-8 -*-
"""报告插图统一设计系统（HTML/CSS → Playwright 2x PNG）。"""
import os
from playwright.sync_api import sync_playwright

OUT = r'E:/project/大三上/学生管理系统_Java_SpringBoot/交付物/图表资产/_new'
os.makedirs(OUT, exist_ok=True)

BASE_CSS = r'''
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#ffffff}
body{font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.mono{font-family:"Cascadia Code","Consolas","Noto Sans SC",monospace}
#fig{width:1320px;padding:42px 44px 38px;position:relative;overflow:hidden;
  background:
   radial-gradient(900px 420px at 102% -12%,rgba(37,99,235,.075),transparent 62%),
   radial-gradient(760px 400px at -8% 106%,rgba(124,58,237,.065),transparent 62%),
   #ffffff;}
.fh{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:24px;position:relative;z-index:2}
.fh .l{max-width:980px}
.eyebrow{font-size:15px;font-weight:800;letter-spacing:2.6px;color:#2563EB;display:flex;gap:10px;align-items:center;text-transform:uppercase}
.eyebrow::before{content:"";width:24px;height:3px;border-radius:2px;background:linear-gradient(90deg,#2563EB,#60A5FA)}
.ftitle{font-size:33px;font-weight:900;letter-spacing:.2px;color:#0B1220;margin-top:8px;line-height:1.22}
.fsub{font-size:17.5px;color:#64748B;margin-top:7px;line-height:1.55}
.fh .r{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding-bottom:4px;max-width:300px}
.tag{font-size:14px;font-weight:700;padding:6px 12px;border-radius:999px;border:1.5px solid #DBEAFE;background:#EFF6FF;color:#1D4ED8;white-space:nowrap}
.tag.g{border-color:#D1FAE5;background:#ECFDF5;color:#047857}
.tag.v{border-color:#EDE9FE;background:#F5F3FF;color:#6D28D9}
.tag.a{border-color:#FEF3C7;background:#FFFBEB;color:#B45309}
.tag.d{border-color:#E2E8F0;background:#F8FAFC;color:#475569}
.card{background:#fff;border:1.5px solid #E2E8F0;border-radius:18px;box-shadow:0 8px 26px rgba(15,23,42,.055);position:relative}
.fnote{margin-top:22px;padding-top:14px;border-top:1.5px dashed #E2E8F0;font-size:15.5px;color:#64748B;line-height:1.6;display:flex;justify-content:space-between;gap:20px}
.fnote b{color:#334155;font-weight:700}
.fnote>span:last-child{white-space:nowrap;flex:none}
.icon{display:inline-flex;align-items:center;justify-content:center;flex:none}
'''


def head(eyebrow, title, sub, tags=None):
    tg = ''
    if tags:
        tg = '<div class="r">' + ''.join(tags) + '</div>'
    return f'''<div class="fh"><div class="l">
<div class="eyebrow">{eyebrow}</div>
<div class="ftitle">{title}</div>
<div class="fsub">{sub}</div></div>{tg}</div>'''


def note(left, right=''):
    r = f'<span>{right}</span>' if right else ''
    return f'<div class="fnote"><span>{left}</span>{r}</div>'


def page(css, body):
    return f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><style>{BASE_CSS}{css}</style></head><body><div id="fig">{body}</div></body></html>'''


def render_many(jobs):
    """jobs: list of (filename, html)"""
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, executable_path='D:/Software/QQBrowser/QQBrowser.exe')
        ctx = b.new_context(viewport={'width': 1420, 'height': 1000}, device_scale_factor=2)
        pg = ctx.new_page()
        for name, html in jobs:
            hp = os.path.join(OUT, '_' + name.replace('.png', '.html'))
            with open(hp, 'w', encoding='utf-8') as f:
                f.write(html)
            pg.goto('file:///' + hp, wait_until='load')
            pg.evaluate('document.fonts.ready')
            pg.wait_for_timeout(220)
            el = pg.locator('#fig')
            box = el.bounding_box()
            out = os.path.join(OUT, name)
            el.screenshot(path=out)
            print(f'OK {name}  {int(box["width"])}x{int(box["height"])} css px')
        b.close()
