# -*- coding: utf-8 -*-
"""报告结构图：分层架构、功能模块、用例、ER、实体类、两张顺序图、权限矩阵、Redis 流程。
统一配色、中文标注、矢量风格、300dpi PNG。"""
import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle, FancyArrowPatch, Circle, Ellipse

plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'SimSun']
plt.rcParams['axes.unicode_minus'] = False

OUT = os.path.join(os.path.dirname(__file__), '..', '..', '大作业报告', '图表')
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)

INDIGO = '#2563EB'; PURPLE = '#3B82F6'; TEAL = '#0EA5A4'; AMBER = '#D97706'
INK = '#0B0C0E'; MUTED = '#6B7280'; LINE = '#C7CBD4'; SOFT = '#DBEAFE'
BG = '#FBFBFC'


def new_canvas(w, h, title):
    fig, ax = plt.subplots(figsize=(w, h), dpi=300)
    fig.patch.set_facecolor('white')
    ax.set_facecolor('white')
    ax.set_xlim(0, 100); ax.set_ylim(0, 100)
    ax.axis('off')
    ax.set_title(title, fontsize=17, fontweight='bold', color=INK, pad=16)
    return fig, ax


def box(ax, x, y, w, h, text, fc=SOFT, ec=INDIGO, tc=INK, fs=11, rounded=0.02, lw=1.6, bold=False):
    p = FancyBboxPatch((x, y), w, h,
                       boxstyle=f'round,pad=0.004,rounding_size={rounded*100}',
                       linewidth=lw, edgecolor=ec, facecolor=fc, zorder=2)
    ax.add_patch(p)
    ax.text(x+w/2, y+h/2, text, ha='center', va='center', fontsize=fs,
            color=tc, zorder=3, fontweight='bold' if bold else 'normal', linespacing=1.4)
    return (x, y, w, h)


def arrow(ax, x1, y1, x2, y2, color=MUTED, style='-|>', lw=1.6, ls='-', rad=0.0):
    a = FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style,
                        connectionstyle=f'arc3,rad={rad}', linewidth=lw,
                        color=color, zorder=1, linestyle=ls,
                        mutation_scale=13)
    ax.add_patch(a)


def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print('saved', path)


# ---------------- 1. 分层架构图 ----------------
def layered_architecture():
    fig, ax = new_canvas(11, 7.2, '图1  系统分层架构图')
    layers = [
        ('表现层  View', '#EEF2FF', INDIGO,
         ['Thymeleaf 管理页面', '登录 / 工作台 / 5 模块列表']),
        ('控制层  Controller', '#DBEAFE', TEAL,
         ['AuthController', 'Student / Teacher / Clazz / Course / Score ApiController']),
        ('业务层  Service', '#FEF3C7', AMBER,
         ['@Transactional 事务边界', '业务校验 · 权限判断 · 跨模块编排']),
        ('数据层  Mapper / DAO', '#E0F2FE', PURPLE,
         ['MyBatis 接口 + 手写 XML', '关联查询 · 级联写 · 分页封装']),
        ('存储层  Storage', '#F1F5F9', MUTED,
         ['MySQL 8.0（5 张主表 + 关联表）', 'Redis（课程详情缓存，故障降级）']),
    ]
    ys = [80, 62, 44, 26, 8]
    for (title, fc, ec, lines), y in zip(layers, ys):
        box(ax, 6, y, 88, 13, '', fc=fc, ec=ec, rounded=0.02, lw=1.8)
        ax.text(10, y+10, title, fontsize=12.5, fontweight='bold', color=ec, va='center')
        ax.text(10, y+5.2, '   |   '.join(lines), fontsize=10.2, color=INK, va='center')
        if y > 8:
            arrow(ax, 50, y, 50, y-5.4, color=ec)
    ax.text(50, 2, '统一响应 ApiResponse  ·  全局异常处理  ·  @RequireRole 权限拦截  ·  Spring Cache',
            ha='center', fontsize=9.6, color=MUTED)
    save(fig, '01-分层架构图.png')


# ---------------- 2. 功能模块图 ----------------
def function_modules():
    fig, ax = new_canvas(11, 6.6, '图2  系统功能模块图')
    box(ax, 33, 78, 34, 13, '学生成绩管理系统', fc=INDIGO, ec=INDIGO, tc='white', fs=14, bold=True)
    mods = [
        (4, '学生管理'), (21, '教师管理'), (38, '班级管理'), (55, '课程管理'), (72, '成绩管理')
    ]
    for x, name in mods:
        arrow(ax, 50, 78, x+9, 62, color=LINE)
        box(ax, x, 50, 18, 12, name, fc=SOFT, ec=INDIGO, fs=11.5, bold=True)
        for i, sub in enumerate(['列表/详情', '新增/编辑', '删除/校验']):
            box(ax, x+1, 44-i*8, 16, 6, sub, fc='white', ec=LINE, tc=MUTED, fs=9.3, lw=1)
    box(ax, 6, 6, 88, 12, '公共支撑：登录认证 · 角色权限(管理员/教师/学生) · 统一响应 · 全局异常 · Redis 缓存 · 手写 XML 关联查询',
        fc='#F1F5F9', ec=MUTED, fs=10.6, tc=INK)
    save(fig, '02-功能模块图.png')


