# -*- coding: utf-8 -*-
"""
《JAVA EE 框架技术》大作业报告生成器
输出：2400320321-梁奕琦-JavaEE框架技术大作业报告.docx
依赖：python-docx 1.2.0（专用解释器）
图表/截图来自真实运行系统与 matplotlib 生成资产。
"""
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.section import WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHART = os.path.join(ROOT, '大作业报告', '图表')
SHOT = os.path.join(ROOT, '大作业报告', '截图')
OUT = os.path.join(ROOT, '大作业报告', '2400320321-梁奕琦-JavaEE框架技术大作业报告.docx')

INDIGO = RGBColor(0x25, 0x63, 0xEB)
PURPLE = RGBColor(0x3B, 0x82, 0xF6)
INK = RGBColor(0x0B, 0x0C, 0x0E)
MUTED = RGBColor(0x6B, 0x72, 0x80)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

FONT_BODY = '宋体'
FONT_HEAD = '黑体'
FONT_SONG = '宋体'

doc = Document()

# ---------------- 全局样式 ----------------
def set_run_font(run, name=FONT_BODY, size=12, bold=False, color=None, mono=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts'); rpr.append(rfonts)
    rfonts.set(qn('w:eastAsia'), name)
    rfonts.set(qn('w:ascii'), 'Consolas' if mono else name)
    rfonts.set(qn('w:hAnsi'), 'Consolas' if mono else name)

normal = doc.styles['Normal']
normal.font.name = FONT_BODY
normal.font.size = Pt(12)
normal.element.rPr.rFonts.set(qn('w:eastAsia'), FONT_BODY)

for sec in doc.sections:
    sec.page_width = Cm(21.0); sec.page_height = Cm(29.7)
    sec.top_margin = Cm(2.5); sec.bottom_margin = Cm(2.5)
    sec.left_margin = Cm(2.6); sec.right_margin = Cm(2.6)
    sec.header_distance = Cm(1.4); sec.footer_distance = Cm(1.4)

# 页脚页码
def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    fldChar1 = OxmlElement('w:fldChar'); fldChar1.set(qn('w:fldCharType'), 'begin')
    instrText = OxmlElement('w:instrText'); instrText.set(qn('xml:space'), 'preserve'); instrText.text = ' PAGE '
    fldChar2 = OxmlElement('w:fldChar'); fldChar2.set(qn('w:fldCharType'), 'end')
    run._r.append(fldChar1); run._r.append(instrText); run._r.append(fldChar2)
    set_run_font(run, FONT_SONG, 9, color=MUTED)

for sec in doc.sections:
    add_page_number(sec.footer.paragraphs[0])
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_run_font(hp.add_run('JAVA EE 框架技术大作业 · 学生成绩管理系统'), FONT_SONG, 9, color=MUTED)

# ---------------- 工具函数 ----------------
def para(text='', size=12, bold=False, color=None, align=None, font=FONT_BODY,
         line=1.5, space_after=6, first_indent=False, keep=False):
    p = doc.add_paragraph()
    if align is not None: p.alignment = align
    pf = p.paragraph_format
    pf.line_spacing = line
    pf.space_after = Pt(space_after)
    if first_indent: pf.first_line_indent = Pt(size * 2)
    if keep: pf.keep_with_next = True
    if text:
        set_run_font(p.add_run(text), font, size, bold, color)
    return p

def h1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16); p.paragraph_format.space_after = Pt(10)
    p.paragraph_format.keep_with_next = True
    set_run_font(p.add_run(text), FONT_HEAD, 17, True, INDIGO)
    # 下划线条
    ppr = p._p.get_or_add_pPr()
    pbdr = OxmlElement('w:pBdr'); bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), '12')
    bottom.set(qn('w:space'), '4'); bottom.set(qn('w:color'), '4F46E5')
    pbdr.append(bottom); ppr.append(pbdr)
    return p

def h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12); p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    set_run_font(p.add_run(text), FONT_HEAD, 14, True, PURPLE)
    return p

