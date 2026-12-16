# -*- coding: utf-8 -*-
"""数据可视化：测试结果 / 成绩分布 / 班级人数 / 代码资产规模"""
from fig_common import head, note, page, render_many
from figs_1 import icon

# ---------------------------------------------------------------- 测试结果
def fig_tests():
    rows = [
        ('ApiIntegrationTests', 'API 集成测试', 14, 38.9, '#2563EB', '#EFF6FF', '登录鉴权 · 401 / 403 · 分页关联字段 · 事务 · 重复录入', 358),
        ('FullCrudTests', '全量 CRUD 测试', 6, 16.7, '#7C3AED', '#F5F3FF', '5 模块 × 5 接口 CRUD · 业务校验 · 缓存命中与失效', 412),
        ('StudentmanagerApplicationTests', '上下文与页面测试', 15, 41.7, '#0D9488', '#F0FDFA', 'Spring 上下文加载 · 页面控制器 · 视图路由可达', 308),
        ('IteratorTest', '工具方法测试', 1, 2.8, '#D97706', '#FFFBEB', '迭代器工具方法行为验证', 35),
    ]
    rhtml = ''
    for cls, zh, n, pct, c, tint, desc, lines in rows:
        w = round(n / 15 * 100, 1)
        rhtml += f'''<div class="tr" style="--c:{c};--t:{tint}">
          <div class="trh"><span class="trn mono">{cls}</span><span class="trzh">{zh}</span><span class="trp">{n} 用例 · 全部通过</span></div>
          <div class="trbar"><div class="trfill" style="width:{w}%"></div></div>
          <div class="trd">{desc}<span class="trl">{lines} 行</span></div></div>'''
    css = r'''
.tlayout{display:grid;grid-template-columns:.92fr 1.38fr;gap:14px;align-items:stretch}
.lcard{border:1.5px solid #E2E8F0;border-radius:18px;padding:18px 18px 16px;background:linear-gradient(160deg,#fff,#F8FAFC);box-shadow:0 9px 22px rgba(15,23,42,.055);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden}
.lcard::before{content:"";position:absolute;top:-70px;right:-70px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(37,99,235,.11),transparent 70%)}
.dlabel{font-size:12px;font-weight:800;letter-spacing:1.6px;color:#64748B}
.donut{position:relative;width:246px;height:246px;border-radius:50%;margin:12px 0 14px;
 background:conic-gradient(#2563EB 0 38.89%,#7C3AED 38.89% 55.56%,#0D9488 55.56% 97.22%,#D97706 97.22% 100%);
 box-shadow:0 14px 30px rgba(37,99,235,.16)}
.donut::before{content:"";position:absolute;inset:34px;border-radius:50%;background:#fff;box-shadow:inset 0 3px 12px rgba(15,23,42,.08)}
.dctr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:2}
.dnum{font-size:66px;font-weight:900;color:#0B1220;line-height:1;letter-spacing:-2px}
.dnum small{font-size:19px;color:#94A3B8;font-weight:800;letter-spacing:0}
.dsub{font-size:14px;font-weight:800;color:#1D4ED8;margin-top:5px;letter-spacing:.6px}
.dpass{font-size:12px;color:#64748B;margin-top:3px;font-weight:600}
.kpis{display:flex;gap:8px;margin-top:2px}
.kpi{background:#fff;border:1.5px solid #E2E8F0;border-radius:11px;padding:7px 13px;text-align:center;min-width:92px}
.kpi b{display:block;font-size:19px;font-weight:900;line-height:1.15}
.kpi span{display:block;font-size:11px;color:#64748B;font-weight:700;margin-top:1px}
.rcard{border:1.5px solid #E2E8F0;border-radius:18px;padding:15px 17px 13px;background:#fff;box-shadow:0 9px 22px rgba(15,23,42,.055)}
.rch{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.rch b{font-size:17px;font-weight:900;color:#0F172A}
.rch span{font-size:11.5px;font-weight:700;color:#64748B;background:#F1F5F9;border-radius:999px;padding:3px 10px}
.tr{padding:9px 0 8px;border-bottom:1px dashed #EEF2F7}
.tr:last-child{border-bottom:none;padding-bottom:2px}
.trh{display:flex;align-items:center;gap:8px}
.trn{font-size:14px;font-weight:800;color:#0F172A;letter-spacing:-.2px}
.trzh{font-size:11.6px;font-weight:700;color:#64748B;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:5px;padding:1px 6px;white-space:nowrap}
.trp{margin-left:auto;font-size:12px;font-weight:800;color:var(--c);background:var(--t);border-radius:999px;padding:2px 10px;white-space:nowrap}
.trbar{height:12px;border-radius:6px;background:#F1F5F9;margin-top:7px;overflow:hidden}
.trfill{height:100%;border-radius:6px;background:linear-gradient(90deg,var(--c),color-mix(in srgb,var(--c) 55%,#fff));position:relative}
.trfill::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 7px,rgba(255,255,255,.15) 7px 12px)}
.trd{font-size:12.3px;color:#64748B;line-height:1.45;margin-top:5px;display:flex;gap:10px}
.trl{margin-left:auto;flex:none;font-size:11.2px;color:#94A3B8;font-weight:700}
.strip{margin-top:13px;border-radius:14px;padding:11px 16px;background:linear-gradient(120deg,#0B1220,#111C33 58%,#1E1B4B);display:flex;align-items:center;gap:12px;color:#E2E8F0}
.strip .sb{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:#CBD5E1}
.strip .sb b{font-size:16px;font-weight:900;color:#34D399}
.strip .sb i{width:7px;height:7px;border-radius:50%;background:#34D399;display:inline-block}
.strip .sp{margin-left:auto;font-family:"Cascadia Code","Consolas",monospace;font-size:12px;color:#93C5FD;font-weight:700;background:rgba(96,165,250,.12);border:1px solid rgba(147,197,253,.25);border-radius:7px;padding:4px 10px;white-space:nowrap}
'''
    body = head('TESTING · 自动化测试', '自动化测试执行结果（36 用例全部通过）',
                'mvn test 运行 JUnit 5 测试套件：按测试类拆分的 36 个用例全部通过，0 失败、0 跳过；测试 profile 用 Caffeine 替代 Redis，无需外部缓存即可执行',
                ['<span class="tag g">36 / 36 PASS</span>', '<span class="tag">0 失败 · 0 跳过</span>']) + f'''
      <div class="tlayout">
        <div class="lcard">
          <div class="dlabel">TEST SUITE RESULT · 测试套件结果</div>
          <div class="donut"><div class="dctr"><div class="dnum">36<small>/36</small></div><div class="dsub">全部通过</div><div class="dpass">通过率 100%</div></div></div>
          <div class="kpis">
            <div class="kpi"><b style="color:#059669">0</b><span>failed 失败</span></div>
            <div class="kpi"><b style="color:#D97706">0</b><span>skipped 跳过</span></div>
            <div class="kpi"><b style="color:#2563EB">36</b><span>passed 通过</span></div>
          </div>
        </div>
        <div class="rcard">
          <div class="rch"><b>测试类分布与覆盖内容</b><span>JUnit 5 · Spring Boot Test · MockMvc</span></div>
          {rhtml}
        </div>
      </div>
      <div class="strip">
        <span class="sb"><i></i>通过率 <b>100%</b></span><span class="sb"><i></i>断言覆盖接口契约 · 权限 · 事务一致性 · 缓存</span>
        <span class="sb"><i></i>E2E 2 轮 <b>全部 PASS</b></span>
        <span class="sp">mvn test  →  BUILD SUCCESS</span>
      </div>
      ''' + note('<b>测试策略：</b>MockMvc 走完整 Spring MVC 链路验证 HTTP 状态码与 JSON 结构；真实数据库验证事务提交与回滚结果；缓存用例断言第二次命中与修改后失效。',
                 '<b>数据来源：target/surefire-reports</b>')
    return page(css, body)


