# -*- coding: utf-8 -*-
"""DOCX 渲染器：满版封面图 + 章节样式 + 三线斑马纹表格 + 代码块 + 图表 + 页眉页脚目录。"""
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

import report_content as C
import htmlpdf as H

BUILD = C.BUILD
INK = RGBColor(0x0F, 0x17, 0x2A)
NAVY = RGBColor(0x0B, 0x12, 0x20)
MUTED = RGBColor(0x64, 0x74, 0x8B)
SLATE = RGBColor(0x33, 0x41, 0x55)
INDIGO = RGBColor(0x1D, 0x4E, 0xD8)
BLUE = RGBColor(0x25, 0x63, 0xEB)
VIOLET = RGBColor(0x7C, 0x3A, 0xED)
DEEPBLUE = RGBColor(0x1E, 0x3A, 0x8A)
GREY = RGBColor(0x94, 0xA3, 0xB8)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

EA_SONG = '宋体'
EA_HEI = '黑体'
EA_YAHEI = '微软雅黑'
MONO = 'Consolas'

TOTAL_W = 17.2  # cm 可用正文宽度

# ------------------------------------------------------------------ XML 序列
PPR_SEQ = ['w:pStyle', 'w:keepNext', 'w:keepLines', 'w:pageBreakBefore', 'w:framePr', 'w:widowControl',
           'w:numPr', 'w:suppressLineNumbers', 'w:pBdr', 'w:shd', 'w:tabs', 'w:suppressAutoHyphens',
           'w:kinsoku', 'w:wordWrap', 'w:overflowPunct', 'w:topLinePunct', 'w:autoSpaceDE', 'w:autoSpaceDN',
           'w:bidi', 'w:adjustRightInd', 'w:snapToGrid', 'w:spacing', 'w:ind', 'w:contextualSpacing',
           'w:mirrorIndents', 'w:suppressOverlap', 'w:jc', 'w:textDirection', 'w:textAlignment',
           'w:textboxTightWrap', 'w:outlineLvl', 'w:divId', 'w:cnfStyle', 'w:rPr', 'w:sectPr', 'w:pPrChange']
RPR_SEQ = ['w:rStyle', 'w:rFonts', 'w:b', 'w:bCs', 'w:i', 'w:iCs', 'w:caps', 'w:smallCaps', 'w:strike',
           'w:dstrike', 'w:outline', 'w:shadow', 'w:emboss', 'w:imprint', 'w:noProof', 'w:snapToGrid',
           'w:vanish', 'w:webHidden', 'w:color', 'w:spacing', 'w:w', 'w:kern', 'w:position', 'w:sz', 'w:szCs',
           'w:highlight', 'w:u', 'w:effect', 'w:bdr', 'w:shd', 'w:fitText', 'w:vertAlign', 'w:rtl', 'w:cs',
           'w:em', 'w:lang', 'w:eastAsianLayout', 'w:specVanish', 'w:oMath']
TCPR_SEQ = ['w:cnfStyle', 'w:tcW', 'w:gridSpan', 'w:hMerge', 'w:vMerge', 'w:tcBorders', 'w:shd', 'w:noWrap',
            'w:tcMar', 'w:textDirection', 'w:tcFitText', 'w:vAlign', 'w:hideMark', 'w:headers', 'w:cellIns',
            'w:cellDel', 'w:cellMerge', 'w:tcPrChange']
TBLPR_SEQ = ['w:tblStyle', 'w:tblpPr', 'w:tblOverlap', 'w:bidiVisual', 'w:tblStyleRowBandSize',
             'w:tblStyleColBandSize', 'w:tblW', 'w:jc', 'w:tblCellSpacing', 'w:tblInd', 'w:tblBorders', 'w:shd',
             'w:tblLayout', 'w:tblCellMar', 'w:tblLook', 'w:tblCaption', 'w:tblDescription', 'w:tblPrChange']
TRPR_SEQ = ['w:cnfStyle', 'w:divId', 'w:gridBefore', 'w:gridAfter', 'w:wBefore', 'w:wAfter', 'w:cantSplit',
            'w:trHeight', 'w:tblHeader', 'w:tblCellSpacing', 'w:jc', 'w:hidden', 'w:ins', 'w:del', 'w:trPrChange']