def h3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8); p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    set_run_font(p.add_run(text), FONT_HEAD, 12.5, True, INK)
    return p

def bullet(text, size=11.5):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.line_spacing = 1.4; p.paragraph_format.space_after = Pt(3)
    set_run_font(p.add_run(text), FONT_BODY, size)
    return p

def shade(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), color)
    tcPr.append(shd)

def set_cell(cell, text, size=10.5, bold=False, color=None, align=None, font=FONT_BODY):
    cell.text = ''
    p = cell.paragraphs[0]
    if align is not None: p.alignment = align
    p.paragraph_format.line_spacing = 1.25
    set_run_font(p.add_run(str(text)), font, size, bold, color)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

def make_table(headers, rows, widths=None, header_fill='4F46E5', font_size=10):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0].cells
    for i, h in enumerate(headers):
        shade(hdr[i], header_fill)
        set_cell(hdr[i], h, font_size, True, WHITE, WD_ALIGN_PARAGRAPH.CENTER, FONT_HEAD)
    for r in rows:
        cells = t.add_row().cells
        for i, v in enumerate(r):
            set_cell(cells[i], v, font_size, False, INK,
                     WD_ALIGN_PARAGRAPH.CENTER if i == 0 else None)
    if widths:
        for row in t.rows:
            for i, w in enumerate(widths):
                row.cells[i].width = Cm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

def add_image(path, caption, width_cm=15):
    if not os.path.exists(path):
        para(f'[缺失图片: {os.path.basename(path)}]', color=RGBColor(0xDC,0x26,0x26))
        return
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6); p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(path, width=Cm(width_cm))
    cap = doc.add_paragraph(); cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(10)
    set_run_font(cap.add_run(caption), FONT_SONG, 9.5, False, MUTED)

def code_block(code, caption=''):
    """关键代码：1×1 表格承载，等宽小字号，允许 ... 省略，不超过一页"""
    if caption:
        p = para(caption, 9.5, False, MUTED, font=FONT_SONG, space_after=2)
    t = doc.add_table(rows=1, cols=1)
    t.style = 'Table Grid'
    cell = t.rows[0].cells[0]
    shade(cell, 'F7F7F8')
    cell.text = ''
    lines = code.strip('\n').split('\n')
    for i, line in enumerate(lines):
        p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
        p.paragraph_format.line_spacing = 1.05
        p.paragraph_format.space_after = Pt(0)
        set_run_font(p.add_run(line), 'Consolas', 8.5, False, INK, mono=True)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

def page_break():
    p = doc.add_paragraph(); p.add_run().add_break(WD_BREAK.PAGE)

# =====================================================================
# 封面
# =====================================================================
for _ in range(3): para('', space_after=0)
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_run_font(p.add_run('JAVA EE 框架技术'), FONT_HEAD, 20, True, MUTED)
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(10)
set_run_font(p.add_run('大 作 业 报 告'), FONT_HEAD, 32, True, INDIGO)
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(6)
set_run_font(p.add_run('学生成绩管理系统'), FONT_HEAD, 22, True, INK)
for _ in range(2): para('', space_after=0)

cover = [
    ('课程名称', 'JAVA EE 框架技术'),
    ('设计题目', '学生成绩管理系统（Spring Boot 3 + MyBatis + MySQL 8 + Redis）'),
    ('小组组长', '梁奕琦（2400320321）'),
    ('小组成员', '梁奕琦、林声鹏、茹日燊、王灏然、吴嘉乐'),
    ('提交日期', '2026 年 12 月 15 日'),
]
t = doc.add_table(rows=0, cols=2); t.alignment = WD_TABLE_ALIGNMENT.CENTER
for k, v in cover:
    cells = t.add_row().cells
    set_cell(cells[0], k, 12, True, WHITE, WD_ALIGN_PARAGRAPH.CENTER, FONT_HEAD)
    shade(cells[0], '4F46E5')
    set_cell(cells[1], v, 12, False, INK)
    cells[0].width = Cm(3.5); cells[1].width = Cm(11)
