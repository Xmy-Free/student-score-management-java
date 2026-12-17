# 课程管理模块现状梳理与优化计划

> 范围：`studentmanager-master` 课程管理模块（REST `/api/courses/**`、旧版页面 `/course/**`、课程数据与缓存、相关回归测试）。
> 维护人：茹日燊（课程管理模块负责人）。本文先记录现状与问题，再给出分阶段优化计划与验收方式。

## 1. 现状梳理

### 1.1 模块结构

| 层次 | REST 实现（主路径） | 旧版页面实现（兼容路径） |
|---|---|---|
| Controller | `api/course/controller/CourseApiController` | `controller/CourseController` |
| Service | `api/course/service/CourseApiService(Impl)` | `service/CourseService`、`service/Impl/CourseServiceImpl` |
| Mapper | `CourseApiMapper` + `mapper/CourseApiMapper.xml` | `CourseMapper` + `mapper/CourseMapper.xml` |
| DTO / VO | `CourseCreateRequest`、`CourseUpdateRequest`、`CourseVO` | `domain/Course` |
| 前端页面 | `templates/redesign/courses.html` + `static/redesign/assets/js/integrated/courses.js`（调用 `/api/courses`、`/api/teachers`） | `templates/course/courseList.html` |

依赖：Spring Boot 3.2.5（Web、Validation、Cache、Redis）、MyBatis 3.0.3、MySQL、Caffeine（test profile）、JUnit 5 + MockMvc；测试库由 `sql.sql` 初始化。

### 1.2 数据模型

`s_course`：`id`、`name VARCHAR(32)`、`teacher_id`（FK → `s_teacher.id`）、`course_date`、`selected_num`（冗余已选人数，默认 0）、`max_num`（默认 50）、`info`。
关联表：`s_selected_course(course_id, student_id)`、`s_score(course_id, student_id)`、`s_attendance(course_id, student_id)` 均以外键引用 `s_course.id`。
现状约束：除主键与 `teacher_id` 外键索引外，**`name` 没有唯一约束**，`selected_num` 由成绩/学生模块写操作维护。

### 1.3 接口与权限

| 方法 | 路径 | 角色 | 说明 |
|---|---|---|---|
| GET | `/api/courses?page=&size=&name=&teacherId=` | 1/2/3 | 分页 + 课程名模糊 + 教师筛选，返回 `PageResult<CourseVO>`，带 `teacherName` |
| GET | `/api/courses/{id}` | 1/2/3 | 详情，`@Cacheable("courseDetail")` |
| POST | `/api/courses` | 1/3 | 校验教师存在、课程名唯一；201 |
| PUT | `/api/courses/{id}` | 1/3 | 校验存在、教师、重名、`maxNum >= selectedNum`；`@CacheEvict` |
| DELETE | `/api/courses/{id}` | 1 | 事务内删成绩、选课、课程；`@CacheEvict`；204 |

旧版页面：`POST /course/getCourseList|addCourse|editCourse|deleteCourse`、`GET /course/getStudentSelectedCourseList`。

### 1.4 现有测试

- `FullCrudTests.courseFullCrudAndValidation`：课程 CRUD、教师不存在 400、重名 409、最大人数小于已选 409。
- `FullCrudTests.courseCacheHitAndEvict`：详情缓存命中、修改后失效。
- `ApiIntegrationTests.coursePageReturnsTeacherName`、`StudentmanagerApplicationTests.courseCrudRoundTrip`：列表关联字段、旧版页面 CRUD。
- 缺口：权限矩阵、分页边界、404、更新重名/自身重名、选课人数漂移、删除级联（成绩/选课/考勤）、跨模块缓存一致性、旧版筛选与空选课。

## 2. 问题清单与优化范围

