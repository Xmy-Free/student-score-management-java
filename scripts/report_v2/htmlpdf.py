# -*- coding: utf-8 -*-
"""HTML/PDF 渲染器：封面 PNG+PDF、正文 HTML、页眉页脚、目录页码回填、书签合并。"""
import os
import re
import html
import shutil
from pathlib import Path
from urllib.parse import quote

import fitz  # PyMuPDF
from playwright.sync_api import sync_playwright

import report_content as C

CHROME = 'D:/Software/QQBrowser/QQBrowser.exe'
BUILD = C.BUILD
os.makedirs(BUILD, exist_ok=True)

CN_FONT = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif'
SERIF_FONT = '"Noto Serif SC","Source Han Serif SC","SimSun",serif'
MONO_FONT = '"Cascadia Code","Consolas","Noto Sans SC",monospace'


def esc(s):
    return html.escape(str(s), quote=False)


def file_url(path):
    return Path(path).resolve().as_uri()


# ------------------------------------------------------------------ 封面
COVER_CSS = r'''
@page{size:210mm 297mm;margin:0}
html,body{width:210mm;height:297mm;overflow:hidden}*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
#cover{width:210mm;height:297mm;position:relative;overflow:hidden;background:#ffffff}
.hero{position:relative;height:122mm;padding:24mm 20mm 0;
  background:
    radial-gradient(90mm 70mm at 88% 8%, rgba(37,99,235,.55), transparent 62%),
    radial-gradient(85mm 80mm at 4% 104%, rgba(124,58,237,.45), transparent 60%),
    radial-gradient(60mm 60mm at 62% 92%, rgba(13,148,136,.32), transparent 62%),
    linear-gradient(135deg,#070D1B 0%,#0D1730 42%,#141C4A 100%);
  color:#fff;overflow:hidden}
.hero:before{content:"";position:absolute;right:-46mm;top:-52mm;width:132mm;height:132mm;border-radius:50%;
  border:0.45mm solid rgba(255,255,255,.10)}
.hero:after{content:"";position:absolute;right:-14mm;top:-20mm;width:78mm;height:78mm;border-radius:50%;
  border:0.35mm solid rgba(147,197,253,.22)}
.grid{position:absolute;inset:0;opacity:.16;
  background-image:linear-gradient(rgba(255,255,255,.20) 0.2mm,transparent 0.2mm),linear-gradient(90deg,rgba(255,255,255,.20) 0.2mm,transparent 0.2mm);
  background-size:9mm 9mm;-webkit-mask-image:radial-gradient(120mm 80mm at 20% 0%,#000 10%,transparent 78%);
  mask-image:radial-gradient(120mm 80mm at 20% 0%,#000 10%,transparent 78%)}
.hero .inner{position:relative;z-index:2}
.eyebrow{display:flex;align-items:center;gap:3.2mm;font-size:10.5pt;font-weight:700;letter-spacing:2.6pt;color:#93C5FD}
.eyebrow i{display:block;width:11mm;height:1.1mm;border-radius:1mm;background:linear-gradient(90deg,#60A5FA,#2563EB)}
.title{margin-top:11mm;font-size:43pt;font-weight:900;letter-spacing:2.4pt;line-height:1.16;color:#FFFFFF}
.sub{margin-top:5.5mm;font-size:21pt;font-weight:700;letter-spacing:5pt;color:#C7D2FE}
.en{margin-top:3.4mm;font-size:7.6pt;font-weight:600;letter-spacing:2.4pt;color:#7C93C4}
.chips{margin-top:13mm;display:flex;gap:2.4mm;flex-wrap:wrap}
.chips span{font-size:8.8pt;font-weight:600;letter-spacing:.3pt;color:#DBEAFE;padding:1.5mm 3.4mm;border-radius:9mm;
  border:0.3mm solid rgba(191,219,254,.30);background:rgba(255,255,255,.07)}
.strip{height:2.2mm;background:linear-gradient(90deg,#2563EB 0%,#4F46E5 38%,#7C3AED 66%,#0D9488 100%)}
.meta{padding:16mm 20mm 0}
.meta .mt{display:flex;align-items:center;gap:3mm;font-size:9pt;font-weight:800;letter-spacing:3pt;color:#2563EB}
.meta .mt:after{content:"";flex:1;height:0.25mm;background:linear-gradient(90deg,#DBEAFE,transparent)}
.rows{margin-top:5mm}
.row{display:flex;align-items:baseline;padding:4.3mm 0;border-bottom:0.28mm solid #E2E8F0}
.row .k{width:27mm;flex:none;font-size:9.6pt;font-weight:600;color:#64748B;letter-spacing:1pt}
.row .v{font-size:11.4pt;font-weight:600;color:#0F172A;line-height:1.5}
.foot{position:absolute;left:20mm;right:20mm;bottom:17mm;display:flex;justify-content:space-between;align-items:flex-end;
  padding-top:4mm;border-top:0.28mm solid #E2E8F0}
.foot .s{font-size:13pt;font-weight:900;letter-spacing:1.6pt;color:#0B1220}
.foot .c{margin-top:1.4mm;font-size:9pt;color:#64748B;letter-spacing:.6pt}
.foot .d{text-align:right}
.foot .d b{display:block;font-size:15pt;font-weight:900;letter-spacing:2.4pt;color:#2563EB}
.foot .d i{display:block;margin-top:1mm;font-style:normal;font-size:7.4pt;letter-spacing:2pt;color:#94A3B8}
.wm{position:absolute;right:20mm;bottom:31mm;font-size:40pt;font-weight:900;letter-spacing:-1pt;color:#EDF1F7;line-height:1;z-index:0}
'''


