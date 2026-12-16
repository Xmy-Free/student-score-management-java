# -*- coding: utf-8 -*-
"""报告后半部分：延续 build_report.py 的 doc 对象，追加 ⑤⑥ 与 AI 声明后保存。"""
from build_report import *  # noqa

# =====================================================================
# ⑤ 运行与测试
# =====================================================================
h1('⑤ 运行与测试')
h2('5.1 启动步骤')
para('① 启动 MySQL 8.0（127.0.0.1:3306，root/123456）；② 执行建库脚本 sql.sql（创建 studentmanager 库与演示数据）；③ 启动 Redis 兼容实例（127.0.0.1:6379，可选，故障自动降级）；④ 打包并启动应用。完整命令如下：', 11.5, first_indent=True)
code_block(r'''# 1) 建库（Windows 命令行）
Get-Content -Raw -Encoding UTF8 .\sql.sql | & "D:\Software\MySQL80\bin\mysql.exe" -uroot -p123456 --default-character-set=utf8

# 2) 打包并启动（端口 8081）
mvn clean package -DskipTests
java -jar target\studentmanager-0.0.1-SNAPSHOT.jar --server.port=8081

# 3) 一键启动（脚本自动完成建库校验 -> 打包 -> 启动）
powershell -ExecutionPolicy Bypass -File scripts\start-all.ps1

# 4) 运行测试（test profile 用 Caffeine，无需 Redis）
mvn test''', '启动命令（Windows）')

h2('5.2 演示账号')
make_table(['角色', '用户名', '密码', '说明'],
    [
        ['管理员', 'admin', '123456', '全部模块增删改查'],
        ['管理员（组长）', '梁奕琦', '123456', '全部模块增删改查'],
        ['教师', '张三', '111', '查询与成绩录入/修改，无删除权限'],
        ['学生', '张三纷', '123456', '查询课程与本人成绩'],
    ], widths=[3.2, 3.2, 2.4, 7.0], font_size=9.5)
para('页面登录需先选择角色并输入图形验证码；REST 接口 /api/auth/login 无验证码，参数 type 取 1/2/3，登录后复用 JSESSIONID。', 10.5, False, MUTED)

