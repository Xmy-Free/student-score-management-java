# -*- coding: utf-8 -*-
"""图 1-1 / 1-2 / 2-1 / 2-2：模块图、用例图、分层架构、工程目录全景。"""
from fig_common import head, note, page, render_many

IC = {
 'user': '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 'teacher': '<rect x="3" y="3.5" width="18" height="12" rx="2"/><path d="M8 20.5h8M12 15.5v5"/>',
 'clazz': '<path d="M3 20.5V8l9-4.5L21 8v12.5"/><path d="M9.5 20.5v-5.5h5v5.5"/>',
 'book': '<path d="M4.8 4.5A1.8 1.8 0 0 1 6.6 2.7H20v14.6H6.6a1.8 1.8 0 0 0-1.8 1.8Z"/><path d="M8.2 6.6h7.6M8.2 10.2h5.6"/>',
 'chart': '<path d="M4 19V5M4 19h16"/><rect x="7.2" y="11.6" width="2.8" height="4.6" rx="1"/><rect x="13" y="8" width="2.8" height="8.2" rx="1"/>',
 'key': '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M15.5 7.5l3 3M13 10l2 2"/>',
 'shield': '<path d="M12 3.2 20 6v6c0 4.3-3.3 7.4-8 9.2-4.7-1.8-8-4.9-8-9.2V6Z"/><path d="m9 12.2 2.2 2.2 4.2-4.4"/>',
 'resp': '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
 'alert': '<path d="M12 4.6 21 20H3Z"/><path d="M12 10v4.2M12 17.2h.01"/>',
 'list': '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
 'cache': '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',
 'check': '<path d="m5 12.5 4.5 4.5L19 7"/>',
 'lock': '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
 'folder': '<path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
 'flask': '<path d="M9 3.5h6M10 3.5v5.2L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8.7V3.5"/><path d="M7.5 15h9"/>',
 'db': '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
 'gear': '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>',
 'doc': '<path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20V5A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M14 3.5v4h4M8.5 12h7M8.5 16h5"/>',
 'layers': '<path d="m12 3 9 4.8-9 4.8-9-4.8Z"/><path d="m3 12.2 9 4.8 9-4.8M3 16.4l9 4.8 9-4.8"/>',
 'refresh': '<path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4v5h-5"/>',
}


def icon(name, size=22, color='currentColor', stroke=1.9):
    return (f'<span class="icon"><svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="{color}" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round">{IC[name]}</svg></span>')