# ---------------- 3. 用例图 ----------------
def use_case():
    fig, ax = new_canvas(11, 7, '图3  系统用例图')
    actors = [(8, 70, '管理员'), (8, 45, '教师'), (8, 20, '学生')]
    for x, y, name in actors:
        ax.add_patch(Circle((x, y+4), 2.2, fill=False, ec=INK, lw=1.6))
        ax.plot([x, x], [y+1.8, y-3], color=INK, lw=1.6)
        ax.plot([x, x-3], [y-1, y-4], color=INK, lw=1.6)
        ax.plot([x, x+3], [y-1, y-4], color=INK, lw=1.6)
        ax.text(x, y-6, name, ha='center', fontsize=11, fontweight='bold', color=INK)
    ax.add_patch(Ellipse((60, 50), 92, 84, fill=False, ec=LINE, lw=1.4, ls='--'))
    ax.text(60, 88, '学生成绩管理系统', ha='center', fontsize=11, color=MUTED)
    cases = [
        (35, 76, '登录 / 退出'), (35, 62, '学生管理'), (35, 48, '教师管理'),
        (35, 34, '班级管理'), (35, 20, '课程管理'), (62, 76, '成绩录入'),
        (62, 62, '成绩查询'), (62, 48, '成绩修改/删除'), (62, 34, '课程详情(缓存)'), (62, 20, '个人中心')
    ]
    for x, y, t in cases:
        ax.add_patch(Ellipse((x, y), 23, 9, fc='white', ec=INDIGO, lw=1.3))
        ax.text(x, y, t, ha='center', va='center', fontsize=9.6, color=INK)
    # 角色连线
    for (x, y, name) in actors:
        targets = {'管理员': [0,1,2,3,4,5,6,7,8,9], '教师': [0,1,4,5,6,7,8], '学生': [0,6,8,9]}[name]
        for i in targets:
            tx, ty = cases[i][0]-11, cases[i][1]
            arrow(ax, x+4, y, tx, ty, color=LINE, lw=0.9, style='-')
    save(fig, '03-用例图.png')


# ---------------- 4. ER 图 ----------------
def er_diagram():
    fig, ax = new_canvas(11.5, 7.8, '图4  系统 ER 图（实体—关系）')
    # (x, y 为实体顶部, 名称, 属性)
    ents = [
        (4, 84, '班级 Clazz', 'id(PK)\nname\ninfo\nhead_teacher_id(FK)'),
        (60, 84, '教师 Teacher', 'id(PK)\nsn\nusername\nclazz_id(FK)'),
        (4, 50, '学生 Student', 'id(PK)\nsn\nusername\nclazz_id(FK)'),
        (60, 50, '课程 Course', 'id(PK)\nname\nteacher_id(FK)\nmax_num/selected_num'),
        (32, 16, '成绩 Score', 'id(PK)\nstudent_id(FK)\ncourse_id(FK)\nscore/remark'),
    ]
    w, hh = 26, 15
    for x, y, name, attrs in ents:
        box(ax, x, y, w, 3.2, name, fc=INDIGO, ec=INDIGO, tc='white', fs=10.5, bold=True)
        box(ax, x, y-11.8, w, 11.8, attrs, fc='white', ec=INDIGO, fs=8.8, lw=1.3)
    arrow(ax, 30, 88, 60, 88, color=TEAL, lw=1.4)
    ax.text(45, 89.5, '设班主任 1:1', fontsize=8.2, color=TEAL, ha='center')
    arrow(ax, 17, 72.2, 17, 65, color=TEAL, lw=1.4)
    ax.text(20, 68, '1:N 所属', fontsize=8.2, color=TEAL, va='center')
    arrow(ax, 73, 72.2, 73, 65, color=PURPLE, lw=1.4)
    ax.text(76, 68, '授课 1:N', fontsize=8.2, color=PURPLE, va='center')
    arrow(ax, 20, 38.2, 36, 28, color=AMBER, lw=1.4)
    ax.text(24, 33, '1:N', fontsize=8.2, color=AMBER)
    arrow(ax, 66, 38.2, 52, 28, color=AMBER, lw=1.4)
    ax.text(60, 33, '1:N', fontsize=8.2, color=AMBER)
    ax.text(50, 98, 'FK 明确关联，无外键孤儿数据', ha='center', fontsize=9, color=MUTED)
    save(fig, '04-ER图.png')


