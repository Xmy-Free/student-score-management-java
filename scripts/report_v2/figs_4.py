# -*- coding: utf-8 -*-
"""图 2-9 权限矩阵 / 图 3-1 成绩录入顺序图 / 图 3-2 班级合并顺序图"""
from fig_common import head, note, page, render_many
from figs_1 import icon


# =====================================================================
# 权限矩阵
# =====================================================================
def fig_perm():
    roles = [
        ('管理员', 'role = 1', '#2563EB', '#EFF6FF', 'shield', '全部模块 · 全部操作', '拥有查询、新增、修改、删除与班级合并权限；所有 DELETE 仅管理员可用'),
        ('教师', 'role = 3', '#0D9488', '#F0FDFA', 'teacher', '除删除外的全部写权限', '可查 / 增 / 改学生、教师、班级、课程；成绩录入与修改；所有删除与合并 403'),
        ('学生', 'role = 2', '#7C3AED', '#F5F3FF', 'user', '只读：课程 + 本人成绩', '课程列表与详情可读；成绩查询强制绑定本人 studentId；其余业务接口 403'),
    ]
    rcards = ''.join(f'''<div class="rc" style="--c:{c};--tint:{tint}"><div class="rci">{icon(ic, 24, '#fff')}</div>
        <div class="rcb"><div class="rct">{nm}<span class="rcode mono">{code}</span></div><div class="rcs">{summ}</div><div class="rcd">{ds}</div></div></div>'''
                     for nm, code, c, tint, ic, summ, ds in roles)
    # kind: full / part / read / none
    rows = [
        ('学生管理', '/api/students', [('full', '查 · 增 · 改 · 删', '类级 1,3 + 删除方法级 1'),
                                     ('part', '查 · 增 · 改', '删除 → 403'),
                                     ('none', '禁止访问', '类级 @RequireRole 1,3 → 403')]),
        ('教师管理', '/api/teachers', [('full', '查 · 增 · 改 · 删', 'force=true 级联删除'),
                                     ('part', '查 · 增 · 改', '删除 → 403'),
                                     ('none', '禁止访问', '类级 @RequireRole 1,3 → 403')]),
        ('班级管理', '/api/classes', [('full', '查 · 增 · 改 · 删 · 合并', 'merge 仅管理员'),
                                     ('part', '查 · 增 · 改', '删除 / 合并 → 403'),
                                     ('none', '禁止访问', '类级 @RequireRole 1,3 → 403')]),
        ('课程管理', '/api/courses', [('full', '查 · 增 · 改 · 删', '全部操作可用'),
                                     ('part', '查 · 增 · 改', '删除 → 403'),
                                     ('read', '仅查询', '列表 / 详情 200 · 写操作 403')]),
        ('成绩管理', '/api/scores', [('full', '查 · 录 · 改 · 删', '全部操作可用'),
                                    ('part', '查（全部）· 录 · 改', '删除 → 403'),
                                    ('read', '仅本人成绩', '列表强制本人 · 越权详情 403')]),
    ]
    mark = {'full': '✓', 'part': '◐', 'read': '◑', 'none': '✕'}
    mrows = ''
    for nm, path, cells in rows:
        td = ''
        for kind, main, sub in cells:
            td += f'<div class="cell k{kind}"><span class="cm">{mark[kind]} {main}</span><span class="cs">{sub}</span></div>'
        mrows += f'''<div class="mrow"><div class="mname"><b>{nm}</b><span class="mono">{path}</span></div>{td}</div>'''
    css = r'''
.roles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:12px}
.rc{display:flex;gap:11px;align-items:center;padding:11px 14px;border-radius:14px;border:1.5px solid color-mix(in srgb,var(--c) 24%,#fff);
 background:linear-gradient(140deg,var(--tint),#fff 72%);box-shadow:0 6px 16px rgba(15,23,42,.045)}
.rci{width:42px;height:42px;border-radius:11px;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 68%,#fff));display:flex;align-items:center;justify-content:center;flex:none}
.rct{font-size:18px;font-weight:900;color:#0F172A;display:flex;align-items:center;gap:7px}
.rcode{font-size:11px;font-weight:700;color:var(--c);background:#fff;border:1px solid color-mix(in srgb,var(--c) 28%,#fff);border-radius:5px;padding:1px 5px}
.rcs{font-size:13.6px;font-weight:800;color:var(--c);margin-top:2px}
.rcd{font-size:12.2px;color:#64748B;line-height:1.42;margin-top:2px}
.matrix{border:1.5px solid #E2E8F0;border-radius:15px;overflow:hidden;background:#fff;box-shadow:0 8px 20px rgba(15,23,42,.05)}
.mhead{display:grid;grid-template-columns:204px repeat(3,1fr);background:linear-gradient(120deg,#0B1220,#13224A 62%,#1E1B4B);color:#fff;padding:9px 10px;font-size:13.2px;font-weight:800;align-items:center}
.mhead div{padding-left:10px}
.mhead span{font-size:11px;color:#93C5FD;font-weight:700;margin-left:5px}
.mrow{display:grid;grid-template-columns:204px repeat(3,1fr);gap:8px;padding:8px 10px;border-bottom:1px dashed #EEF2F7;align-items:stretch}
.mrow:last-child{border-bottom:none}
.mname{display:flex;flex-direction:column;justify-content:center;padding-left:4px}
.mname b{font-size:14.8px;font-weight:900;color:#0F172A}
.mname span{font-size:11.2px;color:#94A3B8;font-weight:600;margin-top:3px}
.cell{display:flex;flex-direction:column;gap:2px;padding:6px 9px;border-radius:9px;border:1px solid transparent}
.cell .cm{font-size:13.1px;font-weight:800;line-height:1.3}
.cell .cs{font-size:11.2px;line-height:1.35;opacity:.92}
.kfull{background:#ECFDF5;border-color:#A7F3D0;color:#047857}
.kpart{background:#FFFBEB;border-color:#FDE68A;color:#B45309}
.kread{background:#EFF6FF;border-color:#BFDBFE;color:#1D4ED8}
.knone{background:#FFF1F2;border-color:#FECDD3;color:#BE123C}
.flow{display:flex;align-items:stretch;gap:0;margin-top:13px}
.fbox{flex:1;border:1.5px solid #E2E8F0;border-radius:11px;padding:8px 10px;background:#F8FAFC;min-width:0}
.fbox.dark{background:linear-gradient(130deg,#0B1220,#1E1B4B);border-color:#1E293B;color:#fff}
.fbox.blue{background:#EFF6FF;border-color:#BFDBFE}
.fbox.red{background:#FFF1F2;border-color:#FECDD3}
.fbox.green{background:#ECFDF5;border-color:#A7F3D0}
.ftag{font-size:10.3px;font-weight:800;letter-spacing:.8px;color:#2563EB;text-transform:uppercase}
.fbox.dark .ftag{color:#93C5FD}
.fb{font-size:12.8px;font-weight:800;color:#0F172A;line-height:1.35;margin-top:2px}
.fbox.dark .fb{color:#fff}
.fs{font-size:11.2px;color:#64748B;line-height:1.4;margin-top:2px}
.fbox.dark .fs{color:#CBD5E1}
.farr{width:22px;display:flex;align-items:center;justify-content:center;color:#94A3B8;font-size:15px;font-weight:900;flex:none}
.legend{display:flex;gap:14px;margin-top:9px;font-size:11.8px;color:#64748B;align-items:center}
.lgp{display:inline-flex;align-items:center;gap:4px;font-weight:700}
.dotm{width:9px;height:9px;border-radius:3px;display:inline-block}
'''
    body = head('SECURITY · 权限设计', '角色—模块权限矩阵与后端鉴权链路',
                '三种角色（管理员 1 / 学生 2 / 教师 3）的接口权限全部由后端 @RequireRole 声明、AuthInterceptor 在 preHandle 统一裁决',
                ['<span class="tag">3 类角色</span>', '<span class="tag g">401 / 403</span>']) + f'''
      <div class="roles">{rcards}</div>
      <div class="matrix">
        <div class="mhead"><div>模块 · 接口前缀</div><div>管理员<span>role = 1</span></div><div>教师<span>role = 3</span></div><div>学生<span>role = 2</span></div></div>
        {mrows}
      </div>
      <div class="legend"><span>图例：</span><span class="lgp"><i class="dotm" style="background:#10B981"></i>✓ 全部允许</span>
        <span class="lgp"><i class="dotm" style="background:#F59E0B"></i>◐ 部分允许（受方法级 @RequireRole 限制）</span>
        <span class="lgp"><i class="dotm" style="background:#3B82F6"></i>◑ 只读 / 仅本人</span>
        <span class="lgp"><i class="dotm" style="background:#F43F5E"></i>✕ 禁止（403）</span></div>
      <div class="flow">
        <div class="fbox dark"><div class="ftag">STEP 01 · REQUEST</div><div class="fb">HTTP 请求 /api/**</div><div class="fs">除 /api/auth/login 外全部进入拦截器</div></div>
        <div class="farr">→</div>
        <div class="fbox blue"><div class="ftag">STEP 02 · INTERCEPTOR</div><div class="fb">AuthInterceptor.preHandle</div><div class="fs">读取 Session → CurrentUser.role；未登录直接写 401 JSON</div></div>
        <div class="farr">→</div>
        <div class="fbox"><div class="ftag">STEP 03 · ANNOTATION</div><div class="fb">解析 @RequireRole</div><div class="fs">方法注解优先，其次类注解（HandlerMethod 反射）</div></div>
        <div class="farr">→</div>
        <div class="fbox green"><div class="ftag">ALLOW</div><div class="fb">命中角色 → 放行</div><div class="fs">进入 Controller 方法</div></div>
        <div class="farr">/</div>
        <div class="fbox red"><div class="ftag">DENY</div><div class="fb">未登录 401 · 越权 403</div><div class="fs">objectMapper 直写 JSON，不返回 HTML 错误页</div></div>
      </div>
      ''' + note('<b>学生数据隔离：</b>ScoreApiController 在 role=2 时用会话用户 id 覆盖 studentId 查询参数；详情接口在 Service 校验成绩归属，越权返回 403。',
                 '<b>前端菜单显隐不是安全边界</b>')
    return page(css, body)