# ---------------------------------------------------------------- 成绩分布
def fig_scores():
    bands = [
        ('40–49', 28, '不及格', 'linear-gradient(180deg,#F97316,#C2410C)'),
        ('50–59', 55, '不及格', 'linear-gradient(180deg,#FBBF24,#D97706)'),
        ('60–69', 55, '及格', 'linear-gradient(180deg,#38BDF8,#0284C7)'),
        ('70–79', 55, '中等', 'linear-gradient(180deg,#60A5FA,#2563EB)'),
        ('80–89', 55, '良好', 'linear-gradient(180deg,#818CF8,#4F46E5)'),
        ('90–100', 52, '优秀', 'linear-gradient(180deg,#2DD4BF,#0D9488)'),
    ]
    MAX = 68
    grid = ''.join(f'<div class="gl" style="bottom:{v / MAX * 100}%"><span>{v}</span></div>' for v in [15, 30, 45, 60])
    bars = ''
    for name, cnt, tag, grad in bands:
        h = cnt / MAX * 100
        tagcls = 'fail' if tag == '不及格' else ('exc' if tag == '优秀' else 'pass')
        bars += f'''<div class="bc"><div class="barea"><div class="bval">{cnt}</div><div class="bar" style="height:{h}%;background:{grad}"></div></div>
            <div class="blab"><b>{name}</b><span class="btag {tagcls}">{tag}</span></div></div>'''
    stats = [
        ('平均分', '71.7', '分', '#2563EB', '#EFF6FF'),
        ('及格率', '72.3', '%', '#059669', '#ECFDF5'),
        ('最高分', '99', '分', '#7C3AED', '#F5F3FF'),
        ('最低分', '45', '分', '#D97706', '#FFFBEB'),
    ]
    shtml = ''.join(f'''<div class="st" style="--c:{c};--t:{t}"><span>{t1}</span><b>{v}<small>{u}</small></b></div>''' for t1, v, u, c, t in stats)
    css = r'''
.sgrid{display:grid;grid-template-columns:1.42fr 1fr;gap:13px;align-items:stretch}
.chartcard{border:1.5px solid #E2E8F0;border-radius:18px;padding:15px 18px 14px;background:#fff;box-shadow:0 9px 22px rgba(15,23,42,.055)}
.ct{display:flex;align-items:center;gap:10px;margin-bottom:16px}
.ct b{font-size:17px;font-weight:900;color:#0F172A}
.ct span{font-size:11.8px;font-weight:700;color:#64748B;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:999px;padding:2px 10px}
.chart{position:relative;height:322px;margin-left:42px;border-bottom:2px solid #CBD5E1}
.gl{position:absolute;left:0;right:0;border-top:1.5px dashed #E2E8F0;height:0}
.gl span{position:absolute;left:-38px;top:-8px;width:26px;text-align:right;font-size:11.5px;font-weight:700;color:#94A3B8}
.bars{position:absolute;left:8px;right:8px;top:0;bottom:0;display:flex;justify-content:space-around;gap:22px}
.bc{flex:1;display:flex;flex-direction:column;align-items:center;position:relative;height:100%}
.barea{flex:1;width:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.bval{font-size:21px;font-weight:900;color:#0F172A;margin-bottom:5px;line-height:1;letter-spacing:-.2px}
.bar{width:100%;max-width:86px;border-radius:11px 11px 4px 4px;box-shadow:0 7px 16px rgba(15,23,42,.13);position:relative;overflow:hidden}
.bar::after{content:"";position:absolute;left:0;right:0;top:0;height:38%;background:linear-gradient(180deg,rgba(255,255,255,.28),transparent)}
.blab{position:absolute;top:100%;margin-top:8px;text-align:center;white-space:nowrap}
.blab b{display:block;font-size:14.5px;font-weight:900;color:#1E293B;line-height:1.2}
.btag{display:inline-block;font-size:10.5px;font-weight:800;border-radius:999px;padding:1px 7px;margin-top:2px}
.btag.fail{background:#FFF1F2;color:#BE123C}.btag.pass{background:#EFF6FF;color:#1D4ED8}.btag.exc{background:#ECFDF5;color:#047857}
.xpad{height:46px}
.sidecard{border:1.5px solid #E2E8F0;border-radius:18px;padding:15px 16px 14px;background:linear-gradient(160deg,#fff,#F8FAFC);box-shadow:0 9px 22px rgba(15,23,42,.055);display:flex;flex-direction:column}
.stgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.st{background:var(--t);border:1.5px solid color-mix(in srgb,var(--c) 18%,#fff);border-radius:13px;padding:11px 12px}
.st span{display:block;font-size:12px;font-weight:800;color:var(--c);letter-spacing:.3px}
.st b{display:block;font-size:34px;font-weight:900;color:#0F172A;line-height:1.15;margin-top:4px;letter-spacing:-.8px}
.st b small{font-size:13px;font-weight:700;color:#64748B;margin-left:3px}
.summary{margin-top:10px;background:#fff;border:1.5px dashed #CBD5E1;border-radius:12px;padding:10px 12px;flex:1}
.summary b{display:block;font-size:12.8px;font-weight:900;color:#1E293B;margin-bottom:6px}
.srow{display:flex;justify-content:space-between;font-size:12.2px;color:#64748B;padding:3px 0;line-height:1.4}
.srow b{font-weight:800;color:#1E293B}
.srow .up{color:#059669;font-weight:800}
.srow .down{color:#D97706;font-weight:800}
.insight{margin-top:9px;border-radius:11px;background:linear-gradient(120deg,#EFF6FF,#F5F3FF);border:1px solid #DBEAFE;padding:9px 11px;font-size:12.2px;color:#334155;line-height:1.5}
.insight b{color:#1D4ED8}
'''
    body = head('ANALYTICS · 成绩统计', '全校成绩分布（300 条真实记录）',
                '数据来自 studentmanager 库 s_score 全量 300 条成绩；按 10 分一档统计人数，长尾与优秀段并存，整体平均 71.7 分',
                ['<span class="tag">n = 300</span>', '<span class="tag g">平均 71.7</span>']) + f'''
      <div class="sgrid">
        <div class="chartcard">
          <div class="ct"><b>成绩分段人数分布</b><span>纵轴：记录数（条） · 横轴：分数段（分）</span></div>
          <div class="chart">
            {grid}
            <div class="bars">{bars}</div>
          </div>
          <div class="xpad"></div>
        </div>
        <div class="sidecard">
          <div class="ct" style="margin-bottom:10px"><b>关键统计指标</b><span>SQL 聚合</span></div>
          <div class="stgrid">{shtml}</div>
          <div class="summary">
            <b>分布概览</b>
            <div class="srow"><span>及格（≥ 60 分）</span><span class="up">217 条 · 72.3%</span></div>
            <div class="srow"><span>不及格（&lt; 60 分）</span><span class="down">83 条 · 27.7%</span></div>
            <div class="srow"><span>优秀（≥ 90 分）</span><span class="up">52 条 · 17.3%</span></div>
            <div class="srow"><span>及格考生平均分</span><span><b>79.3 分</b></span></div>
          </div>
          <div class="insight"><b>观察：</b>60–89 分的中段最为集中（每段各 55 条），低分段 40–59 共 83 条，是平时成绩跟踪与预警的重点区间。</div>
        </div>
      </div>
      ''' + note('<b>数据来源：</b>SELECT COUNT(*), AVG(score), MAX(score), MIN(score), SUM(score≥60) FROM s_score —— 2026-12-16 实时查询结果。',
                 '<b>共 300 条 · 与数据库一致</b>')
    return page(css, body)


