# -*- coding: utf-8 -*-
"""把生成好的 docx 报告按内容顺序转换为排版精美的 HTML，供 QQ 浏览器打印为 PDF。"""
import os
import shutil
from docx import Document
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DOCX = os.path.join(ROOT, '大作业报告', '2400320321-梁奕琦-JavaEE框架技术大作业报告.docx')
ASSET = os.path.join(ROOT, '大作业报告', '_pdf_assets')
HTML = os.path.join(ROOT, '大作业报告', '_report.html')
os.makedirs(ASSET, exist_ok=True)

doc = Document(DOCX)

# 提取关系中的图片，落盘为本地文件
img_files = {}
for rid, rel in doc.part.rels.items():
    if rel.reltype == RT.IMAGE:
        blob = rel.target_part.blob
        ext = os.path.splitext(str(rel.target_part.partname))[1] or '.png'
        fn = f'{rid}{ext}'
        with open(os.path.join(ASSET, fn), 'wb') as f:
            f.write(blob)
        img_files[rid] = fn

def esc(s):
    return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))

def para_runs(p_el):
    """返回段落的 (文本, 字号pt, 是否粗体, 颜色hex, 字体名) 及图片文件名列表"""
    texts, imgs = [], []
    max_sz, bold, color, font = 0, False, None, None
    for r in p_el.findall(qn('w:r')):
        rpr = r.find(qn('w:rPr'))
        sz = None
        if rpr is not None:
            szel = rpr.find(qn('w:sz'))
            if szel is not None:
                sz = int(szel.get(qn('w:val'))) / 2
                max_sz = max(max_sz, sz)
            if rpr.find(qn('w:b')) is not None:
                bold = True
            cel = rpr.find(qn('w:color'))
            if cel is not None:
                color = cel.get(qn('w:val'))
            fel = rpr.find(qn('w:rFonts'))
            if fel is not None:
                font = fel.get(qn('w:eastAsia')) or fel.get(qn('w:ascii'))
        for t in r.findall(qn('w:t')):
            texts.append(t.text or '')
        # 图片
        for blip in r.findall('.//' + qn('a:blip')):
            rid = blip.get(qn('r:embed'))
            if rid in img_files:
                imgs.append(img_files[rid])
    # 分页符
    pb = p_el.find('.//' + qn('w:br'))
    pagebreak = False
    if pb is not None and pb.get(qn('w:type')) == 'page':
        pagebreak = True
    return ''.join(texts), max_sz, bold, color, font, imgs, pagebreak

def cell_html(tc):
    parts = []
    for p in tc.findall(qn('w:p')):
        txt, sz, bold, color, font, imgs, pb = para_runs(p)
        if imgs:
            for im in imgs:
                parts.append(f'<img src="_pdf_assets/{im}" style="max-width:100%"/>')
        if txt.strip():
            parts.append(esc(txt))
    return '<br>'.join(parts)

body = doc.element.body
out = []
page_no = 0
cover_title_count = 0
for child in body.iterchildren():
    if child.tag == qn('w:p'):
        txt, sz, bold, color, font, imgs, pb = para_runs(child)
        if pb:
            out.append('<div class="pagebreak"></div>')
            page_no += 1
        if imgs:
            for im in imgs:
                out.append(f'<div class="fig"><img src="_pdf_assets/{im}"/></div>')
            # 图片所在段落的文字作为题注
            if txt.strip():
                out.append(f'<div class="cap">{esc(txt)}</div>')
            continue
        if not txt.strip():
            continue
        t = txt.strip()
        if t.startswith('（目录页码可'):
            out.append(f'<div class="note">{esc(t)}</div>')
        elif sz >= 16:
            # 封面区的三个大标题居中、无下划线（区别于正文 h1）
            if cover_title_count < 3 and page_no == 0:
                cls = ['cover-top', 'cover-main', 'cover-sub'][cover_title_count]
                out.append(f'<div class="{cls}">{esc(t)}</div>')
                cover_title_count += 1
            else:
                out.append(f'<h1>{esc(t)}</h1>')
        elif sz >= 13.5:
            out.append(f'<h2>{esc(t)}</h2>')
        elif sz >= 12 and sz < 13.5 and bold and font == '黑体':
            out.append(f'<h3>{esc(t)}</h3>')
        elif sz >= 11 and bold and font == '黑体':
            out.append(f'<h2>{esc(t)}</h2>')
        elif '桂林电子科技大学' in t:
            out.append(f'<div class="cover-foot">{esc(t)}</div>')
        else:
            cls = 'cap' if (color == '6B7280' and sz <= 10) else ('bullet' if t.startswith('•') else 'body')
            style = ''
            if color:
                style = f' style="color:#{color}"'
            out.append(f'<p class="{cls}"{style}>{esc(t)}</p>')
    elif child.tag == qn('w:tbl'):
        rows = child.findall(qn('w:tr'))
        if not rows:
            continue
        first_cell = cell_html(rows[0].findall(qn('w:tc'))[0]) if rows else ''
        is_cover_table = '课程名称' in first_cell
        html_rows = []
        for ri, tr in enumerate(rows):
            tcs = tr.findall(qn('w:tc'))
            cells = [cell_html(tc) for tc in tcs]
            if is_cover_table:
                row_html = ''.join(f'<td class="cover-k">{c}</td>' if ci == 0 else f'<td>{c}</td>'
                                   for ci, c in enumerate(cells))
                html_rows.append('<tr>' + row_html + '</tr>')
            else:
                tag = 'th' if ri == 0 else 'td'
                html_rows.append('<tr>' + ''.join(f'<{tag}>{c}</{tag}>' for c in cells) + '</tr>')
        tbl_cls = ' class="cover-table"' if is_cover_table else ''
        out.append(f'<table{tbl_cls}>' + ''.join(html_rows) + '</table>')

