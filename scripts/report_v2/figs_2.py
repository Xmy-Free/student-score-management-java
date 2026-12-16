# -*- coding: utf-8 -*-
"""图 2-3 / 2-4 / 2-5 / 2-6(ER) / 2-7(类图) / 2-8(权限矩阵) 以及新增目录图。"""
from fig_common import head, note, page, render_many
from figs_1 import icon


# =====================================================================
# 图 2-3 后端包结构职责图
# =====================================================================
def fig_backend():
    mods = [
        ('auth', '认证登录', '#475569', '#F1F5F9', '5', '273', '登录 / 登出 · Session 会话'),
        ('student', '学生管理', '#2563EB', '#EFF6FF', '6', '478', '带班级名 · 班级校验 · 级联删'),
        ('teacher', '教师管理', '#0D9488', '#F0FDFA', '6', '469', '工号唯一 · 有课禁删 · force'),
        ('clazz', '班级管理', '#7C3AED', '#F5F3FF', '5', '323', '人数统计 · 名称唯一 · 合并事务'),
        ('course', '课程管理', '#0891B2', '#ECFEFF', '6', '435', '带教师名 · 容量校验 · 详情缓存'),
        ('score', '成绩管理', '#D97706', '#FFFBEB', '6', '441', '关联列表 · 补选课 · 重复录入 409'),
    ]
    minis = ''
    for key, nm, c, tint, nf, ln, ds in mods:
        minis += f'''<div class="am" style="--c:{c};--tint:{tint}">
            <div class="amt"><span class="amk mono">/api/{key}</span><span class="amnm">{nm}</span></div>
            <div class="amds">{ds}</div>
            <div class="amft"><span class="amc">{nf} 文件 · {ln} 行</span><span class="amlayers mono">controller · service · impl · dto · vo</span></div></div>'''
    pkgs = [
        ('common', '9 类 · 502 行', '#2563EB', '#EFF6FF', '公共契约与鉴权',
         'REST 统一响应、异常与登录拦截；被 api/* 与页面控制器共同复用',
         ['ApiResponse', 'GlobalExceptionHandler', 'AuthInterceptor', 'RequireRole', 'CurrentUser', 'ErrorCode', 'BusinessException', 'PageResult', 'ApiWebConfig']),
        ('config', '2 类 · 124 行', '#7C3AED', '#F5F3FF', '基础设施配置',
         'Redis 缓存管理器、key 前缀、TTL、序列化与故障降级；注册拦截器',
         ['RedisCacheConfig', 'SpringmvcConfig']),
        ('controller', '7 类 · 1,416 行', '#0891B2', '#ECFEFF', 'Thymeleaf 页面控制器',
         '页面路由与后台表单操作，经 legacy Service 访问数据；与 /api/** 并行',
         ['StudentController', 'TeacherController', 'ClazzController', 'CourseController', 'ScoreController', 'SystemController', 'AdminController']),
        ('domain', '8 类 · 454 行', '#0D9488', '#F0FDFA', '数据库实体（POJO）',
         '字段与表结构一一对应，作为 MyBatis 参数 / 结果映射的承载对象',
         ['Student', 'Teacher', 'Clazz', 'Course', 'Score', 'SelectedCourse', 'Admin', 'Grade']),
        ('interceptors', '2 类 · 85 行', '#475569', '#F1F5F9', '页面侧拦截器',
         '对非 /api/** 页面请求做登录会话与旧后台角色校验',
         ['LoginInterceptor', 'LegacyAuthInterceptor']),
        ('mapper', '13 接口 · 430 行', '#7C3AED', '#F5F3FF', 'MyBatis Mapper 接口',
         '只有接口定义，SQL 全部写在 resources/mapper/*.xml；6 个 *ApiMapper 服务 REST',
         ['StudentApiMapper', 'TeacherApiMapper', 'ClazzApiMapper', 'CourseApiMapper', 'ScoreApiMapper', 'AdminMapper', 'StudentMapper', '…']),
        ('service/ + Impl', '14 类 · 656 行', '#D97706', '#FFFBEB', '页面业务 Service',
         '7 个业务接口 + 7 个实现（Impl/），支撑页面控制器与登录认证，与 api/*/service 分层对应',
         ['StudentService', 'TeacherService', 'ClazzService', 'CourseService', 'ScoreService', 'SelectedCourseService', 'AdminService']),
        ('util', '8 类 · 498 行', '#E11D48', '#FFF1F2', '通用工具集',
         '验证码、分页封装、学号 / 工号生成、日期、上传与常量定义',
         ['CpachaUtil', 'PageBean', 'AjaxResult', 'SnGenerateUtil', 'UploadUtil', 'DateFormatUtil', 'Const', 'Data']),
    ]
    cards = ''
    for path, met, c, tint, role, desc, classes in pkgs:
        cls = ''.join(f'<span class="cls mono">{x}</span>' for x in classes)
        cards += f'''<div class="pkg" style="--c:{c};--tint:{tint}">
            <div class="pkgh"><div class="pkir">{icon('folder', 17, '#fff')}</div><div class="pkgp mono">{path}/</div><div class="pkgm">{met}</div></div>
            <div class="pkgr">{role}</div><div class="pkgd">{desc}</div><div class="pkgs">{cls}</div></div>'''
    css = r'''
.apicard{border:1.6px solid #BFDBFE;border-radius:18px;padding:15px 16px 14px;background:linear-gradient(160deg,#F8FBFF,#fff 58%);box-shadow:0 10px 24px rgba(37,99,235,.07);margin-bottom:13px}
.apihead{display:flex;align-items:center;gap:9px;margin-bottom:5px}
.apihead .ai{width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,#2563EB,#60A5FA);display:flex;align-items:center;justify-content:center;color:#fff}
.apihead .ap{font-size:20px;font-weight:900;color:#0F172A}
.apihead .ameta{margin-left:auto;font-size:13px;font-weight:800;color:#1D4ED8;background:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:999px;padding:3px 11px}
.apidesc{font-size:14.2px;color:#475569;line-height:1.5;margin-bottom:11px}
.apidesc b{color:#1D4ED8}
.amods{display:grid;grid-template-columns:repeat(6,1fr);gap:9px}
.am{border:1.5px solid color-mix(in srgb,var(--c) 24%,#fff);border-radius:12px;padding:9px 8px 8px;background:linear-gradient(180deg,#fff,var(--tint));display:flex;flex-direction:column;gap:4px;min-width:0}
.amt{display:flex;align-items:center;gap:5px;flex-wrap:nowrap}
.amk{font-size:10.5px;font-weight:700;color:var(--c);background:#fff;border:1px solid color-mix(in srgb,var(--c) 22%,#fff);border-radius:5px;padding:1px 4px;white-space:nowrap}
.amnm{font-size:14px;font-weight:900;color:#0F172A;white-space:nowrap}
.amds{font-size:11.9px;line-height:1.42;color:#475569;min-height:34px}
.amft{display:flex;flex-direction:column;gap:2px;border-top:1px dashed color-mix(in srgb,var(--c) 22%,#fff);padding-top:5px;margin-top:auto}
.amc{font-size:11px;font-weight:800;color:var(--c);white-space:nowrap}
.amlayers{font-size:8.9px;color:#64748B;letter-spacing:-.35px;white-space:nowrap}
.pkggrid{display:grid;grid-template-columns:repeat(4,1fr);gap:11px}
.pkg{border:1.5px solid color-mix(in srgb,var(--c) 20%,#fff);border-left:4px solid var(--c);border-radius:13px;padding:10px 12px 10px;background:linear-gradient(160deg,#fff 62%,var(--tint));box-shadow:0 5px 14px rgba(15,23,42,.04)}
.pkgh{display:flex;align-items:center;gap:6px}
.pkir{width:26px;height:26px;border-radius:7px;background:var(--c);display:flex;align-items:center;justify-content:center;flex:none}
.pkgp{font-size:16px;font-weight:900;color:#0F172A}
.pkgm{margin-left:auto;font-size:11px;font-weight:800;color:var(--c);white-space:nowrap}
.pkgr{font-size:14px;font-weight:800;color:#1E293B;margin-top:5px}
.pkgd{font-size:12.2px;color:#64748B;line-height:1.48;margin-top:2px;min-height:36px}
.pkgs{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.cls{font-size:10.8px;font-weight:600;color:#475569;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:5px;padding:1px 5px}
'''
    body = head('PACKAGES · 后端包结构', '后端 Java 包结构与职责地图',
                'src/main/java/com/wdd/studentmanager/：api 按业务模块纵向分包，其余包按技术职责横向分层，共 98 个 Java 文件 · 6,601 行',
                ['<span class="tag">9 个包</span>', '<span class="tag v">6 个 REST 模块</span>']) + f'''
      <div class="apicard">
        <div class="apihead"><div class="ai">{icon('layers', 19, '#fff')}</div><div class="ap mono">api/</div>
          <div class="ameta">6 模块 · 34 文件 · 2,419 行 · REST 接口层</div></div>
        <div class="apidesc"><b>按业务模块纵向切分：</b>每个模块内部保持 controller（@RestController）→ service（接口）→ impl（@Transactional 实现）分层，dto 承接 @Valid 入参，vo 作为响应视图；认证模块复用 legacy Service 校验账号密码并写入 Session。</div>
        <div class="amods">{minis}</div>
      </div>
      <div class="pkggrid">{cards}</div>
      ''' + note('<b>依赖规则：</b>api 模块只依赖自己的 Mapper 与公共层，不跨模块调用对方 Service；页面控制器与 REST 控制器共享 domain / mapper / util 基础设施。',
                 '<b>横切公共层：</b>common · config · util')
    return page(css, body)