for _ in range(4): para('', space_after=0)
para('桂林电子科技大学 · 计算机与信息安全学院', 12, False, MUTED, WD_ALIGN_PARAGRAPH.CENTER)
page_break()

# =====================================================================
# 目录
# =====================================================================
h1('目  录')
toc_items = [
    '小组分工表', '版本管理记录', '系统运行总览',
    '① 项目背景与需求', '② 概要设计', '③ 详细设计',
    '④ 系统实现', '⑤ 运行与测试', '⑥ 总结',
    '附件：AI 使用声明与协作留痕',
]
for _it in toc_items:
    _p = doc.add_paragraph()
    _p.paragraph_format.line_spacing = 1.7
    _p.paragraph_format.space_after = Pt(3)
    set_run_font(_p.add_run(_it), FONT_BODY, 11.5, False, INK)
para('（目录页码可在 Word / WPS 中更新域后自动生成）', 9, False, MUTED, font=FONT_SONG)
page_break()

# =====================================================================
# 分工表
# =====================================================================
h1('小组分工表')
para('本组共 5 人，每人独立负责一个业务模块，从表设计、接口实现到联调独立完成；组长同时承担数据库总体设计与报告统稿。', 11.5)
make_table(
    ['姓名', '学号', '角色', '主责模块', '兼任工作'],
    [
        ['梁奕琦', '2400320321', '组长', '学生管理', '数据库总设计、进度管理、报告统稿'],
        ['林声鹏', '2400320322', '组员', '教师管理', '登录与权限（令牌、拦截器、角色判断）、报告撰写'],
        ['茹日燊', '2400320323', '组员', '课程管理', '统一响应体、全局异常、分页封装'],
        ['王灏然', '2400320325', '组员', '班级管理', '联调、接口集合、README'],
        ['吴嘉乐', '2400320327', '组员', '成绩管理', '测试用例、AI 协作日志汇总、报告校对'],
    ],
    widths=[2.4, 2.9, 1.6, 2.8, 6.0], font_size=9.5)

# =====================================================================
# 版本管理记录（按仓库实际 git log 导出，不虚构）
# =====================================================================
h1('版本管理记录')
para('以下记录由仓库 git log 原样导出，提交账号 Xmy-Free 对应组长梁奕琦（邮箱 1459576494@qq.com）。本系统由组长统一维护主线仓库，各成员贡献按上表分工体现在对应模块代码与联调成果中。', 11.5)
make_table(
    ['提交哈希', '提交人', '日期', '提交信息'],
    [
        ['42e16de', 'Xmy-Free', '2026-12-15', 'docs(report): 补充 README/E2E 脚本与大作业报告及图表截图资产'],
        ['a821e3f', 'Xmy-Free', '2026-12-15', 'test(crud): 新增 5 模块全量 CRUD 测试并加头像容错'],
        ['1e39962', 'Xmy-Free', '2026-12-15', 'fix(score): 成绩改删同步选课与已选人数并统一错误码'],
        ['f64c846', 'Xmy-Free', '2026-12-15', 'feat(cache): 课程详情切换为 Redis 缓存并支持故障降级'],
        ['eb61a8d', 'Xmy-Free', '2026-12-14', 'docs(login): 更新登录页成绩功能文案'],
        ['5cc4ac5', 'Xmy-Free', '2026-12-14', 'test(score): 移除成绩统计页面与接口相关测试用例'],
        ['9aa34b1', 'Xmy-Free', '2026-12-14', 'feat(nav): 成绩列表并入教务管理并移除成绩统计入口'],
        ['9ddc713', 'Xmy-Free', '2026-12-14', 'chore(score): 删除成绩统计实体类与页面模板'],
        ['13d4af2', 'Xmy-Free', '2026-12-14', 'refactor(score): 移除成绩统计服务方法与 Mapper 聚合查询'],
        ['457e6b3', 'Xmy-Free', '2026-12-14', 'refactor(score): 移除成绩统计页面路由与统计接口'],
        ['c2d4e41', 'Xmy-Free', '2026-12-14', 'fix(student): 移除删除学生前阻止操作选课关联校验'],
        ['b2b1104', 'Xmy-Free', '2026-12-14', 'fix(student): 在事务中级联删除学生成绩、选课、考勤与请假记录'],
        ['233a206', 'Xmy-Free', '2026-12-14', 'fix(student): 新增删除学生级联清理关联数据的 Mapper 语句'],
        ['374c6f9', 'Xmy-Free', '2026-12-14', 'chore: 初始化学生成绩管理系统 Spring Boot 项目'],
    ],
    widths=[2.6, 2.6, 2.6, 8.0], font_size=8.5)
