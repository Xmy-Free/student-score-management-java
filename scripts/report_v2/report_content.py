# -*- coding: utf-8 -*-
"""《JAVA EE 框架技术》大作业报告 —— 内容单一来源。

结构：COVER（封面字段）+ BLOCKS（正文块列表）。
块类型：h1 h2 h3 p note bullets table code img pagebreak toc
DOCX 与 HTML/PDF 两个渲染器都只消费本文件，保证两种交付物内容一致。
"""

# ---------------------------------------------------------------- 路径
ROOT = r'E:/project/大三上/学生管理系统_Java_SpringBoot'
ASSETS = ROOT + '/交付物/图表资产/_new/'
FRAMED = ROOT + '/交付物/运行截图/framed/'
OUT_DIR = ROOT + '/交付物'
DOC_NAME = '2400320321-梁奕琦-JavaEE框架技术大作业报告'
BUILD = ROOT + '/studentmanager-master/studentmanager-master/scripts/report_v2/_build'

COVER = {
    'course': 'JAVA EE 框架技术',
    'eyebrow': 'JAVA EE 框架技术 · 课程大作业',
    'title': '学生成绩管理系统',
    'subtitle': '系统设计与实现报告',
    'en': 'STUDENT GRADE MANAGEMENT SYSTEM',
    'stack': ['Spring Boot 3.2.5', 'MyBatis 3.0.3', 'MySQL 8.0', 'Redis 缓存', 'Thymeleaf'],
    'items': [
        ('课程名称', 'JAVA EE 框架技术'),
        ('设计题目', '学生成绩管理系统（Spring Boot + MyBatis + MySQL + Redis）'),
        ('小组成员', '梁奕琦（组长）、林声鹏、茹日燊、王灏然、吴嘉乐'),
        ('学　　号', '2400320321 · 2400320322 · 2400320323 · 2400320325 · 2400320327'),
        ('提交日期', '2026 年 12 月'),
    ],
    'school': '桂林电子科技大学',
    'college': '计算机与信息安全学院 · 软件工程专业',
}


# ---------------------------------------------------------------- 构造助手
def h1(t): return {'t': 'h1', 'text': t}
def h2(t): return {'t': 'h2', 'text': t}
def h3(t): return {'t': 'h3', 'text': t}
def p(t): return {'t': 'p', 'text': t}
def note(t): return {'t': 'note', 'text': t}
def bullets(*items): return {'t': 'bullets', 'items': list(items)}
def pagebreak(): return {'t': 'pagebreak'}

def lead(lead_text, text): return {'t': 'lead', 'lead': lead_text, 'text': text}


def table(cap, headers, rows, w, small=False, leftfirst=False, tnote='', tight=False):
    return {'t': 'table', 'cap': cap, 'headers': headers, 'rows': rows,
            'w': w, 'small': small, 'leftfirst': leftfirst, 'note': tnote, 'tight': tight}


def code(cap, text):
    return {'t': 'code', 'cap': cap, 'text': text.strip('\n')}


def img(name, cap, w, cls=''):
    if name.startswith('framed:'):
        path = FRAMED + name.split(':', 1)[1]
    else:
        path = ASSETS + name
        w = round(w * 0.935, 1)      # 结构 / 流程 / 统计图按 14~15cm 排版，减少分页留白
    return {'t': 'img', 'path': path, 'cap': cap, 'w': w, 'cls': cls}


# ================================================================ 正文
BLOCKS = []
B = BLOCKS

# ---------------------------------------------------------------- 目录
B.append({'t': 'toc'})

# ================================================================ 小组分工表
B.append(h1('小组分工表'))
B.append(p('本组共 5 人，按“一人一模块，从表结构、接口实现到联调验证独立负责”的方式推进；公共支撑层（登录鉴权、统一响应、全局异常、分页与缓存）由成员兼任，组长负责数据库总体设计、进度协调与报告统稿。分工见表 0-1。'))
B.append(table('表 0-1　小组成员分工',
    ['姓名', '学号', '角色', '主责模块', '兼任工作'],
    [
        ['梁奕琦', '2400320321', '组长', '学生管理', '数据库总设计、进度管理、报告统稿'],
        ['林声鹏', '2400320322', '组员', '教师管理', '登录与权限（会话、拦截器）、报告撰写'],
        ['茹日燊', '2400320323', '组员', '课程管理', '统一响应体、全局异常处理、分页封装'],
        ['王灏然', '2400320325', '组员', '班级管理', '前后端联调、接口清单整理、README 撰写'],
        ['吴嘉乐', '2400320327', '组员', '成绩管理', '测试用例设计、AI 协作日志汇总、报告校对'],
    ],
    [2.2, 2.8, 1.4, 2.6, 8.0]))
B.append(p('每个成员的主责模块都落在 src/main/java/.../api/<模块>/ 下，页面、Mapper XML 与模板资源则按技术类型集中放置，因此第 2.2 节的目录职责图可以直接对应到每个人的负责范围。'))

# ================================================================ 版本管理记录
B.append(h1('版本管理记录'))
B.append(p('下表为仓库 git log 中最近的 14 条记录（初始环境搭建提交未列入），提交账号 Xmy-Free 为组长梁奕琦的本地 Git 身份，未作删改。记录呈现“CRUD 加固 → 缓存引入 → 测试补齐 → 文档交付”的演进顺序。'))
B.append(table('表 0-2　版本管理记录（git log 节选 14 条）',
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
    [2.2, 2.4, 2.4, 10.0], small=True, tight=True))

# ================================================================ 系统运行总览
B.append(pagebreak())
B.append(h1('系统运行总览'))
B.append(p('以下 8 张截图均采自本地 8081 端口真实运行的系统（QQ 浏览器，1440 px 视口，2 倍像素密度），按“登录 → 工作台 → 业务页面 → 个人中心 → 移动端”排列，每张注明模块与观察要点；学生管理列表与新增抽屉见第 4.6 节。'))
B.append(table('表 0-3　界面截图、页面路由与功能对照',
    ['截图', '页面 / 路由', '功能要点'],
    [
        ['图 A-1', '登录页 /system/login', '管理员 / 教师 / 学生三角色切换、图形验证码校验、登录后按角色进入工作台'],
        ['图 A-2', '工作台 /system/index', 'KPI 指标卡、班级人数分布图、成绩概览与课程均分排行'],
        ['图 A-3', '教师管理 /teacher/teacher_list', '分页列表、姓名与班级筛选、行内编辑、删除与新增入口'],
        ['图 A-4', '班级管理 /clazz/clazz_list', '班级人数与班主任展示、新增 / 编辑、删除与班级合并'],
        ['图 A-5', '课程管理 /course/course_list', '授课教师、上课时间、已选 / 最大人数、新增 / 编辑与删除'],
        ['图 A-6', '成绩列表 /score/score_list', '关联学生姓名与课程名称、按学生 / 课程筛选、录入与修改成绩'],
        ['图 A-7', '个人中心 /system/personalView', '当前账号信息、角色标识与密码修改入口'],
        ['图 A-8', '学生管理 /student/student_list', '390 px 宽度下单列卡片布局，无横向溢出（与 A-3 同一页面）'],
    ],
    [1.6, 5.4, 10.0], small=True))
B.append(img('framed:01-登录页.png', '图 A-1　登录页：左侧品牌区与右侧表单卡，支持管理员 / 教师 / 学生三类角色与图形验证码', 13.8, 'shot'))
B.append(img('framed:02-工作台.png', '图 A-2　工作台：KPI 指标卡、班级人数分布、成绩概览与课程均分排行', 13.8, 'shot'))
B.append(img('framed:04-教师管理.png', '图 A-3　教师管理：分页列表、姓名 / 班级筛选、行内编辑与新增入口', 13.8, 'shot'))
B.append(img('framed:05-班级管理.png', '图 A-4　班级管理：展示班级人数与班主任，支持合并与删除', 13.8, 'shot'))
B.append(img('framed:06-课程管理.png', '图 A-5　课程管理：展示授课教师、上课时间与已选 / 最大人数', 13.8, 'shot'))
B.append(img('framed:07-成绩列表.png', '图 A-6　成绩列表：关联显示学生姓名与课程名称，支持按学生 / 课程筛选', 13.8, 'shot'))
B.append(img('framed:08-个人中心.png', '图 A-7　个人中心：当前登录账号信息、角色标识与密码修改入口', 13.8, 'shot'))
B.append(img('framed:09-移动端学生管理.png', '图 A-8　移动端学生管理（390 px 视口第一屏）：单列卡片布局，无横向溢出', 10.6, 'shot-m'))

# ================================================================ ① 项目背景与需求
B.append(pagebreak())
B.append(h1('① 项目背景与需求'))

B.append(h2('1.1 选题理由'))
B.append(p('教务管理是高校日常运行中数据结构最清晰、业务规则又最典型的一类信息管理场景。它天然包含多角色使用、跨表关联、批量数据校验与事务一致性等要素：学生属于班级，教师指导班级并讲授课程，课程绑定授课教师，成绩同时依赖学生与课程。选择这样一个大家都熟悉的对象作为课程大作业，可以把主要精力放在框架技术上，而不必在陌生业务上反复磨合。'))
B.append(p('本组采用 Spring Boot 3.2.5 + MyBatis 3.0.3 + MySQL 8.0 + Thymeleaf + Redis 的技术组合，目标是在一个可运行、可演示、可测试的真实系统中，完整实践 Spring 容器与 IoC/DI、AOP 声明式事务与缓存、Spring MVC 的 REST 接口与参数校验、MyBatis 手写关联查询、全局异常处理与统一响应，以及基于拦截器和注解的后端权限控制。系统在保留既有 Thymeleaf 页面管理后台的同时，为五个模块各自补齐一套 /api/** REST 接口，使页面侧与接口侧两套实现并存，便于对照两种开发方式在参数绑定、返回结构和权限校验上的差异。'))

B.append(h2('1.2 使用对象与用例'))
B.append(p('系统面向三类使用者，权限从后端接口一直约束到页面菜单，页面上的隐藏只是体验优化，不构成安全边界。三类角色与系统的交互用例如图 1-1：用例按角色分区组织，每个用例后的小字标注了对应的 REST 资源与权限约束，可直接对照第 2.4 节的权限矩阵与第 3 章的接口表阅读。'))
B.append(img('02-用例图.png', '图 1-1　系统用例图（三类角色与 REST 资源对应关系）', 15.8))
B.append(bullets(
    '管理员（role = 1）：维护学生、教师、班级、课程、成绩全部主数据，拥有全部查询、新增、修改、删除以及班级合并权限。',
    '教师（role = 3）：查询学生、班级、教师、课程与成绩，可录入、修改课程与成绩，但不能删除任何数据。',
    '学生（role = 2）：仅可查询课程列表 / 详情与本人成绩；成绩列表强制按当前登录学生过滤，详情做归属校验，不能查看他人成绩，也不能进行任何写操作。',
))
B.append(p('需要强调的是，三类角色的边界全部由后端保证：页面侧的菜单隐藏只是体验优化，真正拦截请求的是 AuthInterceptor 对 @RequireRole 的解析与 Service 内的归属校验（见 2.4、3.3 节）。'))