# =====================================================================
# 顺序图通用渲染
# =====================================================================
COLORS = {
    '客户端': ('#475569', '#F1F5F9'),
    'ScoreApiController': ('#0891B2', '#ECFEFF'),
    'ScoreApiServiceImpl': ('#7C3AED', '#F5F3FF'),
    'ScoreApiMapper': ('#0D9488', '#F0FDFA'),
    'MySQL': ('#334155', '#F1F5F9'),
    'ClazzApiController': ('#0891B2', '#ECFEFF'),
    'ClazzApiServiceImpl': ('#7C3AED', '#F5F3FF'),
    'ClazzApiMapper': ('#0D9488', '#F0FDFA'),
    '管理员': ('#475569', '#F1F5F9'),
}
ARROW = {'call': ('#475569', 'ah1', False), 'check': ('#2563EB', 'ah2', False),
         'write': ('#7C3AED', 'ah3', False), 'ret': ('#94A3B8', 'ah4', True)}


def seq_page(lifelines, msgs, acts, tx_rect, tx_label, canvas_h, width_map, sub_map,
             summary_chips, note_left, note_right, eyebrow, title, subtitle, tags):
    xs = {k: v[0] for k, v in lifelines.items()}
    svg = [f'<svg class="sl" width="1232" height="{canvas_h}" viewBox="0 0 1232 {canvas_h}" fill="none">']
    svg.append('''<defs>
      <marker id="ah1" markerWidth="10" markerHeight="8" refX="8.6" refY="4" orient="auto"><path d="M0 0.4L9 4L0 7.6Z" fill="#475569"/></marker>
      <marker id="ah2" markerWidth="10" markerHeight="8" refX="8.6" refY="4" orient="auto"><path d="M0 0.4L9 4L0 7.6Z" fill="#2563EB"/></marker>
      <marker id="ah3" markerWidth="10" markerHeight="8" refX="8.6" refY="4" orient="auto"><path d="M0 0.4L9 4L0 7.6Z" fill="#7C3AED"/></marker>
      <marker id="ah4" markerWidth="10" markerHeight="8" refX="8.6" refY="4" orient="auto"><path d="M0 0.4L9 4L0 7.6Z" fill="#94A3B8"/></marker>
    </defs>''')
    if tx_rect:
        x, y, w, h = tx_rect
        svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="rgba(124,58,237,.045)" stroke="#C4B5FD" stroke-width="1.7" stroke-dasharray="7 6"/>')
    # 生命线
    for k, (x, y0, y1) in lifelines.items():
        svg.append(f'<line x1="{x}" y1="70" x2="{x}" y2="{canvas_h - 8}" stroke="#CBD5E1" stroke-width="1.6" stroke-dasharray="5 6"/>')
    # 激活条
    for k, y0, y1, col in acts:
        x = xs[k]
        svg.append(f'<rect x="{x - 6}" y="{y0}" width="12" height="{y1 - y0}" rx="3" fill="{col}" stroke="#fff" stroke-width="1.2"/>')
    # 消息箭头
    for m in msgs:
        y, a, b, label, kind = m
        x1, x2 = xs[a], xs[b]
        col, mk, dash = ARROW[kind]
        d = 1 if x2 > x1 else -1
        sx, ex = x1 + d * 8, x2 - d * 8
        da = ' stroke-dasharray="6 5"' if dash else ''
        svg.append(f'<line x1="{sx}" y1="{y}" x2="{ex}" y2="{y}" stroke="{col}" stroke-width="1.9"{da} marker-end="url(#{mk})"/>')
    svg.append('</svg>')

    heads = ''
    for k, (x, y0, y1) in lifelines.items():
        c, tint = COLORS[k]
        w = width_map[k]
        heads += f'''<div class="lh" style="left:{x}px;width:{w}px;--c:{c};--t:{tint}">
            <b>{k}</b><span>{sub_map[k]}</span></div>'''
    labels = ''
    for m in msgs:
        y, a, b, label, kind = m
        if kind == 'ret':
            cls = 'ml ret'
        elif kind == 'write':
            cls = 'ml wr'
        elif kind == 'check':
            cls = 'ml ck'
        else:
            cls = 'ml'
        mid = (xs[a] + xs[b]) / 2
        labels += f'<span class="{cls}" style="left:{mid}px;top:{y}px">{label}</span>'
    tx = ''
    if tx_rect:
        x, y, w, h = tx_rect
        tx = f'<span class="txl" style="left:{x + w - 18}px;top:{y + 12}px">{tx_label}</span>'
    chips = ''.join(f'<div class="sumc"><span class="sn">{n}</span><div><b>{t}</b><span>{d}</span></div></div>' for n, t, d in summary_chips)
    css = r'''
.seq{position:relative;width:1232px}
.sl{position:absolute;left:0;top:0;z-index:1}
.lh{position:absolute;top:12px;transform:translateX(-50%);height:56px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:3;
 background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 70%,#0B1220));color:#fff;box-shadow:0 7px 16px color-mix(in srgb,var(--c) 26%,transparent);padding:0 8px}
.lh b{font-size:14.6px;font-weight:800;letter-spacing:.1px;white-space:nowrap}
.lh span{font-size:10.8px;color:rgba(255,255,255,.78);font-weight:600;margin-top:1px;white-space:nowrap}
.ml{position:absolute;z-index:4;transform:translate(-50%,calc(-100% - 3px));background:rgba(255,255,255,.9);padding:1px 7px;border-radius:6px;
 font-size:13.2px;font-weight:700;color:#334155;white-space:nowrap;line-height:1.55}
.ml code{font-family:"Cascadia Code","Consolas",monospace;font-size:11.8px;font-weight:600;color:#1D4ED8;background:#EFF6FF;border:1px solid #DBEAFE;border-radius:4px;padding:0 4px}
.ml.ret{color:#64748B;font-weight:600}
.ml.ck{color:#1D4ED8}
.ml.wr{color:#6D28D9}
.txl{position:absolute;z-index:4;transform:translateX(-100%);font-size:12.2px;font-weight:800;color:#6D28D9;background:#F5F3FF;border:1.5px solid #DDD6FE;border-radius:999px;padding:3px 11px;white-space:nowrap}
.sumchips{display:grid;grid-template-columns:repeat(3,1fr);gap:11px;margin-top:12px}
.sumc{display:flex;gap:10px;align-items:flex-start;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:12px;padding:10px 12px}
.sn{width:24px;height:24px;border-radius:8px;background:linear-gradient(135deg,#2563EB,#60A5FA);color:#fff;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}
.sumc b{font-size:13.2px;font-weight:800;color:#1E293B;display:block;line-height:1.35}
.sumc span:last-child{font-size:11.8px;color:#64748B;line-height:1.42;display:block;margin-top:2px}
'''
    body = head(eyebrow, title, subtitle, tags) + f'''
      <div class="seq" style="height:{canvas_h}px">{''.join(svg)}{heads}{labels}{tx}</div>
      <div class="sumchips">{chips}</div>
      ''' + note(note_left, note_right)
    return page(css, body)