para('说明：本次交付在既有基线上完成“全模块 CRUD 加固 + Redis 缓存 + 页面视觉升级 + 全量自动化测试 + 报告产出”，相关新增与修改文件已纳入工作区；上表严格按仓库当前 git log 导出，未虚构任何提交。', 10.5, False, MUTED)

# =====================================================================
# 系统运行总览（截图置于正文前部）
# =====================================================================
h1('系统运行总览')
para('以下截图均来自本地 8081 端口真实运行的系统（QQ 浏览器 1440px 视口），每张注明模块与功能。', 11.5)
add_image(os.path.join(SHOT, '1-登录页.png'), '图 A-1  登录页：深色品牌区 + 玻璃质感表单卡，支持管理员/教师/学生三角色与图形验证码', 15.5)
add_image(os.path.join(SHOT, '1-工作台.png'), '图 A-2  工作台：KPI 指标卡、班级人数柱状图、成绩概览、课程均分排行榜与最近加入学生', 15.5)
add_image(os.path.join(SHOT, '1-学生管理.png'), '图 A-3  学生管理：列表、姓名/班级筛选、新增/编辑抽屉与删除操作', 15.5)
add_image(os.path.join(SHOT, '1-成绩列表.png'), '图 A-4  成绩列表：关联展示学生姓名与课程名称，支持按学生/课程筛选', 15.5)
add_image(os.path.join(SHOT, '1-移动端学生管理.png'), '图 A-5  移动端（390px）学生管理：响应式布局，无横向溢出', 8.5)
add_image(os.path.join(SHOT, 'Redis缓存key证据.png'), '图 A-6  Redis 缓存实证：sm:cache:courseDetail::{id} 键、TTL≈600s、JSON 值含教师关联字段', 15)

page_break()