html = f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>学生成绩管理系统 大作业报告</title>
<style>
@page {{ size: A4; margin: 22mm 24mm 20mm 24mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: "宋体", SimSun, serif; font-size: 11pt; line-height: 1.55; color:#0B0C0E; margin:0; }}
h1 {{ font-family:"黑体", SimHei, sans-serif; color:#4F46E5; font-size:17pt; margin:18px 0 10px;
      border-bottom:2px solid #4F46E5; padding-bottom:5px; break-after:avoid; page-break-after:avoid; }}
h2 {{ font-family:"黑体", SimHei, sans-serif; color:#7C3AED; font-size:14pt; margin:14px 0 6px; break-after:avoid; page-break-after:avoid; }}
h3 {{ font-family:"黑体", SimHei, sans-serif; color:#0B0C0E; font-size:12pt; margin:10px 0 4px; break-after:avoid; page-break-after:avoid; }}
p.body {{ margin:4px 0 7px; text-indent:2em; text-align:justify; }}
p.bullet {{ margin:3px 0 3px 1.5em; }}
p.bullet:before {{ content:"• "; color:#4F46E5; }}
p.cap, div.cap {{ font-family:"宋体", SimSun, serif; color:#6B7280; font-size:9pt; text-align:center; margin:3px 0 10px; }}
div.note {{ color:#9CA3AF; font-size:9pt; text-align:center; margin-top:8px; }}
div.fig {{ text-align:center; margin:10px 0 2px; break-inside:avoid; page-break-inside:avoid; }}
div.fig img {{ max-width:100%; max-height:70vh; object-fit:contain; }}
table {{ border-collapse:collapse; width:100%; margin:8px 0 10px; font-size:9pt; break-inside:avoid; page-break-inside:avoid; }}
th,td {{ border:1px solid #C7CBD4; padding:4px 6px; vertical-align:middle; text-align:left; word-break:break-word; }}
th {{ background:#4F46E5; color:#fff; font-family:"黑体",SimHei,sans-serif; font-weight:bold; text-align:center; }}
td img {{ max-width:100%; }}
.pagebreak {{ break-before:page; page-break-before:always; }}
code,pre {{ font-family:Consolas,"Courier New",monospace; }}
.cover-top {{ font-family:"黑体",SimHei,sans-serif; color:#6B7280; font-size:16pt; text-align:center;
             letter-spacing:4px; margin:70px 0 18px; font-weight:bold; }}
.cover-main {{ font-family:"黑体",SimHei,sans-serif; color:#4F46E5; font-size:32pt; text-align:center;
              letter-spacing:8px; margin:20px 0 14px; font-weight:bold; }}
.cover-sub {{ font-family:"黑体",SimHei,sans-serif; color:#0B0C0E; font-size:21pt; text-align:center;
             letter-spacing:2px; margin:10px 0 46px; font-weight:bold; }}
.cover-foot {{ font-family:"宋体",SimSun,serif; color:#9CA3AF; font-size:11pt; text-align:center; margin-top:60px; }}
table.cover-table td {{ border:1px solid #D8DAE0; padding:7px 10px; font-size:10.5pt; }}
table.cover-table td.cover-k {{ background:#EEF2FF; color:#4F46E5; font-family:"黑体",SimHei,sans-serif;
                               font-weight:bold; width:3.5cm; text-align:center; }}
</style></head><body>
{''.join(out)}
</body></html>'''
with open(HTML, 'w', encoding='utf-8') as f:
    f.write(html)
print('HTML 生成:', HTML, '| 元素数:', len(out), '| 图片:', len(img_files))