# =====================================================================
# 图 3-1 成绩录入顺序图
# =====================================================================
def fig_seq_score():
    lifelines = {
        '客户端': (80, 0, 0), 'ScoreApiController': (282, 0, 0), 'ScoreApiServiceImpl': (548, 0, 0),
        'ScoreApiMapper': (818, 0, 0), 'MySQL': (1105, 0, 0),
    }
    sub = {'客户端': 'Browser / API Client', 'ScoreApiController': '@RestController', 'ScoreApiServiceImpl': '@Transactional',
           'ScoreApiMapper': 'MyBatis Mapper + XML', 'MySQL': 's_score · s_selected_course'}
    width = {'客户端': 136, 'ScoreApiController': 176, 'ScoreApiServiceImpl': 206, 'ScoreApiMapper': 184, 'MySQL': 176}
    msgs = [
        (118, '客户端', 'ScoreApiController', 'POST /api/scores　{studentId, courseId, score}', 'call'),
        (168, 'ScoreApiController', 'ScoreApiServiceImpl', 'create(request)　<code>@Valid</code> 入参校验', 'call'),
        (218, 'ScoreApiServiceImpl', 'ScoreApiMapper', '学生 / 课程存在性校验 <code>countStudentById · countCourseById</code>', 'check'),
        (264, 'ScoreApiMapper', 'MySQL', 'SELECT COUNT(*) FROM s_student / s_course', 'check'),
        (306, 'MySQL', 'ScoreApiMapper', '均存在 → 返回 count；任一为 0 → 400', 'ret'),
        (354, 'ScoreApiServiceImpl', 'ScoreApiMapper', '重复校验 <code>countByStudentAndCourse</code> → 409', 'check'),
        (404, 'ScoreApiServiceImpl', 'ScoreApiMapper', '未选课时 <code>insertSelectedCourse</code> 补选课', 'write'),
        (452, 'ScoreApiServiceImpl', 'ScoreApiMapper', '<code>refreshCourseSelectedNum</code> 刷新已选人数', 'write'),
        (500, 'ScoreApiServiceImpl', 'ScoreApiMapper', '<code>insertScore</code> 写入 s_score', 'write'),
        (548, 'ScoreApiMapper', 'ScoreApiServiceImpl', '返回 ScoreVO（含 studentName / courseName）', 'ret'),
        (594, 'ScoreApiServiceImpl', 'ScoreApiController', 'ScoreVO', 'ret'),
        (640, 'ScoreApiController', '客户端', '201 Created · ApiResponse&lt;ScoreVO&gt;', 'ret'),
    ]
    acts = [('ScoreApiController', 110, 660, '#BAE6FD'), ('ScoreApiServiceImpl', 160, 612, '#DDD6FE'),
            ('ScoreApiMapper', 210, 560, '#99F6E4'), ('MySQL', 256, 316, '#CBD5E1')]
    return seq_page(lifelines, msgs, acts, (436, 150, 760, 416),
                    '事务边界 @Transactional · 任一步失败整体回滚', 692, width, sub,
                    [('1', '先校验引用与重复', '学生 / 课程不存在 400；同一学生同一课程已有成绩 409'),
                     ('2', '再补齐选课关系', '未选课则 insert s_selected_course，避免成绩成为孤儿记录'),
                     ('3', '同事务刷新人数并写成绩', 'refreshCourseSelectedNum 用子查询重算 selected_num，最后 insertScore')],
                    '<b>回滚验证：</b>重复录入 409 时，补选课与刷新人数尚未执行；insertScore 失败则整个事务回滚，不残留选课记录。',
                    '<b>由 FullCrudTests 断言</b>',
                    'SEQUENCE · 跨表事务', '成绩录入顺序图（校验 → 补选课 → 刷新人数 → 写成绩）',
                    'Controller 仅做参数绑定与响应包装；校验、选课同步、人数刷新与成绩写入全部在同一 Service 事务内完成',
                    ['<span class="tag">POST /api/scores</span>', '<span class="tag v">@Transactional</span>'])