# =====================================================================
# ① 项目背景与需求
# =====================================================================
h1('① 项目背景与需求')
h2('1.1 选题理由')
para('教务管理是高校日常运作中数据结构清晰、业务规则典型的一类信息管理场景：以五个并列的主数据模块为核心，天然包含增删改查、角色权限、跨模块关联与事务一致性等软件工程要素，非常适合作为 JAVA EE 框架技术的综合训练题目。本组选择“学生成绩管理系统”，希望在真实项目中实践 Spring Boot 分层架构、MyBatis 手写关联查询、声明式事务、后端权限控制与 Redis 缓存等课堂重点，并完整走通需求分析、设计、实现、测试到交付的全过程。', 11.5, first_indent=True)
h2('1.2 使用对象')
bullet('管理员：维护学生、教师、班级、课程、成绩全部主数据，拥有全部写权限与删除权限。')
bullet('教师：查询学生/班级/教师/课程信息，录入与修改成绩，但不能删除数据。')
bullet('学生：查询课程与本人成绩，不能进行任何写操作，也不能查看他人成绩。')
h2('1.3 模块划分')
para('系统划分为五个并列业务模块与一个公共支撑层。五个模块分别为学生管理、教师管理、班级管理、课程管理、成绩管理，每人独立负责一个；公共支撑层包括登录认证、角色权限、统一响应、全局异常、分页封装与缓存，由组员兼任完成。模块之间通过明确的外键/关联字段形成依赖：学生→班级、教师→班级、课程→教师、成绩→学生与课程。', 11.5, first_indent=True)
add_image(os.path.join(CHART, '02-功能模块图.png'), '图 1  系统功能模块图', 15)
h2('1.4 需求清单')
make_table(
    ['编号', '需求描述', '类型'],
    [
        ['R01', '管理员/教师/学生三类角色登录，未登录访问业务接口返回 401，越权返回 403', '功能'],
        ['R02', '学生模块支持分页、姓名/班级筛选、详情、新增、修改、级联删除', '功能'],
        ['R03', '教师模块支持分页、筛选、详情、新增、修改；有授课课程时删除返回 409，force=true 级联删除', '功能'],
        ['R04', '班级模块支持分页（含人数）、详情、新增、修改；重名 409、有学生/教师时删除 409、班级合并且事务迁移', '功能'],
        ['R05', '课程模块支持分页（含教师姓名）、详情、新增、修改、删除；教师不存在 400、重名 409、最大人数校验 409', '功能'],
        ['R06', '成绩模块支持分页（含学生与课程名）、详情、新增、修改、删除；重复录入 409，录入后同步选课与已选人数', '功能'],
        ['R07', '所有接口统一响应结构，业务异常与参数校验异常分别处理，状态码 200/201/204/400/401/403/404/409/500', '非功能'],
        ['R08', '课程详情读多写少接口使用 Redis 缓存，10 分钟过期，修改后失效，Redis 故障时降级查库', '非功能'],
        ['R09', '1440/1024/390 三档宽度布局正常，动效支持 prefers-reduced-motion 降级', '非功能'],
    ],
    widths=[1.6, 11.4, 2.0], font_size=9)

# =====================================================================
# ② 概要设计
# =====================================================================
h1('② 概要设计')
h2('2.1 分层架构')
para('系统采用经典四层架构：表现层（Thymeleaf 页面）、控制层（Controller）、业务层（Service）、数据层（Mapper/DAO），底层为 MySQL 与 Redis 存储。Controller 不直接调用 Mapper，全部经 Service 编排；事务边界设在 Service 层；统一响应 ApiResponse、全局异常 GlobalExceptionHandler、@RequireRole 权限拦截、Spring Cache 作为横切关注点贯穿各层。', 11.5, first_indent=True)
add_image(os.path.join(CHART, '01-分层架构图.png'), '图 2  系统分层架构图', 15)

h2('2.2 数据模型（ER 图与实体类图）')
para('系统包含 5 张主表：s_student（学生）、s_teacher（教师）、s_clazz（班级）、s_course（课程）、s_score（成绩），并以 s_selected_course 记录选课关系。各表通过明确外键关联，无外键孤儿数据。', 11.5, first_indent=True)
add_image(os.path.join(CHART, '04-ER图.png'), '图 3  系统 ER 图', 15)
add_image(os.path.join(CHART, '05-实体类图.png'), '图 4  核心实体类图（含模块间关联）', 15)

h2('2.3 权限设计')
para('系统区分管理员（1）、教师（3）、学生（2）三种角色，权限判断全部落在后端接口的 @RequireRole 注解与拦截器上。下图为角色—模块权限矩阵：', 11.5, first_indent=True)
add_image(os.path.join(CHART, '08-权限矩阵图.png'), '图 5  角色—模块权限矩阵', 15)