# =====================================================================
# 图 1-1 功能模块与公共支撑层
# =====================================================================
def fig01():
    mods = [
        ('学生管理', '梁奕琦 · 组长', '#2563EB', '#EFF6FF', 'user', '/api/students',
         ['分页检索 · 班级筛选', '新增 / 编辑 / 删除', '级联清理成绩与选课']),
        ('教师管理', '林声鹏', '#0D9488', '#F0FDFA', 'teacher', '/api/teachers',
         ['分页筛选 · 带班级名', '新增 / 修改 / 删除', '有课禁删 · force 级联']),
        ('班级管理', '王灏然', '#7C3AED', '#F5F3FF', 'clazz', '/api/classes',
         ['分页统计班级人数', '名称唯一 · 班主任校验', '合并事务迁移成员']),
        ('课程管理', '茹日燊', '#0891B2', '#ECFEFF', 'book', '/api/courses',
         ['分页带出教师姓名', '容量校验 max ≥ 已选', '详情 Redis 缓存 + 失效']),
        ('成绩管理', '吴嘉乐', '#D97706', '#FFFBEB', 'chart', '/api/scores',
         ['关联学生 / 课程名', '录入补选课 · 刷人数', '重复录入 409 拦截']),
    ]
    cards = ''
    for name, owner, c, tint, ic, ep, feats in mods:
        lis = ''.join(f'<li>{f}</li>' for f in feats)
        cards += f'''<div class="mcard" style="--c:{c};--tint:{tint}">
          <div class="mhead"><div class="mtile">{icon(ic, 24, '#fff')}</div>
            <div><div class="mname">{name}</div><div class="mowner">主责 · {owner}</div></div></div>
          <ul class="mfeat">{lis}</ul>
          <div class="mep mono">{ep}</div></div>'''
    support = [
        ('key', '登录认证'), ('shield', '角色权限 @RequireRole'), ('resp', '统一响应 ApiResponse'),
        ('alert', '全局异常处理'), ('check', 'JSR-303 参数校验'), ('list', '分页封装 PageResult'), ('cache', 'Redis 缓存降级'),
    ]
    chips = ''.join(f'<div class="schip">{icon(i, 18, "#93C5FD")}<span>{t}</span></div>' for i, t in support)
    css = r'''
.top{display:flex;justify-content:center;margin-top:2px}
.brand{display:flex;align-items:center;gap:14px;padding:13px 28px 13px 16px;border-radius:16px;color:#fff;
 background:linear-gradient(135deg,#0B1220 0%,#13224A 55%,#1E1B4B 100%);box-shadow:0 12px 28px rgba(15,23,42,.22)}
.brand .lg{width:40px;height:40px;border-radius:11px;background:linear-gradient(135deg,#2563EB,#60A5FA);display:flex;align-items:center;justify-content:center}
.brand b{font-size:22px;font-weight:900;letter-spacing:.5px}
.brand small{display:block;font-size:13px;color:#93C5FD;letter-spacing:1.5px;font-weight:700;margin-top:1px}
.trunk{height:34px;display:flex;justify-content:center;position:relative}
.trunk::before{content:"";width:2px;height:100%;background:linear-gradient(#93C5FD,#BFDBFE)}
.mods{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:14px;padding-top:0}
.mods::before{content:"";position:absolute;top:-20px;left:9.5%;right:9.5%;height:2px;
 background:linear-gradient(90deg,transparent,#93C5FD 6%,#60A5FA 50%,#93C5FD 94%,transparent)}
.trunk{height:38px}
.mcard{position:relative;border:1.5px solid color-mix(in srgb,var(--c) 26%,#fff);border-radius:16px;padding:15px 15px 14px;
 background:linear-gradient(180deg,#fff 0%,var(--tint) 100%);box-shadow:0 9px 22px rgba(15,23,42,.06)}
.mcard::before{content:"";position:absolute;top:-32px;left:50%;width:2px;height:32px;background:#93C5FD}
.mcard::after{content:"";position:absolute;top:-12px;left:calc(50% - 11px);width:22px;height:22px;border-radius:50%;
 background:#fff;border:2px solid var(--c);box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 14%,#fff)}
.mhead{display:flex;align-items:center;gap:10px;padding-bottom:11px;border-bottom:1.5px dashed color-mix(in srgb,var(--c) 22%,#fff)}
.mtile{width:40px;height:40px;border-radius:11px;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 62%,#fff));display:flex;align-items:center;justify-content:center;flex:none}
.mname{font-size:20.5px;font-weight:900;color:var(--c);letter-spacing:.3px;line-height:1.2}
.mowner{font-size:13.5px;color:#64748B;margin-top:3px;font-weight:600}
.mfeat{list-style:none;margin:11px 0 12px;display:flex;flex-direction:column;gap:7px}
.mfeat li{font-size:15px;line-height:1.35;color:#334155;padding-left:15px;position:relative;font-weight:500}
.mfeat li::before{content:"";position:absolute;left:0;top:7px;width:6px;height:6px;border-radius:50%;background:var(--c);opacity:.75}
.mep{font-size:13px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 9%,#fff);
 border:1px solid color-mix(in srgb,var(--c) 20%,#fff);border-radius:8px;padding:5px 8px;text-align:center;letter-spacing:.2px}
.converge{height:34px;display:flex;align-items:center;justify-content:center;position:relative}
.converge::before{content:"";width:2px;height:100%;background:linear-gradient(#BFDBFE,#64748B)}
.converge span{position:absolute;background:#fff;border:1.5px solid #DBEAFE;color:#1D4ED8;font-size:13px;font-weight:800;
 padding:4px 14px;border-radius:999px;letter-spacing:.8px}
.band{margin-top:0;border-radius:18px;padding:17px 20px;color:#fff;display:grid;grid-template-columns:168px 1fr;gap:18px;align-items:center;
 background:radial-gradient(500px 180px at 12% 0%,rgba(37,99,235,.5),transparent 70%),linear-gradient(120deg,#0B1220,#111C33 55%,#1E1B4B);
 box-shadow:0 14px 30px rgba(15,23,42,.24);border:1px solid rgba(147,197,253,.2)}
.blabel b{display:block;font-size:19px;font-weight:900;letter-spacing:.5px}
.blabel small{display:block;font-size:12.5px;color:#93C5FD;letter-spacing:1.8px;font-weight:700;margin-top:3px}
.blabel em{display:block;font-style:normal;font-size:13px;color:#CBD5E1;margin-top:5px;line-height:1.4}
.schips{display:flex;flex-wrap:wrap;gap:8px}
.schip{display:flex;align-items:center;gap:6px;font-size:14.5px;font-weight:600;padding:7px 11px;border-radius:9px;
 background:rgba(255,255,255,.075);border:1px solid rgba(255,255,255,.14);white-space:nowrap}
'''
    body = head('MODULES · 功能划分', '五大并列业务模块 + 公共支撑层',
                '每名成员独立负责一个模块，从表设计、接口实现到联调交付；公共支撑层以统一契约横切全部模块',
                ['<span class="tag">5 个业务模块</span>', '<span class="tag v">1 个支撑层</span>']) + f'''
      <div class="top"><div class="brand"><div class="lg">{icon('doc', 22, '#fff')}</div>
        <div><b>学生成绩管理系统</b><small>STUDENTMANAGER · 教务信息管理</small></div></div></div>
      <div class="trunk"></div>
      <div class="mods">{cards}</div>
      <div class="converge"><span>统一契约 · 横切所有模块</span></div>
      <div class="band"><div class="blabel"><b>公共支撑层</b><small>SHARED FOUNDATION</small>
        <em>组员兼任 · 全局复用</em></div><div class="schips">{chips}</div></div>
      ''' + note('<b>数据关联：</b>学生 → 班级；教师 → 班级；课程 → 教师；成绩 → 学生 + 课程；选课表维护学生与课程的多对多关系。',
                 '<b>模块间自洽 · 外键约束 · 事务一致</b>')
    return page(css, body)


