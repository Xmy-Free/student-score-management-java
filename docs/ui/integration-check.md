# 阶段三衔接记录 · 新版界面接入后端

- 日期：2026-12-17 ｜ 分支：`feat/ui-redesign` ｜ 状态：已接入、对齐远端团队前端变更并通过联调验证
- 远端同步：`origin/master` 停在 `0f0391e`，本分支已重基到其之上（同步前历史备份在 `backup/pre-remote-sync`），前端比对与字段对齐见 §7。
- 提交（小步）：
  - `4a50ccb` **C1** 新版界面接入基座（放行配置、`RedesignController`、壳层、登录、工作台、个人中心）
  - `f0e4240` **C2** 学生管理与教师管理接入真实接口与权限显隐
  - `8ba2a92` **C3** 班级、课程、成绩管理接入 CRUD 与导入导出
  - **C4**（当前提交）衔接测试、自检记录与整合版截图
- 范围说明：实际按「C1 基座与登录/工作台/个人中心 → C2 学生+教师 → C3 班级+课程+成绩 → C4 测试与文档」拆分 4 个提交，每个提交可独立构建。

## 1. 改了什么 / 没改什么

| 类别 | 内容 |
|---|---|
| **改动的现有文件（仅 1 行）** | `common/config/SpringmvcConfig.java`：`LoginInterceptor` 排除列表追加 `"/redesign/**"`。旧页面仍由原拦截器保护；`/redesign/**` 的登录与角色守卫改由 `RedesignController` 负责；`/api/**` 仍由现有 `AuthInterceptor` + `@RequireRole` 保护 |
| **新增后端文件** | `controller/RedesignController.java`（8 个页面路由 + 会话/角色守卫 + 壳层模型 + 个人页资料 + 登录页摘录聚合，复用 `ScoreApiService` / `StudentApiService` / `TeacherApiService`） |
| **新增模板** | `templates/redesign/{login,index,students,teachers,classes,courses,scores,personal}.html` + `templates/redesign/fragments/shell.html` |
| **新增前端资源** | `static/redesign/assets/css/integrated.css` + `static/redesign/assets/js/integrated/{api,shell,login,dashboard,personal,students,teachers,classes,courses,scores}.js`；复用阶段二 `app.css` 作为单一视觉源 |
| **新增测试/脚本/文档** | `src/test/java/.../RedesignControllerTests.java`、`scripts/redesign/{e2e-integrated.mjs,shots-integrated.mjs,make-import-xlsx.py}`、`docs/ui/shots/integrated/`（27 张）、本文件 |
| **未改** | 原有 8 个 Controller、原有模板 / CSS / JS、现有 `/api/**` 与 `/system/**` 接口行为、`sql.sql`、`pom.xml`、`package.json`、`application.yml`、原有 36 个测试、阶段二静态原型 `static/redesign/*.html`（仍可通过 `/redesign/login.html` 打开） |

## 2. 路由与权限

| 路由（GET） | 模板 | 匿名 | 管理员(1) | 教师(3) | 学生(2) |
|---|---|---|---|---|---|
| `/redesign/login` | `redesign/login` | 可访问；已登录跳工作台 | — | — | — |
| `/redesign`、`/redesign/index` | `redesign/index` | 302 → `/redesign/login` | 工作台 | 工作台 | 工作台（个人聚合） |
| `/redesign/students` | `redesign/students` | 302 → 登录 | 列表 / CRUD | 列表 / 增改（无删除） | 我的信息（服务端只读） |
| `/redesign/teachers` | `redesign/teachers` | 302 → 登录 | 列表 / CRUD | 列表 / 增改（无删除） | 302 → `/redesign/index` |
| `/redesign/classes` | `redesign/classes` | 302 → 登录 | 列表 / CRUD | 列表 / 增改（无删除） | 302 → `/redesign/index` |
| `/redesign/courses` | `redesign/courses` | 302 → 登录 | 列表 / CRUD | 列表 / 增改（无删除） | 302 → `/redesign/index` |
| `/redesign/scores` | `redesign/scores` | 302 → 登录 | 列表 / CRUD / 导入导出 | 列表 / 增改 / 导入导出（无删除） | 我的成绩（只读本人） |
| `/redesign/personal` | `redesign/personal` | 302 → 登录 | 个人资料 + 改密 | 同左 | 同左 |