page_break()
# =====================================================================
# ③ 详细设计
# =====================================================================
h1('③ 详细设计')
h2('3.1 统一响应与异常约定')
para('所有 REST 接口统一返回 ApiResponse 结构：{ code, message, data, timestamp }。成功响应 code 为 200/201；删除成功返回 HTTP 204 且无响应体；失败响应由 GlobalExceptionHandler 统一包装，BusinessException（业务异常）与 MethodArgumentNotValidException（JSR-303 参数校验异常）分别处理，保证失败结构一致。状态码约定：200 查询/修改成功，201 新增成功，204 删除成功（无体），400 参数错误，401 未登录，403 无权限，404 资源不存在，409 业务冲突，500 服务器错误。', 11.5, first_indent=True)
code_block('''public class ApiResponse<T> {
    private int code;            // 200/201/400/401/403/404/409/500
    private String message;
    private T data;
    private Instant timestamp = Instant.now();
    public static <T> ApiResponse<T> success(T data) { ... }
    public static <T> ApiResponse<T> fail(ErrorCode e, String msg) { ... }
}
// 全局异常处理：业务异常与参数异常分别映射
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(BusinessException.class)   // → 对应业务状态码
    @ExceptionHandler(MethodArgumentNotValidException.class) // → 400
    ...
}''', '关键代码 ① 统一响应体与全局异常处理（ControllerAdvice）')

h2('3.2 五模块接口说明')
para('每个模块提供不少于 5 个接口，路径采用名词复数，方法语义正确；入参使用 DTO + JSR-303 注解，含 2 条以上业务校验。以下汇总五模块的路径、方法、参数、返回与错误码。', 11.5, first_indent=True)

h3('3.2.1 学生模块（/api/students）')
make_table(['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/students', 'page,size,name,clazzId', '200 分页列表(带班级名)', '401'],
        ['GET', '/api/students/{id}', 'id', '200 学生详情', '401/404'],
        ['POST', '/api/students', 'DTO(username,password,clazzId,sex,mobile,qq)', '201 新学生', '400/401/409'],
        ['PUT', '/api/students/{id}', 'id + DTO', '200 修改后学生', '400/401/404'],
        ['DELETE', '/api/students/{id}', 'id', '204 无响应体', '401/403/404'],
    ], widths=[1.5, 3.6, 5.2, 3.3, 2.2], font_size=8.5)
para('业务校验：班级必须存在（400）；学号由班级+时间戳生成且唯一（409）；性别限定男/女、手机号正则校验（400）。删除在事务中级联清理成绩与选课。', 10.5, False, MUTED)

h3('3.2.2 教师模块（/api/teachers）')
make_table(['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/teachers', 'page,size,name,clazzId', '200 分页列表(带班级名)', '401'],
        ['GET', '/api/teachers/{id}', 'id', '200 教师详情', '401/404'],
        ['POST', '/api/teachers', 'DTO(username,password,clazzId,sex)', '201 新教师', '400/401/409'],
        ['PUT', '/api/teachers/{id}', 'id + DTO', '200 修改后教师', '400/401/404'],
        ['DELETE', '/api/teachers/{id}', 'id, force', '204 无响应体', '401/403/404/409'],
    ], widths=[1.5, 3.6, 5.2, 3.3, 2.2], font_size=8.5)
para('业务校验：所属班级必须存在（400）；工号唯一（409）；存在授课课程时删除返回 409，force=true 时在事务中级联删除课程、选课、成绩与教师。', 10.5, False, MUTED)

h3('3.2.3 班级模块（/api/classes）')
make_table(['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/classes', 'page,size,name', '200 分页列表(带人数)', '401'],
        ['GET', '/api/classes/{id}', 'id', '200 班级详情', '401/404'],
        ['POST', '/api/classes', 'DTO(name,info,headTeacherId)', '201 新班级', '400/401/409'],
        ['PUT', '/api/classes/{id}', 'id + DTO', '200 修改后班级', '400/401/404/409'],
        ['DELETE', '/api/classes/{id}', 'id', '204 无响应体', '401/403/404/409'],
        ['POST', '/api/classes/{id}/merge', 'id, targetId', '204 无响应体', '400/401/403/404'],
    ], widths=[1.5, 3.6, 5.2, 3.3, 2.2], font_size=8.5)
para('业务校验：班级名称唯一（409）；班主任存在（400）；有学生或教师时禁止删除（409）；合并在一个事务内迁移学生与教师后删除源班级。', 10.5, False, MUTED)