| 编号 | 优先级 | 问题 | 影响 | 处理方式 |
|---|---|---|---|---|
| C1 | P0 | 分页 `size` 未按文档上限 100 限流；`offset` 用 `int` 计算，超大 `page` 溢出为负导致 SQL 异常 500 | 列表接口稳定性、接口契约 | 收敛 `safePage/safeSize`，offset 改 `long` 并在越界时直接返回空页 |
| C2 | P0 | 课程详情缓存只在课程自身写操作失效；成绩增删改（刷新 `selected_num`）、学生删除（全量刷新人数）、教师 `force` 删除课程均未清 `courseDetail` | 详情返回过期人数，甚至返回已删除课程 200 | 抽出 `CourseDetailCache` 统一失效（立即 + 事务提交后），跨模块接入 |
| C3 | P0 | 更新课程时 `maxNum` 只对比冗余 `selected_num`，且更新后不回写实际人数；`update` 无事务 | 人数漂移时容量校验失真；读写竞态 | `update` 加事务，以 `s_selected_course` 实际计数校验并回写 `selected_num` |
| C4 | P0 | 删除课程未清理 `s_attendance`，存在考勤引用时外键报错 500；教师 `force` 级联删课同样遗漏 | 删除接口可用性、事务完整性 | REST 删除与教师 `force` 删除补删考勤 |
| C5 | P0 | 课程名唯一仅靠「先查后写」，数据库无唯一约束 | 并发创建/改名可写入重复课程名 | `sql.sql` 增加 `uk_course_name`，Service 捕获唯一键冲突映射 409，并附存量库迁移 SQL |
| C6 | P1 | `courseDate`、`info` 未去首尾空白，空白串按原样落库 | 数据质量、重名校验/展示一致性 | 统一 trim，空白转 `null`；课程名仍 trim 后入库 |
| C7 | P1 | 旧版课程页面：`teacher_id LIKE '%id%'` 把教师 1 误匹配到 10/11/12；学生无选课时 `getCourseById` 生成 `IN ()`；旧版批量删除不清理关联表 | 旧版页面筛选/查询/删除异常 | 改等值筛选；空列表短路；旧版删除事务内级联清理成绩/选课/考勤 |
| C8 | P1 | 课程模块缺少独立、系统的回归测试 | 回归风险高，重构无保护 | 新增 `CourseApiTests`、`CourseLegacyTests`，按阶段补充断言 |
| C9 | P2 | 旧版 Controller 吞异常、`printStackTrace`；LIKE 关键词未转义 `%/_` | 可维护性、极端搜索词 | 列入后续改进，不在本轮做破坏性改造 |

不做的事：不改变 `/api/courses` 路径、请求/响应结构、权限矩阵与 `PageResult` 结构；不改动前端页面交互（接口契约兼容，`courses.js`/`courses.html` 无需改动）；不重构旧版 Controller 的返回格式。

## 3. 分阶段实施计划

> 每阶段独立提交，提交前跑该阶段相关测试；全部完成后跑 `mvn test` 全量回归与 `mvn -DskipTests package`。

### 阶段 1（P0）分页边界收敛
- 改动：`CourseApiServiceImpl.page`、`CourseApiMapper` 的 `offset` 类型；新增 `CourseApiTests` 基础用例。
- 影响范围：仅课程列表查询 SQL 偏移量类型与 Service 分页参数，响应结构不变。
- 验证：`size=500` 返回 `size=100`；`page=0/-1` 归一为 1；`size=0` 归一为 10；`page=Integer.MAX_VALUE` 返回 200 空记录。

### 阶段 2（P0）更新容量校验与人数自愈
- 改动：`CourseApiMapper.countSelectedByCourseId`、`updateCourse` 写入 `selected_num`、`CourseApiServiceImpl.update` 加事务并改为按实际选课数校验。
- 影响范围：课程更新校验与 `s_course.selected_num` 写回，不改变请求/响应字段。
- 验证：构造 `selected_num` 与 `s_selected_course` 不一致的数据，`maxNum` 小于实际人数返回 409；合法更新后 `selected_num` 与实际人数一致。

### 阶段 3（P0）课程详情缓存一致性
- 改动：新增 `common/CourseDetailCache`（立即失效 + 事务提交后再次失效 + 缓存异常降级日志）；课程 Service 改用该类失效；成绩、学生、教师删除路径接入课程缓存失效。
- 影响范围：课程缓存失效时机与跨模块写路径；`@Cacheable` 命中逻辑保持不变。
- 验证：详情缓存后再录入成绩，详情 `selectedNum` 立即反映新值；缓存过的课程被教师 `force` 删除后详情返回 404。

### 阶段 4（P0）课程名唯一约束与冲突兜底
- 改动：`sql.sql` 的 `s_course` 增加 `UNIQUE KEY uk_course_name(name)`；新增 `docs/sql/course-optimization-migration.sql`；Service 捕获 `DuplicateKeyException` 转 409。
- 影响范围：课程新增/修改的并发一致性；存量库需按迁移脚本自查重复后加索引。
- 验证：重名新增 409、改成他人名称 409、改回自身原名 200；重复键异常路径覆盖。