B.append(h2('1.3 模块划分'))
B.append(p('系统按业务内聚划分为五个并列模块与一个公共支撑层（图 1-2）。五个模块各由一名成员负责，内部统一按 controller → service（接口）→ service.impl → mapper 分层，并配有 dto 入参与 vo 出参；公共支撑层提供登录会话、角色注解、统一响应、全局异常、分页结果与 Redis 缓存，被所有模块共享。模块之间不直接调用彼此的 Service，跨模块数据通过 Mapper 关联查询获得，依赖方向保持单向：api → common / domain / mapper。'))
B.append(img('01-功能模块图.png', '图 1-2　系统功能模块图（五个业务模块 + 公共支撑层）', 15.8))

B.append(h2('1.4 需求清单'))
B.append(p('需求按功能性与非功能性两类统一编号，作为后续设计、实现与测试用例的共同依据，见表 1-1。'))
B.append(table('表 1-1　需求清单',
    ['编号', '需求描述', '类型'],
    [
        ['R01', '管理员 / 教师 / 学生三类角色登录；未登录访问业务接口返回 401，越权返回 403', '功能'],
        ['R02', '学生模块支持分页、姓名 / 班级筛选、详情、新增、修改、级联删除', '功能'],
        ['R03', '教师模块支持分页、筛选、详情、新增、修改；存在授课课程时删除返回 409，force=true 级联删除', '功能'],
        ['R04', '班级模块支持分页（含人数）、详情、新增、修改；重名 409；有学生或教师时删除 409；合并在事务中迁移后删除源班级', '功能'],
        ['R05', '课程模块支持分页（含教师姓名）、详情、新增、修改、删除；教师不存在 400、重名 409、最大人数小于已选人数 409', '功能'],
        ['R06', '成绩模块支持分页（含学生与课程名）、详情、新增、修改、删除；重复录入 409；录入 / 修改 / 删除同步选课与已选人数', '功能'],
        ['R07', '所有接口使用统一响应结构；业务异常与参数校验异常分别映射为 200 / 201 / 204 / 400 / 401 / 403 / 404 / 409 / 500', '非功能'],
        ['R08', '课程详情读多写少接口使用 Redis 缓存，TTL 10 分钟，修改与删除精准失效，Redis 故障时降级查库', '非功能'],
        ['R09', '1440 / 1024 / 390 三档宽度布局正常，动效支持 prefers-reduced-motion 降级', '非功能'],
    ],
    [1.4, 13.4, 2.2], small=True,
    tnote='注：R07、R08 的细节分别在 3.1 与 4.5 节展开，并由第 5 章的自动化测试逐条断言。'))

B.append(h2('1.5 开发与运行环境'))
B.append(p('开发、构建、测试与截图均在同一台 Windows 机器上完成，环境如表 1-2。除 Redis 为可选的加分项外，其余都是课程规定的技术栈；未安装 Redis 时系统自动降级为直接查库（见 4.5 节），不影响基本功能与 mvn test。'))
B.append(table('表 1-2　开发与运行环境',
    ['类别', '配置', '说明'],
    [
        ['操作系统', 'Windows 11（x64）', '开发、构建、运行与测试均在本机完成'],
        ['JDK / 构建', 'JDK 17（LTS）、Maven 3.9', 'Spring Boot 3.x 要求 JDK 17 及以上'],
        ['后端框架', 'Spring Boot 3.2.5、mybatis-spring-boot-starter 3.0.3', 'Web、参数校验、缓存、声明式事务'],
        ['数据库', 'MySQL 8.0（127.0.0.1:3306，库 studentmanager）', 'InnoDB，utf8mb4；sql.sql 建库并导入演示数据'],
        ['缓存', 'Redis 协议兼容实例（Memurai，127.0.0.1:6379）、Spring Data Redis（Lettuce）', 'TTL 10 分钟；故障自动降级'],
        ['模板与前端', 'Thymeleaf 3.1、原生 CSS / JS、ECharts、H-UI 与 EasyUI 资源', '页面后台与统计看板'],
        ['测试', 'JUnit 5、Spring Boot Test、MockMvc、Playwright E2E', '4 个测试类 36 个用例，另有两轮浏览器 E2E'],
        ['浏览器', 'QQ 浏览器（Chromium 内核）', '截图采集与 E2E 驱动'],
    ],
    [2.6, 7.6, 6.8], small=True))

# ================================================================ ② 概要设计
B.append(h1('② 概要设计'))

B.append(h2('2.1 分层架构'))
B.append(p('系统采用“表现层—控制层—业务层—数据层—存储层”五层结构（图 2-1），并把统一响应、异常处理、权限校验、缓存与日志作为横切关注点贯穿各层。页面请求经 Thymeleaf 模板渲染，REST 请求统一走 /api/**；控制层只做参数绑定、校验与结果包装，不出现业务判断；业务层承载业务校验、事务与缓存注解，是事务边界所在；数据层由 MyBatis 接口与 XML 映射组成，SQL 全部手写在 resources/mapper/*.xml 中；存储层为 MySQL 与 Redis。'))
B.append(bullets(
    '职责单一：Controller 只依赖 Service 接口，Service 只依赖 Mapper 接口，替换实现不影响调用方。',
    '事务与缓存集中：@Transactional、@Cacheable、@CacheEvict 只出现在 Service 实现类，边界清晰，便于测试与排查。',
    '横切逻辑统一：401 / 403 在拦截器直接写 JSON，业务异常与参数校验异常在 GlobalExceptionHandler 统一映射，控制器里没有 try / catch。',
))
B.append(img('03-分层架构图.png', '图 2-1　系统分层架构与横切关注点', 15.8))

B.append(h2('2.2 工程目录与代码文件夹职责'))
B.append(p('工程为标准 Maven 布局，仓库根目录 studentmanager-master/ 下只有 6 个顶层条目，结构扁平、边界清楚（图 2-2）。源码按两种维度组织：api/ 下按业务纵向分包，每个模块自带 controller、service、dto、vo；其余包按技术职责横向分层，供全部模块复用。下面按“顶层目录 → 后端 Java 包 → resources 资源 → 测试与脚本”的顺序，用四张职责图和三张清单表说明每个文件夹的具体作用。'))
B.append(img('04-工程目录全景图.png', '图 2-2　工程源码目录职责全景（仓库根目录 studentmanager-master/）', 16.2))
B.append(table('表 2-1　顶层目录与文件职责',
    ['目录 / 文件', '规模', '职责'],
    [
        ['src/main/java', '98 个 .java，6,601 行', '后端主体：启动类 + api、common、config、controller、domain、interceptors、mapper、service、util 共 9 个包'],
        ['src/main/resources', 'mapper 12 个 XML、templates 10 个页面、static 若干、application.yml 1 个', 'MyBatis SQL、Thymeleaf 页面、样式与脚本，以及数据源 / 缓存配置'],
        ['src/test', '4 个测试类 36 个用例，1 个测试配置', 'MockMvc 集成测试、全量 CRUD 测试与 test profile（Caffeine）配置'],
        ['scripts', '7 个脚本，1,436 行', '一键启动、Playwright 端到端测试、图表与报告生成脚本'],
        ['sql.sql', '35 KB，9 张表', '建库、建表与演示数据；README 给出导入命令与默认账号'],
        ['pom.xml / README.md', '—', 'Maven 依赖与构建配置；项目说明、账号与启动方式'],
    ],
    [3.4, 4.0, 9.6], small=True,
    tnote='注：target/ 是 Maven 构建产物目录，不纳入版本管理，也不计入代码规模统计。'))

B.append(h3('2.2.1 后端 Java 包职责'))
B.append(p('src/main/java/com/wdd/studentmanager/ 下共 9 个包、98 个 Java 文件（图 2-3）。api/ 之外的 8 个包与启动类承担页面侧功能和公共能力；api/ 内部 6 个模块的目录结构完全一致，每个模块都只含 controller、service、service.impl、dto、vo 五个子包，图 2-3 左下角给出了这一模板。各包的文件数、行数与职责见表 2-2。'))
B.append(img('05-后端包结构图.png', '图 2-3　后端 Java 包结构与职责（含 api 模块内部模板）', 16.2))
B.append(table('表 2-2　后端 Java 包职责清单',
    ['包', '规模', '职责与代表类'],
    [
        ['api/', '34 文件 / 2,419 行', 'REST 接口层，含 6 个业务模块。每个模块含 controller（@RestController）、service（接口）、service.impl（@Service + 事务）、dto（@Valid 入参）、vo（出参）；auth 另有 LoginRequest / LoginVO。各模块规模：auth 5 / 273、student 6 / 478、teacher 6 / 469、clazz 5 / 323、course 6 / 435、score 6 / 441。'],
        ['common/', '9 文件 / 502 行', 'REST 公共契约：ApiResponse、ErrorCode、BusinessException、GlobalExceptionHandler、AuthInterceptor、RequireRole、ApiWebConfig、CurrentUser、PageResult。'],
        ['config/', '2 文件 / 124 行', '基础设施配置：RedisCacheConfig（RedisCacheManager + CacheErrorHandler 降级）、SpringmvcConfig（拦截器注册）。'],
        ['controller/', '7 文件 / 1,416 行', '页面控制器（@Controller）：Admin、Clazz、Course、Score、Student、System、TeacherController，返回 Thymeleaf 视图名。'],
        ['domain/', '8 文件 / 454 行', '数据库实体 POJO：Admin、Clazz、Course、Grade、Score、SelectedCourse、Student、Teacher，字段与表一一对应。'],
        ['interceptors/', '2 文件 / 85 行', '页面侧拦截器 LoginInterceptor、LegacyAuthInterceptor，拦截非 /api/** 请求，未登录跳转登录页。'],
        ['mapper/', '13 接口 / 430 行', 'MyBatis Mapper 接口，不含 SQL 注解：api 侧 6 个 *ApiMapper + 页面侧 7 个，SQL 全部在 XML 中。'],
        ['service/', '14 文件 / 656 行', '页面侧业务：7 个接口 + 7 个实现（StudentService、TeacherService、ClazzService、CourseService、ScoreService、SelectedCourseService、AdminService）。'],
        ['util/', '8 文件 / 498 行', '通用工具：AjaxResult、Const、CpachaUtil（图形验证码）、Data、DateFormatUtil、PageBean、SnGenerateUtil（学号 / 工号生成）、UploadUtil。'],
        ['启动类', '1 文件 / 17 行', 'StudentmanagerApplication，@SpringBootApplication 启动入口。'],
    ],
    [2.7, 2.6, 11.7], small=True,
    tnote='注：api 与页面侧两套控制器、两套 Service、两套 Mapper 并存，是在既有页面后台之上补齐 REST 层的演进结果，两者共用 domain 实体与同一数据库。'))