h3('3.2.4 课程模块（/api/courses）')
make_table(['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/courses', 'page,size,name,teacherId', '200 分页列表(带教师姓名)', '401'],
        ['GET', '/api/courses/{id}', 'id', '200 课程详情(缓存)', '401/404'],
        ['POST', '/api/courses', 'DTO(name,teacherId,maxNum,...)', '201 新课程', '400/401/409'],
        ['PUT', '/api/courses/{id}', 'id + DTO', '200 修改后课程', '400/401/404/409'],
        ['DELETE', '/api/courses/{id}', 'id', '204 无响应体', '401/403/404'],
    ], widths=[1.5, 3.6, 5.2, 3.3, 2.2], font_size=8.5)
para('业务校验：授课教师必须存在（400）；课程名称唯一（409）；最大人数不得小于已选人数（409）。详情接口使用 Redis 缓存，修改/删除时精准失效。', 10.5, False, MUTED)

h3('3.2.5 成绩模块（/api/scores）')
make_table(['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/scores', 'page,size,studentId,courseId', '200 分页列表(带学生/课程名)', '401'],
        ['GET', '/api/scores/{id}', 'id', '200 成绩详情', '401/403/404'],
        ['POST', '/api/scores', 'DTO(studentId,courseId,score,remark)', '201 新成绩', '400/401/409'],
        ['PUT', '/api/scores/{id}', 'id + DTO', '200 修改后成绩', '400/401/404/409'],
        ['DELETE', '/api/scores/{id}', 'id', '204 无响应体', '401/403/404'],
    ], widths=[1.5, 3.6, 5.2, 3.3, 2.2], font_size=8.5)
para('业务校验：学生与课程必须存在（400）；同一学生同一课程不可重复录入（409）；录入时在事务中补选课、刷新已选人数并写入成绩，修改/删除时同步选课关系。学生角色仅能查询本人成绩。', 10.5, False, MUTED)

h2('3.3 业务流程与顺序图')
para('复杂业务（成绩录入、班级合并）涉及多表写入与一致性约束，采用顺序图描述对象间交互与事务边界。', 11.5, first_indent=True)
add_image(os.path.join(CHART, '06-成绩录入顺序图.png'), '图 6  成绩录入顺序图（校验 → 补选课 → 刷新人数 → 写成绩，同一事务）', 15)
add_image(os.path.join(CHART, '07-班级合并顺序图.png'), '图 7  班级合并顺序图（事务内迁移学生与教师后删除源班级）', 15)

h2('3.4 事务边界与回滚场景')
para('所有跨表写操作的事务均放在 Service 层，以 @Transactional 声明，保证原子性。可演示的回滚场景包括：①成绩录入失败（如重复录入 409）时，补选课与刷新人数的写操作整体回滚，不残留选课记录；②班级合并失败时，已迁移的学生/教师回到原班级，源班级不被删除。集成测试 FullCrudTests 对这两类场景均做了断言验证。', 11.5, first_indent=True)

# =====================================================================
# ④ 系统实现
# =====================================================================
page_break()
h1('④ 系统实现')
para('本章对系统中的关键技术点各举一处关键代码（1×1 表格承载，等宽小字号，允许 “...” 省略，每处不超过一页），并附页面截图说明。', 11.5, first_indent=True)

h2('4.1 IoC / DI（构造器注入）')
para('Service 与 Controller 全部采用构造器注入，容器自动装配依赖，避免硬编码 new 对象，便于测试与替换。', 11)
code_block('''@Service
public class CourseApiServiceImpl implements CourseApiService {
    private final CourseApiMapper courseApiMapper;
    // 构造器注入：由 Spring 容器装配 Mapper 实现
    public CourseApiServiceImpl(CourseApiMapper courseApiMapper) {
        this.courseApiMapper = courseApiMapper;
    }
    ...
}''', '关键代码 ② 构造器注入（IoC/DI）')