# =====================================================================
# 图 2-4 资源与前端目录职责图
# =====================================================================
def fig_resources():
    xml_rest = ['StudentApiMapper.xml 108', 'TeacherApiMapper.xml 102', 'ClazzApiMapper.xml 107', 'CourseApiMapper.xml 102', 'ScoreApiMapper.xml 105']
    xml_page = ['StudentMapper.xml 131', 'ScoreMapper.xml 95', 'TeacherMapper.xml 91', 'CourseMapper.xml 83', 'SelectedCourse.xml 59', 'ClazzMapper.xml 49', 'AdminMapper.xml 11']
    rest_chips = ''.join(f'<span class="xchip mono">{x}</span>' for x in xml_rest)
    page_chips = ''.join(f'<span class="xchip mono dim">{x}</span>' for x in xml_page)
    tpls = [
        ('login.html', '326', '登录页：角色切换 + 图形验证码'),
        ('fragments/shell.html', '258', '统一页面外壳与侧边导航片段'),
        ('system/welcome.html', '755', '工作台：KPI、柱状图、排行榜'),
        ('student/studentList.html', '742', '学生管理：列表 + 抽屉表单'),
        ('teacher/teacherList.html', '664', '教师管理：列表 + 抽屉表单'),
        ('clazz/clazzList.html', '478', '班级管理：人数统计 + 合并入口'),
        ('course/courseList.html', '544', '课程管理：教师关联 + 容量'),
        ('score/scoreList.html', '616', '成绩列表：学生 / 课程关联展示'),
        ('system/personalView.html', '286', '个人中心：资料与头像'),
        ('system/index.html', '21', '工作台入口映射'),
    ]
    tpl_rows = ''.join(f'<div class="trow"><span class="tn mono">{n}</span><span class="tl">{c}</span><span class="td">{d}</span></div>' for n, c, d in tpls)
    css = r'''
.bento{display:grid;grid-template-columns:repeat(12,1fr);gap:13px}
.bx{border:1.5px solid color-mix(in srgb,var(--c) 20%,#fff);border-radius:16px;padding:14px 16px 13px;background:linear-gradient(155deg,#fff 58%,var(--tint));box-shadow:0 8px 20px rgba(15,23,42,.05);position:relative}
.bx::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:4px;border-radius:4px;background:var(--c)}
.bx.s7{grid-column:span 7}.bx.s5{grid-column:span 5}.bx.s6{grid-column:span 6}
.bh{display:flex;align-items:center;gap:8px;margin-bottom:5px}
.bi{width:30px;height:30px;border-radius:8px;background:var(--c);display:flex;align-items:center;justify-content:center;color:#fff;flex:none}
.bp{font-size:18px;font-weight:900;color:#0F172A}
.bm{margin-left:auto;font-size:11.5px;font-weight:800;color:var(--c);background:#fff;border:1.5px solid color-mix(in srgb,var(--c) 25%,#fff);border-radius:999px;padding:2px 9px;white-space:nowrap}
.bd{font-size:13.2px;color:#64748B;line-height:1.5;margin-bottom:8px}
.bd b{color:#334155}
.sub{font-size:12.8px;font-weight:800;color:var(--c);margin:7px 0 5px;display:flex;align-items:center;gap:6px}
.sub::after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--c) 18%,#fff)}
.chips{display:flex;flex-wrap:wrap;gap:5px}
.xchip{font-size:11.2px;font-weight:600;color:#334155;background:#fff;border:1px solid #DBEAFE;border-radius:6px;padding:2px 6px;white-space:nowrap}
.xchip.dim{border-color:#E2E8F0;background:#F8FAFC;color:#64748B}
.tgrid{display:grid;grid-template-columns:1fr;gap:0;margin-top:4px}
.trow{display:grid;grid-template-columns:196px 40px 1fr;align-items:center;gap:6px;padding:4px 0;border-bottom:1px dashed #EEF2F7;font-size:12.6px}
.trow:last-child{border-bottom:none}
.tn{font-weight:700;color:#1E293B;font-size:11.8px}
.tl{font-weight:800;color:#2563EB;text-align:right;font-size:11.6px}
.td{color:#64748B}
.tl::after{content:"行";font-weight:600;color:#94A3B8;font-size:10.5px}
.yaml{margin-top:6px;background:#0B1220;border-radius:11px;padding:10px 12px;color:#E2E8F0;font-size:11.6px;line-height:1.7;box-shadow:inset 0 0 0 1px rgba(147,197,253,.16)}
.yaml .k{color:#93C5FD}.yaml .s{color:#86EFAC}.yaml .n{color:#FCD34D}.yaml .cm{color:#64748B}
.ylist{display:flex;flex-direction:column;gap:5px;margin-top:5px}
.yrow{display:flex;gap:7px;align-items:flex-start;font-size:12.6px;line-height:1.45;color:#475569}
.yrow b{color:#1E293B;font-weight:800;white-space:nowrap}
.yrow .dot{width:6px;height:6px;border-radius:50%;background:var(--c);margin-top:6px;flex:none}
.stgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:5px}
.stbox{background:#fff;border:1px solid #E2E8F0;border-radius:9px;padding:8px 9px}
.stbox b{display:flex;align-items:center;gap:6px;font-size:12.8px;color:#1E293B}
.stbox span{display:block;font-size:11.6px;color:#64748B;line-height:1.45;margin-top:3px}
.tagc{font-size:10.5px;font-weight:800;color:#0D9488;background:#F0FDFA;border:1px solid #99F6E4;border-radius:4px;padding:0 4px;margin-left:auto}
'''
    body = head('RESOURCES · 资源与页面', 'src/main/resources 资源目录职责',
                '手写 SQL 映射 · Thymeleaf 页面模板 · 原生前端运行时 · 应用配置：资源层为 REST 接口与页面提供数据访问、视图渲染与运行参数',
                ['<span class="tag">12 XML · 1,050 行</span>', '<span class="tag g">10 模板 · 4,690 行</span>']) + f'''
      <div class="bento">
        <div class="bx s7" style="--c:#7C3AED;--tint:#F5F3FF">
          <div class="bh"><div class="bi">{icon('db', 17, '#fff')}</div><div class="bp mono">mapper/</div><div class="bm">12 XML · 1,050 行</div></div>
          <div class="bd"><b>MyBatis 手写 SQL 映射：</b>每个 XML 的 namespace 对应一个 Mapper 接口；列表查询手写多表 JOIN 带出关联名称并支持动态条件与 LIMIT 分页，是“每个模块至少 1 个手写关联查询”的落点。</div>
          <div class="sub">REST 接口专用 · *ApiMapper.xml（5 个 · 524 行）</div>
          <div class="chips">{rest_chips}</div>
          <div class="sub">页面与公共业务 · Mapper.xml（7 个 · 526 行）</div>
          <div class="chips">{page_chips}</div>
          <div class="bd" style="margin-top:8px;margin-bottom:0">关联点：学生带班级名 · 教师带班级名 · 班级带人数/班主任 · 课程带教师名 · 成绩带学生名与课程名；<b>AdminMapper.xml</b> 同时为 REST 登录提供管理员查询。</div>
        </div>
        <div class="bx s5" style="--c:#0D9488;--tint:#F0FDFA">
          <div class="bh"><div class="bi">{icon('gear', 17, '#fff')}</div><div class="bp mono">application.yml</div><div class="bm">运行配置</div></div>
          <div class="bd">集中声明数据源、Redis、缓存类型、上传大小与 MyBatis 映射位置；密码类配置支持环境变量覆盖。</div>
          <div class="yaml mono">
            <div><span class="k">spring.datasource.url</span>: <span class="s">jdbc:mysql://127.0.0.1:3306/studentmanager</span></div>
            <div><span class="k">spring.datasource</span>: <span class="n">root</span> / <span class="n">123456</span></div>
            <div><span class="k">spring.cache.type</span>: <span class="s">redis</span>　<span class="cm"># test profile 覆盖为 caffeine</span></div>
            <div><span class="k">spring.data.redis</span>: <span class="n">127.0.0.1:6379</span> · <span class="k">password</span> ${{REDIS_PASSWORD:}}</div>
            <div><span class="k">spring.servlet.multipart</span>: <span class="n">30MB</span> / <span class="n">30MB</span></div>
            <div><span class="k">mybatis.mapper-locations</span>: <span class="s">classpath:mapper/*.xml</span></div>
          </div>
          <div class="ylist">
            <div class="yrow"><span class="dot"></span><span><b>mapper-locations</b> 扫描 classpath:mapper/*.xml，接口与 XML 自动绑定。</span></div>
            <div class="yrow"><span class="dot"></span><span><b>缓存策略</b> 生产/本地走 Redis，test profile 由 application-test.yml 切 Caffeine。</span></div>
          </div>
        </div>
        <div class="bx s6" style="--c:#2563EB;--tint:#EFF6FF">
          <div class="bh"><div class="bi">{icon('doc', 17, '#fff')}</div><div class="bp mono">templates/</div><div class="bm">10 Thymeleaf · 4,690 行</div></div>
          <div class="bd"><b>页面模板：</b>由页面控制器返回视图名渲染；shell.html 提供统一侧栏 / 顶栏外壳，各模块列表页结构一致，数据通过服务端渲染与同源 /api 请求混合获取。</div>
          <div class="tgrid">{tpl_rows}</div>
        </div>
        <div class="bx s6" style="--c:#D97706;--tint:#FFFBEB">
          <div class="bh"><div class="bi">{icon('folder', 17, '#fff')}</div><div class="bp mono">static/</div><div class="bm">CSS · JS · 组件资源</div></div>
          <div class="bd"><b>前端运行时与样式：</b>与 templates 配合，所有模块复用同一套设计令牌与交互组件。</div>
          <div class="stgrid">
            <div class="stbox" style="--c:#2563EB"><b>{icon('doc', 15, '#2563EB')}css/ <span class="tagc">50 KB</span></b><span>app.css + login.css（1,780 行）：设计令牌、深色侧栏 + 白瓷内容画布、单一靛蓝强调色、三档响应式断点。</span></div>
            <div class="stbox" style="--c:#2563EB"><b>{icon('gear', 15, '#2563EB')}js/ <span class="tagc">25 KB</span></b><span>app.js（643 行原生运行时，零依赖）：内联 SVG 图标、fetch 封装、抽屉 / 弹层、Toast、表单校验与全局图片失败兜底。</span></div>
            <div class="stbox" style="--c:#0891B2"><b>{icon('chart', 15, '#0891B2')}vendor/ <span class="tagc">442 KB</span></b><span>echarts.common.min.js：仅用于工作台与统计图表渲染，按需引入。</span></div>
            <div class="stbox" style="--c:#475569"><b>{icon('folder', 15, '#64748B')}h-ui · easyui <span class="tagc">2.3 MB</span></b><span>原项目遗留 UI 资源（表格、表单、皮肤图标），供旧页面继续使用；upload/ 存放运行期上传头像。</span></div>
          </div>
        </div>
      </div>
      ''' + note('<b>前后端协作：</b>模板负责首屏与外壳渲染，/api/** 提供统一 JSON 契约；静态资源不参与编译，改样式与交互无需重启后端。',
                 '<b>页面可独立于 REST 存在 · 共享同一数据库</b>')
    return page(css, body)