- 重定向统一用 `response.sendRedirect`（不经 Spring `RedirectView` 的 URL 重写），首次跳转不会把 `;jsessionid` 暴露到地址栏。
- 登录沿用既有 `/system/checkCode`（真实验证码图片）与 `/system/login`（会话登录）；退出调用 `/api/auth/logout`。
- 页面内删除入口由服务端 `isAdmin` 控制：教师看不到复选框 / 批量删除 / 行内删除；即便绕过界面，`/api/**` 的 `@RequireRole({"1"})` 返回 403（E2E 已验证）。

## 3. 接口复用与前后端对齐

| 能力 | 复用接口 | 说明 |
|---|---|---|
| 五模块列表/新增/编辑/删除 | `GET/POST/PUT/DELETE /api/{students,teachers,classes,courses,scores}` | 列表分页/筛选参数与现有接口一致；删除仅管理员；批量删除=串行单条 DELETE 并汇总结果 |
| 校验 | 与后端 DTO 对齐 | 密码 6–32（编辑留空不改）、手机 11 位或空、QQ ≤18、成绩 0–100、课程最大人数 1–200 且不小于已选人数；字段错误按 `payload.data` 映射到抽屉字段，409 业务冲突（重名、重复录入、班级有成员、教师有授课课程、课程满员调整）以 Toast 展示后端文案；教师有课提示去掉技术字样 `force=true`，不暴露强制删除入口 |
| 排序与新建后定位 | 列表接口 `ORDER BY id` | 学生/教师/成绩按 `id DESC`，新建后回第 1 页；班级/课程按 `id ASC`，新建后回最后一页并清空筛选 |
| 教师字段（远端新增） | `GET/POST/PUT /api/teachers`、`POST /college/getCollegeList` | 所属学院必填（下拉来自学院接口）；职称（助教/讲师/副教授/教授）与学历（专科/本科/硕士/博士）选填；支持按学院筛选，列表展示班主任班级 |
| 班级字段（远端新增） | `GET/POST/PUT /api/classes` | 所属学院必填；班主任仅可从同学院且尚未带班教师中选择（一人最多带一个班），编辑时回显并按学院联动；403/409 后端文案原样提示 |
| 学生/教师编辑 | `PUT /api/{students,teachers}/{id}` | 不传密码（保留原密码）；回传原 `photo` 防止被置空 |
| 照片（方案 A） | 列表展示 `/upload/imgs/{photo}`，失败/为空回退姓名首字色块 | 新增/编辑抽屉不放上传控件，文案注明「照片沿用旧版页面维护」 |
| 成绩导入 | 既有 `POST /score/importScore`（`importScore` 文件字段，.xlsx/.xls） | FormData 上传并解析返回的 `<div id="message">` 展示结果，成功后刷新列表 |
| 成绩导出 | 既有 `GET /score/exportScore?studentId=&courseId=` | 按当前筛选触发下载（.xls） |
| 修改密码 | 既有 `POST /system/editPassword` | 成功后调用 `/api/auth/logout` 并跳转 `/redesign/login` |
| 登录页摘录卡 | `ScoreApiService.page` | 真实均分/及格率/最高分 + 课程均分前 5，不再写死数字 |
| 个人页资料 | `StudentApiService.getById` / `TeacherApiService.detail` | 学生用 VO 的 `clazzName`；教师按远端新字段展示 `collegeName` / `title` / `education` / `headClazzName`（规避旧登录会话对象字段未映射的问题，未改全局 MyBatis 配置） |
| 全局搜索（管理员/教师） | `/api/students|teachers|classes|courses` | 仅 staff 顶栏出现；按姓名/名称搜索并跳转对应列表 `?q=` |