B.append(h3('2.2.2 resources 资源目录'))
B.append(p('resources/ 下只有四类内容：SQL 映射、Thymeleaf 模板、静态资源与一个 application.yml，没有多余配置（图 2-4）。Mapper XML 按调用方分为 REST 专用的 *ApiMapper.xml 与页面侧 *Mapper.xml 两组；模板按页面一个文件、公共片段放 fragments/。细分规模见表 2-3。'))
B.append(img('06-资源目录职责图.png', '图 2-4　resources 资源目录职责（SQL 映射 / 配置 / 模板 / 静态资源）', 16.2))
B.append(table('表 2-3　资源文件职责与规模',
    ['资源', '规模', '职责'],
    [
        ['mapper/*ApiMapper.xml（5 个）', '524 行', 'REST 接口专用 SQL：StudentApiMapper 108、TeacherApiMapper 102、ClazzApiMapper 107、CourseApiMapper 102、ScoreApiMapper 105；包含分页、JOIN 关联、计数、选课与已选人数刷新语句。'],
        ['mapper/*Mapper.xml（7 个）', '526 行', '页面侧 SQL：StudentMapper 131、ScoreMapper 95、TeacherMapper 91、CourseMapper 83、SelectedCourseMapper 59、ClazzMapper 49、AdminMapper 11。'],
        ['application.yml', '1 个', '数据源、MyBatis（mapper-locations、type-aliases-package）、spring.cache.type=redis、Redis 主机端口与 Lettuce 连接池、上传大小限制（30 MB）。'],
        ['templates/', '10 个页面 / 4,690 行', 'Thymeleaf 页面：login 326、studentList 742、teacherList 664、clazzList 478、courseList 544、scoreList 616、system/welcome 755、personalView 286、index 21、fragments/shell 258。'],
        ['static/css、js', '2 个 CSS / 1,780 行；app.js 643 行', 'app.css 与 login.css 定义设计令牌与组件样式；app.js 负责抽屉、筛选、Ajax 与消息提示。'],
        ['static/vendor、h-ui、easyui', '—', '图表库 ECharts 与页面框架资源；图片上传目录 upload/ 为空占位。'],
    ],
    [4.2, 3.0, 9.8], small=True))

B.append(h3('2.2.3 测试与工程脚本'))
B.append(p('测试与脚本不在运行路径上，却决定项目能否被“一键复现”。src/test 下有 4 个测试类、36 个用例，测试配置 application-test.yml 把缓存切换为 Caffeine（容量 1000，写入后 600 秒过期），使 mvn test 不依赖 Redis；scripts/ 下 7 个脚本覆盖启动、端到端测试、图表与报告生成（图 2-5、表 2-4）。'))
B.append(img('07-测试与脚本职责图.png', '图 2-5　测试与工程脚本职责（src/test、scripts/ 与构建说明）', 16.2))
B.append(table('表 2-4　测试与脚本文件职责',
    ['文件', '规模', '职责'],
    [
        ['ApiIntegrationTests.java', '358 行 / 14 用例', 'MockMvc 集成测试：登录与会话、401 / 403、分页与关联字段、成绩录入事务、重复录入 409。'],
        ['FullCrudTests.java', '412 行 / 6 用例', '五模块 × 五接口全量 CRUD、业务校验、缓存命中与失效、回滚断言。'],
        ['StudentmanagerApplicationTests.java', '308 行 / 15 用例', 'Spring 上下文、页面控制器与基础组件加载、工具方法。'],
        ['IteratorTest.java', '35 行 / 1 用例', '迭代工具单元测试。'],
        ['application-test.yml', '1 个', 'test profile：Caffeine 缓存、隔离 Redis 自动配置，保证无 Redis 的机器可运行测试。'],
        ['scripts/start-all.ps1', '—', '一键启动：校验数据库 → Maven 打包 → 以后台进程启动（默认 8081）。'],
        ['scripts/e2e/e2e.mjs', '—', 'Playwright 端到端：五模块“新增 → 检索 → 编辑 → 删除”两轮全流程，并清理测试数据。'],
        ['scripts/charts、report、report_v2', '—', '统计图、旧版报告与本报告的生成脚本（HTML/CSS 插图、Word 与 PDF）。'],
    ],
    [5.2, 2.4, 9.4], small=True,
    tnote='注：scripts 合计 7 个文件 1,436 行；本报告的 18 张结构 / 流程 / 统计图与封面均由 scripts/report_v2 生成，可复跑复现。'))

B.append(h3('2.2.4 依赖与命名约定'))
B.append(bullets(
    'Controller → Service → Mapper 单向依赖；api 模块之间不注入对方的 Service，需要跨模块数据时由本模块 Mapper 写 JOIN 查询。',
    'REST 路径统一为 /api/<复数资源名>，页面路径沿用既有的 /student/student_list 等约定；@RequireRole 只标注在 api 控制器上，页面侧由 LoginInterceptor 负责。',
    'Mapper XML 的 namespace 与接口全限定名一一对应，结果映射优先用列别名对齐 VO 字段，避免额外的 resultMap 配置。',
))

B.append(h2('2.3 数据模型'))
B.append(p('数据库为 studentmanager（utf8mb4），共 9 张表：5 张主表（学生、教师、班级、课程、成绩）+ 1 张选课关系表 + 3 张既有辅助表（管理员、考勤、请假）。主表之间通过业务外键字段关联：s_student.clazz_id → s_clazz.id，s_teacher.clazz_id → s_clazz.id，s_clazz.head_teacher_id → s_teacher.id，s_course.teacher_id → s_teacher.id，s_score.(student_id, course_id) → s_student / s_course；s_selected_course 以 (student_id, course_id) 记录选课，并与 s_score 保持同步。ER 图见图 2-6，实体类图见图 2-7，表清单见表 2-5。'))
B.append(img('08-ER图.png', '图 2-6　系统 ER 图（6 个核心实体及关联基数）', 14.9))
B.append(img('09-实体类图.png', '图 2-7　核心实体类图与 VO 视图对象', 14.0))
B.append(table('表 2-5　数据表清单',
    ['表名', '职责', '实测行数', '关键字段'],
    [
        ['s_student', '学生主数据', '61', 'id、sn、username、password、clazz_id、sex、mobile、qq、photo'],
        ['s_teacher', '教师主数据', '12', 'id、sn、username、password、clazz_id、sex、mobile、qq、photo'],
        ['s_clazz', '班级', '8', 'id、name、info、head_teacher_id'],
        ['s_course', '课程', '12', 'id、name、teacher_id、course_date、selected_num、max_num、info'],
        ['s_score', '成绩', '300', 'id、student_id、course_id、score、remark'],
        ['s_selected_course', '选课关系', '与成绩同步', 'student_id、course_id（学生 — 课程组合）'],
        ['s_admin', '后台管理员', '演示数据', 'id、username、password、status'],
        ['s_attendance', '考勤（页面侧既有）', '演示数据', 'course_id、student_id、type、date'],
        ['s_leave', '请假（页面侧既有）', '演示数据', 'student_id、info、status、remark'],
    ],
    [3.3, 3.6, 2.6, 7.5], small=True,
    tnote='注：行数为导入 sql.sql 后的实测统计（61 名学生、12 名教师、8 个班级、12 门课程、300 条成绩）。'))

B.append(h2('2.4 权限设计'))
B.append(p('系统区分管理员（1）、教师（3）、学生（2）三种角色，权限判断完全放在后端。REST 接口用 @RequireRole 注解声明允许的角色集合：AuthInterceptor 在 preHandle 中先判断会话是否已登录（未登录直接写 401 JSON），再解析处理方法上的注解（方法级优先于类级），角色不在集合内写 403 JSON；页面请求则由 LoginInterceptor 拦截并重定向到登录页。'))
B.append(p('权限的“落点”分为三层：类级注解给出模块的默认权限，方法级注解收紧写操作，Service 内的归属校验处理行级数据（学生只能看到自己的成绩）。角色—模块权限矩阵与鉴权链路如图 2-8，注解落点见表 2-6。'))
B.append(img('10-权限矩阵图.png', '图 2-8　角色—模块权限矩阵与 401 / 403 鉴权链路', 13.0))
B.append(table('表 2-6　权限注解落点',
    ['模块', '类级 @RequireRole', '方法级收紧', '行级 / 归属校验'],
    [
        ['students、teachers', '{"1","3"}', 'DELETE {"1"}（教师删除支持 force）', '—'],
        ['classes', '{"1","3"}', 'DELETE、POST /{id}/merge 为 {"1"}', '—'],
        ['courses', '—（方法逐一标注）', '列表 / 详情 {"1","2","3"}；POST / PUT {"1","3"}；DELETE {"1"}', '—'],
        ['scores', '—（方法逐一标注）', '列表 / 详情 {"1","2","3"}；POST / PUT {"1","3"}；DELETE {"1"}', '学生角色列表强制 studentId = 当前用户；详情校验归属，越权 403'],
    ],
    [2.6, 3.0, 6.6, 4.8], small=True))

# ================================================================ ③ 详细设计
B.append(h1('③ 详细设计'))

B.append(h2('3.1 统一响应与异常约定'))
B.append(p('所有 REST 接口返回统一的 ApiResponse<T>：{ code, message, data, timestamp }。成功响应 code 为 200（查询、修改）或 201（新增），删除成功返回 HTTP 204 且无响应体；失败响应由 GlobalExceptionHandler 包装为同样的结构，code 取 ErrorCode 中的业务码并与 HTTP 状态码保持一致。timestamp 使用带时区偏移的 ISO 字符串，便于跨时区排查问题。'))
B.append(p('GlobalExceptionHandler 通过 @RestControllerAdvice(basePackages = "com.wdd.studentmanager.api") 只作用于 REST 控制器，不影响 Thymeleaf 页面。它把异常分成三类处理：业务异常 BusinessException 按携带的 ErrorCode 映射状态码；参数类异常（MethodArgumentNotValidException、BindException、ConstraintViolationException、类型不匹配、缺少参数、请求体不可读）统一返回 400，并把字段级错误放进 data 的 Map；其余未预期异常记录 error 日志后返回 500，不向调用方暴露堆栈。'))
B.append(code('关键代码 ①　统一响应体 ApiResponse（ApiResponse.java，节选）', r'''
public class ApiResponse<T> {
    private int code;            // 200 / 201 为成功，其余为业务错误码
    private String message;
    private T data;
    private String timestamp;    // OffsetDateTime.now().toString()

    public ApiResponse(int code, String message, T data) {
        this.code = code;
        this.message = message;
        this.data = data;
        this.timestamp = OffsetDateTime.now().toString();
    }

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(200, "success", data);
    }

    public static <T> ApiResponse<T> created(T data) {
        return new ApiResponse<>(201, "created", data);
    }

    public static <T> ApiResponse<T> error(int code, String message, T data) {
        return new ApiResponse<>(code, message, data);
    }
    // getter / setter 省略
}
'''))
B.append(code('关键代码 ②　全局异常处理 GlobalExceptionHandler（节选）', r'''
@RestControllerAdvice(basePackages = "com.wdd.studentmanager.api")
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Object>> handleBusinessException(BusinessException ex) {
        ApiResponse<Object> body = ApiResponse.error(ex.getCode(), ex.getMessage());
        return ResponseEntity.status(ex.getStatus()).body(body);       // 业务码 = HTTP 状态
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex) {
        ApiResponse<Object> body = ApiResponse.error(ErrorCode.BAD_REQUEST.getCode(),
                ErrorCode.BAD_REQUEST.getMessage(), firstErrors(ex.getBindingResult()));
        return ResponseEntity.badRequest().body(body);                  // 400 + 字段错误 Map
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleException(
            HttpServletRequest request, Exception ex) {
        log.error("REST 接口未处理异常: {} {}", request.getMethod(), request.getRequestURI(), ex);
        ApiResponse<Object> body = ApiResponse.error(ErrorCode.INTERNAL_ERROR.getCode(),
                ErrorCode.INTERNAL_ERROR.getMessage());
        return ResponseEntity.status(ErrorCode.INTERNAL_ERROR.getCode()).body(body);  // 500
    }
    // 另有 BindException、ConstraintViolationException、类型不匹配、缺少参数、
    // 请求体不可读等处理，均返回 400
}
'''))
B.append(table('表 3-1　统一状态码约定',
    ['HTTP 状态', '含义', '触发场景'],
    [
        ['200', '查询 / 修改成功', 'GET、PUT 成功，响应体 code = 200'],
        ['201', '新增成功', 'POST 创建资源成功，响应体 code = 201'],
        ['204', '删除成功', 'DELETE、班级合并成功，无响应体'],
        ['400', '参数错误', 'DTO 校验失败（字段错误见 data）、学生 / 课程 / 教师不存在、源班级与目标班级相同'],
        ['401', '未登录', '无会话或会话缺少对应角色对象，AuthInterceptor 直接写 JSON'],
        ['403', '无权限', '角色不被 @RequireRole 允许；学生访问他人成绩'],
        ['404', '资源不存在', '查询、修改、删除的目标记录不存在'],
        ['409', '业务冲突', '名称重复、重复录入成绩、存在关联数据禁止删除、最大人数小于已选人数'],
        ['500', '服务器错误', '未预期异常，已记录 error 日志并返回统一结构'],
    ],
    [1.9, 3.2, 11.9], small=True))