# =====================================================================
# 图 2-5 测试与工程脚本目录职责图
# =====================================================================
def fig_quality():
    tests = [
        ('ApiIntegrationTests.java', '358', '14 用例', '登录鉴权 · 401 / 403 · 分页关联 · 事务 · 重复录入', '#2563EB'),
        ('FullCrudTests.java', '412', '6 用例', '5 模块 × 5 接口全量 CRUD · 业务校验 · 缓存命中与失效', '#0D9488'),
        ('StudentmanagerApplicationTests.java', '308', '15 用例', 'Spring 上下文加载 · 页面控制器与视图路由', '#7C3AED'),
        ('IteratorTest.java', '35', '1 用例', '工具方法（迭代器）行为验证', '#D97706'),
    ]
    tcards = ''
    for n, l, cnt, d, c in tests:
        tcards += f'''<div class="tc" style="--c:{c}"><div class="tch"><span class="tcn mono">{n}</span><span class="tcl">{l} 行</span></div><span class="tcc">{cnt}</span>
            <div class="tcd">{d}</div></div>'''
    scripts = [
        ('start-all.ps1', '一键启动', '校验 MySQL 与 studentmanager 库 → mvn clean package -DskipTests → java -jar --server.port=8081'),
        ('e2e/e2e.mjs', '浏览器 E2E', 'Playwright 驱动 QQ 浏览器：API 登录取 JSESSIONID → 每模块 新增→检索→编辑→删除 → 两轮全 PASS + 截图'),
        ('charts/*.py', '图表资产', 'matplotlib 生成结构图与统计图资产（本报告图表已升级为统一设计系统）'),
        ('report/*.py', '报告排版', 'python-docx 生成 DOCX；HTML → 浏览器打印生成 PDF；两套渲染共用同一份内容模型'),
    ]
    srows = ''.join(f'''<div class="srow"><div class="srh"><span class="srn mono">{n}</span><span class="srt">{t}</span></div><div class="srd">{d}</div></div>''' for n, t, d in scripts)
    css = r'''
.cols{display:grid;grid-template-columns:repeat(12,1fr);gap:13px}
.qc{border:1.5px solid color-mix(in srgb,var(--c) 22%,#fff);border-radius:16px;padding:14px 16px 13px;background:linear-gradient(155deg,#fff 56%,var(--tint));box-shadow:0 8px 20px rgba(15,23,42,.05);position:relative}
.qc::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:4px;border-radius:4px;background:var(--c)}
.qc.s6{grid-column:span 6}.qc.s5{grid-column:span 5}.qc.s7{grid-column:span 7}
.qh{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.qi{width:30px;height:30px;border-radius:8px;background:var(--c);display:flex;align-items:center;justify-content:center;color:#fff;flex:none}
.qp{font-size:18px;font-weight:900;color:#0F172A}
.qm{margin-left:auto;font-size:11.5px;font-weight:800;color:var(--c);background:#fff;border:1.5px solid color-mix(in srgb,var(--c) 25%,#fff);border-radius:999px;padding:2px 9px;white-space:nowrap}
.qd{font-size:13px;color:#64748B;line-height:1.5;margin-bottom:8px}
.qd b{color:#334155}
.tcs{display:grid;grid-template-columns:1fr;gap:7px}
.tc{background:#fff;border:1px solid #E2E8F0;border-left:3px solid var(--c);border-radius:9px;padding:7px 10px 7px;display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:8px}
.tch{display:flex;align-items:baseline;gap:7px;min-width:0}
.tcn{font-size:11.8px;font-weight:700;color:#1E293B;white-space:nowrap}
.tcc{font-size:10.8px;font-weight:800;color:var(--c);background:var(--tint);border-radius:999px;padding:1px 7px;white-space:nowrap}
.tcl{font-size:10.4px;color:#94A3B8;white-space:nowrap}
.tcd{grid-column:1/-1;font-size:11.8px;color:#475569;line-height:1.42;margin-top:2px}
.tstrip{margin-top:10px;display:flex;align-items:center;gap:8px;background:#0B1220;border-radius:10px;padding:8px 12px;color:#E2E8F0}
.tstrip b{font-size:19px;font-weight:900;color:#34D399}
.tstrip span{font-size:12px;color:#94A3B8}
.tstrip .tsb{margin-left:auto;font-size:11px;font-weight:700;color:#93C5FD;background:rgba(96,165,250,.12);border:1px solid rgba(147,197,253,.25);border-radius:6px;padding:2px 7px}
.tprof{margin-top:8px;display:flex;gap:8px;align-items:flex-start;background:#fff;border:1px dashed #99F6E4;border-radius:10px;padding:8px 10px}
.tprof b{font-size:12px;color:#0F766E;white-space:nowrap}
.tprof span{font-size:11.7px;color:#475569;line-height:1.45}
.srow{padding:8px 0;border-bottom:1px dashed #EEF2F7}
.srow:last-child{border-bottom:none}
.srh{display:flex;align-items:center;gap:8px}
.srn{font-size:12.6px;font-weight:800;color:#92400E;background:#FEF3C7;border:1px solid #FDE68A;border-radius:6px;padding:2px 7px}
.srt{font-size:13.6px;font-weight:800;color:#1E293B}
.srd{font-size:12.2px;color:#64748B;line-height:1.48;margin-top:4px}
.bstack{display:flex;flex-direction:column;gap:8px}
.brow{display:flex;gap:9px;background:#fff;border:1px solid #E2E8F0;border-radius:9px;padding:8px 10px;align-items:flex-start}
.brow .bk{font-size:11.8px;font-weight:800;color:#1D4ED8;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:5px;padding:2px 6px;white-space:nowrap}
.brow .bk.g{color:#047857;background:#ECFDF5;border-color:#A7F3D0}
.brow .bk.v{color:#6D28D9;background:#F5F3FF;border-color:#DDD6FE}
.brow b{font-size:12.4px;color:#1E293B;display:block}
.brow span{font-size:11.6px;color:#64748B;line-height:1.45;display:block;margin-top:2px}
'''
    body = head('QUALITY · 测试与工程化', '测试、脚本与构建文件职责图',
                'src/test 自动化测试、scripts 工程脚本、pom.xml / sql.sql / README.md 构建交付文件：保障系统可验证、可一键启动、可复现交付',
                ['<span class="tag g">36 用例 · 全通过</span>', '<span class="tag a">E2E 2 轮 PASS</span>']) + f'''
      <div class="cols">
        <div class="qc s7" style="--c:#0D9488;--tint:#F0FDFA">
          <div class="qh"><div class="qi">{icon('flask', 17, '#fff')}</div><div class="qp mono">src/test/</div><div class="qm">4 测试类 · 1,113 行 · 36 用例</div></div>
          <div class="qd"><b>JUnit 5 + Spring Boot Test + MockMvc：</b>既验证 HTTP 契约（状态码 / JSON 结构 / 权限），也验证数据库最终一致性与缓存行为；测试数据统一带时间戳后缀并在用例内清理。</div>
          <div class="tcs">{tcards}</div>
          <div class="tprof"><b>resources/application-test.yml</b><span>test profile：缓存切换为进程内 Caffeine（maximumSize=1000, expireAfterWrite=600s），其余配置继承主配置——因此无 Redis / Memurai 的机器也能直接 mvn test。</span></div>
          <div class="tstrip"><b>36 / 36</b><span>通过 · 0 失败 · 0 跳过</span><span class="tsb">mvn test · BUILD SUCCESS</span></div>
        </div>
        <div class="qc s5" style="--c:#D97706;--tint:#FFFBEB">
          <div class="qh"><div class="qi">{icon('gear', 17, '#fff')}</div><div class="qp mono">scripts/</div><div class="qm">7 文件 · 1,436 行</div></div>
          <div class="qd"><b>开发与交付自动化：</b>把启动、端到端验证、图表与报告生成沉淀为可重复执行的脚本。</div>
          {srows}
        </div>
        <div class="qc s6" style="--c:#2563EB;--tint:#EFF6FF">
          <div class="qh"><div class="qi">{icon('doc', 17, '#fff')}</div><div class="qp mono">pom.xml · README.md</div><div class="qm">构建与交付说明</div></div>
          <div class="bstack">
            <div class="brow"><span class="bk">pom.xml</span><div><b>Maven 构建描述（3.9 KB）</b><span>spring-boot-starter-parent 3.2.5 · web / thymeleaf / validation / test · mybatis-spring-boot-starter 3.0.3 · mysql-connector-j · spring-boot-starter-data-redis · JDK 17。</span></div></div>
            <div class="brow"><span class="bk g">README.md</span><div><b>交付与运行手册（8.5 KB）</b><span>前置条件、建库脚本位置与命令、初始化配置说明、启动方式、默认账号、REST 接口清单、权限矩阵、缓存设计与测试说明。</span></div></div>
          </div>
        </div>
        <div class="qc s6" style="--c:#E11D48;--tint:#FFF1F2">
          <div class="qh"><div class="qi">{icon('db', 17, '#fff')}</div><div class="qp mono">sql.sql</div><div class="qm">建库脚本 · 35 KB</div></div>
          <div class="bstack">
            <div class="brow"><span class="bk">建库</span><div><b>CREATE DATABASE studentmanager · 9 张表</b><span>核心 5 主表 + s_selected_course 选课表，另有 s_admin、s_attendance、s_leave 辅助表；主键、唯一索引与外键约束齐备。</span></div></div>
            <div class="brow"><span class="bk v">演示数据</span><div><b>种子数据：61 学生 · 12 教师 · 8 班级 · 12 课程 · 300 成绩</b><span>配套管理员账号（admin / 梁奕琦），供报告统计图与页面演示使用；与本机运行库当前数据一致。</span></div></div>
          </div>
        </div>
      </div>
      ''' + note('<b>质量闭环：</b>mvn test 断言接口与数据一致性 → E2E 在真实浏览器跑通页面与 CRUD → 截图与统计图回流报告，所有证据可复现。',
                 '<b>target/ 为构建产物，不纳入版本管理</b>')
    return page(css, body)


if __name__ == '__main__':
    render_many([
        ('05-后端包结构图.png', fig_backend()),
        ('06-资源目录职责图.png', fig_resources()),
        ('07-测试与脚本职责图.png', fig_quality()),
    ])