# =====================================================================
# 图 1-2 角色用例图（泳道化，避免连线交叉）
# =====================================================================
def fig02():
    roles = [
        ('管理员', 'role = 1', '#2563EB', '#EFF6FF', 'shield',
         '全部模块的查询、新增、修改、删除，以及班级合并',
         ['学生管理', '教师管理', '班级管理', '课程管理', '成绩管理', '班级合并', '删除任意数据']),
        ('教师', 'role = 3', '#0D9488', '#F0FDFA', 'teacher',
         '学生 / 教师 / 班级 / 课程查询与维护，成绩录入与修改；无删除权限',
         ['学生 / 教师 / 班级管理（查·增·改）', '课程管理（查·增·改）', '成绩录入与修改', '成绩查询（全部）']),
        ('学生', 'role = 2', '#7C3AED', '#F5F3FF', 'user',
         '仅可查询课程与本人成绩，不能进行任何写操作',
         ['课程查询', '成绩查询（仅本人）', '个人中心']),
    ]
    rows = ''
    for name, code, c, tint, ic, desc, cases in roles:
        pills = ''.join(f'<span class="uc">{icon("check", 14, "{0}")}{x}</span>'.format(c) for x in cases)
        rows += f'''<div class="actor" style="--c:{c};--tint:{tint}">
            <div class="aico">{icon(ic, 26, '#fff')}</div>
            <div><div class="aname">{name}</div><div class="acode mono">{code}</div></div>
          </div>
          <div class="lane" style="--c:{c};--tint:{tint}">
            <div class="ldesc">{desc}</div>
            <div class="ucs">{pills}</div>
          </div>'''
    css = r'''
.diagram{display:grid;grid-template-columns:196px 1fr;column-gap:34px;row-gap:14px;align-items:stretch;position:relative}
.bhead{grid-column:2;display:flex;align-items:center;justify-content:center;gap:10px;height:42px;border-radius:12px;
 background:linear-gradient(120deg,#0B1220,#1E1B4B);color:#fff;font-size:15.5px;font-weight:800;letter-spacing:1.5px;
 box-shadow:0 8px 18px rgba(15,23,42,.16)}
.bhead small{color:#93C5FD;font-size:12px;letter-spacing:1.8px;font-weight:700}
.actor{position:relative;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,var(--tint),#fff);
 border:1.5px solid color-mix(in srgb,var(--c) 30%,#fff);box-shadow:0 6px 16px rgba(15,23,42,.05)}
.actor::after{content:"";position:absolute;right:-34px;top:50%;width:34px;height:2.5px;background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 50%,#fff))}
.actor::before{content:"";position:absolute;right:-34px;top:calc(50% - 6px);border-left:9px solid var(--c);border-top:6px solid transparent;border-bottom:6px solid transparent}
.aico{width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 65%,#fff));flex:none}
.aname{font-size:20px;font-weight:900;color:#0F172A;line-height:1.2}
.acode{font-size:12.5px;font-weight:700;color:var(--c);background:#fff;border:1px solid color-mix(in srgb,var(--c) 25%,#fff);border-radius:6px;padding:1px 7px;display:inline-block;margin-top:4px}
.lane{border:1.5px solid color-mix(in srgb,var(--c) 22%,#fff);border-left:4px solid var(--c);border-radius:14px;padding:13px 16px;
 background:linear-gradient(90deg,var(--tint) 0%,#fff 55%);display:flex;flex-direction:column;gap:10px;box-shadow:0 6px 16px rgba(15,23,42,.045)}
.ldesc{font-size:14.5px;color:#475569;font-weight:600;line-height:1.45}
.ucs{display:flex;flex-wrap:wrap;gap:8px}
.uc{display:inline-flex;align-items:center;gap:5px;font-size:14.5px;font-weight:700;color:#1F2937;background:#fff;
 border:1.5px solid color-mix(in srgb,var(--c) 30%,#fff);border-radius:999px;padding:5px 12px 5px 9px;box-shadow:0 2px 6px rgba(15,23,42,.04);white-space:nowrap}
.uc svg{color:var(--c)}
.pub{margin-top:14px;display:flex;align-items:center;gap:14px;padding:13px 16px;border-radius:14px;background:#F8FAFC;border:1.5px dashed #CBD5E1}
.pub .pt{font-size:14.5px;font-weight:900;color:#0F172A;white-space:nowrap;display:flex;align-items:center;gap:7px}
.pub .pi{display:flex;flex-wrap:wrap;gap:7px;font-size:14px;color:#475569;font-weight:600}
.pub .pi span{background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:4px 9px;white-space:nowrap}
'''
    body = head('USE CASES · 角色视角', '三类角色用例图（按角色泳道组织）',
                '系统边界内按角色划分用例泳道，避免传统用例图连线交叉；权限最终由后端 AuthInterceptor + @RequireRole 强制校验',
                ['<span class="tag">3 类角色</span>', '<span class="tag g">后端鉴权</span>']) + f'''
      <div class="diagram">
        <div></div><div class="bhead">系统边界 · 学生成绩管理系统 <small>STUDENTMANAGER</small></div>
        {rows}
      </div>
      <div class="pub"><div class="pt">{icon('lock', 18, '#2563EB')}公共入口与边界</div>
        <div class="pi"><span>登录 / 退出</span><span>未登录访问业务接口 → 401</span><span>角色不匹配 → 403</span>
        <span>学生成绩查询由 Controller 强制注入本人 studentId</span></div></div>
      ''' + note('<b>说明：</b>学生角色无法访问学生 / 教师 / 班级接口（类级 @RequireRole 仅 1、3）；课程查询对三类角色开放；所有 DELETE 接口仅管理员可用。',
                 '<b>权限判断全部落在后端</b>')
    return page(css, body)


