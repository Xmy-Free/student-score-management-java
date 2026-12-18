# 学生成绩管理系统

**JavaEE 框架技术大作业 · 桂林电子科技大学 计算机与信息安全学院**

组长：梁奕琦（2400320321） · 组员：林声鹏（2400320322）、茹日燊（2400320323）、王灏然（2400320325）、吴嘉乐（2400320327）

面向教务场景的**学生成绩管理系统**：包含**学生、教师、班级、课程、成绩**五个并列业务模块，支持**管理员、教师、学生**三种角色登录与差异化权限控制；同时提供 Thymeleaf 管理页面与 `/api/**` REST 接口两套实现，用于对照两种方式在参数绑定、返回结构与权限校验上的差异。

> 本 README 依据大作业报告《学生成绩管理系统设计与实现报告》整理，**报告中的全部插图（18 张设计 / 统计图 + 10 张运行截图 + 报告封面）均已收录于本文档**，原图位于 [`docs/images/`](docs/images/)，报告原文见 [`大作业报告/`](大作业报告/)。

---

## 目录

- [项目简介](#项目简介)
- [功能模块与需求](#功能模块与需求)
- [技术栈与运行环境](#技术栈与运行环境)
- [系统架构](#系统架构)
- [数据模型](#数据模型)
- [权限设计](#权限设计)
- [接口设计](#接口设计)
- [核心实现](#核心实现)
- [业务流程与顺序图](#业务流程与顺序图)
- [页面展示](#页面展示)
- [测试与验证](#测试与验证)
- [项目规模](#项目规模)
- [快速开始](#快速开始)
- [演示账号](#演示账号)
- [项目结构](#项目结构)
- [小组分工](#小组分工)
- [不足与改进方向](#不足与改进方向)
- [报告与交付物](#报告与交付物)
- [AI 使用声明](#ai-使用声明)

---

## 项目简介

选题落在高校教务这一「数据结构清晰、业务规则典型」的场景：多角色、跨表关联、批量校验与事务一致性俱全，业务熟悉，精力可以集中在框架本身。

| 维度 | 说明 |
|---|---|
| 01 场景典型 | 学生属于班级，教师指导班级并授课，成绩同时依赖学生与课程——多角色、跨表关联、批量校验与事务一致性一应俱全 |
| 02 技术全覆盖 | IoC/DI、AOP 声明式事务与缓存、Spring MVC REST 与校验、MyBatis 关联查询、全局异常、拦截器鉴权，一次作业全部落地 |
| 03 双实现对照 | 保留 Thymeleaf 页面后台，同时为五个模块补齐 `/api/**` REST 接口 |
| 04 可复现交付 | `sql.sql` 建库与演示数据、36 个自动化用例、一键启动脚本与 Playwright 端到端测试 |

## 功能模块与需求

五个业务模块与一个公共支撑层，五人各主责一个模块；模块内部统一按 `controller → service → service.impl → mapper` 分层，并配 `dto` 入参与 `vo` 出参。

![图 1-2 系统功能模块图](docs/images/fig-1-2-modules.png)

*图 1-2　系统功能模块图（五个业务模块 + 公共支撑层）*

| 模块 | 负责人 | 核心能力 |
|---|---|---|
| 学生管理 | 梁奕琦 | 学籍 CRUD、班级 / 性别筛选、头像上传与分页查询 |
| 教师管理 | 林声鹏 | 教师档案、职称学历维护、班主任关联 |
| 课程管理 | 茹日燊 | 课程 CRUD、授课教师绑定、选课人数刷新 |
| 班级管理 | 王灏然 | 班级 CRUD、学生与教师归并（合并事务） |
| 成绩管理 | 吴嘉乐 | 录入 / 修改 / 删除、防重复、选课与人数同步 |
| 公共支撑层 | 全员兼任 | 登录会话、`@RequireRole`、统一响应、全局异常、分页与 Redis 缓存 |

### 使用对象与用例

系统面向三类使用者，权限从后端接口一直约束到页面菜单，页面上的隐藏只是体验优化，不构成安全边界。

![图 1-1 系统用例图](docs/images/fig-1-1-usecase.png)

*图 1-1　系统用例图（三类角色与 REST 资源对应关系）*

- **管理员（role = 1）**：维护学生、教师、班级、课程、成绩全部主数据，拥有全部查询、新增、修改、删除以及班级合并权限。
- **教师（role = 3）**：查询学生、班级、教师、课程与成绩，可录入、修改课程与成绩，但不能删除任何数据。
- **学生（role = 2）**：仅可查询课程列表 / 详情与本人成绩；成绩列表强制按当前登录学生过滤，详情做归属校验，不能查看他人成绩，也不能进行任何写操作。

三类角色的边界全部由后端保证：真正拦截请求的是 `AuthInterceptor` 对 `@RequireRole` 的解析与 Service 内的归属校验。

### 需求清单

| 编号 | 需求描述 | 类型 |
|---|---|---|
| R01 | 管理员 / 教师 / 学生三类角色登录；未登录访问业务接口返回 401，越权返回 403 | 功能 |
| R02 | 学生模块支持分页、姓名 / 班级筛选、详情、新增、修改、级联删除 | 功能 |
| R03 | 教师模块支持分页、筛选、详情、新增、修改；存在授课课程时删除返回 409，`force=true` 级联删除 | 功能 |
| R04 | 班级模块支持分页（含人数）、详情、新增、修改；重名 409；有学生时删除 409；合并要求同学院并在事务中迁移学生与班主任后删除源班级 | 功能 |
| R05 | 课程模块支持分页（含教师姓名）、详情、新增、修改、删除；教师不存在 400、重名 409、最大人数小于已选人数 409 | 功能 |
| R06 | 成绩模块支持分页（含学生与课程名）、详情、新增、修改、删除；重复录入 409；录入 / 修改 / 删除同步选课与已选人数 | 功能 |
| R07 | 所有接口使用统一响应结构；业务异常与参数校验异常分别映射为 200 / 201 / 204 / 400 / 401 / 403 / 404 / 409 / 500 | 非功能 |
| R08 | 课程详情与班级详情等读多写少接口使用 Redis 缓存，TTL 10 分钟，写操作精准失效，Redis 故障时降级查库 | 非功能 |
| R09 | 1440 / 1024 / 390 三档宽度布局正常，动效支持 `prefers-reduced-motion` 降级 | 非功能 |

## 技术栈与运行环境

| 类别 | 配置 | 说明 |
|---|---|---|
| 操作系统 | Windows 11（x64） | 开发、构建、运行与测试均在本机完成 |
| JDK / 构建 | JDK 17（LTS）、Maven 3.9 | Spring Boot 3.x 要求 JDK 17 及以上 |
| 后端框架 | Spring Boot 3.2.5、`mybatis-spring-boot-starter` 3.0.3 | Web、参数校验、缓存、声明式事务 |
| 数据库 | MySQL 8.0（`127.0.0.1:3306`，库 `studentmanager`） | InnoDB，utf8mb4；`sql.sql` 建库并导入演示数据 |
| 缓存 | Redis 协议兼容实例（Memurai，`127.0.0.1:6379`）、Spring Data Redis（Lettuce） | TTL 10 分钟；故障自动降级 |
| 模板与前端 | Thymeleaf 3.1、原生 CSS / JS、ECharts、H-UI 与 EasyUI 资源 | 页面后台与统计看板 |
| 测试 | JUnit 5、Spring Boot Test、MockMvc、Playwright E2E | 4 个测试类 36 个用例，另有两轮浏览器 E2E |
| 浏览器 | QQ 浏览器（Chromium 内核） | 截图采集与 E2E 驱动 |

## 系统架构

系统采用「表现层—控制层—业务层—数据层—存储层」五层结构，统一响应、异常处理、权限校验、缓存与日志作为横切关注点，经 AOP 与拦截器织入，不散落在各层业务代码中。

![图 2-1 系统分层架构](docs/images/fig-2-1-architecture.png)

*图 2-1　系统分层架构与横切关注点*

- **职责单一**：Controller 只依赖 Service 接口，Service 只依赖 Mapper 接口，替换实现不影响调用方。
- **事务与缓存集中**：`@Transactional`、`@Cacheable`、`@CacheEvict` 只出现在 Service 实现类。
- **横切逻辑统一**：401 / 403 在拦截器直接写 JSON，业务异常与参数校验异常在 `GlobalExceptionHandler` 统一映射，控制器里没有 `try / catch`。

### 工程目录与代码职责

工程为标准 Maven 布局，仓库根目录下为 6 个顶层条目；`api/` 按业务纵向分包，其余包按技术职责横向分层。

![图 2-2 工程源码目录职责全景](docs/images/fig-2-2-directory.png)

*图 2-2　工程源码目录职责全景（仓库根目录 `studentmanager-master/`）*

| 目录 / 文件 | 规模 | 职责 |
|---|---|---|
| `src/main/java` | 98 个 `.java`，6,601 行 | 后端主体：启动类 + api、common、config、controller、domain、interceptors、mapper、service、util 共 9 个包 |
| `src/main/resources` | mapper 12 个 XML、templates 10 个页面、static 若干、`application.yml` 1 个 | MyBatis SQL、Thymeleaf 页面、样式与脚本，以及数据源 / 缓存配置 |
| `src/test` | 4 个测试类 36 个用例，1 个测试配置 | MockMvc 集成测试、全量 CRUD 测试与 test profile（Caffeine）配置 |
| `scripts` | 7 个脚本，1,436 行 | 一键启动、Playwright 端到端测试、图表与报告生成脚本 |
| `sql.sql` | 35 KB，9 张表 | 建库、建表与演示数据 |
| `pom.xml` / `README.md` | — | Maven 依赖与构建配置；项目说明、账号与启动方式 |

> 注：`target/` 是 Maven 构建产物目录，不纳入版本管理，也不计入代码规模统计。

**后端 Java 包结构**：`api/` 之外的 8 个包与启动类承担页面侧功能与公共能力，`api/` 内 6 个模块结构完全一致：

![图 2-3 后端 Java 包结构与职责](docs/images/fig-2-3-java-packages.png)

*图 2-3　后端 Java 包结构与职责（含 api 模块内部模板）*

| 包 | 规模 | 职责与代表类 |
|---|---|---|
| `api/` | 34 文件 / 2,419 行 | REST 接口层，含 6 个业务模块；每模块含 controller、service、service.impl、dto、vo |
| `common/` | 9 文件 / 502 行 | `ApiResponse`、`ErrorCode`、`BusinessException`、`GlobalExceptionHandler`、`AuthInterceptor`、`RequireRole`、`ApiWebConfig`、`CurrentUser`、`PageResult` |
| `config/` | 2 文件 / 124 行 | `RedisCacheConfig`（RedisCacheManager + CacheErrorHandler 降级）、`SpringmvcConfig`（拦截器注册） |
| `controller/` | 7 文件 / 1,416 行 | 页面控制器（`@Controller`），返回 Thymeleaf 视图名 |
| `domain/` | 8 文件 / 454 行 | 数据库实体 POJO：Admin、Clazz、Course、Grade、Score、SelectedCourse、Student、Teacher |
| `interceptors/` | 2 文件 / 85 行 | 页面侧拦截器 `LoginInterceptor`、`LegacyAuthInterceptor`，未登录跳转登录页 |
| `mapper/` | 13 接口 / 430 行 | MyBatis Mapper 接口，不含 SQL 注解，SQL 全部在 XML 中 |
| `service/` | 14 文件 / 656 行 | 页面侧业务：7 个接口 + 7 个实现 |
| `util/` | 8 文件 / 498 行 | `AjaxResult`、`Const`、`CpachaUtil`、`Data`、`DateFormatUtil`、`PageBean`、`SnGenerateUtil`、`UploadUtil` |
| 启动类 | 1 文件 / 17 行 | `StudentmanagerApplication` |

> 注：api 与页面侧两套控制器、两套 Service、两套 Mapper 并存，是在既有页面后台之上补齐 REST 层的演进结果，两者共用 domain 实体与同一数据库。

**resources 资源目录**：只有四类内容——SQL 映射、Thymeleaf 模板、静态资源与一个 `application.yml`：

![图 2-4 resources 资源目录职责](docs/images/fig-2-4-resources.png)

*图 2-4　resources 资源目录职责（SQL 映射 / 配置 / 模板 / 静态资源）*

**测试与工程脚本**：`src/test` 有 4 个测试类、36 个用例，`application-test.yml` 把缓存切为 Caffeine 使 `mvn test` 不依赖 Redis；`scripts/` 覆盖启动、E2E、图表与报告生成：

![图 2-5 测试与工程脚本职责](docs/images/fig-2-5-tests-scripts.png)

*图 2-5　测试与工程脚本职责（src/test、scripts/ 与构建说明）*

| 文件 | 规模 | 职责 |
|---|---|---|
| `ApiIntegrationTests.java` | 358 行 / 14 用例 | MockMvc 集成测试：登录与会话、401 / 403、分页与关联字段、成绩录入事务、重复录入 409 |
| `FullCrudTests.java` | 412 行 / 6 用例 | 五模块 × 五接口全量 CRUD、业务校验、缓存命中与失效、回滚断言 |
| `StudentmanagerApplicationTests.java` | 308 行 / 15 用例 | Spring 上下文、页面控制器与基础组件加载、工具方法 |
| `IteratorTest.java` | 35 行 / 1 用例 | 迭代工具单元测试 |
| `application-test.yml` | 1 个 | test profile：Caffeine 缓存、隔离 Redis 自动配置 |
| `scripts/start-all.ps1` | — | 一键启动：校验数据库 → Maven 打包 → 后台进程启动（默认 8081） |
| `scripts/e2e/e2e.mjs` | — | Playwright 端到端：五模块「新增 → 检索 → 编辑 → 删除」两轮全流程 |
| `scripts/report_v2`、`scripts/charts`、`scripts/report` | — | 结构 / 统计图与本报告的生成脚本 |

### 依赖与命名约定

1. **依赖方向**：Controller → Service → Mapper 单向依赖；api 模块之间不注入对方 Service，跨模块数据由本模块 Mapper 写 JOIN 查询。
2. **路径规范**：REST 路径统一为 `/api/<复数资源名>`，页面沿用 `/student/student_list` 等既有路径；`@RequireRole` 只标注在 api 控制器上。
3. **映射约定**：Mapper XML 的 namespace 与接口全限定名一一对应，结果映射优先用列别名对齐 VO 字段，避免额外 resultMap 配置。

## 数据模型

数据库 `studentmanager`（utf8mb4）共 9 张表：5 张主表 + 1 张选课关系表 + 3 张辅助表；主表通过业务外键字段关联，`s_selected_course` 与 `s_score` 保持同步。

![图 2-6 系统 ER 图](docs/images/fig-2-6-er.png)

*图 2-6　系统 ER 图（6 个核心实体及关联基数）*

![图 2-7 核心实体类图](docs/images/fig-2-7-entity-classes.png)

*图 2-7　核心实体类图与 VO 视图对象*

| 表名 | 职责 | 实测行数 | 关键字段 |
|---|---|---|---|
| `s_student` | 学生主数据 | 66 | id、sn、username、password、clazz_id、sex、mobile、qq、photo |
| `s_teacher` | 教师主数据 | 12 | id、sn、username、password、clazz_id、sex、mobile、qq、photo |
| `s_clazz` | 班级 | 8 | id、name、info、head_teacher_id |
| `s_course` | 课程 | 12 | id、name、teacher_id、course_date、selected_num、max_num、info |
| `s_score` | 成绩 | 325 | id、student_id、course_id、score、remark |
| `s_selected_course` | 选课关系 | 325 | student_id、course_id（学生 — 课程组合） |
| `s_admin` | 后台管理员 | 演示数据 | id、username、password、status |
| `s_attendance` | 考勤（页面侧既有） | 演示数据 | course_id、student_id、type、date |
| `s_leave` | 请假（页面侧既有） | 演示数据 | student_id、info、status、remark |

## 权限设计

系统区分管理员（1）、教师（3）、学生（2）三种角色，权限判断全部在后端：`AuthInterceptor` 先判登录（未登录返回 401），再按「方法级优先于类级」解析 `@RequireRole`，角色不符返回 403；页面请求由 `LoginInterceptor` 重定向到登录页。

权限的「落点」分为三层：类级注解给出模块的默认权限，方法级注解收紧写操作，Service 内的归属校验处理行级数据（学生只能看到自己的成绩）。

![图 2-8 角色—模块权限矩阵与鉴权链路](docs/images/fig-2-8-permission.png)

*图 2-8　角色—模块权限矩阵与 401 / 403 鉴权链路*

| 模块 | 类级 `@RequireRole` | 方法级收紧 | 行级 / 归属校验 |
|---|---|---|---|
| students、teachers | `{"1","3"}` | DELETE `{"1"}`（教师删除支持 force） | — |
| classes | `{"1","3"}` | DELETE、POST `/{id}/merge` 为 `{"1"}` | — |
| courses | —（方法逐一标注） | 列表 / 详情 `{"1","2","3"}`；POST / PUT `{"1","3"}`；DELETE `{"1"}` | — |
| scores | —（方法逐一标注） | 列表 / 详情 `{"1","2","3"}`；POST / PUT `{"1","3"}`；DELETE `{"1"}` | 学生角色列表强制 `studentId = 当前用户`；详情校验归属，越权 403 |

以学生角色访问成绩接口为例：列表请求无论传入什么 `studentId`，控制器都会用会话中的 `CurrentUser.getId(session)` 覆盖；详情请求由 Service 比对学生归属，不一致即抛 403。教师角色可以录入与修改成绩，但删除请求在进入控制器之前就被拦截器以 403 拒绝。

## 接口设计

### 统一响应与状态码

所有 REST 接口返回统一的 `ApiResponse<T>`：`{ code, message, data, timestamp }`；业务异常与参数异常由 `GlobalExceptionHandler` 收敛为同样的结构，业务码与 HTTP 状态码一致，字段级校验错误放进 `data`。

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2026-11-10T12:00:00+08:00"
}
```

| HTTP 状态 | 含义 | 触发场景 |
|---|---|---|
| 200 | 查询 / 修改成功 | GET、PUT 成功，响应体 `code = 200` |
| 201 | 新增成功 | POST 创建资源成功，响应体 `code = 201` |
| 204 | 删除成功 | DELETE、班级合并成功，无响应体 |
| 400 | 参数错误 | DTO 校验失败（字段错误见 `data`）、学生 / 课程 / 教师不存在、源班级与目标班级相同 |
| 401 | 未登录 | 无会话或会话缺少对应角色对象，`AuthInterceptor` 直接写 JSON |
| 403 | 无权限 | 角色不被 `@RequireRole` 允许；学生访问他人成绩 |
| 404 | 资源不存在 | 查询、修改、删除的目标记录不存在 |
| 409 | 业务冲突 | 名称重复、重复录入成绩、存在关联数据禁止删除、最大人数小于已选人数 |
| 500 | 服务器错误 | 未预期异常，已记录 error 日志并返回统一结构 |

### 认证接口

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/auth/login` | JSON 登录，参数 `username`、`password`、`type`（1/2/3），无需验证码 |
| GET | `/api/auth/me` | 当前登录用户 |
| POST | `/api/auth/logout` | 退出登录，返回 204 |

登录成功后使用同一个 `JSESSIONID` 访问后续接口。

### 五模块业务接口（25 个）

分页参数统一为 `page`（默认 1）与 `size`（默认 10，上限 100），返回 `PageResult{records, total, page, size}`。

| 模块 | 列表 | 详情 | 新增 | 修改 | 删除 |
|---|---|---|---|---|---|
| 学生 `/api/students` | GET `?page=1&size=10&name=&clazzId=` | GET `/{id}` | POST | PUT `/{id}` | DELETE `/{id}` |
| 教师 `/api/teachers` | GET `?page=1&size=10&name=&clazzId=` | GET `/{id}` | POST | PUT `/{id}` | DELETE `/{id}?force=false` |
| 班级 `/api/classes` | GET `?page=1&size=10&name=&collegeId=` | GET `/{id}` | POST | PUT `/{id}` | DELETE `/{id}` · DELETE `?ids=1,2`（批量） |
| 课程 `/api/courses` | GET `?page=1&size=10&name=&teacherId=` | GET `/{id}` | POST | PUT `/{id}` | DELETE `/{id}` |
| 成绩 `/api/scores` | GET `?page=1&size=10&studentId=&courseId=&minScore=&maxScore=` | GET `/{id}` | POST | PUT `/{id}` | DELETE `/{id}` |

班级模块额外提供两个接口：

- `GET /api/classes/{id}/merge-preview?targetId={目标班级id}`：合并前预览，返回双方班级人数、合并后总人数、班主任是否迁移与合并后班主任姓名；跨学院时 `mergeable=false` 并在 `blockReason` 中说明原因。该接口只读，不产生任何写操作。
- `POST /api/classes/{id}/merge?targetId={目标班级id}`：在一个事务内迁移学生后删除源班级；目标班级没有班主任时，源班主任一并迁移。

批量删除 `DELETE /api/classes?ids=1,2,3` 采用整批校验：先确认每个班级都存在且没有学生，任一不满足则返回 409 并点名冲突班级，不会出现部分删除。

### 业务规则与事务

- **学生**：班级必须存在、学号由班级编号 + 时间戳生成且唯一；删除学生在事务中级联清理成绩、选课、考勤与请假。
- **教师**：班级必须存在、工号唯一；存在授课课程时禁止删除（409），`force=true` 时在事务中级联删除课程、选课、成绩和教师。
- **班级**：名称唯一（Service 预检 + 数据库 `uk_clazz_name` 唯一键兜底，冲突统一 409）；有学生时禁止删除（409）；批量删除整批校验、任一班级有学生则全部回滚；合并要求源 / 目标班级属于同一学院，目标班级没有班主任时迁移源班主任，事务内迁移学生后删除源班级；合并预览与合并共用同一套规则，保证预览结论与实际执行一致。
- **课程**：授课教师必须存在、名称唯一、最大人数不得小于已选人数；删除课程在事务中级联删除选课与成绩。
- **成绩**：学生与课程必须存在，成绩须在 0–100 之间且最多保留两位小数，同一学生同一课程不可重复录入（传统修改接口同样拦截重复组合）；录入 / 导入时在事务中补选课记录、刷新课程已选人数并写入成绩；修改 / 删除同步选课与人数；列表支持按 `minScore` / `maxScore` 区间筛选（0–100，最低分不得大于最高分）。
- 列表查询均为手写 XML 关联查询：学生 / 教师带出班级名称，课程带出教师姓名，成绩带出学生姓名与课程名称，班级带出学生人数。

事务边界严格落在 Service 层，控制器不加事务注解：

| 方法 | 模块 | 事务内写操作 | 失败回滚效果 |
|---|---|---|---|
| `ScoreApiServiceImpl.create` | 成绩 | 补选课、刷新已选人数、插入成绩 | 重复录入 409 时选课与人数一并回滚 |
| `ScoreApiServiceImpl.update` | 成绩 | 更新成绩；学生 / 课程变更时迁移选课并刷新人数 | 校验失败不产生选课变更 |
| `ScoreApiServiceImpl.delete` | 成绩 | 删除成绩；无剩余成绩时删选课并刷新人数 | 失败时选课与人数保持原状 |
| `ClazzApiServiceImpl.merge` | 班级 | 迁移学生、迁移教师、删除源班级 | 任一步失败，三者全部还原 |
| `CourseApiServiceImpl.delete` | 课程 | 删除课程成绩、选课与课程 | 任一步失败，三张表保持原状 |
| `StudentApiServiceImpl`（类级） | 学生 | 新增、修改、删除；删除时级联清理成绩、选课、考勤、请假 | 关联数据与主记录同生共死 |
| `TeacherApiServiceImpl.delete` | 教师 | 按 force 级联删除课程、选课、成绩与教师 | 任一步失败全部回滚 |

## 核心实现

本章按「IoC/DI → AOP → Spring MVC → MyBatis → 缓存」的顺序说明，各摘取一处真实实现。

### 控制反转与依赖注入

项目没有字段注入，也没有在业务代码里 `new` 任何 Mapper 或 Service：依赖全部通过构造器参数声明，由 Spring 容器注入；控制器面向接口编程：

```java
@Service
public class CourseApiServiceImpl implements CourseApiService {
    private final CourseApiMapper courseApiMapper;

    // 只有一个构造器时无需 @Autowired，Spring 自动完成注入
    public CourseApiServiceImpl(CourseApiMapper courseApiMapper) {
        this.courseApiMapper = courseApiMapper;
    }
}
```

`CourseApiController` 的构造器接收的是 `CourseApiService` 接口而不是实现类，注入进来的已经是带事务、缓存增强的代理对象。

### AOP：声明式事务与缓存

事务与缓存都以注解形式经 AOP 织入：业务方法不出现 `begin / commit`，也不直接调用 Redis。以课程详情为例：

```java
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
public CourseVO update(Integer id, CourseUpdateRequest request) { ... }

@Override
@Transactional
@CacheEvict(cacheNames = "courseDetail", key = "#id")
public void delete(Integer id) { ... }
```

### Spring MVC：REST 接口与权限

控制器只做四件事：映射 URL、绑定并校验参数、调用 Service、包装 `ResponseEntity`；`@Valid` 触发 Bean Validation，`@RequireRole` 声明角色，错误统一交给 `GlobalExceptionHandler`：

```java
@RestController
@RequestMapping("/api/courses")
public class CourseApiController {
    private final CourseApiService courseApiService;

    public CourseApiController(CourseApiService courseApiService) {
        this.courseApiService = courseApiService;
    }

    @GetMapping("/{id}")
    @RequireRole({"1", "2", "3"})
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
```

### MyBatis 手写 XML 关联查询

数据访问层只用 MyBatis 接口 + XML 映射，没有 JPA 与 MyBatis-Plus 自动 CRUD；分页、关联查询与人数刷新都写成可读 SQL，由 `<sql>` / `<include>` 复用：

```xml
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

<update id="refreshCourseSelectedNum">
    UPDATE s_course
    SET selected_num = (SELECT COUNT(*) FROM s_selected_course WHERE course_id = #{courseId})
    WHERE id = #{courseId}
</update>
```

### Redis 缓存与故障降级

课程详情与班级详情是典型的读多写少接口。系统用 Spring Cache 抽象 + Redis 实现对这些接口做缓存，key 结构、TTL、序列化方式与降级策略都在 `RedisCacheConfig` 中显式定义：

| 设计项 | 取值 | 说明 |
|---|---|---|
| 缓存名 | `courseDetail`、`clazzDetail` | 按业务命名，两个模块互不影响 |
| Key 结构 | `sm:cache:courseDetail::{id}`、`sm:cache:clazzDetail::{id}` | `computePrefixWith` 统一加前缀 `sm:cache:`，实际写入如 `sm:cache:clazzDetail::2` |
| TTL | 600 秒（10 分钟） | `entryTtl(Duration.ofMinutes(10))`；读取不续期，写入或回填后重新计时 |
| 序列化 | `StringRedisSerializer` + `GenericJackson2JsonRedisSerializer` | key 为可读字符串；value 为带 `@class` 的 JSON |
| 空值策略 | 禁止缓存 null | `disableCachingNullValues()`；不存在的课程 / 班级每次返回 404 |
| 失效点 | 课程 PUT / DELETE；班级 PUT / DELETE / merge，以及学生增删改、班主任调整、教师资料变更与删除 | `ClazzDetailCache` / `CourseDetailCache` 按 id 精准驱逐，合并时同时驱逐源与目标班级 |
| 故障降级 | `CacheErrorHandler` 记录 WARN 后放行 | Redis 不可用时读写异常被吞掉并告警，请求落回数据库 |
| 测试隔离 | test profile 改用 Caffeine | `@Profile("!test")` 不加载 Redis 配置；`application-test.yml` 指定 Caffeine（容量 1000，600 秒过期） |

![图 4-1 Redis 缓存读写流程与故障降级](docs/images/fig-4-1-redis-cache.png)

*图 4-1　Redis 缓存读写流程与故障降级（key / TTL / 失效 / 回源）*

上半为读路径：`@Cacheable` 命中直接返回，未命中执行方法体并写回；下半为写路径：更新、删除与班级合并成功返回后，由 `CourseDetailCache` / `ClazzDetailCache` 按 id 清 key（事务中会注册 afterCommit 再清一次，避免旧值被并发读回填），下次读重新装载。右侧降级路径中 `CacheErrorHandler` 只记 WARN 不抛出，缓存故障表现为「变慢」而非「报错」。

### 鉴权拦截器

`AuthInterceptor` 是 REST 接口的统一入口守卫（页面侧由 `LoginInterceptor` 负责）。它在 `preHandle` 中依次完成会话有效性判断、注解读取与角色比对，任一环节失败都直接写出与业务接口同构的 `ApiResponse` JSON，而不是交给 Spring 默认错误页：

```java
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
```

## 业务流程与顺序图

成绩录入与班级合并是系统中仅有的两个「一次请求写多张表」的业务：

- **成绩录入**在单事务内完成「校验 → 补选课 → 刷新人数 → 写成绩」；
- **班级合并**先校验参数与存在性，再依次迁移学生与教师，最后删除源班级。

![图 3-1 成绩录入顺序图](docs/images/fig-3-1-score-sequence.png)

*图 3-1　成绩录入顺序图（校验 → 补选课 → 刷新人数 → 写成绩，同一事务）*

![图 3-2 班级合并顺序图](docs/images/fig-3-2-merge-sequence.png)

*图 3-2　班级合并顺序图（事务内迁移学生与教师后删除源班级）*

## 页面展示

前端共用 `fragments/shell` 的侧边导航、顶部栏与消息提示，样式由 `app.css` 的设计令牌统一控制；筛选、新增 / 编辑抽屉与删除确认由 `app.js` 以原生 fetch 调用 `/api/**` 完成，不刷新整页。

### 系统运行总览

以下截图均采自本地 8081 端口真实运行的系统（1440 px 视口，2 倍像素密度），按「登录 → 工作台 → 业务页面 → 个人中心 → 移动端」排列。

| 截图 | 页面 / 路由 | 功能要点 |
|---|---|---|
| 图 A-1 | 登录页 `/system/login` | 管理员 / 教师 / 学生三角色切换、图形验证码校验、登录后按角色进入工作台 |
| 图 A-2 | 工作台 `/system/index` | KPI 指标卡、班级人数分布图、成绩概览与课程均分排行 |
| 图 A-3 | 教师管理 `/teacher/teacher_list` | 分页列表、姓名与班级筛选、行内编辑、删除与新增入口 |
| 图 A-4 | 班级管理 `/clazz/clazz_list` | 班级人数与班主任展示、新增 / 编辑、删除与班级合并 |
| 图 A-5 | 课程管理 `/course/course_list` | 授课教师、上课时间、已选 / 最大人数、新增 / 编辑与删除 |
| 图 A-6 | 成绩列表 `/score/score_list` | 关联学生姓名与课程名称、按学生 / 课程筛选、录入与修改成绩 |
| 图 A-7 | 个人中心 `/system/personalView` | 当前账号信息、角色标识与密码修改入口 |
| 图 A-8 | 学生管理 `/student/student_list` | 390 px 宽度下单列卡片布局，无横向溢出 |

![图 A-1 登录页](docs/images/fig-a1-login.png)

*图 A-1　登录页：左侧品牌区与右侧表单卡，支持管理员 / 教师 / 学生三类角色与图形验证码*

![图 A-2 工作台](docs/images/fig-a2-dashboard.png)

*图 A-2　工作台：KPI 指标卡、班级人数分布、成绩概览与课程均分排行*

![图 A-3 教师管理](docs/images/fig-a3-teacher-list.png)

*图 A-3　教师管理：分页列表、姓名 / 班级筛选、行内编辑与新增入口*

![图 A-4 班级管理](docs/images/fig-a4-clazz-list.png)

*图 A-4　班级管理：展示班级人数与班主任，支持合并与删除*

![图 A-5 课程管理](docs/images/fig-a5-course-list.png)

*图 A-5　课程管理：展示授课教师、上课时间与已选 / 最大人数*

![图 A-6 成绩列表](docs/images/fig-a6-score-list.png)

*图 A-6　成绩列表：关联显示学生姓名与课程名称，支持按学生 / 课程筛选*

![图 A-7 个人中心](docs/images/fig-a7-profile.png)

*图 A-7　个人中心：当前登录账号信息、角色标识与密码修改入口*

![图 A-8 移动端学生管理](docs/images/fig-a8-mobile-student.png)

*图 A-8　移动端学生管理（390 px 视口第一屏）：单列卡片布局，无横向溢出*

### 学生管理详情

![图 4-2 学生管理列表页](docs/images/fig-4-2-student-list.png)

*图 4-2　学生管理列表页：分页、姓名 / 班级筛选、行内操作与新增入口*

![图 4-3 新增学生抽屉](docs/images/fig-4-3-student-drawer.png)

*图 4-3　新增学生抽屉：班级下拉、性别选择与手机号校验提示*

![图 4-4 移动端学生管理](docs/images/fig-a8-mobile-student.png)

*图 4-4　移动端学生管理（390 px 视口第一屏）：单列卡片布局，无横向溢出*

## 测试与验证

### 自动化测试

自动化测试分三层：上下文与工具测试、MockMvc 集成测试、全量 CRUD 测试，共 4 个测试类、36 个用例，全部通过：

```powershell
mvn test
```

| 测试类 | 用例数 | 失败 | 跳过 | 覆盖内容 |
|---|---|---|---|---|
| `ApiIntegrationTests` | 14 | 0 | 0 | 登录与会话、401 / 403、分页与关联字段、成绩录入事务与重复录入 409 |
| `FullCrudTests` | 6 | 0 | 0 | 五模块 × 五接口全量 CRUD、业务校验、缓存命中与失效、回滚断言 |
| `StudentmanagerApplicationTests` | 15 | 0 | 0 | Spring 上下文、页面控制器与基础组件加载、工具方法 |
| `IteratorTest` | 1 | 0 | 0 | 迭代工具类单元测试 |
| **合计** | **36** | **0** | **0** | 通过率 100%，`mvn test` 输出 `BUILD SUCCESS` |

![图 5-1 自动化测试执行结果统计](docs/images/fig-5-1-test-result.png)

*图 5-1　自动化测试执行结果统计（36 / 36 通过，0 失败、0 跳过）*

浏览器端到端测试使用 Playwright 驱动浏览器，按「登录 → 五模块页面 → 新增 → 检索 → 编辑 → 删除」执行两轮，两轮全部 PASS：页面无资源 404、无控制台报错，测试数据在每轮结束后清理；未登录访问接口返回 401、越权访问返回 403 也在 E2E 中一并验证：

```powershell
node scripts/e2e/e2e.mjs
```

### 接口自测

以管理员身份登录后，对五个模块的列表、详情、新增、修改、删除接口依次发请求，删除后再查一次详情确认返回 404，共 30 次调用全部符合预期：

| 模块 | 列表 | 详情 | 新增 | 修改 | 删除 | 删除后再查 |
|---|---|---|---|---|---|---|
| 学生 | 200 ✓ | 200 ✓ | 201 ✓ | 200 ✓ | 204 ✓ | 404 ✓ |
| 教师 | 200 ✓ | 200 ✓ | 201 ✓ | 200 ✓ | 204 ✓ | 404 ✓ |
| 班级 | 200 ✓ | 200 ✓ | 201 ✓ | 200 ✓ | 204 ✓ | 404 ✓ |
| 课程 | 200 ✓ | 200 ✓ | 201 ✓ | 200 ✓ | 204 ✓ | 404 ✓ |
| 成绩 | 200 ✓ | 200 ✓ | 201 ✓ | 200 ✓ | 204 ✓ | 404 ✓ |

业务校验场景（重复录入成绩、学生 / 课程不存在、删除成绩后的已选人数、删除仍有授课课程的教师、删除仍有学生的班级、班级合并、课程最大人数小于已选人数、名称重复、越权删除、未登录访问）期望与实测全部一致。

### 真实数据统计

对 `sql.sql` 导入后的演示数据做统计核对，检查关联查询与人数刷新是否与数据库一致：

![图 5-2 全校成绩分布](docs/images/fig-5-2-score-distribution.png)

*图 5-2　全校成绩分布（s_score 全量 300 条记录，报告统计时点；补充 5 名小组成员成绩后当前初始化数据为 325 条）*

班级规模方面，报告采集时 8 个班级共 61 名学生，平均 7.6 人 / 班；仓库 `sql.sql` 现补充了软件一班 5 名小组成员账号及其选课、成绩数据，导入后为 66 名学生、325 条成绩，班级合并与人数刷新后仍与 `s_student` 的实际计数保持一致：

![图 5-3 各班级学生人数分布](docs/images/fig-5-3-clazz-size.png)

*图 5-3　各班级学生人数分布（s_clazz、s_student 报告实测 61 人；补充账号后当前初始化数据为 66 人）*

### Redis 缓存运行验证

在 8081 端口运行的系统上，以管理员身份登录取得 `JSESSIONID` 后，对课程 2 的详情接口做完整验证：首次 GET 返回 200，Redis 中生成键 `sm:cache:courseDetail::2`，TTL 为 600 秒；值是以 `@class` 标注的 `CourseVO` JSON，含 `teacherName`。

| 步骤 | 操作 | 期望 | 实测 |
|---|---|---|---|
| 1 | GET `/api/courses/2`（首次，缓存为空） | 200，返回课程详情 | 200，含 `teacherName` 等字段 ✓ |
| 2 | `KEYS sm:cache:*` | 出现缓存键 | `sm:cache:courseDetail::2` ✓ |
| 3 | `TTL sm:cache:courseDetail::2` | 600 秒 | 600 ✓ |
| 4 | PUT `/api/courses/2`（同值，触发 `@CacheEvict`） | 200 | 200 ✓ |
| 5 | `EXISTS sm:cache:courseDetail::2` | 0（精准失效） | 0 ✓ |
| 6 | 再次 GET，并查看 TTL | 回源并回填，TTL 重置 | 键重新出现，TTL = 600 ✓ |

![图 5-4 课程详情缓存实测](docs/images/fig-5-4-redis-terminal.png)

*图 5-4　课程详情缓存实测：键、TTL、精准失效与回填（本地真实运行环境）*

三条与设计一致的实测行为：

1. **写后失效**：PUT 成功后 `EXISTS = 0`，下一次 GET 才回填，不出现「缓存里是旧值」的窗口。
2. **TTL 重新计时**：回填后 TTL 重置为 600 秒，与 `entryTtl(Duration.ofMinutes(10))` 一致，命中读取不改变 TTL。
3. **同会话同数据**：全过程使用同一 `JSESSIONID` 与同一组业务数据，未引入任何构造值。

复现时按「快速开始」启动系统（可选 Redis）并导入 `sql.sql`，重放图 5-4 中的命令即可；若关闭 Redis 再访问同一接口，响应仍为 200，日志出现「[缓存降级]」告警，说明请求已回源数据库。

## 项目规模

代码规模由脚本逐文件统计（UTF-8 行数，含注释与空行）：

| 资产 | 规模 |
|---|---|
| Java 源码 | 98 个文件，6,601 行（其中 `api/` 34 文件 2,419 行，占 Java 代码 36.7%） |
| MyBatis XML | 12 个文件，1,050 行 |
| Thymeleaf 模板 | 10 个页面，4,690 行 |
| 测试代码 | 4 个测试类，1,113 行，36 个用例 |
| 工程脚本 | 7 个文件，1,436 行 |
| 数据库脚本 | `sql.sql` 35 KB，9 张表 |

![图 6-1 代码资产规模分布](docs/images/fig-6-1-code-scale.png)

*图 6-1　代码资产规模分布（Java 6,601 行 / 98 文件及周边资产）*

## 快速开始

### 前置条件

1. **JDK 17+**（本项目在 JDK 21 上验证通过）。
2. **MySQL 8.0**：确认 `127.0.0.1:3306` 可访问，账号 `root/123456`（可按本机实际修改 `application.yml`）。
3. **Redis / Redis 兼容实例**（缓存加分项，可选但推荐）：确认 `127.0.0.1:6379` 可访问、无密码。
   - 本地开发可使用 **Memurai 7.2**（Windows 上的 Redis 兼容实现）或任意 Redis 8/7 实例；
   - 设置密码时通过环境变量 `REDIS_PASSWORD` 注入，无需改配置文件；
   - **Redis 不可用时应用会自动降级**：缓存读写失败仅记录告警，课程详情直接查数据库，业务不中断。

### 建库与初始化

```powershell
# 首次运行：导入建库脚本（创建 studentmanager 库、9 张表与演示数据）
Get-Content -Raw -Encoding UTF8 .\sql.sql | & "D:\Software\MySQL80\bin\mysql.exe" -uroot -p123456 --default-character-set=utf8
```

默认数据源配置（`src/main/resources/application.yml`）：

```yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/studentmanager?useUnicode=true&characterEncoding=utf8&useAffectedRows=true&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: 123456
```

初始化数据规模：8 个班级、12 名教师、66 名学生、12 门课程、325 条成绩（另含 325 条选课记录）。

### 启动

```powershell
# 方式一：手动分步启动（默认 8080，此处显式指定 8081）
mvn clean package -DskipTests
java -jar target\studentmanager-0.0.1-SNAPSHOT.jar --server.port=8081

# 方式二：一键启动（校验数据库 → 打包 → 后台进程启动，默认 8081）
powershell -ExecutionPolicy Bypass -File scripts\start-all.ps1

# 运行自动化测试（test profile 使用 Caffeine，无需 Redis）
mvn test
```

启动完成后访问：<http://localhost:8081/system/login>，选择角色并输入图形验证码登录；管理员可看到五个业务模块，教师与学生按权限只看到被授权的菜单与操作。

## 演示账号

> 下列账号均来自当前数据库（`sql.sql` 导入后一致），**密码统一为 `123456`**。页面登录需先选择角色（管理员 / 教师 / 学生），再输入账号、密码与验证码；REST 接口 `POST /api/auth/login` 无需验证码，`type` 取 1/2/3。

### 管理员（登录类型 1，输入用户名和密码）

| 用户名 | 密码 | 权限说明 |
|---|---|---|
| `admin` | `123456` | 全部模块的增删改查 |
| `梁奕琦` | `123456` | 全部模块的增删改查，用于接口实测与截图 |

### 教师（登录类型 3，输入姓名和密码）

| 姓名 | 密码 | 所属班级 |
|---|---|---|
| `张三` | `123456` | 数学一班 |
| `李四老师` | `123456` | 数学一班 |
| `李老师` | `123456` | 计算机科学与技术一班 |
| `夏青松` | `123456` | 软件一班 |
| `陈建国` | `123456` | 软件一班 |
| `刘晓梅` | `123456` | 数学一班 |
| `周志强` | `123456` | 计算机科学与技术一班 |
| `吴丽娟` | `123456` | 软件二班 |
| `郑海峰` | `123456` | 计算机科学与技术二班 |
| `冯雪梅` | `123456` | 网络工程一班 |
| `蒋文涛` | `123456` | 人工智能一班 |
| `沈月华` | `123456` | 数据科学与大数据技术一班 |

### 学生（登录类型 2，学号或姓名均可登录）

| 学号 | 姓名 | 密码 | 班级 |
|---|---|---|---|
| `2400320321` | `梁奕琦` | `123456` | 软件一班 |
| `2400320322` | `林声鹏` | `123456` | 软件一班 |
| `2400320323` | `茹日燊` | `123456` | 软件一班 |
| `2400320325` | `王灏然` | `123456` | 软件一班 |
| `2400320327` | `吴嘉乐` | `123456` | 软件一班 |

> 学生账号支持**学号或姓名**任一方式登录（`StudentMapper.xml#findByStudent` 同时匹配 `sn` 与 `username`）；教师使用姓名登录；管理员使用用户名登录。
> 除上表 5 名小组成员外，`sql.sql` 中还有 61 名演示学生（如 `张三纷`，密码 `123456`；早期账号 `王麻子` 密码 `111111`、`马冬梅` 密码 `1` 保持原值），完整名单以 [`sql.sql`](sql.sql) 为准。
> 密码在库中以明文存储，仅用于课程演示；生产环境应改为加盐哈希。

## 项目结构

```
studentmanager-master/
├── pom.xml                     Maven 依赖与构建配置
├── sql.sql                     建库、建表与演示数据（9 张表）
├── README.md                   项目说明（含报告全部插图）
├── docs/images/                报告插图资产（18 张设计/统计图 + 10 张截图 + 封面）
├── 大作业报告/                  大作业报告 DOCX / PDF
├── scripts/
│   ├── start-all.ps1           一键启动脚本
│   ├── e2e/e2e.mjs             Playwright 端到端测试
│   ├── charts/                 统计图与结构图脚本
│   ├── report/                 旧版报告生成脚本
│   └── report_v2/              本报告生成脚本（图表、排版、Word/PDF 导出）
└── src/
    ├── main/java/com/wdd/studentmanager/
    │   ├── api/                REST 接口（auth、student、teacher、clazz、course、score）
    │   ├── common/             统一响应、错误码、全局异常、鉴权拦截器
    │   ├── config/             Redis 缓存与拦截器配置
    │   ├── controller/         页面控制器（@Controller）
    │   ├── domain/             数据库实体 POJO
    │   ├── interceptors/       页面侧登录拦截器
    │   ├── mapper/             MyBatis Mapper 接口
    │   ├── service/            页面侧业务 Service
    │   └── util/               通用工具（验证码、分页、学号生成等）
    ├── main/resources/
    │   ├── application.yml     数据源、MyBatis、Redis 缓存配置
    │   ├── mapper/             MyBatis XML（手写关联查询）
    │   ├── templates/          Thymeleaf 页面
    │   └── static/             CSS / JS / ECharts / H-UI / EasyUI
    └── test/                   4 个测试类 36 个用例 + test profile
```

## 小组分工

| 姓名 | 学号 | 角色 | 主责模块 | 兼任工作 |
|---|---|---|---|---|
| 梁奕琦 | 2400320321 | 组长 | 学生管理 | 数据库总设计、进度管理、报告统稿 |
| 林声鹏 | 2400320322 | 组员 | 教师管理 | 登录与权限（会话、拦截器）、报告撰写 |
| 茹日燊 | 2400320323 | 组员 | 课程管理 | 统一响应体、全局异常处理、分页封装 |
| 王灏然 | 2400320325 | 组员 | 班级管理 | 前后端联调、接口清单整理、README 撰写 |
| 吴嘉乐 | 2400320327 | 组员 | 成绩管理 | 测试用例设计、AI 协作日志汇总、报告校对 |

## 不足与改进方向

| 方面 | 当前不足 | 改进方向 |
|---|---|---|
| 提交记录 | 成员个人提交次数未完全达到「每人不少于 5 次」，历史集中在组长账号 | 按模块拆分独立分支与提交，清晰体现个人贡献 |
| 上传路径 | 前端上传图片写入源码目录，读取走 classpath，运行期新图路径未统一 | 统一上传目录与静态映射，清理数据消除死链 |
| 数据统计 | 图表基于演示数据由脚本离线生成，未接入实时统计接口 | 增加统计接口与缓存，图表改为实时查询 |
| 安全与扩展 | 密码明文存储，会话基于内存 HttpSession | 改用 BCrypt 哈希与 Spring Session + Redis 共享会话 |

## 常见问题

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 启动报 `Access denied for user 'root'@'localhost'` | 数据库账号密码与本地不一致 | 修改 `application.yml` 中的 `username` / `password` |
| 启动报 Redis 连接失败 | 本地未启动 Redis 或端口不是 6379 | 启动 `127.0.0.1:6379` 实例，或改用 test profile 的 Caffeine 缓存 |
| 端口被占用 | 8080 已被其他进程监听 | 启动参数追加 `--server.port=8081` |
| 中文乱码 | 建库或连接串字符集不一致 | 建库用 `utf8`，执行脚本加 `--default-character-set=utf8` |
| 页面 404 | 未执行初始化脚本或访问路径错误 | 先执行 `sql.sql`，再访问 `/system/login` |

## 报告与交付物

- 大作业报告（PDF）：[`大作业报告/2400320321-梁奕琦-JavaEE框架技术大作业报告.pdf`](大作业报告/2400320321-梁奕琦-JavaEE框架技术大作业报告.pdf)
- 大作业报告（Word）：[`大作业报告/2400320321-梁奕琦-JavaEE框架技术大作业报告.docx`](大作业报告/2400320321-梁奕琦-JavaEE框架技术大作业报告.docx)
- 报告插图资产：[`docs/images/`](docs/images/)（共 29 张，与报告内嵌图片一一对应）

| 报告插图 | 文件 |
|---|---|
| 封面 | `docs/images/report-cover.png` |
| 图 A-1 ～ 图 A-8 运行总览截图 | `fig-a1-login.png` ～ `fig-a8-mobile-student.png` |
| 图 1-1 用例图、图 1-2 功能模块图 | `fig-1-1-usecase.png`、`fig-1-2-modules.png` |
| 图 2-1 ～ 图 2-8 架构 / 目录 / 数据模型 / 权限设计图 | `fig-2-1-architecture.png` ～ `fig-2-8-permission.png` |
| 图 3-1 成绩录入顺序图、图 3-2 班级合并顺序图 | `fig-3-1-score-sequence.png`、`fig-3-2-merge-sequence.png` |
| 图 4-1 Redis 缓存流程图、图 4-2 学生管理列表、图 4-3 新增学生抽屉、图 4-4 移动端 | `fig-4-1-redis-cache.png`、`fig-4-2-student-list.png`、`fig-4-3-student-drawer.png`、`fig-a8-mobile-student.png` |
| 图 5-1 测试统计、图 5-2 成绩分布、图 5-3 班级人数分布、图 5-4 缓存实测 | `fig-5-1-test-result.png` ～ `fig-5-4-redis-terminal.png` |
| 图 6-1 代码资产规模分布 | `fig-6-1-code-scale.png` |

![报告封面](docs/images/report-cover.png)

*报告封面：学生成绩管理系统设计与实现报告*

## AI 使用声明

本系统在开发与报告撰写中使用了 AI 辅助工具（WorkBuddy，基于大语言模型），用于缺陷定位、测试用例生成、图表绘制与报告排版；所有 AI 产出均经人工审阅、运行验证与修改后才纳入交付，符合「可以用、必须留痕、答辩能解释」的要求。详细说明见报告附件。