# ---------------------------------------------------------------- 班级人数
def fig_classes():
    data = [('软件一班', 9), ('计算机科学与技术一班', 8), ('软件二班', 8), ('数据科学与大数据技术一班', 8),
            ('数学一班', 7), ('计算机科学与技术二班', 7), ('网络工程一班', 7), ('人工智能一班', 7)]
    rows = ''
    for i, (nm, n) in enumerate(data):
        w = n / 10 * 100
        grad = 'linear-gradient(90deg,#2563EB,#38BDF8)' if n >= 9 else ('linear-gradient(90deg,#3B82F6,#60A5FA)' if n == 8 else 'linear-gradient(90deg,#60A5FA,#93C5FD)')
        rows += f'''<div class="crow">
            <div class="rk {'top' if i == 0 else ''}">{i + 1}</div>
            <div class="cn">{nm}</div>
            <div class="ctrack"><div class="cfill" style="width:{w}%;background:{grad}"></div></div>
            <div class="ccnt"><b>{n}</b><span>人</span></div></div>'''
    css = r'''
.card{border:1.5px solid #E2E8F0;border-radius:18px;padding:16px 20px 15px;background:#fff;box-shadow:0 9px 22px rgba(15,23,42,.055)}
.ch{display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.ch b{font-size:18px;font-weight:900;color:#0F172A}
.ch span{font-size:11.8px;font-weight:700;color:#64748B;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:999px;padding:2px 10px}
.chips{margin-left:auto;display:flex;gap:7px}
.chip{font-size:11.8px;font-weight:800;padding:4px 10px;border-radius:999px;white-space:nowrap}
.chip.b{color:#1D4ED8;background:#EFF6FF;border:1px solid #BFDBFE}
.chip.g{color:#047857;background:#ECFDF5;border:1px solid #A7F3D0}
.chip.v{color:#6D28D9;background:#F5F3FF;border:1px solid #DDD6FE}
.chip.a{color:#B45309;background:#FFFBEB;border:1px solid #FDE68A}
.gridhead{display:grid;grid-template-columns:38px 230px 1fr 66px;gap:12px;align-items:center;margin-bottom:2px}
.gh-rank{font-size:10.5px;font-weight:800;color:#94A3B8;text-align:center;letter-spacing:.6px}
.gh-name{font-size:10.5px;font-weight:800;color:#94A3B8;letter-spacing:.6px}
.scale{position:relative;height:22px}
.tick{position:absolute;top:0;transform:translateX(-50%);font-size:10.5px;font-weight:700;color:#94A3B8}
.tick::after{content:"";display:block;width:1.5px;height:5px;background:#CBD5E1;margin:1px auto 0}
.crow{display:grid;grid-template-columns:38px 230px 1fr 66px;gap:12px;align-items:center;height:46px;border-bottom:1px dashed #EEF2F7}
.crow:last-child{border-bottom:none}
.rk{width:26px;height:26px;border-radius:8px;background:#F1F5F9;color:#64748B;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;margin:0 auto}
.rk.top{background:linear-gradient(135deg,#2563EB,#60A5FA);color:#fff;box-shadow:0 4px 10px rgba(37,99,235,.28)}
.cn{font-size:15.5px;font-weight:800;color:#1E293B;white-space:nowrap}
.ctrack{position:relative;height:22px;background:#F1F5F9;border-radius:8px}
.ctrack::after{content:"";position:absolute;top:-7px;bottom:-7px;left:76%;border-left:1.6px dashed #F59E0B;opacity:.75}
.cfill{height:100%;border-radius:8px;position:relative;box-shadow:0 4px 10px rgba(37,99,235,.16)}
.cfill::after{content:"";position:absolute;inset:0;border-radius:8px;background:repeating-linear-gradient(115deg,transparent 0 8px,rgba(255,255,255,.16) 8px 13px)}
.ccnt{text-align:right;white-space:nowrap}
.ccnt b{font-size:21px;font-weight:900;color:#0F172A;letter-spacing:-.4px}
.ccnt span{font-size:11.5px;color:#64748B;font-weight:700;margin-left:2px}
.legend{display:flex;align-items:center;gap:16px;margin-top:12px;font-size:11.8px;color:#64748B}
.legend b{display:inline-flex;align-items:center;gap:5px;color:#475569}
.avgdash{display:inline-block;width:16px;border-top:2px dashed #F59E0B;vertical-align:middle;margin-right:3px}
.legend .r{margin-left:auto;color:#94A3B8}
'''
    ticks = ''.join(f'<span class="tick" style="left:{v / 10 * 100}%">{v}</span>' for v in [0, 2, 4, 6, 8, 10])
    body = head('ANALYTICS · 班级规模', '各班级学生人数分布（61 名真实学生）',
                '数据来自 s_clazz LEFT JOIN s_student 分组统计：8 个班级共 61 名学生，平均 7.6 人/班，分布均衡（7–9 人）',
                ['<span class="tag">8 个班级</span>', '<span class="tag g">61 名学生</span>']) + f'''
      <div class="card">
        <div class="ch"><b>班级人数排行</b><span>横轴：学生人数（人） · 按人数降序</span>
          <div class="chips"><span class="chip b">8 个班级</span><span class="chip g">61 名学生</span><span class="chip v">平均 7.6 人/班</span><span class="chip a">最多 9 人</span></div></div>
        <div class="gridhead"><div class="gh-rank">#</div><div class="gh-name">班级名称</div><div class="scale">{ticks}</div><div class="gh-rank">人数</div></div>
        {rows}
        <div class="legend"><span><b><i class="avgdash"></i>平均线 7.6 人</b></span><span>条形长度按 10 人刻度绘制</span><span class="r">数据来源：s_clazz · s_student（2026-12-16）</span></div>
      </div>
      ''' + note('<b>观察：</b>各班级规模差异不超过 2 人，无超大班；软件一班人数最多（9 人），其余三个 8 人班级与四个 7 人班级分布均匀，便于小班化教学组织。',
                 '<b>61 = 9 + 8×3 + 7×4</b>')
    return page(css, body)