h2('5.3 五模块五接口自测结果')
para('以管理员身份对 5 个模块的列表、详情、新增、修改、删除接口逐一自测，全部通过；删除后详情返回 404 亦验证通过。结果汇总如下：', 11.5, first_indent=True)
make_table(['模块', '列表', '详情', '新增', '修改', '删除', '删除后404'],
    [
        ['学生', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['教师', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['班级', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['课程', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
        ['成绩', '200 ✓', '200 ✓', '201 ✓', '200 ✓', '204 ✓', '404 ✓'],
    ], widths=[2.4, 2.2, 2.2, 2.2, 2.2, 2.2, 2.4], font_size=9)
para('业务校验自测：教师有课删除 409 ✓、force=true 级联删除 ✓；班级重名 409 ✓、有学生删除 409 ✓、合并事务 ✓；课程教师不存在 400 ✓、重名 409 ✓、最大人数小于已选 409 ✓；成绩重复录入 409 ✓、学生/课程不存在 400 ✓、删除后已选人数一致 ✓。', 10.5)

h2('5.4 自动化测试与 E2E 结果')
para('mvn test 共 36 个用例全部通过，0 失败、0 跳过：', 11.5, first_indent=True)
make_table(['测试类', '用例数', '失败', '跳过', '覆盖内容'],
    [
        ['ApiIntegrationTests', '14', '0', '0', '登录鉴权、401/403、分页关联、事务、重复录入'],
        ['FullCrudTests', '6', '0', '0', '5 模块 × 5 接口全量 CRUD、业务校验、缓存命中与失效'],
        ['StudentmanagerApplicationTests', '15', '0', '0', '上下文与页面控制器加载'],
        ['IteratorTest', '1', '0', '0', '工具方法'],
    ], widths=[4.4, 1.8, 1.5, 1.5, 6.6], font_size=9)
add_image(os.path.join(CHART, '12-测试结果统计图.png'), '图 9  自动化测试执行结果统计', 14)
para('浏览器 E2E（QQ 浏览器 + Playwright）连续两轮执行，5 个模块的“新增 → 检索 → 编辑 → 删除”全部 PASS，页面无资源 404、无控制台报错，测试数据全部清理；未登录访问返回 401、越权返回 403 亦通过验证。', 11.5, first_indent=True)
add_image(os.path.join(CHART, '10-成绩分布图.png'), '图 10  全校成绩分布（真实数据，300 条记录）', 14)
add_image(os.path.join(CHART, '11-班级人数分布图.png'), '图 11  各班级学生人数分布（真实数据，61 人）', 14)

page_break()

# =====================================================================
# ⑥ 总结
# =====================================================================
h1('⑥ 总结')
h2('6.1 遇到的问题与解决')
make_table(['问题', '原因', '解决方案'],
    [
        ['成绩删除后课程已选人数未同步', '原 delete 仅删成绩，未清理选课与刷新人数', '在 Service 事务中按外键清理选课并用子查询刷新 selected_num'],
        ['“学生/课程不存在”错误码不一致', '成绩模块抛 404，与课程模块“教师不存在 400”不一致', '统一改为 400（BAD_REQUEST），并以集成测试断言固化'],
        ['MyBatis 一级缓存导致校验读到旧值', '同一事务内 findById 命中一级缓存返回旧对象', '测试中用 SqlSessionTemplate.clearCache() 清除一级缓存后断言'],
        ['Redis 依赖外部服务影响单机测试', 'test 环境无 Redis 时缓存初始化与降级增加不确定性', '用 @Profile("!test") 隔离 Redis，test profile 用 Caffeine'],
        ['照片文件缺失导致页面 404', '演示数据 photo 指向不存在的上传文件', '清理脏数据引用，并在前端加全局图片失败占位兜底'],
    ], widths=[4.2, 5.2, 6.4], font_size=8.8)
h2('6.2 未完成事项与改进方向')
bullet('合并提交历史集中在组长账号，成员个人提交次数未完全达到“每人不少于 5 次”的理想状态，后续将按成员模块拆分提交以更清晰体现个人贡献。')
bullet('前端上传的图片写入源码目录而读取走 classpath，运行期新上传图片的访问路径有待统一（本次已通过数据清理消除死链）。')
bullet('图表与统计目前基于演示数据生成，尚未接入后台实时统计接口（原成绩统计模块按仓库历史已移除）。')

page_break()

# =====================================================================
# AI 使用声明与协作留痕
# =====================================================================
h1('附件：AI 使用声明与协作留痕')
para('本系统在开发与报告撰写过程中使用了 AI 辅助工具（WorkBuddy，基于大语言模型），用于代码缺陷定位、测试用例生成、图表绘制脚本与报告排版辅助。所有 AI 产出均经人工审阅、运行验证与必要修改后才纳入交付，符合“可以用、必须留痕、答辩能解释”的课程要求。', 11.5, first_indent=True)

h2('AI 使用环节')
make_table(['环节', '使用工具', '产出', '人工把关'],
    [
        ['缺陷定位', 'WorkBuddy', 'CRUD 与一致性问题清单', '人工阅读 Service/Mapper 源码确认根因'],
        ['测试用例', 'WorkBuddy', 'FullCrudTests 全量 CRUD 测试骨架', '人工补充业务校验断言与数据清理'],
        ['图表资产', 'WorkBuddy + matplotlib', '12 张 UML/ER/统计图脚本', '人工校验中文标注、配色与截断'],
        ['报告排版', 'WorkBuddy + python-docx', '报告结构与样式脚本', '人工校对内容真实性与截图对应'],
    ], widths=[2.8, 3.4, 5.2, 5.4], font_size=9)

h2('至少四处“AI 生成后改了什么、为什么”')
h3('① 成绩删除同步逻辑')
para('AI 初版仅在 delete 中调用 deleteScore，未处理选课与已选人数。人工修改：增加 detachSelectedCourseIfEmpty()，在该学生该课程已无成绩时删除选课记录并用子查询刷新 s_course.selected_num；同时在 update 变更学生/课程时迁移选课。原因：checklist 明确要求“删除后课程已选人数同步”，且避免产生孤儿选课数据。', 11, first_indent=True)
h3('② 错误码统一')
para('AI 生成的测试用例按“学生/课程不存在返回 400”编写，但原服务抛 404。人工修改：将 ScoreApiServiceImpl 的 assertStudentExists/assertCourseExists 改为 BAD_REQUEST（400），并补充 null 判断。原因：与课程模块“授课教师不存在 400”保持一致，符合 tasks.md 对成绩模块的校验约定。', 11, first_indent=True)
h3('③ Redis 缓存配置与测试隔离')
para('AI 初版仅给出 RedisCacheManager，未考虑测试环境无 Redis 与故障降级。人工修改：新增 CachingConfigurer 的 CacheErrorHandler 实现（告警后放行查库）；用 @Profile("!test") 隔离 Redis 配置，新增 application-test.yml 让 test profile 用 Caffeine；TTL 由初版 60s 调整为规格要求的 600s，key 前缀改为 sm:cache:。原因：满足“Redis 故障业务不中断”“无 Redis 也能 mvn test”“key 设计与 TTL”三项硬性要求。', 11, first_indent=True)
h3('④ ER 图与实体类图完整性')
para('AI 首版绘图中成绩实体框超出画布被截断，且关系文字与实体重叠。人工修改：调整实体坐标、加高画布、重排箭头起点，使 5 个实体框完整闭合、关系标注清晰无遮挡。原因：checklist 要求“实体类图完整无截断、图表无遮挡”。', 11, first_indent=True)

para('', space_after=10)
para('—— 报告正文结束 ——', 10.5, False, MUTED, WD_ALIGN_PARAGRAPH.CENTER)

doc.save(OUT)
print('报告已生成:', OUT)