# =====================================================================
# 图 2-1 系统分层架构
# =====================================================================
def fig03():
    layers = [
        ('L5', '表现层', 'View', '#2563EB', '#EFF6FF', 'Thymeleaf 3.1 · 原生 JS · 设计令牌 CSS',
         ['templates/*.html', 'static/js/app.js', 'static/css/app.css'],
         '服务端模板渲染登录、工作台、五模块列表与个人中心；fragments/shell.html 统一外壳，原生 JS 封装请求 / 抽屉 / Toast，适配 1440 / 1024 / 390 三档宽度',
         ['10 个模板 · 4,690 行', 'CSS 1,780 行', '1440 / 390 响应式']),
        ('L4', '控制层', 'Controller', '#0891B2', '#ECFEFF', '@RestController · @RequestMapping',
         ['api/*/controller', 'controller/*.java'],
         '接收 HTTP 请求并完成参数绑定，@Valid 触发 JSR-303 校验；只返回 ApiResponse 或 ResponseEntity，不写业务逻辑，也绝不直接调用 Mapper',
         ['8 个 REST 控制器', '@Valid 参数校验', '@RequireRole 声明']),
        ('L3', '业务层', 'Service', '#7C3AED', '#F5F3FF', '@Service · 事务与缓存编排',
         ['api/*/service/impl', 'service/Impl'],
         '业务校验（存在性 / 唯一性 / 容量 / 重复录入）；跨表写操作统一在 @Transactional 中完成；课程详情通过 @Cacheable / @CacheEvict 接入缓存',
         ['@Transactional 事务边界', 'BusinessException 业务异常', '@Cacheable / @CacheEvict']),
        ('L2', '数据层', 'Mapper / DAO', '#0D9488', '#F0FDFA', 'MyBatis 3 · 手写 XML 映射',
         ['mapper/*.java', 'resources/mapper/*.xml'],
         'Mapper 接口与 XML 绑定；列表查询使用手写多表关联 SQL 带出学生姓名、课程名称、班级人数等关联字段，并支持动态条件与 LIMIT 分页',
         ['13 个 Mapper 接口', '12 个 XML · 1,050 行', '手写关联查询']),
        ('L1', '存储层', 'Storage', '#334155', '#F1F5F9', 'MySQL 8.0 · Redis 兼容实例',
         ['studentmanager 库', 'Redis 127.0.0.1:6379'],
         '核心 6 表（学生 / 教师 / 班级 / 课程 / 成绩 / 选课）通过外键关联，另含管理员、考勤、请假辅助表；Redis 缓存课程详情，TTL 600 秒，故障自动降级查库',
         ['InnoDB · utf8', '课程缓存 TTL 600s', 'CacheErrorHandler 降级']),
    ]
    blocks = ''
    for i, (no, zh, en, c, tint, tech, chips, desc, tags) in enumerate(layers):
        ch = ''.join(f'<span class="mchip mono">{x}</span>' for x in chips)
        tg = ''.join(f'<span class="ltag">{x}</span>' for x in tags)
        blocks += f'''<div class="layer" style="--c:{c};--tint:{tint}">
            <div class="lay-l"><div class="lno mono">{no}</div><div class="lzh">{zh}</div><div class="len">{en}</div></div>
            <div class="lay-r"><div class="lay-top"><div class="tech">{tech}</div><div class="mchips">{ch}</div></div>
              <div class="lay-desc">{desc}</div><div class="ltags">{tg}</div></div>
          </div>'''
        if i < len(layers) - 1:
            lab = ['HTTP 请求 / 模板渲染', 'Controller 调用 Service 接口', 'Service 经 Mapper 读写数据库', 'JDBC / MyBatis 执行 SQL'][i]
            down = ['调用 ↓ · 视图返回 ↑', '调用 ↓ · VO 返回 ↑', '调用 ↓ · 结果映射 ↑', 'SQL ↓ · ResultSet ↑'][i]
            blocks += f'<div class="larrow"><span>{down}</span></div>'
    cut = [
        ('01', 'ApiResponse', '统一响应结构 {code, message, data, timestamp}'),
        ('02', 'GlobalExceptionHandler', '业务异常 / 参数异常统一包装为 JSON'),
        ('03', 'AuthInterceptor + @RequireRole', '登录校验 401 · 角色鉴权 403 · 方法注解优先'),
        ('04', 'Spring AOP 事务', '@Transactional 在 Service 层统一回滚'),
        ('05', 'Spring Cache + Redis', '@Cacheable / @CacheEvict · CacheErrorHandler 降级'),
    ]
    cuts = ''.join(f'''<div class="cut"><div class="cnum mono">{n}</div><div><div class="cname mono">{nm}</div><div class="cdesc">{ds}</div></div></div>''' for n, nm, ds in cut)
    css = r'''
.arch{display:grid;grid-template-columns:54px 1fr 236px;gap:14px;align-items:stretch}
.rail{border-radius:14px;background:linear-gradient(180deg,#0B1220,#1E293B);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:16px 0 14px;box-shadow:0 10px 24px rgba(15,23,42,.2)}
.rail .rt{writing-mode:vertical-rl;text-orientation:upright;color:#fff;font-size:15px;font-weight:800;letter-spacing:7px}
.rail .rs{writing-mode:vertical-rl;color:#93C5FD;font-size:11px;font-weight:700;letter-spacing:3px}
.rail .ra{color:#60A5FA;font-size:17px;line-height:1}
.layers{display:flex;flex-direction:column}
.layer{display:grid;grid-template-columns:128px 1fr;border-radius:15px;overflow:hidden;border:1.5px solid color-mix(in srgb,var(--c) 26%,#fff);
 background:linear-gradient(90deg,var(--tint) 0%,#fff 46%);box-shadow:0 6px 16px rgba(15,23,42,.05)}
.lay-l{background:linear-gradient(150deg,var(--c),color-mix(in srgb,var(--c) 68%,#0B1220));color:#fff;padding:12px 10px 11px;display:flex;flex-direction:column;justify-content:center}
.lno{font-size:11.5px;font-weight:700;color:rgba(255,255,255,.72);letter-spacing:1.2px}
.lzh{font-size:20px;font-weight:900;letter-spacing:1.5px;line-height:1.25;margin-top:2px}
.len{font-size:11.5px;font-weight:700;color:rgba(255,255,255,.82);letter-spacing:1.1px;margin-top:2px}
.lay-r{padding:10px 16px 10px 14px;display:flex;flex-direction:column;gap:6px;justify-content:center}
.lay-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tech{font-size:13.5px;font-weight:800;color:var(--c);letter-spacing:.2px}
.mchips{display:flex;gap:5px;flex-wrap:wrap;margin-left:auto}
.mchip{font-size:12px;font-weight:600;color:#475569;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;padding:2px 7px}
.lay-desc{font-size:14.2px;line-height:1.55;color:#334155}
.ltags{display:flex;gap:6px;flex-wrap:wrap}
.ltag{font-size:12.5px;font-weight:700;color:var(--c);background:var(--tint);border:1px solid color-mix(in srgb,var(--c) 20%,#fff);border-radius:6px;padding:2px 8px}
.larrow{height:23px;display:flex;align-items:center;gap:9px;padding:0 10px}
.larrow::before,.larrow::after{content:"";flex:1;height:1.5px;background:repeating-linear-gradient(90deg,#CBD5E1 0 5px,transparent 5px 10px)}
.larrow span{font-size:11.5px;font-weight:800;color:#64748B;letter-spacing:.4px;white-space:nowrap}
.cross{border-radius:16px;padding:15px 14px;color:#fff;display:flex;flex-direction:column;
 background:radial-gradient(300px 200px at 100% 0%,rgba(124,58,237,.45),transparent 70%),linear-gradient(160deg,#0B1220,#141E3C 58%,#1E1B4B);
 border:1px solid rgba(147,197,253,.22);box-shadow:0 12px 26px rgba(15,23,42,.22)}
.cross h4{font-size:18px;font-weight:900;letter-spacing:.8px}
.cross .ce{font-size:10.5px;color:#93C5FD;font-weight:700;letter-spacing:1.8px;margin-top:2px;margin-bottom:10px}
.cut{display:flex;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,.1)}
.cnum{font-size:11px;font-weight:800;color:#60A5FA;padding-top:2px;width:18px;flex:none}
.cname{font-size:12.8px;font-weight:800;color:#E0E7FF;line-height:1.3;word-break:break-word}
.cdesc{font-size:11.8px;color:#CBD5E1;line-height:1.45;margin-top:2px}
.cross .cf{margin-top:auto;padding-top:9px;border-top:1px dashed rgba(255,255,255,.2);font-size:11.8px;color:#93C5FD;font-weight:700;text-align:center}
'''
    body = head('ARCHITECTURE · 分层设计', '系统分层架构与横切关注点',
                '表现层 → 控制层 → 业务层 → 数据层 → 存储层；Controller 不直接调用 Mapper，事务边界设在 Service 层，横切能力贯穿各层',
                ['<span class="tag">4 层 + 存储</span>', '<span class="tag v">横切 5 项</span>']) + f'''
      <div class="arch">
        <div class="rail"><div class="rt">请 求 链 路</div><div class="ra">▼</div><div class="rs">HTTP REQUEST FLOW</div></div>
        <div class="layers">{blocks}</div>
        <div class="cross"><h4>横切关注点</h4><div class="ce">CROSS-CUTTING CONCERNS</div>{cuts}
          <div class="cf">贯穿 L1–L5 · 业务代码零侵入</div></div>
      </div>
      ''' + note('<b>依赖方向：</b>上层依赖下层抽象（Service 接口），下层不感知上层；所有请求统一经 Controller → Service → Mapper 三层流转。',
                 '<b>架构约束：不允许跨层调用</b>')
    return page(css, body)


