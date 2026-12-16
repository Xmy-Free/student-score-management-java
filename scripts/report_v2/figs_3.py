# -*- coding: utf-8 -*-
"""图 2-6 ER 图 / 图 2-7 实体类图（SVG 精确连线）"""
from fig_common import head, note, page, render_many
from figs_1 import IC, icon


def svg_lines(paths, h=715):
    parts = [f'<svg class="lines" width="1232" height="{h}" viewBox="0 0 1232 {h}" fill="none">']
    for d in paths:
        parts.append(f'<path d="{d}" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')
    parts.append('</svg>')
    return ''.join(parts)


def endpoint(x, y, color):
    return f'<span class="ep" style="left:{x}px;top:{y}px;--c:{color}"></span>'


# =====================================================================
# 图 2-6 系统 E-R 图
# =====================================================================
def fig_er():
    ents = [
        ('s_clazz', '班级', '#2563EB', 0, 0, [
            ('PK', 'id', 'int'), ('UQ', 'name', 'varchar(32)'), ('', 'info', 'varchar(128)'), ('FK', 'head_teacher_id', 'int')]),
        ('s_teacher', '教师', '#7C3AED', 902, 0, [
            ('PK', 'id', 'int'), ('UQ', 'sn', 'varchar(32)'), ('', 'username', 'varchar(32)'), ('', 'password', 'varchar(32)'),
            ('FK', 'clazz_id', 'int'), ('', 'sex', 'char(1)'), ('', 'mobile', 'varchar(16)'), ('', 'qq', 'varchar(16)'), ('', 'photo', 'varchar(255)')]),
        ('s_student', '学生', '#0D9488', 0, 462, [
            ('PK', 'id', 'int'), ('UQ', 'sn', 'varchar(32)'), ('', 'username', 'varchar(32)'), ('', 'password', 'varchar(32)'),
            ('FK', 'clazz_id', 'int'), ('', 'sex', 'char(1)'), ('', 'mobile', 'varchar(16)'), ('', 'qq', 'varchar(16)'), ('', 'photo', 'varchar(255)')]),
        ('s_course', '课程', '#D97706', 902, 462, [
            ('PK', 'id', 'int'), ('UQ', 'name', 'varchar(32)'), ('FK', 'teacher_id', 'int'), ('', 'course_date', 'varchar(32)'),
            ('', 'selected_num', 'int'), ('', 'max_num', 'int'), ('', 'info', 'varchar(255)')]),
        ('s_score', '成绩', '#E11D48', 451, 230, [
            ('PK', 'id', 'int'), ('FK', 'student_id', 'int'), ('FK', 'course_id', 'int'), ('', 'score', 'double'), ('', 'remark', 'varchar(255)')]),
        ('s_selected_course', '选课关系', '#475569', 451, 560, [
            ('PK', 'id', 'int'), ('FK', 'student_id', 'int'), ('FK', 'course_id', 'int')]),
    ]
    cards = ''
    for code, zh, c, left, top, fields in ents:
        rows = ''
        for b, fn, ft in fields:
            badge = f'<span class="bdg b{b}">{b}</span>' if b else '<span class="bdg none"></span>'
            rows += f'<div class="er"><span class="ern">{fn}</span><span class="ert">{ft}</span>{badge}</div>'
        cards += f'''<div class="ent" style="--c:{c};left:{left}px;top:{top}px">
          <div class="eh"><div class="ehi">{icon('db', 16, '#fff')}</div><span class="ec mono">{code}</span><span class="ezh">{zh}</span></div>
          <div class="eb">{rows}</div></div>'''
    paths = [
        'M330 62 H902',                       # clazz - teacher 班主任
        'M330 88 H902',                       # clazz - teacher 归属
        'M165 160 V462',                      # clazz - student
        'M1067 290 V462',                     # teacher - course
        'M330 570 H390 V323 H451',            # student - score
        'M902 570 H842 V323 H781',           # course - score
        'M330 650 H451',                      # student - selected
        'M902 650 H781',                      # course - selected
    ]
    labels = '''
      <span class="el" style="left:616px;top:62px">班主任　<b>1 : 1</b>　head_teacher_id</span>
      <span class="el" style="left:616px;top:88px">归属　<b>1 : N</b>　clazz_id</span>
      <span class="el" style="left:186px;top:312px">归属　<b>1 : N</b></span>
      <span class="el" style="left:1086px;top:378px">授课　<b>1 : N</b></span>
      <span class="el" style="left:338px;top:548px">取得　<b>1 : N</b></span>
      <span class="el" style="left:896px;top:548px;transform:translate(-100%,-50%)">对应　<b>1 : N</b></span>
      <span class="el" style="left:390px;top:636px;transform:translate(-50%,-50%)">选课</span>
      <span class="el" style="left:842px;top:636px;transform:translate(-50%,-50%)">选课</span>
    '''
    pts = ''.join([
        endpoint(330, 62, '#2563EB'), endpoint(902, 62, '#7C3AED'),
        endpoint(330, 88, '#2563EB'), endpoint(902, 88, '#7C3AED'),
        endpoint(165, 160, '#2563EB'), endpoint(165, 462, '#0D9488'),
        endpoint(1067, 290, '#7C3AED'), endpoint(1067, 462, '#D97706'),
        endpoint(451, 323, '#E11D48'), endpoint(330, 570, '#0D9488'),
        endpoint(781, 323, '#E11D48'), endpoint(902, 570, '#D97706'),
        endpoint(451, 650, '#475569'), endpoint(330, 650, '#0D9488'),
        endpoint(781, 650, '#475569'), endpoint(902, 650, '#D97706'),
    ])
    css = r'''
.erwrap{position:relative;width:1232px;height:715px}
.lines{position:absolute;left:0;top:0;z-index:1}
.ent{position:absolute;width:330px;background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;overflow:hidden;
 box-shadow:0 10px 24px rgba(15,23,42,.09);z-index:2}
.eh{height:48px;display:flex;align-items:center;gap:8px;padding:0 12px;background:linear-gradient(120deg,var(--c),color-mix(in srgb,var(--c) 72%,#0B1220));color:#fff}
.ehi{width:26px;height:26px;border-radius:7px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;flex:none}
.ec{font-size:15.5px;font-weight:800;letter-spacing:.1px}
.ezh{font-size:13px;font-weight:700;color:rgba(255,255,255,.82);margin-left:auto;background:rgba(255,255,255,.14);border-radius:999px;padding:2px 9px}
.eb{padding:6px 0 6px}
.er{height:26px;display:flex;align-items:center;padding:0 11px 0 12px;border-bottom:1px dashed #F1F5F9;position:relative}
.er:last-child{border-bottom:none}
.ern{font-family:"Cascadia Code","Consolas",monospace;font-size:12.8px;font-weight:600;color:#1E293B;letter-spacing:-.1px}
.ert{font-family:"Cascadia Code","Consolas",monospace;font-size:10.8px;color:#94A3B8;margin-left:auto;margin-right:38px}
.bdg{position:absolute;right:9px;top:50%;transform:translateY(-50%);font-size:9px;font-weight:800;border-radius:4px;padding:1px 4px;letter-spacing:.2px;width:29px;text-align:center}
.bPK{color:#1D4ED8;background:#DBEAFE}
.bFK{color:#B45309;background:#FEF3C7}
.bUQ{color:#6D28D9;background:#EDE9FE}
.el{position:absolute;z-index:3;transform:translate(-50%,-50%);background:#fff;border:1.5px solid #E2E8F0;border-radius:999px;padding:2px 10px;font-size:12.2px;font-weight:700;color:#475569;white-space:nowrap;box-shadow:0 3px 8px rgba(15,23,42,.06)}
.el b{color:#1D4ED8;font-weight:800}
.ep{position:absolute;z-index:3;width:9px;height:9px;border-radius:50%;background:#fff;border:2.5px solid var(--c);transform:translate(-50%,-50%)}
.legend{display:flex;align-items:center;gap:16px;margin-top:10px;font-size:12.6px;color:#64748B}
.lg{display:flex;align-items:center;gap:4px;font-weight:700;color:#475569}
.lg i{font-style:normal;font-size:9px;font-weight:800;border-radius:4px;padding:1px 5px}
.lgnote{margin-left:auto;color:#64748B}
'''
    body = head('DATA MODEL · 数据模型', '系统 E-R 图（实体—联系模型）',
                '核心 5 张主表 + 选课关系表通过外键关联：学生归属班级、教师归属班级并担任班主任、课程由教师授课、成绩关联学生与课程',
                ['<span class="tag">5 主表 + 选课表</span>', '<span class="tag v">InnoDB · utf8</span>']) + f'''
      <div class="erwrap">{svg_lines(paths)}{pts}{cards}{labels}</div>
      <div class="legend">
        <span class="lg"><i class="bPK" style="background:#DBEAFE;color:#1D4ED8">PK</i>主键</span>
        <span class="lg"><i style="background:#FEF3C7;color:#B45309">FK</i>外键</span>
        <span class="lg"><i style="background:#EDE9FE;color:#6D28D9">UQ</i>唯一约束</span>
        <span class="lgnote">另有辅助表：s_admin（管理员）· s_attendance（考勤）· s_leave（请假），不影响核心业务模型</span>
      </div>
      ''' + note('<b>关联语义：</b>班级 1:N 学生；班级 1:N 教师；班级 1:1 班主任（head_teacher_id → s_teacher.id）；教师 1:N 课程；学生 1:N 成绩；课程 1:N 成绩；学生 N:M 课程由 s_selected_course 维系。',
                 '<b>外键约束 · 无孤儿数据</b>')
    return page(css, body)