# ---------------- 5. 实体类图 ----------------
def class_diagram():
    fig, ax = new_canvas(12, 7.6, '图5  核心实体类图')
    classes = [
        (3, 68, 'Student', '- id: Integer\n- sn: String\n- username: String\n- clazzId: Integer\n+ getClazzName(): String'),
        (27, 68, 'Clazz', '- id: Integer\n- name: String\n- info: String\n+ getStudentCount(): Integer'),
        (51, 68, 'Teacher', '- id: Integer\n- sn: String\n- username: String\n- clazzId: Integer'),
        (75, 68, 'Course', '- id: Integer\n- name: String\n- teacherId: Integer\n- maxNum: Integer\n- selectedNum: Integer'),
        (39, 16, 'Score', '- id: Integer\n- studentId: Integer\n- courseId: Integer\n- score: Double'),
    ]
    for x, y, name, attrs in classes:
        box(ax, x, y+9.5, 22, 3.5, name, fc=INDIGO, ec=INDIGO, tc='white', fs=11.5, bold=True)
        box(ax, x, y-6.5, 22, 16, attrs, fc='white', ec=INDIGO, fs=9.2, lw=1.3)
    arrow(ax, 25, 76, 27, 76, color=TEAL, lw=1.6)
    arrow(ax, 49, 76, 51, 76, color=TEAL, lw=1.6)
    arrow(ax, 86, 68, 50, 32, color=PURPLE, lw=1.6, rad=0.1)
    arrow(ax, 14, 68, 46, 32, color=AMBER, lw=1.6, rad=-0.1)
    ax.text(50, 6, 'Student → Clazz（班级名）；Course → Teacher（教师名）；Score → Student + Course（姓名/课程名）',
            ha='center', fontsize=9, color=MUTED)
    save(fig, '05-实体类图.png')


# ---------------- 6. 成绩录入顺序图 ----------------
def score_sequence():
    fig, ax = new_canvas(11, 7.2, '图6  成绩录入顺序图（跨表事务）')
    actors = ['客户端', 'ScoreController', 'ScoreService', 'ScoreMapper', 'MySQL']
    xs = [8, 29, 50, 71, 92]
    for x, a in zip(xs, actors):
        box(ax, x-8, 84, 16, 7, a, fc=SOFT, ec=INDIGO, fs=9.6, bold=True)
        ax.plot([x, x], [12, 84], color=LINE, lw=1, ls='--')
    steps = [
        (0, 1, 'POST /api/scores', 78),
        (1, 2, 'create(request)', 70),
        (2, 3, '校验学生/课程存在', 62),
        (2, 3, 'countByStudentAndCourse', 54),
        (2, 3, '补选课 + 刷新已选人数', 46),
        (2, 3, 'insertScore', 38),
        (3, 4, 'COMMIT（事务边界）', 30),
        (2, 1, 'ScoreVO', 22),
        (1, 0, '201 Created', 14),
    ]
    for a, b, label, y in steps:
        arrow(ax, xs[a], y, xs[b], y, color=INDIGO if a < b else TEAL, lw=1.4)
        ax.text((xs[a]+xs[b])/2, y+1.6, label, ha='center', fontsize=8.7, color=INK)
    ax.text(50, 6, '任一步失败整体回滚：无残留选课、已选人数不变', ha='center', fontsize=9.4, color=AMBER)
    save(fig, '06-成绩录入顺序图.png')


# ---------------- 7. 班级合并顺序图 ----------------
def merge_sequence():
    fig, ax = new_canvas(11, 6.6, '图7  班级合并顺序图（跨表事务）')
    actors = ['客户端', 'ClazzApiController', 'ClazzApiService', 'ClazzApiMapper', 'MySQL']
    xs = [8, 29, 50, 71, 92]
    for x, a in zip(xs, actors):
        box(ax, x-8, 82, 16, 7, a, fc=SOFT, ec=PURPLE, fs=9.4, bold=True)
        ax.plot([x, x], [12, 82], color=LINE, lw=1, ls='--')
    steps = [
        (0, 1, 'POST /{id}/merge', 76), (1, 2, 'merge(src,target)', 68),
        (2, 3, '校验源/目标班级', 60), (2, 3, 'moveStudents', 52),
        (2, 3, 'moveTeachers', 44), (2, 3, 'deleteClazz(源)', 36),
        (3, 4, 'COMMIT', 28), (1, 0, '204 No Content', 18),
    ]
    for a, b, label, y in steps:
        arrow(ax, xs[a], y, xs[b], y, color=PURPLE if a < b else TEAL, lw=1.4)
        ax.text((xs[a]+xs[b])/2, y+1.6, label, ha='center', fontsize=8.7, color=INK)
    ax.text(50, 8, '事务保证：学生与教师全部迁移后源班级才删除，失败整体回滚', ha='center', fontsize=9.2, color=AMBER)
    save(fig, '07-班级合并顺序图.png')