### 阶段 5（P0）删除课程/教师级联清理考勤
- 改动：`CourseApiMapper`、`TeacherApiMapper` 增加按课程/教师删除 `s_attendance`；课程删除、教师 `force` 删除调用。
- 影响范围：删除事务的级联范围，响应仍为 204。
- 验证：给课程构造考勤后管理员删除课程返回 204，成绩/选课/考勤均清理；教师 `force` 删除带考勤课程的教师返回 204。

### 阶段 6（P1）数据规范化与旧版页面修正
- 改动：`courseDate/info` trim + 空白转 `null`（REST）；旧版 `CourseMapper` 教师筛选改等值、空选课列表短路、旧版批量删除事务级联；对应测试。
- 影响范围：REST 落库字段格式、旧版页面 `getCourseList/getStudentSelectedCourseList/deleteCourse` 行为。
- 验证：带首尾空格的请求入库为 trim 后结果、空白可选字段落库为 `null`；旧版按教师筛选只返回该教师课程；无选课学生返回 `[]`；旧版删除带成绩/选课/考勤的课程成功且关联数据清理。

### 阶段 7（P1）权限与异常边界测试补齐
- 改动：仅新增测试（未登录 401、学生只读与写 403、教师可写不可删、非法参数 400、详情/修改/删除不存在 404）。
- 验证：`CourseApiTests`、`CourseLegacyTests` 全部通过。

## 4. 验收标准

1. 阶段 1–7 测试全部通过；`mvn -DskipTests package` 成功。
2. 课程接口契约（路径、字段、状态码、权限）向后兼容，前端 `courses.js`/`courses.html` 无需改动。
3. 新库由 `sql.sql` 直接导入即含 `uk_course_name`；存量库可按迁移脚本平滑升级。
4. 提交历史按阶段拆分，每条提交信息可读、可回溯。

## 5. 实施记录与验证结果

| 阶段 | 提交 | 内容 |
|---|---|---|
| 前置 | `235bdea` | 修复重基后 `TeacherVO` 字段重命名导致的基线编译失败（`getHeadClazzName`） |
| 计划 | `948cf01` | 本优化计划文档 |
| 1 | `8e29f57` | 分页边界收敛、`long` 偏移量、越界空页；`CourseApiTests` 基础用例 |
| 2 | `1d52a4b` | 更新课程事务化，按 `s_selected_course` 实际人数校验容量并回写 `selected_num` |
| 3 | `ca9a364` | `CourseDetailCache` 统一失效（立即 + afterCommit），接入成绩/学生/教师/旧版学生写路径 |
| 4 | `1428ba0` | `sql.sql` 增加 `uk_course_name`，Service 兜底 `DuplicateKeyException`，新增迁移脚本 |
| 5 | `093330b` | 删除课程与教师 force 级联清理 `s_attendance` |
| 6 | `6cee7d6` | `courseDate`/`info` 规范化；旧版筛选等值匹配、空选课短路、级联删除与缓存失效 |
| 7 | `cba8982` | 权限矩阵、入参校验 400、资源不存在 404、组合筛选回归测试 |

验证环境：本机隔离 MySQL 9.7（127.0.0.1:3307，库 `sm_course_test`），由更新后的 `sql.sql` 全新建库，测试通过 `SPRING_DATASOURCE_URL` 覆盖数据源，未改动 `application.yml`；test profile 使用 Caffeine 缓存。

验证结果：

- 课程专项：`CourseApiTests` 12/12、`CourseLegacyTests` 4/4 全部通过。
- 关联回归：`FullCrudTests` 6/6、`ApiIntegrationTests` 21/21、`RedesignControllerTests` 7/7、`StudentmanagerApplicationTests` 15/15、`IteratorTest` 1/1 全部通过。
- 全量 `mvn test`：共 75 个用例，70 通过；剩余 5 个失败（`ScoreApiTests.scoreValidationBoundaries` 1 个、`ScoreLegacyTests` 4 个）在本次改动前的基线运行中已同样失败，属成绩模块既有问题，未纳入课程模块改动范围。
- `mvn -DskipTests package`：构建成功，生成 `target/studentmanager-0.0.1-SNAPSHOT.jar`。
- 存量库升级：执行 `docs/sql/course-optimization-migration.sql`（先按注释自查重名课程，再创建唯一索引并刷新 `selected_num`）。
- 前端未改动：`courses.html`、`courses.js` 与 `templates/course/courseList.html` 的现有调用与响应结构保持兼容。