# =====================================================================
# 图 3-2 班级合并顺序图
# =====================================================================
def fig_seq_merge():
    lifelines = {
        '管理员': (80, 0, 0), 'ClazzApiController': (288, 0, 0), 'ClazzApiServiceImpl': (560, 0, 0),
        'ClazzApiMapper': (838, 0, 0), 'MySQL': (1112, 0, 0),
    }
    sub = {'管理员': 'role = 1 · @RequireRole', 'ClazzApiController': '@RestController', 'ClazzApiServiceImpl': '@Transactional',
           'ClazzApiMapper': 'ClazzApiMapper.xml', 'MySQL': 's_clazz · s_student · s_teacher'}
    width = {'管理员': 136, 'ClazzApiController': 184, 'ClazzApiServiceImpl': 210, 'ClazzApiMapper': 184, 'MySQL': 180}
    msgs = [
        (118, '管理员', 'ClazzApiController', 'POST /api/classes/1/merge?targetId=2　仅 role=1', 'call'),
        (166, 'ClazzApiController', 'ClazzApiServiceImpl', 'merge(sourceId=1, targetId=2)', 'call'),
        (214, 'ClazzApiServiceImpl', 'ClazzApiMapper', '非空 / 不相同校验 + selectById × 2 存在性校验', 'check'),
        (262, 'ClazzApiMapper', 'MySQL', 'SELECT * FROM s_clazz WHERE id IN (1, 2)', 'check'),
        (304, 'MySQL', 'ClazzApiMapper', '参数非法 400 · 任一不存在 404', 'ret'),
        (350, 'ClazzApiServiceImpl', 'ClazzApiMapper', 'moveStudents(1, 2)　迁移学生', 'write'),
        (392, 'ClazzApiMapper', 'MySQL', 'UPDATE s_student SET clazz_id = 2 WHERE clazz_id = 1', 'write'),
        (438, 'ClazzApiServiceImpl', 'ClazzApiMapper', 'moveTeachers(1, 2)　迁移教师', 'write'),
        (480, 'ClazzApiMapper', 'MySQL', 'UPDATE s_teacher SET clazz_id = 2 WHERE clazz_id = 1', 'write'),
        (528, 'ClazzApiServiceImpl', 'ClazzApiMapper', 'deleteClazz(1)　最后删除源班级', 'write'),
        (570, 'ClazzApiMapper', 'MySQL', 'DELETE FROM s_clazz WHERE id = 1', 'write'),
        (616, 'ClazzApiServiceImpl', 'ClazzApiController', 'void（事务提交）', 'ret'),
        (656, 'ClazzApiController', '管理员', '204 No Content（无响应体）', 'ret'),
    ]
    acts = [('ClazzApiController', 110, 676, '#BAE6FD'), ('ClazzApiServiceImpl', 158, 632, '#DDD6FE'),
            ('ClazzApiMapper', 206, 590, '#99F6E4'), ('MySQL', 254, 586, '#CBD5E1')]
    return seq_page(lifelines, msgs, acts, (446, 148, 752, 490),
                    '事务边界 @Transactional · 迁移与删除同生共死', 708, width, sub,
                    [('1', '权限与参数前置校验', '仅管理员可调用；源 / 目标非空且不相同（400），两端都存在（404）'),
                     ('2', '先迁移、后删除', '把源班级的学生与教师 UPDATE 到目标班级，确认无遗漏后再删除源班级'),
                     ('3', '失败自动回滚', '任一步异常，学生与教师仍归属源班级，源班级不会被删除')],
                    '<b>回滚验证：</b>合并事务内若删除源班级失败，前两条 UPDATE 一并回滚，不产生“学生已迁移但班级仍存在”的中间态。',
                    '<b>ApiIntegrationTests 已断言</b>',
                    'SEQUENCE · 事务一致性', '班级合并顺序图（迁移学生与教师 → 删除源班级）',
                    '复杂业务涉及三张表写入：moveStudents、moveTeachers、deleteClazz 在同一事务内按序执行，保证原子性',
                    ['<span class="tag">POST /api/classes/{id}/merge</span>', '<span class="tag v">仅管理员</span>'])


JOBS = [
    ('10-权限矩阵图.png', fig_perm()),
    ('11-成绩录入顺序图.png', fig_seq_score()),
    ('12-班级合并顺序图.png', fig_seq_merge()),
]
if __name__ == '__main__':
    render_many(JOBS)