# ---------------- 8. 权限矩阵图 ----------------
def permission_matrix():
    fig, ax = new_canvas(10.5, 6.4, '图8  角色—模块权限矩阵')
    modules = ['学生管理', '教师管理', '班级管理', '课程管理', '成绩管理']
    roles = ['管理员(1)', '教师(3)', '学生(2)']
    matrix = [
        ['R/W/D', 'R/W/D', 'R/W/D', 'R/W/D', 'R/W/D'],
        ['R/W', 'R/W', 'R/W', 'R/W', 'R/W'],
        ['—', '—', '—', 'R', '仅本人R'],
    ]
    x0, y0, cw, ch = 20, 78, 15, 15
    for j, m in enumerate(modules):
        ax.text(x0+cw*j+cw/2, y0+5, m, ha='center', fontsize=10, fontweight='bold', color=INK)
    for i, r in enumerate(roles):
        ax.text(x0-2, y0-ch*i-ch/2, r, ha='right', va='center', fontsize=10, fontweight='bold', color=INK)
        for j in range(len(modules)):
            val = matrix[i][j]
            denied = val == '—'
            fc = '#FEE2E2' if denied else ('#DCFCE7' if 'R/W' in val else '#DBEAFE')
            ec = '#DC2626' if denied else ('#16A34A' if 'R/W' in val else '#2563EB')
            box(ax, x0+cw*j, y0-ch*(i+1)+1, cw-1, ch-3, val, fc=fc, ec=ec, fs=10, lw=1.2, bold=True)
    ax.text(50, 12, 'R=查询  W=新增/修改  D=删除（仅管理员）  未登录=401  越权=403  权限判断在后端 @RequireRole',
            ha='center', fontsize=9, color=MUTED)
    save(fig, '08-权限矩阵图.png')


# ---------------- 9. Redis 缓存流程图 ----------------
def redis_flow():
    fig, ax = new_canvas(11, 6.4, '图9  Redis 课程详情缓存流程')
    box(ax, 6, 70, 22, 12, '请求 GET\n/api/courses/{id}', fc=SOFT, ec=INDIGO, fs=10.5, bold=True)
    box(ax, 38, 70, 22, 12, '@Cacheable\nkey=sm:cache:courseDetail::{id}', fc='#DBEAFE', ec=TEAL, fs=9.8, bold=True)
    box(ax, 72, 70, 22, 12, 'Redis\nTTL=600s', fc='#FEF3C7', ec=AMBER, fs=10.5, bold=True)
    arrow(ax, 28, 76, 38, 76, color=INDIGO)
    arrow(ax, 60, 76, 72, 76, color=TEAL)
    # 命中/未命中分支
    box(ax, 72, 44, 22, 11, '命中 → 直接返回\n（第2次请求）', fc='#DCFCE7', ec='#16A34A', fs=10, bold=True)
    box(ax, 38, 44, 26, 11, '未命中 → 查 MySQL\n并写入缓存', fc='#DBEAFE', ec='#2563EB', fs=10, bold=True)
    arrow(ax, 83, 70, 83, 55, color='#16A34A')
    arrow(ax, 72, 49, 64, 49, color='#2563EB', rad=0.1)
    # 更新失效
    box(ax, 38, 20, 26, 11, '修改/删除课程\n@CacheEvict 清除 key', fc='#E0F2FE', ec=PURPLE, fs=9.8, bold=True)
    box(ax, 72, 20, 22, 11, '下次请求\n返回新值', fc='#DCFCE7', ec='#16A34A', fs=10, bold=True)
    arrow(ax, 51, 44, 51, 31, color=PURPLE)
    arrow(ax, 64, 25, 72, 25, color='#16A34A')
    box(ax, 6, 20, 26, 11, 'Redis 故障\nCacheErrorHandler 降级', fc='#FEE2E2', ec='#DC2626', fs=9.8, bold=True)
    arrow(ax, 19, 32, 19, 70, color='#DC2626', rad=0.15, ls='--')
    ax.text(50, 8, '本地：Redis 兼容实例（无密码）；生产：独立实例/集群 + 密码 + TLS；测试：Caffeine（无 Redis 也能 mvn test）',
            ha='center', fontsize=8.8, color=MUTED)
    save(fig, '09-Redis缓存流程图.png')


if __name__ == '__main__':
    layered_architecture()
    function_modules()
    use_case()
    er_diagram()
    class_diagram()
    score_sequence()
    merge_sequence()
    permission_matrix()
    redis_flow()
    print('结构图全部生成')
