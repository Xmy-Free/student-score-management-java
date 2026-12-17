# 阶段三衔接记录 · 新版界面接入后端

- 日期：2026-12-17 ｜ 分支：`feat/ui-redesign` ｜ 状态：已接入并通过构建、自动化测试与联调验证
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
| 班级编辑 | `PUT /api/classes/{id}` | 回传列表返回的 `headTeacherId`，避免置空班主任 |
| 学生/教师编辑 | `PUT /api/{students,teachers}/{id}` | 不传密码（保留原密码）；回传原 `photo` 防止被置空 |
| 照片（方案 A） | 列表展示 `/upload/imgs/{photo}`，失败/为空回退姓名首字色块 | 新增/编辑抽屉不放上传控件，文案注明「照片沿用旧版页面维护」 |
| 成绩导入 | 既有 `POST /score/importScore`（`importScore` 文件字段，.xlsx/.xls） | FormData 上传并解析返回的 `<div id="message">` 展示结果，成功后刷新列表 |
| 成绩导出 | 既有 `GET /score/exportScore?studentId=&courseId=` | 按当前筛选触发下载（.xls） |
| 修改密码 | 既有 `POST /system/editPassword` | 成功后调用 `/api/auth/logout` 并跳转 `/redesign/login` |
| 登录页摘录卡 | `ScoreApiService.page` | 真实均分/及格率/最高分 + 课程均分前 5，不再写死数字 |
| 个人页资料 | `StudentApiService.getById` / `TeacherApiService.detail` | 用 VO 的 `clazzName` 解决旧登录会话对象 `clazz_id` 未映射导致「所属班级」为空的问题（未改全局 MyBatis 配置） |
| 全局搜索（管理员/教师） | `/api/students|teachers|classes|courses` | 仅 staff 顶栏出现；按姓名/名称搜索并跳转对应列表 `?q=` |

## 4. 验证结果

### 4.1 构建与单测

- `mvn test`：**43 个用例全部通过**（原有 36 个未改动 + 新增 `RedesignControllerTests` 7 个），0 failures / 0 errors / 0 skipped。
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

- `scripts/redesign/shots-integrated.mjs`：登录页 + 管理员 7 页 × 1440/1024/768 + 学生视图 3 页（1440），共 **27 张**写入 `docs/ui/shots/integrated/`；三档宽度**页面级横向溢出 0、console/pageerror 0**。
- 1024px 沿用「未手动切换时默认 72px 图标轨」；768px 侧栏转抽屉、筛选条换行、表格面板内滚动、KPI 两列；登录页 ≤900px 上下堆叠、≤640px 表单卡显示品牌。
- 检测器：`impeccable detect` 扫描 `templates/redesign` + `integrated/*.js` 为 **0 anti-patterns**（10 条 advisory 为 Thymeleaf 片段脱离外部 CSS 的静态扫描误报：`rgb(0,0,0)` 跳到主要内容/品牌名继承色）；`/redesign/login` URL 扫描无发现。

### 4.4 验证环境说明（如实记录）

- 本机 3306 端口的 `MySQL97` 服务 root 密码与项目 `application.yml`（root/123456）不一致，且其中没有 `studentmanager` 库。**未改动该实例的数据、账号或项目配置。**
- 为完成构建与联调，在仓库外 `E:/code/vibe_coding/.runtime/mysql-ledger/` 启动隔离 MySQL 9.7 实例（`127.0.0.1:3307`），通过环境变量 `SPRING_DATASOURCE_URL` 指向它运行测试与应用（`application.yml` 未改）。
- 临时库导入 `sql.sql` 时做两处仅限本地验证库的适配（`sql.sql` 未改）：
  1. MySQL 9.7 要求被外键引用的列必须有唯一键，`s_student` / `s_teacher` 的复合主键 `(id, sn)` 在临时库副本中改为 `PRIMARY KEY (id)` + `UNIQUE (sn)`；
  2. 按 README 与现有测试的账号约定，把临时库中「张三」「李四老师」的密码由 `sql.sql` 的 `111` 设为 `123456`（仓库既有 `sql.sql` 与 README/测试不一致，未改仓库文件）。
- 在标准 MySQL 8.0（root/123456）环境按 README 启动时无需上述适配，执行 `mvn test` 与 `mvn spring-boot:run` / `java -jar` 即可。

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