def cover_html():
    cv = C.COVER
    chips = ''.join(f'<span>{esc(s)}</span>' for s in cv['stack'])
    rows = ''.join(f'<div class="row"><div class="k">{esc(k)}</div><div class="v">{esc(v)}</div></div>'
                   for k, v in cv['items'])
    return f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><style>{COVER_CSS}</style></head>
<body><div id="cover">
  <div class="hero">
    <div class="grid"></div>
    <div class="inner">
      <div class="eyebrow"><i></i>{esc(cv['eyebrow'])}</div>
      <div class="title">{esc(cv['title'])}</div>
      <div class="sub">{esc(cv['subtitle'])}</div>
      <div class="en">{esc(cv['en'])} · DESIGN &amp; IMPLEMENTATION REPORT</div>
      <div class="chips">{chips}</div>
    </div>
  </div>
  <div class="strip"></div>
  <div class="wm">2026</div>
  <div class="meta">
    <div class="mt">报 告 信 息</div>
    <div class="rows">{rows}</div>
  </div>
  <div class="foot">
    <div><div class="s">{esc(cv['school'])}</div><div class="c">{esc(cv['college'])}</div></div>
    <div class="d"><b>2026.12</b><i>GUET · COMPUTER SCIENCE &amp; INFORMATION SECURITY</i></div>
  </div>