## 4. 验证结果

### 4.1 构建与单测

- `mvn test`：**64 个用例，59 通过 / 5 失败**（3 failures + 2 errors）。`RedesignControllerTests` 7/7、`CourseApiTests` 5/5 通过；5 个失败全部来自 `origin/master` 新增的 `ScoreApiTests`（1 个）与 `ScoreLegacyTests`（4 个），在原始 `origin/master` 快照复跑结果完全一致（见 §7.4），与本次 UI 改动无关。
  - 新增测试覆盖：登录页真实验证码渲染与摘录卡真实聚合；`/system/checkCode → /system/login → /redesign/index` 验证码登录链路；8 个路由未登录跳转且 URL 无 `jsessionid`；学生只读与越权重定向；教师可进管理页但无删除/批量删除/全选入口；管理员页面与个人页；静态原型仍可访问；原有 8 个页面路由仍返回 200 且视图未变。
- `mvn -DskipTests package`：成功产出 `target/studentmanager-0.0.1-SNAPSHOT.jar`。

### 4.2 联调 E2E（`scripts/redesign/e2e-integrated.mjs`，实跑真实应用 + MySQL）

**13 / 13 通过，console error 0**：
1. 登录页匿名访问、真实验证码图片加载、空值/错误验证码提示、`/system/login` 与静态原型仍 200。
2. 管理员工作台：KPI 60/12/8/12，8 根柱状图、8 条课程排行、5 位最近学生、300 条成绩记录聚合。
3. 学生管理：搜索、班级筛选；新增校验（姓名/密码 6–32/手机号 11 位）→ 新增（学号 `S…`）→ 编辑 → 删除；清理后回到 60 条。
4. 教师管理：新增校验 → 新增 → 编辑 → 删除；删除「张三」（有授课课程）被后端 409 拦截并提示「该教师存在授课课程，请先转移课程后再删除」。
5. 班级管理：删除「软件一班」被 409 拦截；新增/编辑/删除临时班级；重名「软件一班」409 且抽屉保持打开。
6. 课程管理：进度 25/50；新增（最大人数 30）→ 编辑为 10 → 删除。
7. 成绩管理：课程筛选 25 条、重置；新增校验（学生/课程/成绩 0–100）→ 新增 88.5（合格）→ 重复录入 409 → 编辑 92.5（优秀）→ 删除；真实 Excel 导入（临时学生 + 大学英语 77.5）→ 成功录入 1 条并可在列表筛选看到；导出触发 `.xls` 下载；清理后成绩总数回到 300。
8. 个人中心：管理员资料 2 项；临时教师资料含「所属班级 软件一班」「工号 T…」。
9. 修改密码：原密码错误字段提示 → 正确旧密码提交 → 自动退出回登录页 → 旧密码 401 / 新密码 200 → 清理临时教师。
10. 教师角色：五个模块均可打开，有新增/编辑、无复选框/删除/批量删除；直接 `DELETE /api/students/2` 返回 403。
11. 学生角色：导航仅「工作台 / 我的信息 / 我的成绩 / 个人中心」，无全局搜索；「我的信息」单行只读含「软件一班」；「我的成绩」只读无新增/导入/导出/编辑；访问教师/课程页被重定向回 `/redesign/index`；直接 `GET /api/students` 返回 403。
12. 原页面回归：`/system/index`、`/student/student_list`、`/teacher/teacher_list`、`/clazz/clazz_list`、`/course/course_list`、`/score/score_list`、`/system/personalView` 全部 200 且页面标记正常。

### 4.3 响应式与视觉