h2('4.2 AOP（声明式事务与缓存）')
para('通过 @Transactional 与 @Cacheable/@CacheEvict 注解，以 AOP 方式在方法调用前后织入事务与缓存逻辑，业务代码无需感知基础设施细节。', 11)
code_block('''@Override
@Transactional
@CacheEvict(cacheNames = "courseDetail", key = "#id")
public void delete(Integer id) {
    if (courseApiMapper.findById(id) == null) {
        throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
    }
    courseApiMapper.deleteScoresByCourseId(id);        // 删成绩
    courseApiMapper.deleteSelectedCoursesByCourseId(id); // 删选课
    courseApiMapper.deleteCourseById(id);               // 删课程（同一事务）
}

@Override
@Cacheable(cacheNames = "courseDetail", key = "#id")
public CourseVO detail(Integer id) { ... }''', '关键代码 ③ 声明式事务与缓存注解（AOP）')

h2('4.3 Spring MVC（REST 接口与权限）')
code_block('''@RestController
@RequestMapping("/api/courses")
public class CourseApiController {
    @GetMapping("/{id}")
    @RequireRole({"1","2","3"})         // 后端权限判断，越权 403
    public ApiResponse<CourseVO> detail(@PathVariable Integer id) {
        return ApiResponse.success(courseApiService.detail(id));
    }
    @DeleteMapping("/{id}")
    @RequireRole({"1"})                  // 仅管理员可删
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        courseApiService.delete(id);
        return ResponseEntity.noContent().build();  // 204 无响应体
    }
}''', '关键代码 ④ Spring MVC 接口与 @RequireRole 权限')

h2('4.4 MyBatis 手写 XML 关联查询')
para('每个模块至少保留 1 个手写 XML 关联查询，列表带出关联模块字段并支持筛选。以下为成绩列表关联学生与课程名称的查询：', 11)
code_block('''<sql id="ScoreColumns">
    sc.id, sc.student_id AS studentId, st.username AS studentName,
    sc.course_id AS courseId, c.name AS courseName, sc.score, sc.remark
</sql>
<select id="queryPage" resultType="...ScoreVO">
    SELECT <include refid="ScoreColumns"/>
    FROM s_score sc
    INNER JOIN s_student st ON sc.student_id = st.id
    INNER JOIN s_course  c  ON sc.course_id  = c.id
    <where>
        <if test="studentId != null"> AND sc.student_id = #{studentId} </if>
        <if test="courseId != null"> AND sc.course_id  = #{courseId}  </if>
    </where>
    ORDER BY sc.id DESC LIMIT #{offset}, #{size}
</select>''', '关键代码 ⑤ 成绩列表手写关联查询（ScoreApiMapper.xml）')

h2('4.5 Redis 缓存与故障降级')
code_block('''@Bean
public RedisCacheManager redisCacheManager(RedisConnectionFactory factory) {
    RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
        .entryTtl(Duration.ofMinutes(10))                 // 10 分钟
        .disableCachingNullValues()                        // 禁止缓存 null
        .serializeKeysWith(...new StringRedisSerializer())
        .serializeValuesWith(...new GenericJackson2JsonRedisSerializer())
        .computePrefixWith(name -> "sm:cache:" + name + "::"); // 统一前缀
    return RedisCacheManager.builder(factory).cacheDefaults(config).build();
}
// 降级：Redis 不可用时记录告警并放行，直接查库
@Override public CacheErrorHandler errorHandler() {
    return new CacheErrorHandler() {
        public void handleCacheGetError(RuntimeException e, Cache c, Object k) {
            log.warn("[缓存降级] 直接访问数据库 cache={} key={}", c.getName(), k);
        } ...
    };
}''', '关键代码 ⑥ Redis 缓存配置与 CacheErrorHandler 降级（RedisCacheConfig.java）')

h2('4.6 页面实现效果')
para('前端沿用统一的 shell 布局与设计令牌，五模块页面视觉风格一致；下面补充学生管理的新增抽屉与移动端适配效果。', 11)
add_image(os.path.join(SHOT, '1-学生管理.png'), '图 8  学生管理页面：列表、筛选、行内编辑/删除与新增入口', 15)