B.append(h2('3.2 五模块接口说明'))
B.append(p('五个业务模块共 25 个 REST 接口（auth 另有登录、当前用户、退出 3 个），路径采用复数名词，方法语义与状态码严格对应；分页参数统一为 page（默认 1）与 size（默认 10，上限 100），返回 PageResult{records, total, page, size}。各模块的路径、参数、返回与错误码汇总于表 3-2 至表 3-6，内容与源码逐一核对。'))

B.append(h3('3.2.1 学生模块（/api/students）'))
B.append(table('表 3-2　学生模块接口',
    ['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/students', 'page, size, name, clazzId', '200 分页列表（含班级名）', '400 / 401'],
        ['GET', '/api/students/{id}', 'id', '200 学生详情', '401 / 404'],
        ['POST', '/api/students', 'DTO(username, password, clazzId, sex, mobile, qq)', '201 新学生', '400 / 401 / 403 / 409'],
        ['PUT', '/api/students/{id}', 'id + DTO', '200 修改后的学生', '400 / 401 / 403 / 404 / 409'],
        ['DELETE', '/api/students/{id}', 'id', '204 无响应体', '401 / 403 / 404'],
    ],
    [1.4, 3.3, 5.2, 4.1, 3.0], small=True,
    tnote='业务校验：班级必须存在（400）；学号由班级编号 + 时间戳生成且唯一（409）；性别限男 / 女，手机号与 QQ 用正则约束（400）。删除在事务中级联清理成绩、选课、考勤与请假。'))

B.append(h3('3.2.2 教师模块（/api/teachers）'))
B.append(table('表 3-3　教师模块接口',
    ['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/teachers', 'page, size, name, clazzId', '200 分页列表（含班级名）', '400 / 401'],
        ['GET', '/api/teachers/{id}', 'id', '200 教师详情', '401 / 404'],
        ['POST', '/api/teachers', 'DTO(username, password, clazzId, sex, mobile, qq)', '201 新教师', '400 / 401 / 403 / 409'],
        ['PUT', '/api/teachers/{id}', 'id + DTO', '200 修改后的教师', '400 / 401 / 403 / 404 / 409'],
        ['DELETE', '/api/teachers/{id}', 'id, force（默认 false）', '204 无响应体', '401 / 403 / 404 / 409'],
    ],
    [1.4, 3.3, 5.2, 4.1, 3.0], small=True,
    tnote='业务校验：所属班级必须存在（400）；工号唯一（409）；存在授课课程时删除返回 409，force=true 时在同一事务中级联删除课程、选课、成绩与教师本人。'))

B.append(h3('3.2.3 班级模块（/api/classes）'))
B.append(table('表 3-4　班级模块接口',
    ['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/classes', 'page, size, name', '200 分页列表（含人数）', '400 / 401'],
        ['GET', '/api/classes/{id}', 'id', '200 班级详情', '401 / 404'],
        ['POST', '/api/classes', 'DTO(name, info, headTeacherId)', '201 新班级', '400 / 401 / 403 / 409'],
        ['PUT', '/api/classes/{id}', 'id + DTO', '200 修改后的班级', '400 / 401 / 403 / 404 / 409'],
        ['DELETE', '/api/classes/{id}', 'id', '204 无响应体', '401 / 403 / 404 / 409'],
        ['POST', '/api/classes/{id}/merge', 'id（源班级）, targetId（目标班级）', '204 无响应体', '400 / 401 / 403 / 404'],
    ],
    [1.4, 3.5, 5.0, 4.1, 3.0], small=True,
    tnote='业务校验：班级名称唯一（409）；班主任存在（400）；班级下仍有学生或教师时禁止删除（409）；合并先校验源 / 目标班级存在且不同，再在一个事务内迁移学生与教师并删除源班级。'))

B.append(h3('3.2.4 课程模块（/api/courses）'))
B.append(table('表 3-5　课程模块接口',
    ['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/courses', 'page, size, name, teacherId', '200 分页列表（含教师姓名）', '400 / 401'],
        ['GET', '/api/courses/{id}', 'id', '200 课程详情（Redis 缓存）', '401 / 404'],
        ['POST', '/api/courses', 'DTO(name, teacherId, courseDate, maxNum, info)', '201 新课程', '400 / 401 / 403 / 409'],
        ['PUT', '/api/courses/{id}', 'id + DTO', '200 修改后的课程', '400 / 401 / 403 / 404 / 409'],
        ['DELETE', '/api/courses/{id}', 'id', '204 无响应体', '401 / 403 / 404'],
    ],
    [1.4, 3.3, 5.2, 4.1, 3.0], small=True,
    tnote='业务校验：授课教师必须存在（400，含 null）；课程名称唯一（409）；最大人数不得小于当前已选人数（409）。POST、PUT 成功后，详情缓存按课程 id 精准失效。'))

B.append(h3('3.2.5 成绩模块（/api/scores）'))
B.append(table('表 3-6　成绩模块接口',
    ['方法', '路径', '参数', '返回', '错误码'],
    [
        ['GET', '/api/scores', 'page, size, studentId, courseId', '200 分页列表（含学生 / 课程名）', '400 / 401'],
        ['GET', '/api/scores/{id}', 'id', '200 成绩详情', '401 / 403 / 404'],
        ['POST', '/api/scores', 'DTO(studentId, courseId, score, remark)', '201 新成绩', '400 / 401 / 403 / 409'],
        ['PUT', '/api/scores/{id}', 'id + DTO', '200 修改后的成绩', '400 / 401 / 403 / 404 / 409'],
        ['DELETE', '/api/scores/{id}', 'id', '204 无响应体', '401 / 403 / 404'],
    ],
    [1.4, 3.3, 5.2, 4.1, 3.0], small=True,
    tnote='业务校验：学生与课程必须存在（400）；同一学生同一课程不可重复录入（409）；录入时在事务中补选课、刷新已选人数并写入成绩，修改与删除时同步选课关系。学生角色只能查询本人成绩（列表强制过滤、详情校验归属）。'))

B.append(h2('3.3 鉴权拦截器实现'))
B.append(p('AuthInterceptor 是 REST 接口的统一入口守卫（页面侧由 LoginInterceptor 负责）。它在 preHandle 中依次完成会话有效性判断、注解读取与角色比对，任一环节失败都直接写出与业务接口同构的 ApiResponse JSON，而不是交给 Spring 默认错误页；因此前端拿到的 401 / 403 与 400 / 409 具有完全相同的响应结构。'))
B.append(code('关键代码 ③　REST 鉴权拦截器 AuthInterceptor（节选）', r'''
@Override
public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                         Object handler) throws IOException {
    HttpSession session = request.getSession(false);
    if (!isLoggedIn(session)) {                    // 无会话，或会话中缺少角色对象
        writeError(response, ErrorCode.UNAUTHORIZED.getCode(), ErrorCode.UNAUTHORIZED.getMessage());
        return false;                              // 401 JSON
    }
    RequireRole requireRole = resolveRequireRole(handler);
    if (requireRole != null && !hasPermission(requireRole, CurrentUser.getRole(session))) {
        writeError(response, ErrorCode.FORBIDDEN.getCode(), ErrorCode.FORBIDDEN.getMessage());
        return false;                              // 403 JSON
    }
    return true;
}

private RequireRole resolveRequireRole(Object handler) {
    if (!(handler instanceof HandlerMethod)) return null;
    HandlerMethod method = (HandlerMethod) handler;
    RequireRole onMethod = method.getMethodAnnotation(RequireRole.class);
    return onMethod != null ? onMethod             // 方法级优先
            : method.getBeanType().getAnnotation(RequireRole.class);
}
'''))
B.append(p('以学生角色访问成绩接口为例：列表请求无论传入什么 studentId，控制器都会用会话中的 CurrentUser.getId(session) 覆盖；详情请求由 Service 比对学生归属，不一致即抛 403。教师角色可以录入与修改成绩，但删除请求在进入控制器之前就被拦截器以 403 拒绝——权限判断先于业务逻辑，越权请求不会触发任何数据库写入。'))

B.append(h2('3.4 业务流程与顺序图'))
B.append(p('成绩录入与班级合并是系统中仅有的两个“一次请求写多张表”的业务，也是事务设计的主要对象。图 3-1 给出成绩录入的对象交互：Controller 只做参数校验与包装，Service 在 @Transactional 内依次完成学生与课程存在性校验、重复录入检查、补选课、刷新已选人数与写入成绩；所有写操作共享同一事务，任何一步抛出 BusinessException 都整体回滚。'))
B.append(img('11-成绩录入顺序图.png', '图 3-1　成绩录入顺序图（校验 → 补选课 → 刷新人数 → 写成绩，同一事务）', 14.5))
B.append(p('班级合并（图 3-2）同样在单个事务内完成：参数与存在性校验通过后，依次把源班级的学生、教师迁移到目标班级，最后删除源班级；若目标班级不存在或中途失败，迁移与删除一并回滚。合并接口在拦截器注解与方法级注解两处都限制为管理员，且源班级与目标班级不能相同。'))
B.append(img('12-班级合并顺序图.png', '图 3-2　班级合并顺序图（事务内迁移学生与教师后删除源班级）', 13.4))