- `scripts/redesign/shots-integrated.mjs`：登录页 + 管理员 7 页 × 1440/1024/768 + 学生视图 3 页（1440），共 **27 张**写入 `docs/ui/shots/integrated/`（对齐远端字段后已重新采集）；三档宽度**页面级横向溢出 0、console/pageerror 0**。
- 1024px 沿用「未手动切换时默认 72px 图标轨」；768px 侧栏转抽屉、筛选条换行、表格面板内滚动、KPI 两列；登录页 ≤900px 上下堆叠、≤640px 表单卡显示品牌。
- 检测器：`impeccable detect` 扫描 `templates/redesign` + `integrated/*.js` 为 **0 anti-patterns**（10 条 advisory 为 Thymeleaf 片段脱离外部 CSS 的静态扫描误报：`rgb(0,0,0)` 跳到主要内容/品牌名继承色）；`/redesign/login` URL 扫描无发现。

### 4.4 验证环境说明（如实记录）

- 本机 3306 端口的 `MySQL97` 服务 root 密码与项目 `application.yml`（root/123456）不一致，且其中没有 `studentmanager` 库。**未改动该实例的数据、账号或项目配置。**
- 为完成构建与联调，在仓库外 `E:/code/vibe_coding/.runtime/mysql-ledger/` 启动隔离 MySQL 9.7 实例（`127.0.0.1:3307`），通过环境变量 `SPRING_DATASOURCE_URL` 指向它运行测试与应用（`application.yml` 未改）。
- 临时库直接导入 `origin/master` 最新 `sql.sql`（无任何 schema/账号适配）：该版本已由团队补上被外键引用列的唯一键，并统一演示账号密码为 `123456`；种子数据为 66 名学生、12 名教师、8 个班级、12 门课程、325 条成绩、3 个学院。
- 在标准 MySQL 8.0（root/123456）环境按 README 启动时同样无需额外适配，执行 `mvn test` 与 `mvn spring-boot:run` / `java -jar` 即可。

## 5. 复现命令

```bash
# 1) 单元/集成测试（需可用 MySQL，默认 root/123456；或环境变量覆盖）
mvn test

# 2) 打包并启动新版应用（默认 8081；若 MySQL 不在默认配置，先 export SPRING_DATASOURCE_URL=...）
mvn -DskipTests package
java -jar target/studentmanager-0.0.1-SNAPSHOT.jar --server.port=8081
# 浏览器：http://127.0.0.1:8081/redesign/login

# 3) 联调 E2E（应用运行中）
node scripts/redesign/e2e-integrated.mjs

# 4) 整合版三档宽度截图与溢出检查
node scripts/redesign/shots-integrated.mjs
```

## 6. 遗留与边界

1. **照片上传（方案 A）**：列表可展示已有照片（`/upload/imgs/{photo}`，无图回退首字色块）；新增/编辑不提供上传，旧版页面仍可维护照片。
2. **不暴露的旧接口能力**：教师有课删除的 `force=true` 级联、班级合并 `POST /api/classes/{id}/merge` 在原页面无入口，本次也未新增入口；接口保持可用。
3. **密码修改**：前端校验新密码 6–32 位且不等于原密码；后端 `/system/editPassword` 保持原有「校验原密码 + 更新」逻辑未改。
4. **验证码成功路径**：无头浏览器无法识别图形验证码，浏览器 E2E 用 `/api/auth/login` 注入会话（与仓库既有 `scripts/e2e/e2e.mjs` 一致）；`/system/checkCode → /system/login` 的真实验证码成功登录由 `RedesignControllerTests.captchaLoginEstablishesSessionForRedesign` 覆盖。
5. **未纳入本次范围**：将 5 个列表页的筛选/分页/选择逻辑抽取为共享模块（当前各页独立脚本，功能与视觉一致）；整合版仅 Chromium 160 实测。

## 7. 远端团队前端变更比对与对齐（2026-12-17）

### 7.1 比对结论