SECTPR_SEQ = ['w:footnotePr', 'w:endnotePr', 'w:type', 'w:pgSz', 'w:pgMar', 'w:paperSrc', 'w:pgBorders',
              'w:lnNumType', 'w:pgNumType', 'w:cols', 'w:formProt', 'w:vAlign', 'w:noEndnote', 'w:titlePg',
              'w:textDirection', 'w:bidi', 'w:rtlGutter', 'w:docGrid', 'w:printerSettings', 'w:sectPrChange']


def q(tag):
    return tag if tag.startswith('{') else qn(tag)


def insert_ordered(parent, child, seq):
    tag = child.tag
    seq_q = [q(x) for x in seq]
    idx = seq_q.index(tag) if tag in seq_q else len(seq_q)
    for existing in list(parent):
        if existing.tag in seq_q and seq_q.index(existing.tag) > idx:
            existing.addprevious(child)
            return child
    parent.append(child)
    return child


def ox(tag, **attrs):
    el = OxmlElement(tag)
    for k, v in attrs.items():
        el.set(qn('w:' + k), str(v))
    return el


# ------------------------------------------------------------------ 字符格式
def set_font(run, ea=EA_SONG, ascii_=None, size=10.5, bold=False, color=None, italic=False):
    ascii_ = ascii_ or ea
    run.font.name = ascii_
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color is not None:
        run.font.color.rgb = color
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), ascii_)
    rfonts.set(qn('w:hAnsi'), ascii_)
    rfonts.set(qn('w:cs'), ascii_)
    rfonts.set(qn('w:eastAsia'), ea)
    return run


def add_run(p, text, **kw):
    return set_font(p.add_run(text), **kw)


def para_border(p, left=None, bottom=None):
    """left/bottom = (sz_eighths_pt, color, space_pt)"""
    pPr = p._p.get_or_add_pPr()
    old = pPr.find(qn('w:pBdr'))
    if old is not None:
        pPr.remove(old)
    pbdr = OxmlElement('w:pBdr')
    if left:
        sz, color, space = left
        pbdr.append(ox('w:left', val='single', sz=sz, space=space, color=color))
    if bottom:
        sz, color, space = bottom
        pbdr.append(ox('w:bottom', val='single', sz=sz, space=space, color=color))
    insert_ordered(pPr, pbdr, PPR_SEQ)


def set_para(p, align=None, before=0, after=0, line=None, first_indent=None, left_indent=None,
             keep_next=False, page_break=False, widow=True):
    pf = p.paragraph_format
    if align is not None:
        pf.alignment = align
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if line is not None:
        pf.line_spacing = line
    if first_indent is not None:
        pf.first_line_indent = Pt(first_indent)
    if left_indent is not None:
        pf.left_indent = Cm(left_indent)
    pf.keep_with_next = keep_next
    pf.page_break_before = page_break
    pf.widow_control = widow
    return p


# ------------------------------------------------------------------ 表格底层
def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    old = tcPr.find(qn('w:shd'))
    if old is not None:
        tcPr.remove(old)
    insert_ordered(tcPr, ox('w:shd', val='clear', color='auto', fill=fill), TCPR_SEQ)


def cell_margins(cell, top=None, bottom=None, left=None, right=None):
    tcPr = cell._tc.get_or_add_tcPr()
    mar = OxmlElement('w:tcMar')
    for side, val in (('top', top), ('left', left), ('bottom', bottom), ('right', right)):
        if val is not None:
            mar.append(ox('w:' + side, w=val, type='dxa'))
    insert_ordered(tcPr, mar, TCPR_SEQ)


def cell_bottom_border(cell, sz, color):
    tcPr = cell._tc.get_or_add_tcPr()
    borders = OxmlElement('w:tcBorders')
    borders.append(ox('w:bottom', val='single', sz=sz, space=0, color=color))
    insert_ordered(tcPr, borders, TCPR_SEQ)


def cell_top_border(cell, sz, color):
    tcPr = cell._tc.get_or_add_tcPr()
    old = tcPr.find(qn('w:tcBorders'))
    if old is not None:
        tcPr.remove(old)
    borders = OxmlElement('w:tcBorders')
    borders.append(ox('w:top', val='single', sz=sz, space=0, color=color))
    insert_ordered(tcPr, borders, TCPR_SEQ)