B.append(h2('3.5 事务边界与回滚'))
B.append(p('事务边界严格落在 Service 层，控制器不加事务注解。表 3-7 列出所有写方法的事务覆盖范围；只涉及单表写入的方法（如课程新增、修改）不开启事务。学生 Service 另外在类级别声明 @Transactional，并把分页与详情标为 readOnly。'))
B.append(table('表 3-7　事务方法一览',
    ['方法', '模块', '事务内写操作', '失败回滚效果'],
    [
        ['ScoreApiServiceImpl.create', '成绩', '补选课、刷新已选人数、插入成绩', '重复录入 409 时选课与人数一并回滚'],
        ['ScoreApiServiceImpl.update', '成绩', '更新成绩；学生 / 课程变更时迁移选课并刷新人数', '校验失败不产生选课变更'],
        ['ScoreApiServiceImpl.delete', '成绩', '删除成绩；无剩余成绩时删选课并刷新人数', '失败时选课与人数保持原状'],
        ['ClazzApiServiceImpl.merge', '班级', '迁移学生、迁移教师、删除源班级', '任一步失败，三者全部还原'],
        ['CourseApiServiceImpl.delete', '课程', '删除课程成绩、选课与课程', '任一步失败，三张表保持原状'],
        ['StudentApiServiceImpl（类级）', '学生', '新增、修改、删除；删除时级联清理成绩、选课、考勤、请假', '关联数据与主记录同生共死'],
        ['TeacherApiServiceImpl.delete', '教师', '有授课课程时按 force 级联删除课程、选课、成绩与教师', '任一步失败全部回滚'],
    ],
    [4.6, 2.0, 5.6, 4.8], small=True,
    tnote='注：FullCrudTests 对成绩重复录入与班级合并的回滚做了断言；断言前先清 MyBatis 一级缓存，避免同一事务内读到旧对象。'))

# ================================================================ ④ 系统实现
B.append(h1('④ 系统实现'))
B.append(p('本章按“IoC/DI → AOP → Spring MVC → MyBatis → 缓存”的顺序，各摘取一处真实代码：全部取自仓库当前源码，只做省略与个别注释补充，不改写逻辑，每段不超过一页。页面实现效果放在 4.6 节。'))

B.append(h2('4.1 控制反转与依赖注入'))
B.append(p('项目没有字段注入，也没有在业务代码里 new 任何 Mapper 或 Service：依赖全部通过构造器参数声明，由 Spring 容器在创建 Bean 时注入。构造器注入让依赖不可变（字段声明为 final）、缺失依赖在启动期即报错，也便于在测试中直接传入替身对象。'))
B.append(code('关键代码 ④　构造器注入（CourseApiServiceImpl.java，节选）', r'''
@Service
public class CourseApiServiceImpl implements CourseApiService {

    private final CourseApiMapper courseApiMapper;

    // 只有一个构造器时无需 @Autowired，Spring 自动完成注入
    public CourseApiServiceImpl(CourseApiMapper courseApiMapper) {
        this.courseApiMapper = courseApiMapper;
    }
    ...
}
'''))
B.append(p('控制器同理：CourseApiController 的构造器接收的是 CourseApiService 接口而不是实现类，因此注入进来的已经是带事务、缓存增强的代理对象，调用方无感知。'))

B.append(h2('4.2 AOP：声明式事务与缓存'))
B.append(p('事务与缓存都通过注解以 AOP 方式织入，业务方法里不出现 begin / commit，也不出现 Redis 调用。课程详情的读方法标注 @Cacheable，更新与删除方法标注 @CacheEvict；删除方法同时标注 @Transactional，两个切面按声明协同：方法成功返回后清除缓存，抛出异常时事务回滚、缓存保留。'))
B.append(code('关键代码 ⑤　声明式事务与缓存（CourseApiServiceImpl.java，节选）', r'''
@Override
@Cacheable(cacheNames = "courseDetail", key = "#id")   // 命中直接返回；未命中查库并写回
public CourseVO detail(Integer id) {
    CourseVO course = courseApiMapper.findById(id);
    if (course == null) {
        throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
    }
    return course;
}

@Override
@CacheEvict(cacheNames = "courseDetail", key = "#id")  // 修改后按 id 精准失效
public CourseVO update(Integer id, CourseUpdateRequest request) {
    ...
    courseApiMapper.updateCourse(course);
    return courseApiMapper.findById(id);
}

@Override
@Transactional
@CacheEvict(cacheNames = "courseDetail", key = "#id")
public void delete(Integer id) {
    if (courseApiMapper.findById(id) == null) {
        throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
    }
    courseApiMapper.deleteScoresByCourseId(id);           // 删成绩
    courseApiMapper.deleteSelectedCoursesByCourseId(id);  // 删选课
    courseApiMapper.deleteCourseById(id);                 // 删课程（同一事务）
}
'''))

B.append(h2('4.3 Spring MVC：REST 接口与权限'))
B.append(p('控制器只承担四件事：映射 URL、绑定并校验参数、调用 Service、把结果包装为 ResponseEntity。@Valid 触发 DTO 上的 JSR-303 校验，失败由 GlobalExceptionHandler 统一转成 400；@RequireRole 是自定义注解，由拦截器解析；新增返回 201，删除返回 204 无响应体，其余成功返回 200。'))
B.append(code('关键代码 ⑥　REST 控制器与 @RequireRole（CourseApiController.java，节选）', r'''
@RestController
@RequestMapping("/api/courses")
public class CourseApiController {

    private final CourseApiService courseApiService;

    public CourseApiController(CourseApiService courseApiService) {
        this.courseApiService = courseApiService;
    }

    @GetMapping("/{id}")
    @RequireRole({"1", "2", "3"})                  // 管理员、教师、学生均可查看
    public ApiResponse<CourseVO> detail(@PathVariable Integer id) {
        return ApiResponse.success(courseApiService.detail(id));
    }

    @PostMapping
    @RequireRole({"1", "3"})
    public ResponseEntity<ApiResponse<CourseVO>> create(@Valid @RequestBody CourseCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(courseApiService.create(request)));
    }

    @DeleteMapping("/{id}")
    @RequireRole({"1"})                            // 仅管理员可删除
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        courseApiService.delete(id);
        return ResponseEntity.noContent().build(); // 204 无响应体
    }
}
'''))

B.append(h2('4.4 MyBatis 手写 XML 关联查询'))
B.append(p('数据访问层只使用 MyBatis 接口 + XML 映射，没有用 JPA，也没有用 MyBatis-Plus 的自动 CRUD。列表查询需要同时带出关联表字段（例如成绩列表要显示学生姓名与课程名称），统一在 XML 中用 JOIN + 列别名完成，结果直接映射到 VO，不经过实体再转换。分页查询、计数查询与人数刷新共用同一组 SQL 片段，避免“列表与总数口径不一致”的常见缺陷。'))
B.append(code('关键代码 ⑦　成绩列表手写关联查询与人数刷新（ScoreApiMapper.xml，节选）', r'''
<sql id="ScoreColumns">
    sc.id, sc.student_id AS studentId, st.username AS studentName,
    sc.course_id AS courseId, c.name AS courseName, sc.score, sc.remark
</sql>

<sql id="ScoreFromWhere">
    FROM s_score sc
    INNER JOIN s_student st ON sc.student_id = st.id
    INNER JOIN s_course c ON sc.course_id = c.id
    <where>
        <if test="studentId != null"> AND sc.student_id = #{studentId} </if>
        <if test="courseId != null"> AND sc.course_id = #{courseId} </if>
    </where>
</sql>

<select id="queryPage" resultType="com.wdd.studentmanager.api.score.vo.ScoreVO">
    SELECT <include refid="ScoreColumns"/>
    <include refid="ScoreFromWhere"/>
    ORDER BY sc.id DESC
    LIMIT #{offset}, #{size}
</select>

<update id="refreshCourseSelectedNum">
    UPDATE s_course
    SET selected_num = (
        SELECT COUNT(*) FROM s_selected_course WHERE course_id = #{courseId}
    )
    WHERE id = #{courseId}
</update>
'''))

B.append(h2('4.5 Redis 缓存与故障降级'))
B.append(p('课程详情是典型的读多写少接口：课程列表分页返回，而详情在每次进入成绩录入、课程编辑时都会被读取。系统用 Spring Cache 抽象 + Redis 实现对该接口做缓存，key 结构、TTL、序列化方式与降级策略都在 RedisCacheConfig 中显式定义，不依赖任何默认值。设计要点汇总于表 4-1，读写与降级流程见图 4-1。'))
B.append(table('表 4-1　缓存设计要点',
    ['设计项', '取值', '说明'],
    [
        ['缓存名', 'courseDetail', '仅课程详情使用，按业务命名，不与其它接口混用'],
        ['Key 结构', 'sm:cache:courseDetail::{id}', 'computePrefixWith 统一加前缀 sm:cache:，便于按前缀排查与批量清理；实际写入如 sm:cache:courseDetail::2'],
        ['TTL', '600 秒（10 分钟）', 'entryTtl(Duration.ofMinutes(10))；读取不续期，写入或回填后重新计时'],
        ['序列化', 'StringRedisSerializer + GenericJackson2JsonRedisSerializer', 'key 为可读字符串；value 为带 @class 的 JSON，可直接在 redis-cli 或脚本中查看'],
        ['空值策略', '禁止缓存 null', 'disableCachingNullValues()；不存在的课程每次返回 404，不会被缓存放大'],
        ['失效点', 'PUT /api/courses/{id}、DELETE /api/courses/{id}', '@CacheEvict(key = "#id") 精准删除当前课程，不清空整个缓存'],
        ['故障降级', 'CacheErrorHandler 记录 WARN 后放行', 'Redis 不可用时读写异常被吞掉并告警，请求落回数据库，业务不中断'],
        ['测试隔离', 'test profile 改用 Caffeine', '@Profile("!test") 不加载 Redis 配置；application-test.yml 指定 Caffeine（容量 1000，600 秒过期）'],
    ],
    [2.4, 5.2, 9.4], small=True, tight=True))
B.append(img('13-Redis缓存流程图.png', '图 4-1　Redis 缓存读写流程与故障降级（key / TTL / 失效 / 回源）', 13.8))
B.append(p('图 4-1 上半部分为读路径：@Cacheable 先查缓存，命中直接返回；未命中执行方法体、写回缓存并返回。下半部分为写路径：更新与删除在方法成功返回后由 @CacheEvict 清除对应 key，下一次读重新装载。右侧给出 Redis 异常时的降级路径：CacheErrorHandler 的四个回调只记录 WARN 日志，不向上抛出，因此缓存故障表现为“变慢”而不是“报错”。实际运行中的键、TTL 与值见 5.6 节的实测记录。'))
B.append(code('关键代码 ⑧　RedisCacheManager 与降级（RedisCacheConfig.java，节选）', r'''
@Configuration
@Profile("!test")                                   // test profile 由 Caffeine 接管
public class RedisCacheConfig implements CachingConfigurer {

    public static final String KEY_PREFIX = "sm:cache:";
    public static final Duration TTL = Duration.ofMinutes(10);

    @Bean
    public RedisCacheManager redisCacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration configuration = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(TTL)                                       // 10 分钟过期
                .disableCachingNullValues()                          // 不缓存 null
                .serializeKeysWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new GenericJackson2JsonRedisSerializer()))
                // key = sm:cache:courseDetail::{id}
                .computePrefixWith(cacheName -> KEY_PREFIX + cacheName + "::");

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(configuration).build();
    }

    @Override
    public CacheErrorHandler errorHandler() {
        return new CacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException e, Cache cache, Object key) {
                log.warn("[缓存降级] 读取缓存失败，直接访问数据库 cache={} key={} cause={}",
                        cache.getName(), key, e.getMessage());    // 仅告警，不抛出
            }
            // Put / Evict / Clear 回调同理，均为记录 WARN 后放行
        };
    }
}
'''))