- 远端 `origin/master`（`0f0391e`）相对本分支原基线，只改动了两个原有前端文件：`templates/teacher/teacherList.html`、`templates/clazz/clazzList.html`；`static/css`、`static/js`、`login.html`、`fragments/shell.html` 等其余原有前端与静态资源未变。
- 后端对应新增：`s_college` 学院基础数据、`/college/getCollegeList`、教师 `collegeId/title/education/headClazzName`、班级 `collegeId/collegeName/headTeacherId/headTeacherName`；`/api/teachers` 筛选参数由 `clazzId` 改为 `collegeId`，`/api/classes` 的 `collegeId` 必填，班主任须同学院且一人一班。
- 本分支已重基到 `origin/master`，**原有前端零改动**：`git diff origin/master -- src/main/resources/templates/{teacher,clazz,student,course,score,system,login.html,fragments} src/main/resources/static/{css,js}` 为空；队友改过的两个旧页面原样保留。
- 新版整合页面（`templates/redesign/teachers.html`、`classes.html` 及对应 `integrated/teachers.js`、`classes.js`）此前按旧字段实现，若直接推送会出现「新增教师/班级提示所属学院不能为空」「教师列表班级列全为空」等问题；本次已按远端新字段对齐后再提交。

### 7.2 新版页面对齐内容

| 页面 | 对齐内容 |
|---|---|
| 教师管理 | 列表列改为：工号、姓名（含头像/首字色块）、性别、所属学院、职称、学历、班主任班级、电话、QQ、操作；工具栏筛选改为「按学院筛选」（调用 `/api/teachers?collegeId=`）；新增/编辑抽屉增加必填「所属学院」与选填「职称」「学历」下拉，移除旧「所属班级」；编辑保留原 `photo`、展示当前班主任班级提示 |
| 班级管理 | 列表新增「所属学院」「班主任」两列；新增/编辑抽屉增加必填「所属学院」与选填「班主任」，班主任候选按所选学院联动，仅列出同学院且未带其他班的教师（一人一班）；删除 409 文案按远端「班级下存在学生」提示；保留 `headTeacherId` 编辑回显 |
| 个人中心 | 教师资料由服务端渲染为：所属学院、职称、学历、班主任班级（不再显示旧的「所属班级」） |
| 工作台 / 学生 / 课程 / 成绩 | 接口字段未变，不需改动；动态数据随最新种子数据（66 学生 / 325 成绩）展示 |

### 7.3 验证结果（最新 HEAD）

- `node scripts/redesign/e2e-integrated.mjs`：**13 / 13 通过**，console errors 0。覆盖教师学院筛选/必填校验/职称学历新增编辑、班级学院与班主任联动（同学院候选、陈建国）、有学生班级删除 409、成绩导入导出、改密、三角色权限、原 8 个页面回归。
- `RedesignControllerTests`：**7 / 7 通过**（新增教师个人页「所属学院/职称/学历」断言）；`mvn -DskipTests package` 成功。
- `scripts/redesign/shots-integrated.mjs`：27 张整合版截图重采集，页面级横向溢出 0、console/pageerror 0；`impeccable detect` 对改动的模板/JS 无 anti-pattern（仅 9 条 Thymeleaf 片段脱 CSS 的 `跳到主要内容` 颜色 advisory 误报）。

### 7.4 已知的非本分支引入问题（原样保留，未擅自修改队友代码）

- `mvn test` 在 `origin/master` 原始快照上即有 5 个失败：`ScoreApiTests.scoreValidationBoundaries`（88.888 三分位未被拦截，DTO 缺 `@Digits`）、`ScoreLegacyTests` 4 个（导出文件名把 `courseId` 写成 `studentId`、导入未捕获 POI 异常、传统 `addScore` 先判重复再校验分数范围等）。已在独立临时目录用 `git archive origin/master` 复跑，失败集合完全一致；本分支未改动团队成绩测试或 `ScoreController`。需要时可单独开修复任务。

### 7.5 并行提交说明

- 同步期间同一分支上另有并行提交的课程模块修复（`235bdea`、`948cf01`、`8e29f57`、`1d52a4b`、`ca9a364`），涉及课程分页/容量/详情缓存与 `RedesignController` 编译修复，已原样保留并随分支一并验证（`CourseApiTests` 5/5 通过）；本次前端对齐提交只包含 `templates/redesign/{teachers,classes}.html`、`integrated/{teachers,classes}.js`、`app.css`、`RedesignControllerTests`、`e2e-integrated.mjs`、截图与本记录。