def table_borders(table, spec):
    """spec: dict side -> (sz, color) ; missing side => nil"""
    tblPr = table._tbl.tblPr
    old = tblPr.find(qn('w:tblBorders'))
    if old is not None:
        tblPr.remove(old)
    borders = OxmlElement('w:tblBorders')
    for side in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        if side in spec:
            sz, color = spec[side]
            borders.append(ox('w:' + side, val='single', sz=sz, space=0, color=color))
        else:
            borders.append(ox('w:' + side, val='nil'))
    insert_ordered(tblPr, borders, TBLPR_SEQ)


def table_margins(table, top=22, bottom=22, left=95, right=95):
    tblPr = table._tbl.tblPr
    old = tblPr.find(qn('w:tblCellMar'))
    if old is not None:
        tblPr.remove(old)
    mar = OxmlElement('w:tblCellMar')
    for side, val in (('top', top), ('left', left), ('bottom', bottom), ('right', right)):
        mar.append(ox('w:' + side, w=val, type='dxa'))
    insert_ordered(tblPr, mar, TBLPR_SEQ)


def set_table_width(table, widths_cm, total=TOTAL_W):
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    tblPr = table._tbl.tblPr
    tblW = ox('w:tblW', w=int(total / 2.54 * 1440), type='dxa')
    insert_ordered(tblPr, tblW, TBLPR_SEQ)
    layout = ox('w:tblLayout', type='fixed')
    insert_ordered(tblPr, layout, TBLPR_SEQ)
    scale = total / float(sum(widths_cm))
    widths = [w * scale for w in widths_cm]
    for i, w in enumerate(widths):
        table.columns[i].width = Cm(w)
    for row in table.rows:
        for i, c in enumerate(row.cells):
            c.width = Cm(widths[i])
    return widths


def row_props(row, header=False, cant_split=True):
    trPr = row._tr.get_or_add_trPr()
    if cant_split:
        insert_ordered(trPr, ox('w:cantSplit', val='true'), TRPR_SEQ)
    if header:
        insert_ordered(trPr, ox('w:tblHeader', val='true'), TRPR_SEQ)


def cell_text(cell, text, ea=EA_YAHEI, size=8.4, bold=False, color=INK, align=WD_ALIGN_PARAGRAPH.LEFT,
              line=1.18, before=0.5, after=0.5, ascii_=None):
    cell.text = ''
    p = cell.paragraphs[0]
    set_para(p, align=align, before=before, after=after, line=line)
    add_run(p, str(text), ea=ea, ascii_=ascii_ or ea, size=size, bold=bold, color=color)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER


def add_table_block(b):
    cap = b['cap']
    num, title = H.split_cap(cap, 'table')
    p = doc.add_paragraph()
    set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=8, after=3, line=1.15, keep_next=True)
    if num:
        add_run(p, num, ea=EA_HEI, size=9, bold=True, color=INDIGO)
        add_run(p, '　' + title, ea=EA_HEI, size=9, bold=True, color=SLATE)
    else:
        add_run(p, cap, ea=EA_HEI, size=9, bold=True, color=SLATE)

    headers, rows = b['headers'], b['rows']
    small = b.get('small', False)
    tight = b.get('tight', False)
    fs = 8.0 if small else 8.5
    t = doc.add_table(rows=1 + len(rows), cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_borders(t, {'top': (14, '2563EB'), 'bottom': (14, '2563EB'), 'insideH': (4, 'E2E8F0')})
    table_margins(t, top=14 if tight else 24, bottom=14 if tight else 24, left=88, right=88)
    set_table_width(t, b['w'])
    # 表头
    hdr = t.rows[0]
    row_props(hdr, header=True)
    for i, h in enumerate(headers):
        c = hdr.cells[i]
        shade_cell(c, 'EEF3FF')
        cell_bottom_border(c, 12, '2563EB')
        cell_text(c, h, size=fs, bold=True, color=DEEPBLUE, align=WD_ALIGN_PARAGRAPH.CENTER,
                  line=1.12, before=0.5, after=0.5)
    # 数据行
    leftfirst = b.get('leftfirst', False)
    for ri, row in enumerate(rows):
        tr = t.rows[ri + 1]
        row_props(tr)
        zebra = ((ri + 1) % 2 == 0)
        for ci, v in enumerate(row):
            c = tr.cells[ci]
            if zebra:
                shade_cell(c, 'F8FAFC')
            first = (ci == 0)
            al = WD_ALIGN_PARAGRAPH.LEFT if (not first or leftfirst) else WD_ALIGN_PARAGRAPH.CENTER
            cell_text(c, v, size=fs, bold=(first and not leftfirst),
                      color=INK if first else RGBColor(0x1E, 0x29, 0x3B), align=al,
                      line=1.1 if tight else 1.18, before=0.5, after=0.5)
    if b.get('note'):
        q_note = doc.add_paragraph()
        set_para(q_note, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=2, after=8, line=1.32)
        add_run(q_note, b['note'], ea=EA_SONG, size=8.3, color=MUTED)
    else:
        sp = doc.add_paragraph()
        set_para(sp, before=0, after=2, line=1.0)
        sp.paragraph_format.space_after = Pt(2)
        r = sp.add_run('')
        set_font(r, EA_SONG, size=2)


CARD_ACCENTS = ['2563EB', '7C3AED', '0D9488', 'D97706']


def add_cards_block(b):
    """卡片面板：标题段 + 单行/多行单元格网格，浅蓝底、顶部彩色强调线、数字 + 小标题 + 说明。"""
    title = b.get('title')
    if title:
        tp = doc.add_paragraph()
        set_para(tp, before=6, after=3, line=1.2, keep_next=True)
        tp.paragraph_format.left_indent = Cm(0.18)
        add_run(tp, title, ea=EA_HEI, ascii_=EA_YAHEI, size=10.5, bold=True, color=NAVY)
        para_border(tp, left=(22, '2563EB', 7))
    items = b['items']
    cols = int(b.get('cols', 3))
    rows = (len(items) + cols - 1) // cols
    tbl = doc.add_table(rows=rows, cols=cols)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    set_table_width(tbl, [TOTAL_W / cols] * cols)
    table_borders(tbl, {'top': (4, 'DCE6F5'), 'bottom': (4, 'DCE6F5'), 'left': (4, 'DCE6F5'),
                        'right': (4, 'DCE6F5'), 'insideH': (8, 'FFFFFF'), 'insideV': (8, 'FFFFFF')})
    table_margins(tbl, top=0, bottom=0, left=0, right=0)
    for r in tbl.rows:
        row_props(r, header=False, cant_split=True)
    for idx in range(rows * cols):
        cell = tbl.cell(idx // cols, idx % cols)
        shade_cell(cell, 'F8FAFF')
        cell_margins(cell, top=80, bottom=95, left=115, right=105)
        cell.text = ''
        if idx >= len(items):
            continue
        num, head, desc = items[idx]
        accent = CARD_ACCENTS[idx % 4]
        cell_top_border(cell, 20, accent)
        p0 = cell.paragraphs[0]
        set_para(p0, before=0, after=1, line=1.0)
        add_run(p0, str(num), ea=EA_HEI, ascii_=EA_YAHEI, size=7.6, bold=True,
                color=RGBColor.from_string(accent))
        p1 = cell.add_paragraph()
        set_para(p1, before=0, after=2, line=1.18, keep_next=True)
        add_run(p1, head, ea=EA_HEI, ascii_=EA_YAHEI, size=9.0, bold=True, color=INK)
        p2 = cell.add_paragraph()
        set_para(p2, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=0, line=1.34)
        add_run(p2, desc, ea=EA_SONG, size=8.3, color=SLATE)
    sp = doc.add_paragraph()
    set_para(sp, before=0, after=2, line=1.0)
    add_run(sp, '', ea=EA_SONG, size=4)


def add_code_block(b):
    num, title = H.split_cap(b['cap'], 'code')
    p = doc.add_paragraph()
    set_para(p, before=9, after=3, line=1.15, keep_next=True)
    if num:
        add_run(p, num, ea=EA_HEI, size=9, bold=True, color=INDIGO)
        add_run(p, '　' + title, ea=EA_HEI, size=9, bold=True, color=SLATE)
    else:
        add_run(p, b['cap'], ea=EA_HEI, size=9, bold=True, color=SLATE)

    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_borders(t, {'top': (4, 'E2E8F0'), 'bottom': (4, 'E2E8F0'), 'right': (4, 'E2E8F0'), 'left': (20, '2563EB')})
    table_margins(t, top=40, bottom=40, left=110, right=100)
    set_table_width(t, [TOTAL_W], total=TOTAL_W)
    row_props(t.rows[0])
    cell = t.rows[0].cells[0]
    shade_cell(cell, 'F8FAFC')
    cell.text = ''
    cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    lines = b['text'].split('\n')
    for i, line in enumerate(lines):
        p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(0)
        pf.line_spacing = Pt(10.4)
        from docx.enum.text import WD_LINE_SPACING
        pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
        pf.alignment = WD_ALIGN_PARAGRAPH.LEFT
        add_run(p, line if line else ' ', ea=EA_YAHEI, ascii_=MONO, size=7.5, color=INK)
    sp = doc.add_paragraph()
    set_para(sp, before=0, after=2, line=1.0)
    set_font(sp.add_run(''), EA_SONG, size=2)


def add_img_block(b):
    path = b['path']
    if not os.path.exists(path):
        p = doc.add_paragraph()
        add_run(p, f'[缺失图片: {os.path.basename(path)}]', ea=EA_SONG, size=9, color=RGBColor(0xDC, 0x26, 0x26))
        return
    cls = b.get('cls', '')
    p = doc.add_paragraph()
    set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=5 if cls else 7, after=2, line=1.0, keep_next=True)
    run = p.add_run()
    run.add_picture(path, width=Cm(b['w']))

    num, title = H.split_cap(b['cap'], 'fig')
    cp = doc.add_paragraph()
    set_para(cp, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=(7 if cls else 10), line=1.3)
    if num:
        add_run(cp, num, ea=EA_HEI, size=8.6, bold=True, color=BLUE)
        add_run(cp, '　' + title, ea=EA_HEI, size=8.6, color=RGBColor(0x5B, 0x6B, 0x82))
    else:
        add_run(cp, b['cap'], ea=EA_HEI, size=8.6, color=RGBColor(0x5B, 0x6B, 0x82))


# ------------------------------------------------------------------ 页眉页脚
def add_field(paragraph, instr, placeholder, **kw):
    r1 = add_run(paragraph, '', **kw)
    r1._r.append(ox('w:fldChar', fldCharType='begin'))
    r2 = add_run(paragraph, '', **kw)
    it = OxmlElement('w:instrText')
    it.set(qn('xml:space'), 'preserve')
    it.text = f' {instr} '
    r2._r.append(it)
    r3 = add_run(paragraph, '', **kw)
    r3._r.append(ox('w:fldChar', fldCharType='separate'))
    add_run(paragraph, placeholder, **kw)
    r5 = add_run(paragraph, '', **kw)
    r5._r.append(ox('w:fldChar', fldCharType='end'))


def build_header_footer(sec, total_pages=42):
    sec.header.is_linked_to_previous = False
    sec.footer.is_linked_to_previous = False
    hp = sec.header.paragraphs[0]
    hp.style = doc.styles['Normal']
    set_para(hp, before=0, after=0, line=1.0)
    add_run(hp, '学生成绩管理系统 · JAVA EE 框架技术大作业报告', ea=EA_YAHEI, size=8, color=GREY)
    para_border(hp, bottom=(4, 'D8DEE9', 3))

    fp = sec.footer.paragraphs[0]
    fp.style = doc.styles['Normal']
    set_para(fp, before=0, after=0, line=1.0)
    fp.paragraph_format.tab_stops.add_tab_stop(Cm(TOTAL_W), WD_TAB_ALIGNMENT.RIGHT)
    add_run(fp, '桂林电子科技大学 · 计算机与信息安全学院', ea=EA_YAHEI, size=8, color=GREY)
    add_run(fp, '\t第 ', ea=EA_YAHEI, size=8, color=GREY)
    add_field(fp, 'PAGE', '1', ea=EA_YAHEI, size=8, color=GREY)
    add_run(fp, ' 页 / 共 ', ea=EA_YAHEI, size=8, color=GREY)
    add_field(fp, 'SECTIONPAGES', str(total_pages), ea=EA_YAHEI, size=8, color=GREY)
    add_run(fp, ' 页', ea=EA_YAHEI, size=8, color=GREY)


def style_font(style, ea, ascii_, size, bold=False, color=None):
    style.font.name = ascii_
    style.font.size = Pt(size)
    style.font.bold = bold
    if color is not None:
        style.font.color.rgb = color
    rpr = style.element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), ascii_)
    rfonts.set(qn('w:hAnsi'), ascii_)
    rfonts.set(qn('w:eastAsia'), ea)
    rfonts.set(qn('w:cs'), ascii_)