# =====================================================================
# 图 2-2 工程目录职责全景
# =====================================================================
def fig04():
    def subrow(ic, path, desc, c):
        return f'''<div class="srow"><span class="sic" style="color:{c}">{icon(ic, 17, c)}</span>
          <span class="spath mono">{path}</span><span class="sdesc">{desc}</span></div>'''
    css = r'''
.root{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:15px;color:#fff;
 background:linear-gradient(120deg,#0B1220,#13224A 60%,#1E1B4B);box-shadow:0 10px 22px rgba(15,23,42,.2);margin-bottom:16px}
.root .ri{width:40px;height:40px;border-radius:11px;background:linear-gradient(135deg,#2563EB,#60A5FA);display:flex;align-items:center;justify-content:center;flex:none}
.root .rp{font-size:21px;font-weight:800;letter-spacing:.3px}
.root .rs{font-size:13.5px;color:#93C5FD;margin-top:2px;font-weight:600}
.root .rb{margin-left:auto;display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end}
.rbadge{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);color:#E0E7FF;white-space:nowrap}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:13px}
.gcard{border:1.5px solid #E2E8F0;border-radius:16px;padding:14px 16px 13px;background:#fff;box-shadow:0 7px 20px rgba(15,23,42,.05);position:relative;overflow:hidden}
.gcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
.gcard.big{grid-column:span 7;background:linear-gradient(150deg,#fff 60%,var(--tint))}
.gcard.mid{grid-column:span 5;background:linear-gradient(150deg,#fff 60%,var(--tint))}
.gcard.sm{grid-column:span 3}
.gh{display:flex;align-items:center;gap:9px;margin-bottom:7px}
.gtile{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:var(--c);color:#fff;flex:none}
.gpath{font-size:18px;font-weight:800;color:#0F172A;letter-spacing:.1px}
.gpath small{font-family:"Noto Sans SC";font-size:12px;font-weight:700;color:#64748B;margin-left:4px}
.gmet{margin-left:auto;font-size:12.5px;font-weight:800;color:var(--c);background:#fff;border:1.5px solid color-mix(in srgb,var(--c) 26%,#fff);border-radius:999px;padding:3px 10px;white-space:nowrap}
.grole{font-size:15.5px;font-weight:800;color:#1E293B;line-height:1.4}
.gdesc{font-size:13.6px;color:#64748B;line-height:1.55;margin-top:3px}
.gchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.gchip{font-size:12.8px;font-weight:600;color:#334155;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:7px;padding:3px 8px;white-space:nowrap}
.gchip b{color:var(--c);font-weight:800}
.srows{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.srow{display:flex;align-items:center;gap:7px;font-size:13.4px;line-height:1.4}
.spath{font-weight:700;color:#1E293B;white-space:nowrap}
.sdesc{color:#64748B}
.sic{display:inline-flex}
'''
    body = head('CODEBASE MAP · 工程结构', '工程源码目录职责全景',
                '仓库根目录 studentmanager-master/ 的顶层组织：后端源码、资源与页面、自动化测试、工程脚本、建库脚本与构建说明',
                ['<span class="tag">98 Java 文件</span>', '<span class="tag v">6,601 行 Java</span>']) + f'''
      <div class="root"><div class="ri">{icon('folder', 21, '#fff')}</div>
        <div><div class="rp mono">studentmanager-master/</div><div class="rs">Spring Boot 3.2.5 · MyBatis 3.0.3 · MySQL 8.0 · Thymeleaf 3.1 · Redis</div></div>
        <div class="rb"><span class="rbadge">JDK 17+</span><span class="rbadge">Maven 3.9</span><span class="rbadge">Git 仓库</span></div></div>
      <div class="grid">
        <div class="gcard big" style="--c:#2563EB;--tint:#EFF6FF">
          <div class="gh"><div class="gtile">{icon('folder', 19, '#fff')}</div><div class="gpath mono">src/main/java/<small>后端 Java 源码</small></div><div class="gmet">98 文件 · 6,601 行</div></div>
          <div class="grole">后端主体：Spring Boot 启动类 + 9 个业务与基础包</div>
          <div class="gdesc">REST 业务按模块纵向分包（api/*），公共契约、配置、页面控制器、实体、拦截器、Mapper、Service、工具类按职责横向分包；严格保持 Controller → Service → Mapper 调用方向。</div>
          <div class="gchips"><span class="gchip"><b>api/</b> 6 个 REST 模块</span><span class="gchip"><b>common/</b> 统一契约与鉴权</span>
            <span class="gchip"><b>config/</b> Redis·MVC 配置</span><span class="gchip"><b>controller/</b> 页面控制器</span>
            <span class="gchip"><b>domain/</b> 实体类</span><span class="gchip"><b>mapper/</b> MyBatis 接口</span>
            <span class="gchip"><b>service/</b> 页面业务</span><span class="gchip"><b>interceptors/</b> 拦截器</span><span class="gchip"><b>util/</b> 工具类</span></div>
        </div>
        <div class="gcard mid" style="--c:#7C3AED;--tint:#F5F3FF">
          <div class="gh"><div class="gtile">{icon('folder', 19, '#fff')}</div><div class="gpath mono">src/main/resources/<small>资源</small></div><div class="gmet">配置 · 模板 · 静态资源</div></div>
          <div class="grole">MyBatis SQL、Thymeleaf 页面与前端运行时</div>
          <div class="srows">
            {subrow('db', 'mapper/', '12 个 XML · 1,050 行手写 SQL 映射', '#7C3AED')}
            {subrow('doc', 'templates/', '10 个 Thymeleaf 页面 · 4,690 行', '#2563EB')}
            {subrow('gear', 'static/', 'css / js / vendor / h-ui / easyui', '#0D9488')}
            {subrow('check', 'application.yml', '数据源、MyBatis、Redis、上传大小', '#D97706')}
          </div>
        </div>
        <div class="gcard sm" style="--c:#0D9488;--tint:#F0FDFA">
          <div class="gh"><div class="gtile">{icon('flask', 19, '#fff')}</div><div class="gpath mono">src/test/</div></div>
          <div class="grole">自动化测试</div>
          <div class="gdesc">4 个测试类，36 个用例全部通过；test profile 用 Caffeine 替代 Redis。</div>
          <div class="gchips"><span class="gchip"><b>java/</b> 1,113 行</span><span class="gchip"><b>resources/</b> application-test.yml</span></div>
        </div>
        <div class="gcard sm" style="--c:#D97706;--tint:#FFFBEB">
          <div class="gh"><div class="gtile">{icon('gear', 19, '#fff')}</div><div class="gpath mono">scripts/</div></div>
          <div class="grole">工程脚本</div>
          <div class="gdesc">一键启动、浏览器 E2E、图表生成与报告排版脚本，共 7 个文件。</div>
          <div class="gchips"><span class="gchip"><b>start-all.ps1</b></span><span class="gchip"><b>e2e.mjs</b></span><span class="gchip"><b>charts/</b></span><span class="gchip"><b>report/</b></span></div>
        </div>
        <div class="gcard sm" style="--c:#E11D48;--tint:#FFF1F2">
          <div class="gh"><div class="gtile">{icon('db', 19, '#fff')}</div><div class="gpath mono">sql.sql</div></div>
          <div class="grole">建库脚本</div>
          <div class="gdesc">创建 studentmanager 库、全部表结构与演示数据，README 中给出导入命令。</div>
          <div class="gchips"><span class="gchip"><b>9 张表</b></span><span class="gchip">建库 + 种子数据</span></div>
        </div>
        <div class="gcard sm" style="--c:#475569;--tint:#F8FAFC">
          <div class="gh"><div class="gtile">{icon('doc', 19, '#fff')}</div><div class="gpath mono">pom.xml · README</div></div>
          <div class="grole">构建与交付说明</div>
          <div class="gdesc">Maven 依赖与打包配置；README 写明建库位置、初始化配置、启动方式与默认账号。</div>
          <div class="gchips"><span class="gchip"><b>target/</b> 构建产物不入库</span></div>
        </div>
      </div>
      ''' + note('<b>阅读顺序：</b>顶层 6 个目录 → 后端包结构（图 2-3）→ 资源与前端（图 2-4）→ 测试与脚本（图 2-5）。',
                 '<b>代码规模：</b>Java 6,601 行 · XML 1,050 行 · 模板 4,690 行')
    return page(css, body)


JOBS = [
    ('01-功能模块图.png', fig01()),
    ('02-用例图.png', fig02()),
    ('03-分层架构图.png', fig03()),
    ('04-工程目录全景图.png', fig04()),
]
if __name__ == '__main__':
    render_many(JOBS)