B.append(h2('4.6 页面实现效果'))
B.append(p('前端沿用一套 shell 布局：所有业务页共用 fragments/shell 提供的侧边导航、顶部栏与消息提示，样式由 app.css 中的设计令牌（主色、圆角、阴影、间距）统一控制；列表页的筛选、新增 / 编辑抽屉与删除确认由 app.js 以原生 fetch 调用 /api/** 完成，不刷新整页。图 4-2 为学生管理列表页，图 4-3 为点击“新增”后的抽屉表单，图 4-4 为 390 px 宽度下的移动端布局。'))
B.append(img('framed:03-学生管理.png', '图 4-2　学生管理列表页：分页、姓名 / 班级筛选、行内操作与新增入口', 14.4, 'shot'))
B.append(img('framed:10-学生管理新增抽屉.png', '图 4-3　新增学生抽屉：班级下拉、性别选择与手机号校验提示', 13.8, 'shot'))
B.append(img('framed:09-移动端学生管理.png', '图 4-4　移动端学生管理（390 px 视口第一屏）：单列卡片布局，无横向溢出', 6.0, 'shot-m'))

# ================================================================ ⑤ 运行与测试
B.append(h1('⑤ 运行与测试'))

B.append(h2('5.1 启动步骤'))
B.append(p('系统提供手动分步启动与一键脚本两种方式：手动便于观察每一步输出，一键脚本自动完成建库校验、打包与启动。启动前只需保证 MySQL 8 已运行（或首次导入 sql.sql 建库）；Redis 为可选项，未启动时系统自动降级。'))
B.append(code('启动命令（Windows PowerShell / CMD）', r'''
# 1) 导入建库脚本（首次运行）
Get-Content -Raw -Encoding UTF8 .\sql.sql | & "D:\Software\MySQL80\bin\mysql.exe" -uroot -p123456 --default-character-set=utf8

# 2) 打包并启动（默认 8080，此处显式指定 8081）
mvn clean package -DskipTests
java -jar target\studentmanager-0.0.1-SNAPSHOT.jar --server.port=8081

# 3) 或一键启动（校验数据库 -> 打包 -> 启动）
powershell -ExecutionPolicy Bypass -File scripts\start-all.ps1

# 4) 运行自动化测试（test profile 使用 Caffeine，无需 Redis）
mvn test
'''))
B.append(p('启动完成后访问 http://localhost:8081/system/login，页面登录需选择角色并输入图形验证码；REST 接口的登录入口为 POST /api/auth/login（无验证码），参数为 username、password、type（1 管理员 / 2 学生 / 3 教师），登录成功后复用同一 JSESSIONID 访问其它接口。'))

B.append(h2('5.2 演示账号'))
B.append(table('表 5-1　演示账号',
    ['角色', '用户名', '密码', '权限说明'],
    [
        ['管理员', 'admin', '123456', '全部模块的增删改查'],
        ['管理员（组长）', '梁奕琦', '123456', '全部模块的增删改查，用于接口实测与截图'],
        ['教师', '张三', '111', '查询与成绩录入 / 修改，无删除权限'],
        ['学生', '张三纷', '123456', '查询课程与本人成绩'],
    ],
    [3.0, 2.4, 2.0, 9.6], small=True,
    tnote='注：账号来自 sql.sql 的演示数据。密码在库中以明文存储，仅用于课程演示；生产环境应改为加盐哈希。'))