</div></body></html>'''


# ------------------------------------------------------------------ 正文 CSS
BODY_CSS = r'''
*{box-sizing:border-box;margin:0;padding:0}
@page{size:A4;margin:21.5mm 19mm 18mm 19mm}
html,body{background:#fff}
body{font-family:__SERIF__;font-size:10.2pt;line-height:1.82;color:#0F172A;
  -webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;
  -webkit-print-color-adjust:exact;print-color-adjust:exact}
.pb{break-before:page;height:0;margin:0;padding:0}

/* ---------- 目录 ---------- */
.toc-h{font-family:__SANS__;font-size:22pt;font-weight:900;letter-spacing:6pt;color:#0B1220;margin:1mm 0 1.6mm}
.toc-sub{font-family:__SANS__;font-size:8.4pt;font-weight:600;letter-spacing:1.8pt;color:#94A3B8;margin-bottom:4.6mm}
.toc-list{display:flex;flex-direction:column}
.toc-row{display:flex;align-items:baseline;line-height:1.2;color:#0F172A;font-family:__SANS__}
a.toc-1{font-size:10.2pt;font-weight:800;color:#0B1220;margin-top:1.55mm;margin-bottom:0.15mm}
a.toc-2{font-size:8.9pt;font-weight:500;color:#475569;margin-top:0;margin-bottom:0;padding-left:6mm}
.toc-row .dots{flex:1;border-bottom:0.25mm dotted #CBD5E1;margin:0 2.2mm 0.45mm 2.2mm;min-width:8mm}
.toc-row .tp{font-size:8.6pt;font-weight:700;color:#334155;font-variant-numeric:tabular-nums;min-width:7mm;text-align:right}
a.toc-1 .tp{color:#2563EB}
a.toc-2 .tp{font-weight:600;color:#64748B}

/* ---------- 标题 ---------- */
h1{font-family:__SANS__;font-size:19.5pt;font-weight:900;line-height:1.25;letter-spacing:.4pt;color:#0B1220;
  margin:0 0 5.2mm;padding:0 0 2.6mm 4mm;border-left:1.5mm solid #2563EB;border-bottom:0.28mm solid #E2E8F0;
  break-after:avoid;break-inside:avoid}
h2{font-family:__SANS__;font-size:13.6pt;font-weight:800;line-height:1.35;color:#0F172A;
  margin:6.4mm 0 2.4mm;padding-left:3.2mm;border-left:0.95mm solid #7C3AED;break-after:avoid}
h3{font-family:__SANS__;font-size:11.2pt;font-weight:800;line-height:1.4;color:#1E3A8A;
  margin:3.9mm 0 1.3mm;break-after:avoid}

p{margin:0 0 2.3mm;line-height:1.85;text-align:justify;text-indent:2em;orphans:2;widows:2}
p:has(+.tcap),p:has(+.codecap){break-after:avoid}
.plead{font-family:__SANS__;font-weight:800;color:#1D4ED8;margin-right:0.8mm}
p.note{font-family:__SANS__;font-size:8.3pt;line-height:1.65;color:#64748B;text-indent:0;text-align:justify;margin:-0.5mm 0 3mm}
ul.bl{margin:0.6mm 0 2.8mm;padding:0;list-style:none}
ul.bl li{position:relative;padding-left:5.6mm;margin:0 0 1.1mm;line-height:1.8;text-align:justify}
ul.bl li:before{content:"";position:absolute;left:0.8mm;top:.72em;width:1.9mm;height:1.9mm;border-radius:50%;
  background:linear-gradient(135deg,#2563EB,#7C3AED)}
ul.bl li b{color:#0F172A}

/* ---------- 图 ---------- */
figure{margin:4.2mm 0 5.0mm;break-inside:avoid;text-align:center}
figure img{display:inline-block;max-width:100%;height:auto;border-radius:1.6mm;
  border:0.22mm solid #E4E9F2;box-shadow:0 1.2mm 3.6mm rgba(15,23,42,.09)}
figure.shot{margin:2.6mm 0 3.6mm}
figure.shot-m img{max-height:189mm;width:auto;max-width:100%}
figcaption{margin-top:2.3mm;font-family:__SANS__;font-size:8.4pt;font-weight:500;line-height:1.55;color:#5B6B82;text-align:center;padding:0 4mm}
figcaption b{color:#2563EB;font-weight:800;margin-right:1.4mm;letter-spacing:.2pt}

/* ---------- 表 ---------- */
.tcap{font-family:__SANS__;font-size:8.7pt;font-weight:700;color:#334155;text-align:center;margin:5.4mm 0 1.6mm;break-after:avoid}
.tcap b{color:#1D4ED8;font-weight:800;margin-right:1.6mm}
table.t{width:100%;border-collapse:collapse;margin:0 0 1.2mm;font-family:__SANS__;font-size:8.4pt;line-height:1.52;color:#1E293B}
table.t.small{font-size:7.95pt}
table.t thead{display:table-header-group}
table.t tr{break-inside:avoid}
table.t th{background:#EEF3FF;color:#1E3A8A;font-weight:800;text-align:center;padding:1.5mm 1.4mm;
  border-top:0.46mm solid #2563EB;border-bottom:0.32mm solid #2563EB;line-height:1.4}
table.t td{padding:1.32mm 1.7mm;border-bottom:0.18mm solid #E2E8F0;vertical-align:middle;text-align:left}
table.t tbody tr:nth-child(even) td{background:#F8FAFC}
table.t td:first-child{text-align:center;font-weight:700;color:#0F172A}
table.t.leftfirst td:first-child{text-align:left;font-weight:600}
table.t.tight td{padding-top:1.02mm;padding-bottom:1.02mm;line-height:1.42}
table.t.tight th{padding-top:1.2mm;padding-bottom:1.2mm}
.tnote{font-family:__SANS__;font-size:8pt;line-height:1.62;color:#64748B;margin:0.6mm 0 4.6mm;text-align:justify;text-indent:0}

/* ---------- 代码 ---------- */
.codecap{font-family:__SANS__;font-size:8.7pt;font-weight:800;color:#334155;margin:4.4mm 0 1.4mm;break-after:avoid}
.codecap b{color:#1D4ED8;font-weight:800;margin-right:1.6mm}
.codecap span{font-weight:600;color:#64748B}
pre.code{margin:0 0 4.4mm;padding:2.4mm 3.2mm;background:#F8FAFC;border:0.2mm solid #E2E8F0;border-left:1.05mm solid #2563EB;
  border-radius:1.2mm;font-family:__MONO__;font-size:7.45pt;line-height:1.5;color:#0F172A;
  white-space:pre-wrap;overflow-wrap:anywhere;break-inside:auto;orphans:4;widows:4}
.cards{margin:4.2mm 0 5.0mm;padding:3.2mm 3.4mm 3.8mm;border:0.22mm solid #DCE6F5;border-radius:2.4mm;
  background:linear-gradient(180deg,#F8FAFF 0%,#FFFFFF 70%);break-inside:avoid}
.cards .ct{display:flex;align-items:center;gap:2.0mm;font-family:__SANS__;font-size:9.8pt;font-weight:800;color:#0B1220;margin:0 0 2.8mm}
.cards .ct:before{content:"";display:block;width:1.15mm;height:4.4mm;border-radius:.7mm;background:linear-gradient(180deg,#2563EB,#7C3AED)}
.cards .cg{display:grid;gap:2.2mm}
.cards .ci{position:relative;background:#FFFFFF;border:0.2mm solid #E2E8F0;border-radius:1.7mm;padding:2.3mm 2.5mm 2.6mm;
  border-top:0.85mm solid #2563EB;break-inside:avoid}
.cards .cg .ci:nth-child(4n+2){border-top-color:#7C3AED}
.cards .cg .ci:nth-child(4n+3){border-top-color:#0D9488}
.cards .cg .ci:nth-child(4n+4){border-top-color:#D97706}
.cards .ci .n{font-family:__SANS__;font-size:7.2pt;font-weight:800;color:#2563EB;letter-spacing:.8pt;line-height:1}
.cards .cg .ci:nth-child(4n+2) .n{color:#7C3AED}
.cards .cg .ci:nth-child(4n+3) .n{color:#0D9488}
.cards .cg .ci:nth-child(4n+4) .n{color:#D97706}
.cards .ci .h{font-family:__SANS__;font-size:9.1pt;font-weight:800;color:#0F172A;margin:1.0mm 0 1.2mm;line-height:1.3}
.cards .ci .d{font-family:__SERIF__;font-size:8.45pt;line-height:1.55;color:#334155;text-align:justify}
.end{margin:9mm 0 0;text-align:center;font-family:__SANS__;font-size:9pt;font-weight:600;letter-spacing:3pt;color:#94A3B8}
'''.replace('__SERIF__', SERIF_FONT).replace('__SANS__', CN_FONT).replace('__MONO__', MONO_FONT)


# ------------------------------------------------------------------ 目录
def toc_entries(blocks):
    out = []
    for b in blocks:
        if b['t'] == 'h1':
            out.append((1, b['text']))
        elif b['t'] == 'h2':
            out.append((2, b['text']))
    return out


def render_toc(entries, pages):
    rows = ['<div class="toc-h">目　录</div>',
            '<div class="toc-sub">CONTENTS · 学生成绩管理系统设计与实现报告</div>',
            '<div class="toc-list">']
    for lvl, title in entries:
        no = '' if pages is None else str(pages.get(title, ''))
        rows.append(f'<div class="toc-row toc-{lvl}"><span class="tt">{esc(title)}</span>'
                    f'<span class="dots"></span><span class="tp">{esc(no)}</span></div>')
    rows.append('</div>')
    return '\n'.join(rows)


def split_cap(cap, kind):
    """把 '图 2-2　标题' / '表 2-1　标题' / '关键代码 ①　标题' 拆成编号与标题。"""
    for sep in ('　', ' '):
        if sep in cap:
            head, tail = cap.split(sep, 1)
            if kind == 'code':
                # 关键代码 ① / 启动命令（Windows ...）
                return head.strip(), tail.strip()
            if re.match(r'^(图|表)\s*[0-9A-Z]+[-–][0-9]+$', head.strip()):
                return head.strip(), tail.strip()
    return '', cap


# ------------------------------------------------------------------ 卡片面板
def render_cards(b):
    items = b['items']
    cols = int(b.get('cols', 3))
    title = b.get('title', '')
    cells = []
    for num, head, desc in items:
        cells.append(f'<div class="ci"><div class="n">{esc(num)}</div>'
                     f'<div class="h">{esc(head)}</div><div class="d">{esc(desc)}</div></div>')
    t = f'<div class="ct">{esc(title)}</div>' if title else ''
    return (f'<div class="cards">{t}<div class="cg" style="grid-template-columns:repeat({cols},1fr)">'
            + ''.join(cells) + '</div></div>')


# ------------------------------------------------------------------ 正文 HTML
def render_body_html(blocks, pages=None):
    entries = toc_entries(blocks)
    out = []
    for b in blocks:
        t = b['t']
        if t == 'toc':
            out.append('<section class="toc">' + render_toc(entries, pages) + '</section>')
        elif t == 'pagebreak':
            out.append('<div class="pb"></div>')
        elif t == 'cards':
            out.append(render_cards(b))
        elif t in ('h1', 'h2', 'h3'):
            out.append(f'<{t}>{esc(b["text"])}</{t}>')
        elif t == 'p':
            out.append(f'<p>{esc(b["text"])}</p>')
        elif t == 'lead':
            out.append(f'<p><b class="plead">{esc(b["lead"])}</b>{esc(b["text"])}</p>')
        elif t == 'note':
            out.append(f'<p class="note">{esc(b["text"])}</p>')
        elif t == 'bullets':
            lis = ''.join(f'<li>{esc(x)}</li>' for x in b['items'])
            out.append(f'<ul class="bl">{lis}</ul>')
        elif t == 'table':
            w = b['w']
            total = float(sum(w))
            cols = ''.join(f'<col style="width:{x / total * 100:.2f}%">' for x in w)
            head = ''.join(f'<th>{esc(h)}</th>' for h in b['headers'])
            rows = []
            for r in b['rows']:
                rows.append('<tr>' + ''.join(f'<td>{esc(c)}</td>' for c in r) + '</tr>')
            num, title = split_cap(b['cap'], 'table')
            cap = f'<b>{esc(num)}</b>{esc(title)}' if num else esc(b['cap'])
            cls = 't small' if b.get('small') else 't'
            if b.get('leftfirst'):
                cls += ' leftfirst'
            if b.get('tight'):
                cls += ' tight'
            out.append(f'<div class="tcap">{cap}</div>'
                       f'<table class="{cls}"><colgroup>{cols}</colgroup>'
                       f'<thead><tr>{head}</tr></thead><tbody>{"".join(rows)}</tbody></table>')
            if b.get('note'):
                out.append(f'<div class="tnote">{esc(b["note"])}</div>')
        elif t == 'code':
            num, title = split_cap(b['cap'], 'code')
            if num:
                cap = f'<b>{esc(num)}</b><span>{esc(title)}</span>'
            else:
                cap = esc(b['cap'])
            out.append(f'<div class="codecap">{cap}</div><pre class="code">{esc(b["text"])}</pre>')
        elif t == 'img':
            w = b['w']
            cls = b.get('cls', '')
            num, title = split_cap(b['cap'], 'fig')
            cap = f'<b>{esc(num)}</b>{esc(title)}' if num else esc(b['cap'])
            out.append(f'<figure class="{cls}"><img src="{file_url(b["path"])}" style="width:{w}cm" alt="">'
                       f'<figcaption>{cap}</figcaption></figure>')
        elif t == 'end':
            out.append('<div class="end">—— 报告正文结束 ——</div>')
    body = '\n'.join(out)
    return f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>学生成绩管理系统 · JAVA EE 框架技术大作业报告</title>
<style>{BODY_CSS}</style></head><body>
{body}
</body></html>'''


HEADER_TPL = ('<div style="width:100%;font-family:\'Noto Sans SC\',sans-serif;font-size:7.4pt;color:#94A3B8;'
              'padding:0 19mm;display:flex;justify-content:flex-start;align-items:flex-end;">'
              '<span style="letter-spacing:.4pt;">学生成绩管理系统 · JAVA EE 框架技术大作业报告</span>'
              '</div>')

FOOTER_TPL = ('<div style="width:100%;font-family:\'Noto Sans SC\',sans-serif;font-size:7.4pt;color:#94A3B8;'
              'padding:0 19mm;display:flex;justify-content:space-between;align-items:center;">'
              '<span style="letter-spacing:.3pt;">桂林电子科技大学 · 计算机与信息安全学院</span>'
              '<span style="letter-spacing:.5pt;">第 <span class="pageNumber"></span> 页 / 共 '
              '<span class="totalPages"></span> 页</span></div>')


# ------------------------------------------------------------------ PDF 生成
def print_pdf(pg, html_path, pdf_path, cover=False):
    pg.goto('file:///' + quote(html_path.replace('\\', '/'), safe='/:'), wait_until='load')
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(350)
    if cover:
        pg.pdf(path=pdf_path, prefer_css_page_size=True, print_background=True,
               margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    else:
        pg.pdf(path=pdf_path, format='A4', print_background=True,
               display_header_footer=True, header_template=HEADER_TPL, footer_template=FOOTER_TPL,
               margin={'top': '21.5mm', 'bottom': '18mm', 'left': '19mm', 'right': '19mm'})


def _norm(s):
    return re.sub(r'\s+', '', s)


def find_heading_pages(pdf_path, entries, page_offset=0):
    """按“整行文本 + 字号”定位标题页码：h1 约 19.5pt、h2 约 13.6pt，目录行为小字号，不会误判。"""
    doc = fitz.open(pdf_path)
    found = {}
    want = {_norm(t): (lvl, t) for lvl, t in entries}
    for page in doc:
        d = page.get_text('dict')
        for blk in d.get('blocks', []):
            for line in blk.get('lines', []):
                spans = line.get('spans', [])
                if not spans:
                    continue
                text = _norm(''.join(sp['text'] for sp in spans))
                sz = max(float(sp['size']) for sp in spans)
                hit = want.get(text)
                if hit and text not in found:
                    lvl, title = hit
                    if lvl == 1 and sz >= 16:
                        found[title] = page.number + 1 + page_offset
                    elif lvl == 2 and 11 <= sz < 16:
                        found[title] = page.number + 1 + page_offset
    doc.close()
    missing = [t for lvl, t in entries if t not in found]
    return found, missing


def build_pdfs(blocks=None, log=print):
    """生成封面 PNG / PDF、正文 PDF（两遍回填目录页码）、合并为最终 PDF。返回 (pdf_path, pages_map, toc_entries)。"""
    blocks = blocks or C.BLOCKS
    entries = toc_entries(blocks)

    cover_html_path = os.path.join(BUILD, 'cover.html')
    with open(cover_html_path, 'w', encoding='utf-8') as f:
        f.write(cover_html())

    body_html_path = os.path.join(BUILD, 'body.html')
    cover_pdf = os.path.join(BUILD, 'cover.pdf')
    cover_png = os.path.join(BUILD, 'cover.png')
    body_pdf = os.path.join(BUILD, 'body.pdf')

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME)
        ctx = browser.new_context(viewport={'width': 1000, 'height': 1200}, device_scale_factor=2)
        pg = ctx.new_page()

        # 封面 PNG（供 DOCX 满版使用）
        pg2 = browser.new_context(viewport={'width': 794, 'height': 1123}, device_scale_factor=3).new_page()
        pg2.goto('file:///' + quote(cover_html_path.replace('\\', '/'), safe='/:'), wait_until='load')
        pg2.evaluate('document.fonts.ready')
        pg2.wait_for_timeout(350)
        pg2.locator('#cover').screenshot(path=cover_png)
        pg2.close()
        log('封面 PNG:', cover_png)

        # 封面 PDF
        print_pdf(pg, cover_html_path, cover_pdf, cover=True)
        log('封面 PDF:', cover_pdf)

        # 正文：第一遍（目录占位）
        with open(body_html_path, 'w', encoding='utf-8') as f:
            f.write(render_body_html(blocks, None))
        print_pdf(pg, body_html_path, body_pdf, cover=False)
        pages, missing = find_heading_pages(body_pdf, entries, page_offset=0)
        if missing:
            log('警告：未定位到标题：', missing)
        log('第一遍目录页码：', len(pages), '/', len(entries), '正文页数：', len(fitz.open(body_pdf)))

        # 第二遍（回填页码）
        for attempt in range(3):
            with open(body_html_path, 'w', encoding='utf-8') as f:
                f.write(render_body_html(blocks, pages))
            print_pdf(pg, body_html_path, body_pdf, cover=False)
            pages2, missing2 = find_heading_pages(body_pdf, entries, page_offset=0)
            if pages2 == pages:
                break
            pages = pages2
            log('页码发生变化，重排一次：', attempt + 1)
        browser.close()

    # 合并封面 + 正文，写入书签与元数据
    out_path = os.path.join(C.BUILD, C.DOC_NAME + '.pdf')
    out = fitz.open()
    cv = fitz.open(cover_pdf)
    out.insert_pdf(cv, from_page=0, to_page=0)
    if cv.page_count > 1:
        log('警告：封面 PDF 超过 1 页（%d 页），已仅取首页。' % cv.page_count)
    out.insert_pdf(fitz.open(body_pdf))
    toc = []
    for lvl, title in entries:
        pgno = pages.get(title)
        if pgno is None:
            pgno = pages.get(_norm(title))
        if pgno is None:
            continue
        toc.append([lvl, title, pgno + 1])  # 封面占 1 页
    out.set_toc(toc)
    out.set_metadata({
        'title': '学生成绩管理系统 · JAVA EE 框架技术大作业报告',
        'author': '梁奕琦 · 林声鹏 · 茹日燊 · 王灏然 · 吴嘉乐',
        'subject': 'JAVA EE 框架技术课程大作业报告（Spring Boot + MyBatis + MySQL + Redis）',
        'keywords': 'Spring Boot; MyBatis; MySQL; Redis; Thymeleaf; 学生成绩管理系统; 大作业报告',
        'creator': 'HTML/CSS + Chromium print + PyMuPDF',
    })
    out.save(out_path, garbage=3, deflate=True)
    out.close()
    log('正文页数：', len(fitz.open(body_pdf)), '| 合并 PDF：', out_path)
    return out_path, pages, entries


if __name__ == '__main__':
    build_pdfs()