# =====================================================================
# 图 2-7 核心实体类图
# =====================================================================
def fig_class():
    classes = [
        ('Clazz', '#2563EB', 0, 0, ['id : Integer', 'name : String', 'info : String']),
        ('Teacher', '#7C3AED', 902, 0, ['id : int', 'sn : String', 'username : String', 'password : String', 'clazzId : int',
                                        'sex : String', 'mobile : String', 'qq : String', 'photo : String']),
        ('Student', '#0D9488', 0, 470, ['id : int', 'sn : String', 'username : String', 'password : String', 'clazzId : int',
                                        'sex : String', 'mobile : String', 'qq : String', 'photo : String']),
        ('Course', '#D97706', 902, 470, ['id : int', 'name : String', 'teacherId : int', 'courseDate : String',
                                         'selectedNum : int', 'maxNum : int', 'info : String']),
        ('Score', '#E11D48', 451, 262, ['id : Integer', 'studentId : Integer', 'courseId : Integer', 'score : double',
                                        'remark : String', 'courseName : String', 'studentName : String']),
        ('SelectedCourse', '#475569', 451, 600, ['id : Integer', 'studentId : Integer', 'courseId : Integer']),
    ]
    cards = ''
    for name, c, left, top, fields in classes:
        rows = ''.join(f'<div class="fr"><span class="vis">−</span><span class="fn">{f.split(" : ")[0]}</span><span class="ft">: {f.split(" : ")[1]}</span></div>' for f in fields)
        cards += f'''<div class="cls" style="--c:{c};left:{left}px;top:{top}px">
          <div class="ch"><div class="stereo">« entity »</div><div class="cn mono">{name}</div></div>
          <div class="cb">{rows}</div>
          <div class="cm"><span>+</span> getters / setters</div></div>'''
    paths = [
        'M165 159 V470',
        'M1067 297 V470',
        'M330 600 H390 V382 H451',
        'M902 600 H842 V382 H781',
        'M330 680 H451',
        'M902 672 H781',
    ]
    pts = ''.join([
        endpoint(165, 159, '#2563EB'), endpoint(165, 470, '#0D9488'),
        endpoint(1067, 297, '#7C3AED'), endpoint(1067, 470, '#D97706'),
        endpoint(451, 382, '#E11D48'), endpoint(330, 600, '#0D9488'),
        endpoint(781, 382, '#E11D48'), endpoint(902, 600, '#D97706'),
        endpoint(451, 680, '#475569'), endpoint(330, 680, '#0D9488'),
        endpoint(781, 672, '#475569'), endpoint(902, 672, '#D97706'),
    ])
    vo_panel = f'''<div class="vo" style="left:451px;top:0">
        <div class="voh">{icon('layers', 16, '#2563EB')}VO 视图对象补充的关联字段</div>
        <div class="vor"><span class="vok mono">ClazzVO</span><span>headTeacherId · headTeacherName · studentCount</span></div>
        <div class="vor"><span class="vok mono">StudentVO / TeacherVO</span><span>clazzName（列表带出班级名）</span></div>
        <div class="vor"><span class="vok mono">CourseVO</span><span>teacherName（列表带出教师姓名）</span></div>
        <div class="vor"><span class="vok mono">ScoreVO</span><span>studentName · courseName（关联查询字段）</span></div>
        <div class="vor"><span class="vok mono">LoginVO</span><span>role · roleName（登录用户视图）</span></div>
      </div>'''
    labels = '''
      <span class="el" style="left:186px;top:318px">归属　<b>1 : N</b></span>
      <span class="el" style="left:1086px;top:386px">授课　<b>1 : N</b></span>
      <span class="el" style="left:338px;top:580px">取得　<b>1 : N</b></span>
      <span class="el" style="left:896px;top:580px;transform:translate(-100%,-50%)">对应　<b>1 : N</b></span>
      <span class="el" style="left:616px;top:555px">SelectedCourse 选课关系：Student <b>N ↔ M</b> Course</span>
    '''
    css = r'''
.clwrap{position:relative;width:1232px;height:792px}
.lines{position:absolute;left:0;top:0;z-index:1}
.cls{position:absolute;width:330px;background:#fff;border:1.5px solid color-mix(in srgb,var(--c) 32%,#fff);border-radius:12px;overflow:hidden;
 box-shadow:0 10px 24px rgba(15,23,42,.09);z-index:2}
.ch{height:54px;padding:6px 12px 0;background:linear-gradient(120deg,var(--c),color-mix(in srgb,var(--c) 72%,#0B1220));color:#fff}
.stereo{font-size:9.5px;letter-spacing:1.4px;font-weight:700;color:rgba(255,255,255,.72);text-transform:uppercase;line-height:1.2}
.cn{font-size:17.5px;font-weight:800;letter-spacing:.2px;line-height:1.25;margin-top:1px}
.cb{padding:4px 0;border-bottom:1.5px solid color-mix(in srgb,var(--c) 20%,#fff)}
.fr{height:23px;display:flex;align-items:center;padding:0 11px;font-family:"Cascadia Code","Consolas",monospace;font-size:12.2px;line-height:1}
.vis{width:15px;color:#94A3B8;font-weight:800}
.fn{color:#1E293B;font-weight:600}
.ft{color:#64748B;margin-left:2px}
.cm{height:30px;display:flex;align-items:center;padding:0 11px;font-family:"Cascadia Code","Consolas",monospace;font-size:11.8px;color:#475569;background:#F8FAFC}
.cm span{color:var(--c);font-weight:800;margin-right:5px}
.vo{position:absolute;width:330px;z-index:2;border:1.6px dashed #93C5FD;border-radius:13px;background:linear-gradient(160deg,#F8FBFF,#fff);padding:9px 12px 9px;box-shadow:0 6px 16px rgba(37,99,235,.06)}
.voh{display:flex;align-items:center;gap:7px;font-size:12.8px;font-weight:900;color:#1D4ED8;margin-bottom:5px}
.vor{display:flex;flex-direction:column;gap:1px;padding:4px 0;border-top:1px dashed #DBEAFE}
.vok{font-size:11.4px;font-weight:800;color:#1E293B}
.vor span:last-child{font-size:11.2px;color:#64748B;line-height:1.35}
.el{position:absolute;z-index:3;transform:translate(-50%,-50%);background:#fff;border:1.5px solid #E2E8F0;border-radius:999px;padding:2px 10px;font-size:12.2px;font-weight:700;color:#475569;white-space:nowrap;box-shadow:0 3px 8px rgba(15,23,42,.06)}
.el b{color:#1D4ED8;font-weight:800}
.ep{position:absolute;z-index:3;width:9px;height:9px;border-radius:50%;background:#fff;border:2.5px solid var(--c);transform:translate(-50%,-50%)}
.clegend{text-align:center;margin-top:8px;font-size:12.4px;color:#64748B}
'''
    body = head('CLASS MODEL · 实体类设计', '核心实体类图（含模块间关联）',
                '8 个 domain 实体与表结构一一对应，类间关联由外键字段引用体现；列表展示所需的关联名称由各模块 VO 承接，不污染实体',
                ['<span class="tag">6 个核心实体</span>', '<span class="tag v">VO 承载关联字段</span>']) + f'''
      <div class="clwrap">{svg_lines(paths, 792)}{pts}{cards}{vo_panel}{labels}</div>
      <div class="clegend">关联方向：Student.clazzId → Clazz　Teacher.clazzId → Clazz　Course.teacherId → Teacher　Score.studentId → Student　Score.courseId → Course　SelectedCourse 维系 Student ↔ Course</div>
      ''' + note('<b>实体与 VO 分离：</b>domain 只映射表字段（含 Score 的 courseName / studentName 兼容字段）；*VO 在 Mapper 的 resultType 中直接映射关联查询列，接口响应统一返回 VO。',
                 '<b>MyBatis resultType 直接映射 VO</b>')
    return page(css, body)


if __name__ == '__main__':
    render_many([
        ('08-ER图.png', fig_er()),
        ('09-实体类图.png', fig_class()),
    ])