B.append(h2('5.3 五模块接口自测'))
B.append(p('以管理员身份登录后，用同一会话依次对五个模块的列表、详情、新增、修改、删除接口发请求，核对每次的 HTTP 状态码与响应体，删除后再查一次详情确认返回 404。结果如表 5-2：五模块共 30 次调用全部符合预期。'))
B.append(table('表 5-2　五模块 CRUD 接口自测结果',
    ['模块', '列表', '详情', '新增', '修改', '删除', '删除后再查'],
    [
        ['学生', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['教师', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['班级', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['课程', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['成绩', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
    ],
    [2.4, 2.2, 2.2, 2.2, 2.2, 2.2, 3.2], small=True))
B.append(p('业务校验同样逐条验证，期望与实测一致（表 5-3）。'))
B.append(table('表 5-3　业务校验自测结果',
    ['场景', '期望', '实测', '对应实现'],
    [
        ['重复录入同一学生同一课程成绩', '409', '409 ✓', 'ScoreApiServiceImpl.create 冲突计数'],
        ['录入不存在的学生 / 课程', '400', '400 ✓', 'assertStudentExists / assertCourseExists'],
        ['删除成绩后的已选人数', '人数减 1 且选课被清理', '一致 ✓', 'detachSelectedCourseIfEmpty + refresh'],
        ['删除仍有授课课程的教师', '409；force=true 级联删除', '符合 ✓', 'TeacherApiServiceImpl.delete'],
        ['删除仍有学生的班级', '409', '409 ✓', 'ClazzApiServiceImpl.delete'],
        ['班级合并（含学生与教师迁移）', '204，源班级消失', '符合 ✓', 'ClazzApiServiceImpl.merge'],
        ['课程最大人数小于已选人数', '409', '409 ✓', 'CourseApiServiceImpl.update'],
        ['课程名称、班级名称重复', '409', '409 ✓', 'countByNameExcludingId / countByName'],
        ['教师 / 学生调用删除接口', '403', '403 ✓', 'AuthInterceptor + @RequireRole'],
        ['未登录访问任意 /api/**', '401 JSON', '符合 ✓', 'AuthInterceptor.isLoggedIn'],
    ],
    [5.2, 3.4, 2.2, 5.8], small=True, leftfirst=True))

B.append(h2('5.4 自动化测试与 E2E'))
B.append(p('自动化测试分为上下文与工具测试、MockMvc 集成测试、全量 CRUD 测试三类，共 4 个测试类、36 个用例，全部通过，0 失败、0 跳过（表 5-4、图 5-1）。测试运行在 test profile：不加载 Redis 配置、缓存由 Caffeine 提供，因此任意一台只有 JDK 与 Maven 的机器都能直接执行 mvn test。'))
B.append(table('表 5-4　自动化测试类与用例分布',
    ['测试类', '用例数', '失败', '跳过', '覆盖内容'],
    [
        ['ApiIntegrationTests', '14', '0', '0', '登录与会话、401 / 403、分页与关联字段、成绩录入事务与重复录入 409'],
        ['FullCrudTests', '6', '0', '0', '五模块 × 五接口全量 CRUD、业务校验、缓存命中与失效、回滚断言'],
        ['StudentmanagerApplicationTests', '15', '0', '0', 'Spring 上下文、页面控制器与基础组件加载、工具方法'],
        ['IteratorTest', '1', '0', '0', '迭代工具类单元测试'],
        ['合计', '36', '0', '0', '通过率 100%，mvn test 输出 BUILD SUCCESS'],
    ],
    [4.6, 1.6, 1.3, 1.3, 8.2], small=True))
B.append(img('15-测试结果统计图.png', '图 5-1　自动化测试执行结果统计（36 / 36 通过，0 失败、0 跳过）', 15.8))
B.append(p('浏览器端到端测试使用 Playwright 驱动 QQ 浏览器，按“登录 → 五模块页面 → 新增 → 检索 → 编辑 → 删除”执行两轮，两轮全部 PASS：页面无资源 404、无控制台报错，测试数据在每轮结束后清理；未登录访问接口返回 401、越权访问返回 403 也在 E2E 中一并验证。'))

B.append(h2('5.5 真实数据统计'))
B.append(p('除接口与页面测试外，还对 sql.sql 导入后的演示数据做了统计核对，用来检查关联查询与人数刷新结果是否与数据库一致。成绩表共 300 条记录，平均 71.7 分，最高 99 分、最低 45 分，及格 217 条（72.3%），及格学生平均 79.3 分；60–89 分的中段每段各 55 条，分布集中（图 5-2）。'))
B.append(img('16-成绩分布图.png', '图 5-2　全校成绩分布（s_score 全量 300 条记录）', 15.8))
B.append(p('班级规模方面，8 个班级共 61 名学生，平均 7.6 人 / 班，各班级人数在 7–9 人之间，班级合并与人数刷新后仍与 s_student 的实际计数保持一致（图 5-3）。'))
B.append(img('17-班级人数分布图.png', '图 5-3　各班级学生人数分布（s_clazz、s_student 实测 61 人）', 15.8))

B.append(h2('5.6 Redis 缓存运行验证'))
B.append(p('在 8081 端口运行的系统上，以管理员身份登录取得 JSESSIONID 后对课程 2 的详情接口做完整验证：首次 GET 返回 200，Redis 中生成键 sm:cache:courseDetail::2，TTL 为 600 秒；值是以 @class 标注的 CourseVO JSON，含 teacherName 等关联字段；随后用 PUT 提交相同字段值（仅触发 @CacheEvict，不改业务数据），EXISTS 立即为 0；再次 GET 回源并回填缓存，TTL 重置为 600。实测记录见图 5-4。'))
B.append(img('14-Redis缓存实证终端.png', '图 5-4　课程详情缓存实测：键、TTL、精准失效与回填（本地真实运行环境）', 14.2))
B.append(table('表 5-5　缓存实测步骤、期望与观察结果',
    ['步骤', '操作', '期望', '实测'],
    [
        ['1', 'GET /api/courses/2（首次，缓存为空）', '200，返回课程详情', '200，含 teacherName 等字段 ✓'],
        ['2', 'KEYS sm:cache:*', '出现缓存键', 'sm:cache:courseDetail::2 ✓'],
        ['3', 'TTL sm:cache:courseDetail::2', '600 秒', '600 ✓'],
        ['4', 'PUT /api/courses/2（同值，触发 @CacheEvict）', '200', '200 ✓'],
        ['5', 'EXISTS sm:cache:courseDetail::2', '0（精准失效）', '0 ✓'],
        ['6', '再次 GET，并查看 TTL', '回源并回填，TTL 重置', '键重新出现，TTL = 600 ✓'],
    ],
    [1.4, 6.4, 3.6, 5.6], small=True, tight=True))
B.append(p('上面的记录确认了三条与设计一致的行为：① 写路径只在方法成功返回后失效缓存，PUT 之后 EXISTS 为 0，下一次 GET 才回填，不会出现“缓存里是旧值”的窗口；② TTL 在回填时重新计时为 600 秒，与 entryTtl(Duration.ofMinutes(10)) 一致，期间的命中读取不改变 TTL；③ 全过程使用同一个 JSESSIONID 与同一组业务数据，未引入任何构造值。复现时按 5.1 节启动系统（可选 Redis）并导入 sql.sql，依次重放图 5-4 中的命令即可。若关闭 Redis 再访问同一接口，响应仍为 200——此时日志出现“[缓存降级]”告警，说明请求已回源数据库。'))

# ================================================================ ⑥ 总结
B.append(h1('⑥ 总结'))

B.append(h2('6.1 项目规模与代码构成'))
B.append(p('最终交付的代码规模由脚本逐文件统计（UTF-8 文本行数，含注释与空行）：src/main/java 98 个文件 6,601 行；resources 下 MyBatis XML 12 个 1,050 行、Thymeleaf 模板 10 个 4,690 行、CSS 2 个 1,780 行、原生 JS 1 个 643 行；测试 4 类 1,113 行；工程脚本 7 个 1,436 行。其中 REST API 业务层（api/ 六个模块）2,419 行，占 Java 代码的 36.7%，与“五个模块各由一人负责”的分工直接对应（图 6-1）。'))
B.append(img('18-代码资产规模图.png', '图 6-1　代码资产规模分布（Java 6,601 行 / 98 文件及周边资产）', 15.8))

B.append(h2('6.2 遇到的问题与解决'))
B.append(p('开发中遇到的典型问题与处理方式汇总于表 6-1，其中多数是在联调与自动化测试阶段才暴露出来的。'))
B.append(table('表 6-1　典型问题、原因与解决方案',
    ['问题', '原因', '解决方案'],
    [
        ['成绩删除后课程已选人数未同步', '原 delete 仅删成绩，未清理选课、未刷新人数', '在事务中按外键清理选课，并用子查询 UPDATE 刷新 selected_num'],
        ['“学生 / 课程不存在”错误码不一致', '成绩模块抛 404，课程模块的“教师不存在”返回 400', '统一改为 400（BAD_REQUEST），并用集成测试断言固化'],
        ['MyBatis 一级缓存导致校验读到旧值', '同一事务内 findById 命中一级缓存，返回旧对象', '测试中调用 SqlSessionTemplate.clearCache() 后断言'],
        ['Redis 依赖外部服务，影响单机测试', 'test 环境没有 Redis，缓存初始化与降级路径不确定', '@Profile("!test") 隔离 Redis 配置，test profile 改用 Caffeine'],
        ['照片文件缺失导致页面 404', '演示数据 photo 字段指向不存在的上传文件', '清理脏数据引用，并在前端加图片加载失败占位兜底'],
    ],
    [4.2, 5.2, 7.6], small=True, leftfirst=True))

B.append(h2('6.3 不足与改进方向'))
B.append(bullets(
    '提交历史集中在组长账号：成员的个人提交次数没有完全达到“每人不少于 5 次”的理想状态，后续应按模块拆分为独立分支与提交，更清晰地体现个人贡献。',
    '上传路径不一致：前端上传的图片写入源码目录，而读取走 classpath，运行期新上传的图片访问路径有待统一（本次已通过清理数据消除死链）。',
    '统计仍是离线的：图表基于演示数据由脚本生成，尚未接入后台实时统计接口（原成绩统计模块已按仓库历史移除）。',
    '安全与扩展性：密码仍为明文、会话基于内存 HttpSession；后续可改为 BCrypt 哈希与 Spring Session + Redis 共享会话，以支持多实例部署。',
))

B.append(h2('6.4 收获与体会'))
B.append(p('这次大作业让我们第一次把课堂上的“框架知识清单”落成了一个可运行、可测试、可演示的系统。最直接的体会是：分层不只是把类分开放，而是依赖方向和职责边界——Controller 不写 SQL、Service 不出现 Web 细节、Mapper 不写业务判断，代码才经得起联调和测试。其次是“约定优于配置”的另一面：统一响应、统一异常、统一权限注解一旦定下来，五个模块的实现方式自然收敛，联调成本明显下降。最后，缓存与事务让我们认识到正确性优先于性能：先保证事务内数据一致、缓存失效准确，再谈命中率，这与课程强调的工程规范是一致的。'))

# ================================================================ 附件：AI 声明
B.append(pagebreak())
B.append(h1('附件：AI 使用声明与协作留痕'))
B.append(p('本系统在开发与报告撰写中使用了 AI 辅助工具（WorkBuddy，基于大语言模型），用于缺陷定位、测试用例生成、图表绘制与报告排版；所有 AI 产出均经人工审阅、运行验证与修改后才纳入交付，符合“可以用、必须留痕、答辩能解释”的要求。'))
B.append(table('表 A-1　AI 使用环节与人工把关',
    ['环节', '使用工具', '产出', '人工把关'],
    [
        ['缺陷定位', 'WorkBuddy', 'CRUD 与一致性问题清单', '人工阅读 Service / Mapper 源码确认根因'],
        ['测试用例', 'WorkBuddy', 'FullCrudTests 全量 CRUD 与校验断言骨架', '人工补充业务校验断言与数据清理'],
        ['图表资产', 'WorkBuddy + HTML/CSS + Playwright', '18 张 UML / ER / 流程 / 统计图与封面', '人工定口径、核对数据并逐图检查排版'],
        ['报告排版', 'WorkBuddy + python-docx / HTML 打印', '报告结构、样式与目录生成脚本', '人工校对内容真实性与截图对应'],
    ],
    [2.2, 4.9, 5.3, 4.6], small=True, tight=True))

B.append(h3('AI 生成后改了什么、为什么（四处）'))
B.append(lead('① 成绩删除后的选课与人数同步。', 'AI 初版只在 delete 中删除成绩，未处理选课与人数。人工修改：增加 detachSelectedCourseIfEmpty()，仅在该学生该课程已无成绩时删除选课，并用带子查询的 UPDATE 刷新 s_course.selected_num；update 变更学生或课程时同步迁移选课。原因：删除后已选人数必须与选课表一致，又不能误删仍有其它成绩的选课记录。'))
B.append(lead('② 错误码统一。', 'AI 生成的测试用例按“学生 / 课程不存在返回 400”编写，而原 Service 抛出 404。人工修改：把 assertStudentExists / assertCourseExists 改为 BAD_REQUEST（400）并补齐 null 判断。原因：与课程模块“授课教师不存在 400”保持一致，避免同一类“引用的主数据不存在”出现两种状态码。'))
B.append(lead('③ Redis 配置与测试隔离。', 'AI 初版只给出 RedisCacheManager，未考虑测试机没有 Redis 与运行期降级。人工修改：新增 CacheErrorHandler 的四个回调（记 WARN 后放行）；用 @Profile("!test") 隔离 Redis，并以 application-test.yml 让 test profile 改用 Caffeine；TTL 由 60 秒改为 600 秒，增加 computePrefixWith 把 key 统一为 sm:cache: 前缀。原因：既满足“Redis 故障业务不中断”，又保证任何机器都能直接 mvn test。'))
B.append(lead('④ 图表与版式的完整性与可读性。', 'AI 初版绘图中成绩实体框超出画布被截断、关系文字与实体重叠，长文本表格折行溢出。人工修改：调整实体坐标与画布高度，把 clazz–teacher 关系拆为“班主任（1:1）”与“归属（1:N）”两条连线；为全部插图建立统一设计令牌与字号规范，逐张检查溢出与遮挡，18 张插图均由真实源码与数据库统计生成，正文引用与图内编号一一对应。原因：图必须“能读懂、无遮挡、与正文一致”。'))

B.append({'t': 'end'})


# ================================================================ 视觉化改写
# 长段落（代码除外）改为“要点卡片 / 速览表”等图表形式，正文只保留简短导语。
def cards(title, items, cols=3):
    return {'t': 'cards', 'title': title, 'items': items, 'cols': cols}


_VISUAL_REPL = {
    # ---------------- 1.1 选题理由
    23: [p('选题落在高校教务这一“数据结构清晰、业务规则典型”的场景：多角色、跨表关联、批量校验与事务一致性俱全，业务熟悉，精力可以集中在框架本身。'),
         cards('选题理由：四个维度看这套技术组合', [
             ('01', '场景典型', '学生属于班级，教师指导班级并授课，成绩同时依赖学生与课程——多角色、跨表关联、批量校验与事务一致性一应俱全。'),
             ('02', '技术全覆盖', 'IoC/DI、AOP 声明式事务与缓存、Spring MVC REST 与校验、MyBatis 关联查询、全局异常、拦截器鉴权，一次作业全部落地。'),
             ('03', '双实现对照', '保留 Thymeleaf 页面后台，同时为五个模块补齐 /api/** REST 接口，对照两种方式在参数绑定、返回结构与权限校验上的差异。'),
             ('04', '可复现交付', 'sql.sql 建库与演示数据、36 个自动化用例、一键启动脚本与 Playwright 端到端测试，任何机器都能复现。'),
         ], 4)],
    24: [],

    # ---------------- 1.3 模块划分
    31: [p('系统按业务内聚划分为五个并列模块与一个公共支撑层（图 1-2），五人各主责一个模块；模块内部统一按 controller → service → service.impl → mapper 分层，并配 dto 入参与 vo 出参。'),
         cards('五个业务模块与公共支撑层', [
             ('01', '学生管理 · 梁奕琦', '学籍 CRUD、班级 / 性别筛选、头像上传与分页查询'),
             ('02', '教师管理 · 林声鹏', '教师档案、职称学历维护、班主任关联'),
             ('03', '课程管理 · 茹日燊', '课程 CRUD、授课教师绑定、选课人数刷新'),
             ('04', '班级管理 · 王灏然', '班级 CRUD、学生与教师归并（合并事务）'),
             ('05', '成绩管理 · 吴嘉乐', '录入 / 修改 / 删除、防重复、选课与人数同步'),
             ('06', '公共支撑层', '登录会话、@RequireRole、统一响应、全局异常、分页与 Redis 缓存'),
         ], 3)],

    # ---------------- 2.1 分层架构
    41: [p('系统采用“表现层—控制层—业务层—数据层—存储层”五层结构（图 2-1），统一响应、异常处理、权限校验、缓存与日志作为横切关注点，经 AOP 与拦截器织入，不散落在各层业务代码中。')],

    # ---------------- 2.2 工程目录导语（压缩，职责交给图与表）
    45: [p('工程为标准 Maven 布局，仓库根目录 studentmanager-master/ 只有 6 个顶层条目（图 2-2）；api/ 按业务纵向分包，其余包按技术职责横向分层。下面按“顶层目录 → Java 包 → resources → 测试与脚本”四张职责图、四张清单表说明每个文件夹的作用。')],
    49: [p('src/main/java/com/wdd/studentmanager/ 下共 9 个包、98 个 Java 文件（图 2-3）：api/ 之外的 8 个包与启动类承担页面侧功能与公共能力，api/ 内 6 个模块结构完全一致，各包文件数与职责见表 2-2。')],
    53: [p('resources/ 只有四类内容：SQL 映射、Thymeleaf 模板、静态资源与一个 application.yml（图 2-4）。Mapper XML 按调用方分为 REST 专用的 *ApiMapper.xml 与页面侧 *Mapper.xml，模板按页面一文件、公共片段放 fragments/，规模见表 2-3。')],
    57: [p('测试与脚本决定项目能否“一键复现”：src/test 有 4 个测试类、36 个用例，application-test.yml 把缓存切为 Caffeine 使 mvn test 不依赖 Redis；scripts/ 下 7 个脚本覆盖启动、E2E、图表与报告生成（图 2-5、表 2-4）。')],
    61: [cards('三条工程约定', [
             ('01', '依赖方向', 'Controller → Service → Mapper 单向依赖；api 模块之间不注入对方 Service，跨模块数据由本模块 Mapper 写 JOIN 查询。'),
             ('02', '路径规范', 'REST 路径统一为 /api/<复数资源名>，页面沿用 /student/student_list 等既有路径；@RequireRole 只标注在 api 控制器上。'),
             ('03', '映射约定', 'Mapper XML 的 namespace 与接口全限定名一一对应，结果映射优先用列别名对齐 VO 字段，避免额外 resultMap 配置。'),
         ], 3)],

    # ---------------- 2.3 数据模型
    63: [p('数据库 studentmanager（utf8mb4）共 9 张表：5 张主表 + 1 张选课关系表 + 3 张辅助表；主表通过业务外键字段关联，s_selected_course 与 s_score 保持同步（图 2-6、图 2-7、表 2-5）。'),
         cards('数据模型速览', [
             ('9', '张数据表', '5 张主表 + 1 张选课关系表 + 3 张辅助表（管理员、考勤、请假）'),
             ('6', '组外键关联', '学生 / 教师 → 班级，班级 → 班主任，课程 → 教师，成绩 → 学生 + 课程'),
             ('300', '条成绩记录', '61 名学生、12 门课程，平均 71.7 分，通过率 72.3%'),
             ('2', '张模型图', 'ER 图（图 2-6）与实体类图（图 2-7），字段与 Java 属性一一对应'),
         ], 4)],

    # ---------------- 2.4 权限设计
    68: [p('系统区分管理员（1）、教师（3）、学生（2）三种角色，权限判断全部在后端：AuthInterceptor 先判登录（未登录返回 401），再按“方法级优先于类级”解析 @RequireRole，角色不符返回 403；页面请求由 LoginInterceptor 重定向到登录页。')],

    # ---------------- 3.1 统一响应与异常
    74: [p('所有 REST 接口返回统一的 ApiResponse<T>：{ code, message, data, timestamp }；业务异常与参数异常由 GlobalExceptionHandler 收敛为同样的结构，业务码与 HTTP 状态码一致，字段级校验错误放进 data（表 3-1）。')],
    75: [],

    # ---------------- 3.2 接口说明
    80: [p('五个业务模块共 25 个 REST 接口（auth 另有登录、当前用户、退出 3 个），路径采用复数名词；分页参数统一为 page（默认 1）与 size（默认 10，上限 100），返回 PageResult{records, total, page, size}，各模块汇总见表 3-2 至表 3-6。')],

    # ---------------- 3.4 业务流程
    96: [p('成绩录入与班级合并是系统中仅有的两个“一次请求写多张表”的业务（图 3-1、图 3-2）。成绩录入在单事务内完成“校验 → 补选课 → 刷新人数 → 写成绩”；班级合并先校验参数与存在性，再依次迁移学生与教师，最后删除源班级。')],
    98: [],

    # ---------------- 4.1~4.4 代码前的导语压缩
    106: [p('项目没有字段注入，也没有在业务代码里 new 任何 Mapper 或 Service：依赖全部通过构造器参数声明，由 Spring 容器注入；控制器面向接口编程，便于替换实现与单元测试（关键代码 ④）。')],
    110: [p('事务与缓存都以注解形式经 AOP 织入：业务方法不出现 begin / commit，也不直接调用 Redis。以课程详情为例，@Cacheable 负责读缓存、@CacheEvict 负责写后失效、@Transactional 保证多表写入原子性（关键代码 ⑤）。')],
    113: [p('控制器只做四件事：映射 URL、绑定并校验参数、调用 Service、包装 ResponseEntity；@Valid 触发 Bean Validation，@RequireRole 声明角色，错误统一交给 GlobalExceptionHandler（关键代码 ⑥）。')],
    116: [p('数据访问层只用 MyBatis 接口 + XML 映射，没有 JPA 与 MyBatis-Plus 自动 CRUD；分页、关联查询与人数刷新都写成可读 SQL，由 <sql> / <include> 复用（关键代码 ⑦）。')],

    # ---------------- 4.5 缓存
    122: [p('图 4-1 上半为读路径：@Cacheable 命中直接返回，未命中执行方法体并写回；下半为写路径：更新与删除在方法成功返回后由 @CacheEvict 清 key，下次读重新装载。右侧降级路径中 CacheErrorHandler 只记 WARN 不抛出，缓存故障表现为“变慢”而非“报错”，实测见 5.6 节。')],

    # ---------------- 4.6 页面实现
    125: [p('前端共用 fragments/shell 的侧边导航、顶部栏与消息提示，样式由 app.css 的设计令牌统一控制；筛选、新增 / 编辑抽屉与删除确认由 app.js 以原生 fetch 调用 /api/** 完成，不刷新整页（图 4-2 至图 4-4）。')],

    # ---------------- 5.1 启动
    133: [p('启动完成后访问 http://localhost:8081/system/login，选择角色并输入图形验证码登录；管理员可看到五个业务模块，教师与学生按权限只看到被授权的菜单与操作。')],

    # ---------------- 5.4 自动化测试
    142: [p('自动化测试分三层：上下文与工具测试、MockMvc 集成测试、全量 CRUD 测试，共 4 个测试类、36 个用例，全部通过；测试类分布见表 5-4，结果统计见图 5-1。')],

    # ---------------- 5.5 数据统计
    147: [p('对 sql.sql 导入后的演示数据做统计核对，检查关联查询与人数刷新是否与数据库一致；成绩分布与班级规模见图 5-2、图 5-3。')],

    # ---------------- 5.6 Redis 实测结论 → 三卡片
    155: [cards('三条与设计一致的实测行为', [
              ('01', '写后失效', 'PUT 成功后 EXISTS = 0，下一次 GET 才回填，不出现“缓存里是旧值”的窗口。'),
              ('02', 'TTL 重新计时', '回填后 TTL 重置为 600 秒，与 entryTtl(Duration.ofMinutes(10)) 一致，命中读取不改变 TTL。'),
              ('03', '同会话同数据', '全过程使用同一 JSESSIONID 与同一组业务数据，未引入任何构造值。'),
          ], 3),
          p('复现时按 5.1 节启动系统（可选 Redis）并导入 sql.sql，重放图 5-4 中的命令即可；若关闭 Redis 再访问同一接口，响应仍为 200，日志出现“[缓存降级]”告警，说明请求已回源数据库。')],

    # ---------------- 6.1 规模
    158: [p('代码规模由脚本逐文件统计（UTF-8 行数，含注释与空行），构成见图 6-1：Java 98 个文件 6,601 行，MyBatis XML 12 个 1,050 行，模板 10 个 4,690 行，测试 4 类 1,113 行，脚本 7 个 1,436 行；其中 api/ 2,419 行占 Java 代码 36.7%，与五人分工直接对应。')],

    # ---------------- 6.3 不足与改进 → 表格
    164: [table('表 6-2　不足与改进方向', ['方面', '当前不足', '改进方向'], [
              ['提交记录', '成员个人提交次数未完全达到“每人不少于 5 次”，历史集中在组长账号', '按模块拆分独立分支与提交，清晰体现个人贡献'],
              ['上传路径', '前端上传图片写入源码目录，读取走 classpath，运行期新图路径未统一', '统一上传目录与静态映射，本次已清理数据消除死链'],
              ['数据统计', '图表基于演示数据由脚本离线生成，未接入实时统计接口', '增加统计接口与缓存，图表改为实时查询'],
              ['安全与扩展', '密码明文存储，会话基于内存 HttpSession', '改用 BCrypt 哈希与 Spring Session + Redis 共享会话'],
          ], [2.6, 8.0, 6.6], small=True, tight=True)],

    # ---------------- 6.4 收获与体会 → 三卡片
    166: [p('这次大作业第一次把课堂上的“框架知识清单”落成了可运行、可测试、可演示的系统，以下三点体会最直接。'),
          cards('三点收获与体会', [
              ('01', '分层是依赖方向与职责边界', 'Controller 不写 SQL、Service 不出现 Web 细节、Mapper 不写业务判断，代码才经得起联调和测试。'),
              ('02', '约定优于配置的另一面', '统一响应、统一异常、统一权限注解一旦定下来，五个模块的实现方式自然收敛，联调成本明显下降。'),
              ('03', '正确性优先于性能', '先保证事务内数据一致、缓存失效准确，再谈命中率——与课程强调的工程规范一致。'),
          ], 3)],

    # ---------------- 附件：四处 AI 修改 → 对照表 A-2
    172: [table('表 A-2　四处关键修改：AI 初版做法、人工修改与原因', ['#', '主题', 'AI 初版做法', '人工修改', '原因与效果'], [
              ['①', '选课与人数同步', 'delete 只删成绩，未处理选课与人数', '增加 detachSelectedCourseIfEmpty()：无成绩时才删选课；用子查询 UPDATE 刷新 selected_num；update 变更学生 / 课程时同步迁移选课', '删除后已选人数与选课表一致，又不误删仍有其它成绩的选课记录'],
              ['②', '错误码统一', '测试按“学生 / 课程不存在返回 400”编写，原 Service 抛 404', 'assertStudentExists / assertCourseExists 改为 BAD_REQUEST(400) 并补齐 null 判断', '与课程模块“授课教师不存在 400”一致，同类主数据缺失只有一种状态码'],
              ['③', 'Redis 与测试隔离', '只给出 RedisCacheManager，未考虑无 Redis 与运行期降级', '增加 CacheErrorHandler 四回调记 WARN 放行；@Profile("!test") 隔离 Redis，application-test.yml 改用 Caffeine；TTL 60 → 600 秒；统一 sm:cache: 前缀', 'Redis 故障业务不中断，任何机器都能直接 mvn test'],
              ['④', '图表与版式', '实体框超出画布被截断、关系文字与实体重叠、长表格折行溢出', '调整实体坐标与画布高度；拆“班主任 1:1 / 归属 1:N”两条连线；统一设计令牌并逐张检查溢出遮挡', '图能读懂、无遮挡；18 张插图均由真实源码与统计生成，正文与图内编号一一对应'],
          ], [0.8, 2.3, 4.1, 5.6, 4.4], small=True, tight=True)],
    173: [], 174: [], 175: [],
}


def _apply_visual_rewrite(blocks):
    out = []
    for i, b in enumerate(blocks):
        if i in _VISUAL_REPL:
            out.extend(_VISUAL_REPL[i])
        else:
            out.append(b)
    return out


BLOCKS[:] = _apply_visual_rewrite(BLOCKS)
