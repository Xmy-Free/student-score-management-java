# -*- coding: utf-8 -*-
"""一键构建：重新生成插图所需的构建产物 → PDF（封面+正文合并）→ DOCX → 复制到交付物/。"""
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import report_content as C
import htmlpdf as H
import docxout as D


def main():
    pdf_tmp, pages, entries = H.build_pdfs()
    docx_tmp = os.path.join(C.BUILD, C.DOC_NAME + '.docx')
    import fitz
    total_pages = fitz.open(os.path.join(C.BUILD, 'body.pdf')).page_count
    D.build_docx(pages, entries, docx_tmp, total_pages)
    print('DOCX:', docx_tmp)

    os.makedirs(C.OUT_DIR, exist_ok=True)
    pdf_out = os.path.join(C.OUT_DIR, C.DOC_NAME + '.pdf')
    docx_out = os.path.join(C.OUT_DIR, C.DOC_NAME + '.docx')
    bk = os.path.join(C.BUILD, 'backup_old')
    os.makedirs(bk, exist_ok=True)
    for f in (pdf_out, docx_out):
        if os.path.exists(f) and not os.path.exists(os.path.join(bk, os.path.basename(f))):
            shutil.copyfile(f, os.path.join(bk, os.path.basename(f)))
    shutil.copyfile(pdf_tmp, pdf_out)
    shutil.copyfile(docx_tmp, docx_out)
    print('交付 PDF :', pdf_out, round(os.path.getsize(pdf_out) / 1024 / 1024, 2), 'MB')
    print('交付 DOCX:', docx_out, round(os.path.getsize(docx_out) / 1024 / 1024, 2), 'MB')
    print('目录条目:', len(entries), '| 图表定位:', len(pages))


if __name__ == '__main__':
    main()