# ---------------------------------------------------------------- 代码规模
def fig_codesize():
    grp = [
        ('REST API 业务层', 'api/* · 6 模块', 2419, 36.7, '#2563EB'),
        ('页面与旧业务', 'controller + service/Impl', 2072, 31.4, '#7C3AED'),
        ('公共与基础设施', 'common + util + config + interceptors', 1209, 18.3, '#0D9488'),
        ('数据模型与映射', 'domain + mapper 接口', 884, 13.4, '#D97706'),
        ('启动类', 'StudentmanagerApplication', 17, 0.3, '#94A3B8'),
    ]
    leg = ''.join(f'''<div class="glrow"><i style="background:{c}"></i><div><b>{nm}</b><span>{sub}</span></div><strong>{n:,}</strong><em>{pct}%</em></div>''' for nm, sub, n, pct, c in grp)
    pkgs = [('api/', 'REST 6 模块', 34, 2419), ('controller/', '页面控制器', 7, 1416), ('service/ + Impl', '页面业务', 14, 656),
            ('common/', '公共契约', 9, 502), ('util/', '通用工具', 8, 498), ('domain/', '实体类', 8, 454),
            ('mapper/', 'Mapper 接口', 13, 430), ('config/', '基础设施配置', 2, 124), ('interceptors/', '拦截器', 2, 85),
            ('Application', '启动类', 1, 17)]
    color_by = {'api/': '#2563EB', 'controller/': '#0891B2', 'service/ + Impl': '#7C3AED', 'common/': '#0D9488', 'util/': '#14B8A6',
                'domain/': '#D97706', 'mapper/': '#F59E0B', 'config/': '#475569', 'interceptors/': '#64748B', 'Application': '#94A3B8'}
    rows = ''
    mx = 2419
    for nm, sub, files, lines in pkgs:
        w = lines / mx * 100
        c = color_by[nm]
        rows += f'''<div class="prow"><div class="pn"><b class="mono">{nm}</b><span>{sub}</span></div><div class="pf">{files} 文件</div>
            <div class="ptr"><div class="pfi" style="width:{w:.1f}%;background:linear-gradient(90deg,{c},{c}99)"></div></div>
            <div class="pl">{lines:,}<small> 行</small></div></div>'''
    assets = [('Thymeleaf 模板', '4,690', '10 个页面'), ('Mapper XML', '1,050', '12 个映射'), ('测试 Java', '1,113', '4 类 · 36 用例'),
              ('脚本代码', '1,436', '7 个文件'), ('样式 CSS', '1,780', '2 个文件'), ('原生 JS', '643', '1 个运行时')]
    ahtml = ''.join(f'''<div class="as"><span>{t}</span><b>{n}</b><em>{d}</em></div>''' for t, n, d in assets)
    css = r'''
.grid{display:grid;grid-template-columns:.94fr 1.36fr;gap:13px;align-items:stretch}
.lc{border:1.5px solid #E2E8F0;border-radius:18px;padding:15px 17px 14px;background:linear-gradient(160deg,#fff,#F8FAFC);box-shadow:0 9px 22px rgba(15,23,42,.055);display:flex;flex-direction:column}
.ct{display:flex;align-items:center;gap:9px;margin-bottom:12px}
.ct b{font-size:16.5px;font-weight:900;color:#0F172A}
.ct span{font-size:11.4px;font-weight:700;color:#64748B;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:2px 9px}
.donut{position:relative;width:212px;height:212px;border-radius:50%;margin:4px auto 14px;
 background:conic-gradient(#2563EB 0 36.65%,#7C3AED 36.65% 68.04%,#0D9488 68.04% 86.36%,#D97706 86.36% 99.75%,#94A3B8 99.75% 100%);
 box-shadow:0 12px 26px rgba(37,99,235,.15)}
.donut::before{content:"";position:absolute;inset:29px;border-radius:50%;background:#fff;box-shadow:inset 0 2px 10px rgba(15,23,42,.08)}
.dc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:2}
.dc b{font-size:37px;font-weight:900;color:#0B1220;line-height:1;letter-spacing:-1.2px}
.dc span{font-size:12px;font-weight:800;color:#64748B;margin-top:3px}
.dc em{font-style:normal;font-size:11px;color:#94A3B8;font-weight:700;margin-top:1px}
.legend{display:flex;flex-direction:column;gap:6px}
.glrow{display:grid;grid-template-columns:10px 1fr auto 48px;gap:8px;align-items:center;padding:4px 2px;border-bottom:1px dashed #EEF2F7}
.glrow:last-child{border-bottom:none}
.glrow i{width:9px;height:9px;border-radius:3px}
.glrow b{display:block;font-size:12.8px;font-weight:800;color:#1E293B;line-height:1.3}
.glrow span{display:block;font-size:10.6px;color:#94A3B8;font-weight:600;line-height:1.3}
.glrow strong{font-size:14px;font-weight:900;color:#0F172A}
.glrow em{font-style:normal;font-size:11.5px;font-weight:800;color:#64748B;text-align:right}
.rc{border:1.5px solid #E2E8F0;border-radius:18px;padding:15px 17px 12px;background:#fff;box-shadow:0 9px 22px rgba(15,23,42,.055)}
.prow{display:grid;grid-template-columns:176px 58px 1fr 80px;gap:9px;align-items:center;height:37px;border-bottom:1px dashed #F1F5F9}
.prow:last-child{border-bottom:none}
.pn{display:flex;flex-direction:column;line-height:1.15}
.pn b{font-size:11.8px;font-weight:800;color:#1E293B}
.pn span{font-size:9.8px;color:#94A3B8;font-weight:600;margin-top:1px}
.pf{font-size:10.6px;color:#94A3B8;font-weight:700;text-align:right;white-space:nowrap}
.ptr{height:13px;background:#F1F5F9;border-radius:7px;overflow:hidden}
.pfi{height:100%;border-radius:7px}
.pl{text-align:right;font-size:14.5px;font-weight:900;color:#0F172A;letter-spacing:-.2px;white-space:nowrap}
.pl small{font-size:10.5px;color:#94A3B8;font-weight:700}
.assets{margin-top:13px;display:grid;grid-template-columns:repeat(6,1fr);gap:9px}
.as{border:1.5px solid #E2E8F0;border-radius:12px;padding:9px 11px;background:#F8FAFC}
.as span{display:block;font-size:11px;font-weight:800;color:#64748B}
.as b{display:block;font-size:21px;font-weight:900;color:#0F172A;line-height:1.2;margin-top:2px;letter-spacing:-.4px}
.as em{font-style:normal;font-size:10.6px;font-weight:700;color:#94A3B8}
'''
    body = head('CODEBASE · 代码资产', '代码资产规模分布（Java 6,601 行 · 98 文件）',
                '按职责分组统计 src/main/java 的代码行数：REST API 业务层占比最高（36.7%），公共基础、页面业务与数据模型三部分构成其余近三分之二',
                ['<span class="tag">98 Java 文件</span>', '<span class="tag v">6,601 行</span>']) + f'''
      <div class="grid">
        <div class="lc">
          <div class="ct"><b>Java 代码构成</b><span>按职责分组 · 行占比</span></div>
          <div class="donut"><div class="dc"><b>6,601</b><span>行 Java 代码</span><em>98 个文件</em></div></div>
          <div class="legend">{leg}</div>
        </div>
        <div class="rc">
          <div class="ct"><b>各包代码规模明细</b><span>文件数 · 代码行数</span></div>
          {rows}
        </div>
      </div>
      <div class="assets">{ahtml}</div>
      ''' + note('<b>统计口径：</b>Python 逐文件统计 UTF-8 文本行数（含注释与空行），范围 src/main/java；周边资产为模板、XML、测试、脚本、CSS、JS 文件行数。',
                 '<b>规模与目录职责图 2-2 ~ 2-5 对应</b>')
    return page(css, body)


if __name__ == '__main__':
    render_many([
        ('15-测试结果统计图.png', fig_tests()),
        ('16-成绩分布图.png', fig_scores()),
        ('17-班级人数分布图.png', fig_classes()),
        ('18-代码资产规模图.png', fig_codesize()),
    ])