# ------------------------------------------------------------------ 主流程
def build_docx(pages, entries, out_path, total_pages=42):
    global doc
    doc = Document()

    # ---- 基础样式
    st = doc.styles
    normal = st['Normal']
    style_font(normal, EA_SONG, EA_SONG, 10.5, False, INK)
    npf = normal.paragraph_format
    npf.line_spacing = 1.62
    npf.space_before = Pt(0)
    npf.space_after = Pt(5)
    npf.widow_control = True

    h1s = st['Heading 1']
    style_font(h1s, EA_HEI, EA_YAHEI, 18, True, NAVY)
    h1s.paragraph_format.space_before = Pt(0)
    h1s.paragraph_format.space_after = Pt(10)
    h1s.paragraph_format.line_spacing = 1.22
    h1s.paragraph_format.keep_with_next = True

    h2s = st['Heading 2']
    style_font(h2s, EA_HEI, EA_YAHEI, 14, True, INK)
    h2s.paragraph_format.space_before = Pt(14)
    h2s.paragraph_format.space_after = Pt(5)
    h2s.paragraph_format.line_spacing = 1.25
    h2s.paragraph_format.keep_with_next = True

    h3s = st['Heading 3']
    style_font(h3s, EA_HEI, EA_YAHEI, 11.5, True, DEEPBLUE)
    h3s.paragraph_format.space_before = Pt(10)
    h3s.paragraph_format.space_after = Pt(4)
    h3s.paragraph_format.line_spacing = 1.25
    h3s.paragraph_format.keep_with_next = True

    # ---- 第 1 节：满版封面
    sec1 = doc.sections[0]
    sec1.page_width = Cm(21.0)
    sec1.page_height = Cm(29.7)
    for attr in ('top_margin', 'bottom_margin', 'left_margin', 'right_margin', 'header_distance', 'footer_distance'):
        setattr(sec1, attr, Cm(0))
    cover_png = os.path.join(BUILD, 'cover.png')
    cp = doc.add_paragraph()
    set_para(cp, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=0, line=1.0)
    cp.add_run().add_picture(cover_png, width=Cm(20.97), height=Cm(29.65))

    # 新节（正文），并把原节属性挂到封面段落上，避免多出空段落
    sec2 = doc.add_section(WD_SECTION.NEW_PAGE)
    body = doc.element.body
    extra_p = body.findall(qn('w:p'))[-1]
    sect_clone = extra_p.find(qn('w:pPr') + '/' + qn('w:sectPr'))
    if sect_clone is not None:
        cp_pPr = cp._p.get_or_add_pPr()
        cp_pPr.append(sect_clone)
        body.remove(extra_p)

    sec2.page_width = Cm(21.0)
    sec2.page_height = Cm(29.7)
    sec2.top_margin = Cm(2.15)
    sec2.bottom_margin = Cm(1.75)
    sec2.left_margin = Cm(1.9)
    sec2.right_margin = Cm(1.9)
    sec2.header_distance = Cm(0.95)
    sec2.footer_distance = Cm(0.85)
    # 正文页码从 1 开始
    sectPr = sec2._sectPr
    old_pg = sectPr.find(qn('w:pgNumType'))
    if old_pg is not None:
        sectPr.remove(old_pg)
    insert_ordered(sectPr, ox('w:pgNumType', start='1'), SECTPR_SEQ)
    build_header_footer(sec2, total_pages)

    # ---- 正文块
    pending_break = False
    for b in C.BLOCKS:
        t = b['t']
        if t == 'pagebreak':
            pending_break = True
            continue
        if t == 'toc':
            p = doc.add_paragraph()
            set_para(p, before=4, after=2, line=1.2, keep_next=True, page_break=pending_break)
            pending_break = False
            add_run(p, '目　录', ea=EA_HEI, size=22, bold=True, color=NAVY)
            sub = doc.add_paragraph()
            set_para(sub, before=0, after=10, line=1.2)
            add_run(sub, 'CONTENTS · 学生成绩管理系统设计与实现报告', ea=EA_YAHEI, size=8.5, bold=True, color=GREY)
            for lvl, title in entries:
                no = pages.get(title, '')
                tp = doc.add_paragraph()
                tp.paragraph_format.tab_stops.add_tab_stop(Cm(TOTAL_W), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
                if lvl == 1:
                    set_para(tp, before=4.2, after=0, line=1.12)
                    add_run(tp, title, ea=EA_HEI, size=10.5, bold=True, color=NAVY)
                    add_run(tp, '\t' + str(no), ea=EA_HEI, size=9.5, bold=True, color=BLUE)
                else:
                    set_para(tp, before=0, after=0, line=1.12, left_indent=0.6)
                    tp.paragraph_format.first_line_indent = Cm(-0.0)
                    add_run(tp, title, ea=EA_YAHEI, size=9.3, color=RGBColor(0x47, 0x55, 0x69))
                    add_run(tp, '\t' + str(no), ea=EA_YAHEI, size=8.8, bold=True, color=MUTED)
            continue

        if t == 'h1':
            p = doc.add_paragraph(style='Heading 1')
            set_para(p, before=0, after=10, line=1.22, keep_next=True, page_break=pending_break)
            pending_break = False
            p.paragraph_format.left_indent = Cm(0.22)
            add_run(p, b['text'], ea=EA_HEI, ascii_=EA_YAHEI, size=18, bold=True, color=NAVY)
            para_border(p, left=(28, '2563EB', 8), bottom=(4, 'E2E8F0', 6))
        elif t == 'h2':
            p = doc.add_paragraph(style='Heading 2')
            set_para(p, before=14, after=5, line=1.25, keep_next=True, page_break=pending_break)
            pending_break = False
            p.paragraph_format.left_indent = Cm(0.18)
            add_run(p, b['text'], ea=EA_HEI, ascii_=EA_YAHEI, size=14, bold=True, color=INK)
            para_border(p, left=(20, '7C3AED', 7))
        elif t == 'h3':
            p = doc.add_paragraph(style='Heading 3')
            set_para(p, before=10, after=4, line=1.25, keep_next=True, page_break=pending_break)
            pending_break = False
            add_run(p, b['text'], ea=EA_HEI, ascii_=EA_YAHEI, size=11.5, bold=True, color=DEEPBLUE)
        elif t == 'p':
            p = doc.add_paragraph()
            set_para(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=5, line=1.62,
                     first_indent=21, page_break=pending_break)
            pending_break = False
            add_run(p, b['text'], ea=EA_SONG, size=10.5, color=INK)
        elif t == 'lead':
            p = doc.add_paragraph()
            set_para(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=5, line=1.62, first_indent=21)
            add_run(p, b['lead'], ea=EA_HEI, ascii_=EA_YAHEI, size=10.5, bold=True, color=INDIGO)
            add_run(p, b['text'], ea=EA_SONG, size=10.5, color=INK)
        elif t == 'note':
            p = doc.add_paragraph()
            set_para(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=8, line=1.35)
            add_run(p, b['text'], ea=EA_YAHEI, size=8.5, color=MUTED)
        elif t == 'bullets':
            for item in b['items']:
                p = doc.add_paragraph()
                set_para(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=1, after=3, line=1.55)
                p.paragraph_format.left_indent = Cm(0.62)
                p.paragraph_format.first_line_indent = Cm(-0.45)
                add_run(p, '•  ', ea=EA_HEI, ascii_=EA_YAHEI, size=10.5, bold=True, color=BLUE)
                add_run(p, item, ea=EA_SONG, size=10.5, color=INK)
        elif t == 'cards':
            add_cards_block(b)
        elif t == 'table':
            add_table_block(b)
        elif t == 'code':
            add_code_block(b)
        elif t == 'img':
            add_img_block(b)
        elif t == 'end':
            p = doc.add_paragraph()
            set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=22, after=0, line=1.2)
            add_run(p, '—— 报告正文结束 ——', ea=EA_HEI, size=9.5, bold=True, color=GREY)

    # ---- 文档属性
    cp_ = doc.core_properties
    cp_.title = '学生成绩管理系统 · JAVA EE 框架技术大作业报告'
    cp_.author = '梁奕琦（组长）、林声鹏、茹日燊、王灏然、吴嘉乐'
    cp_.subject = 'JAVA EE 框架技术课程大作业报告（Spring Boot 3 + MyBatis + MySQL 8 + Redis）'
    cp_.keywords = 'Spring Boot; MyBatis; MySQL; Redis; Thymeleaf; 学生成绩管理系统'
    cp_.comments = '桂林电子科技大学 计算机与信息安全学院 · 2400320321 梁奕琦'

    doc.save(out_path)
    return out_path


if __name__ == '__main__':
    out = os.path.join(BUILD, C.DOC_NAME + '.docx')
    pages, entries = {}, []
    print('请通过 build_all.py 生成（需要 PDF 页码映射）')
