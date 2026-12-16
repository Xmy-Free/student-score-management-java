# -*- coding: utf-8 -*-
"""图 3-3 Redis 缓存流程 / 图 5-4 Redis 缓存实证终端"""
from fig_common import head, note, page, render_many
from figs_1 import icon


def fig_redis_flow():
    css = r'''
.keybar{border-radius:16px;padding:14px 20px;color:#fff;display:flex;align-items:center;gap:18px;
 background:radial-gradient(400px 150px at 8% 0%,rgba(37,99,235,.42),transparent 70%),linear-gradient(125deg,#0B1220,#111C33 58%,#1E1B4B);
 border:1px solid rgba(147,197,253,.2);box-shadow:0 10px 24px rgba(15,23,42,.18)}
.kb-l{flex:none}
.kb-l small{display:block;font-size:11px;letter-spacing:1.8px;color:#93C5FD;font-weight:800}
.kb-l b{display:block;font-size:16px;font-weight:900;margin-top:2px;white-space:nowrap}
.kkey{font-family:"Cascadia Code","Consolas",monospace;font-size:23px;font-weight:700;white-space:nowrap;letter-spacing:-.2px}
.kseg{padding:4px 8px;border-radius:8px}
.kseg.p{background:rgba(37,99,235,.32);color:#93C5FD;border:1px solid rgba(96,165,250,.45)}
.kseg.n{background:rgba(124,58,237,.32);color:#DDD6FE;border:1px solid rgba(196,181,253,.45)}
.kseg.i{background:rgba(217,119,6,.3);color:#FDE68A;border:1px solid rgba(253,230,138,.45)}
.kseg.s{color:#64748B}
.kb-leg{margin-left:auto;display:flex;flex-direction:column;gap:4px;flex:none}
.kb-leg span{font-size:11.5px;color:#CBD5E1;display:flex;align-items:center;gap:6px;white-space:nowrap}
.kb-leg i{width:8px;height:8px;border-radius:2px;display:inline-block}
.flowgrid{display:grid;grid-template-columns:1.32fr 1fr;gap:13px;margin-top:13px;align-items:stretch}
.rcard{border:1.5px solid #BFDBFE;border-radius:16px;padding:14px 16px 13px;background:linear-gradient(160deg,#F8FBFF,#fff 55%);box-shadow:0 8px 20px rgba(15,23,42,.05)}
.rhead{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.rbadge{font-size:11px;font-weight:800;letter-spacing:1.4px;color:#1D4ED8;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:6px;padding:2px 7px}
.rtitle{font-size:17.5px;font-weight:900;color:#0F172A}
.rapi{margin-left:auto;font-family:"Cascadia Code","Consolas",monospace;font-size:11.8px;font-weight:700;color:#1E40AF;background:#DBEAFE;border-radius:6px;padding:3px 8px;white-space:nowrap}
.rflow{display:flex;flex-direction:column;gap:0}
.step{border:1.5px solid #DBEAFE;border-radius:11px;padding:8px 11px;background:#fff;display:flex;gap:9px;align-items:flex-start}
.step .n{width:22px;height:22px;border-radius:7px;background:linear-gradient(135deg,#2563EB,#60A5FA);color:#fff;font-size:11.5px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;margin-top:1px}
.step b{display:block;font-size:13.8px;font-weight:800;color:#1E293B;line-height:1.35}
.step span{display:block;font-size:12.2px;color:#64748B;line-height:1.45;margin-top:1px}
.step code,.note-in code{font-family:"Cascadia Code","Consolas",monospace;font-size:11.4px;font-weight:600;color:#1D4ED8;background:#EFF6FF;border:1px solid #DBEAFE;border-radius:4px;padding:0 4px}
.down{height:20px;display:flex;align-items:center;justify-content:center;position:relative}
.down::before{content:"";width:2px;height:100%;background:#93C5FD}
.down::after{content:"";position:absolute;bottom:-1px;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid #3B82F6}
.branch{display:grid;grid-template-columns:1fr 1fr;gap:10px;position:relative}
.bcol{display:flex;flex-direction:column;gap:0}
.blabel{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;margin-bottom:6px;letter-spacing:.3px}
.blabel.hit{color:#047857}.blabel.miss{color:#B45309}
.blabel .dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.step.hit{border-color:#A7F3D0;background:linear-gradient(160deg,#ECFDF5,#fff)}
.step.hit .n{background:linear-gradient(135deg,#059669,#34D399)}
.step.miss{border-color:#FDE68A;background:linear-gradient(160deg,#FFFBEB,#fff)}
.step.miss .n{background:linear-gradient(135deg,#D97706,#FBBF24)}
.rside{display:flex;flex-direction:column;gap:11px}
.wcard{border:1.5px solid #DDD6FE;border-radius:15px;padding:12px 14px 11px;background:linear-gradient(160deg,#F5F3FF,#fff 60%);box-shadow:0 7px 18px rgba(15,23,42,.045);flex:1}
.wcard.amber{border-color:#FDE68A;background:linear-gradient(160deg,#FFFBEB,#fff 60%)}
.whead{display:flex;align-items:center;gap:7px;margin-bottom:6px}
.wtag{font-size:10.5px;font-weight:800;letter-spacing:1.3px;color:#6D28D9;background:#EDE9FE;border:1px solid #DDD6FE;border-radius:6px;padding:2px 6px}
.amber .wtag{color:#B45309;background:#FEF3C7;border-color:#FDE68A}
.wtitle{font-size:15.5px;font-weight:900;color:#1E293B}
.wsteps{display:flex;flex-direction:column;gap:4px}
.ws{display:flex;gap:7px;align-items:flex-start;font-size:12.5px;color:#475569;line-height:1.48}
.ws i{font-style:normal;color:#7C3AED;font-weight:900;flex:none}
.amber .ws i{color:#D97706}
.ws code{font-family:"Cascadia Code","Consolas",monospace;font-size:11.2px;font-weight:600;color:#6D28D9;background:#F5F3FF;border:1px solid #DDD6FE;border-radius:4px;padding:0 4px}
.amber .ws code{color:#B45309;background:#FFFBEB;border-color:#FDE68A}
.wfoot{margin-top:7px;padding-top:6px;border-top:1px dashed #DDD6FE;font-size:11.6px;color:#6D28D9;font-weight:700;line-height:1.45}
.amber .wfoot{border-color:#FDE68A;color:#B45309}
.envs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.env{border:1.5px solid #E2E8F0;border-radius:12px;padding:9px 12px;background:#F8FAFC}
.env .et{font-size:11px;font-weight:800;letter-spacing:1px;color:#64748B;text-transform:uppercase;display:flex;align-items:center;gap:5px}
.env .et i{width:7px;height:7px;border-radius:50%;display:inline-block}
.env b{display:block;font-size:13.6px;font-weight:800;color:#1E293B;margin-top:3px;line-height:1.35}
.env span{display:block;font-size:11.8px;color:#64748B;line-height:1.42;margin-top:2px}
.paramrow{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
.prm{font-size:11.8px;font-weight:700;color:#475569;background:#fff;border:1.5px solid #E2E8F0;border-radius:999px;padding:3px 10px;display:flex;align-items:center;gap:5px}
.prm b{color:#1D4ED8;font-weight:800}
.prm i{width:7px;height:7px;border-radius:2px;background:#2563EB;display:inline-block}
'''
    body = head('CACHE · Redis 缓存设计', '课程详情缓存流程：读取、失效与故障降级',
                '选读多写少的课程详情接口 GET /api/courses/{id} 做缓存：10 分钟过期、修改/删除精准失效、Redis 故障自动降级查库',
                ['<span class="tag">Spring Cache</span>', '<span class="tag v">Redis · TTL 600s</span>']) + f'''
      <div class="keybar">
        <div class="kb-l"><small>KEY DESIGN · 缓存键结构</small><b>统一业务前缀 + 缓存名 + 业务主键</b></div>
        <div class="kkey mono"><span class="kseg p">sm:cache:</span><span class="kseg n">courseDetail</span><span class="kseg s">::</span><span class="kseg i">{{id}}</span></div>
        <div class="kb-leg"><span><i style="background:#60A5FA"></i>业务前缀，可按 sm:cache:* 批量清理</span>
          <span><i style="background:#A78BFA"></i>@Cacheable 的 cacheNames</span><span><i style="background:#FBBF24"></i>课程主键（方法参数 #id）</span></div>
      </div>
      <div class="flowgrid">
        <div class="rcard">
          <div class="rhead"><span class="rbadge">READ</span><div class="rtitle">读路径：缓存命中直接返回，未命中回源并回填</div><span class="rapi">GET /api/courses/{{id}}</span></div>
          <div class="rflow">
            <div class="step"><span class="n">1</span><div><b>请求进入 CourseApiController.detail(id)</b><span>@RequireRole(1, 2, 3) 放行 → 调用 CourseApiService.detail(id)，统一包装 ApiResponse.success</span></div></div>
            <div class="down"></div>
            <div class="step"><span class="n">2</span><div><b>AOP 缓存代理拦截 @Cacheable(cacheNames = "courseDetail", key = "#id")</b><span>按 computePrefixWith 拼接为 <code>sm:cache:courseDetail::{{id}}</code>，键用 StringRedisSerializer，值用 GenericJackson2JsonRedisSerializer</span></div></div>
            <div class="down"></div>
            <div class="step"><span class="n">3</span><div><b>查询 Redis：GET sm:cache:courseDetail::{{id}}</b><span>TTL 剩余时间与缓存值由 Redis 统一管理，不缓存 null（disableCachingNullValues）</span></div></div>
            <div class="down"></div>
            <div class="branch">
              <div class="bcol"><div class="blabel hit"><span class="dot"></span>命中 HIT</div>
                <div class="step hit"><span class="n">4a</span><div><b>反序列化为 CourseVO 直接返回</b><span>响应已包含 teacherName 等关联字段，全程不访问 MySQL</span></div></div></div>
              <div class="bcol"><div class="blabel miss"><span class="dot"></span>未命中 MISS</div>
                <div class="step miss"><span class="n">4b</span><div><b>回源 MySQL → 回填 → 返回</b><span>selectById 关联查询（s_course JOIN s_teacher）→ 结果写入 Redis，TTL 10 分钟 → 返回 CourseVO</span></div></div></div>
            </div>
          </div>
        </div>
        <div class="rside">
          <div class="wcard">
            <div class="whead"><span class="wtag">WRITE</span><div class="wtitle">写路径：修改 / 删除精准失效</div><span class="rapi" style="color:#6D28D9;background:#F5F3FF">PUT · DELETE</span></div>
            <div class="wsteps">
              <div class="ws"><i>①</i><span>更新或删除 MySQL 中的课程数据（delete 使用 <code>@Transactional</code> 级联清理成绩与选课）</span></div>
              <div class="ws"><i>②</i><span>方法成功返回后，<code>@CacheEvict(cacheNames = "courseDetail", key = "#id")</code> 删除对应缓存 key</span></div>
              <div class="ws"><i>③</i><span>下一次 GET 未命中缓存 → 回源数据库 → 写入新值；其他课程缓存不受影响</span></div>
            </div>
            <div class="wfoot">保证“改完再查必是新数据”：精准清除单个 key，而非清空整个缓存。</div>
          </div>
          <div class="wcard amber">
            <div class="whead"><span class="wtag">DEGRADE</span><div class="wtitle">故障降级：缓存不可用不影响业务</div></div>
            <div class="wsteps">
              <div class="ws"><i>①</i><span>Redis 连接失败或超时（配置 <code>timeout: 3s</code>）时，Spring 将缓存异常交给 CacheErrorHandler</span></div>
              <div class="ws"><i>②</i><span>RedisCacheConfig 实现 CachingConfigurer，对 get / put / evict / clear 异常记录 WARN 并放行</span></div>
              <div class="ws"><i>③</i><span>请求自动落到 MySQL 查询，接口仍返回 200，业务不中断</span></div>
            </div>
            <div class="wfoot">日志关键字：[缓存降级] 读取 / 写入 / 清理缓存失败，直接访问数据库。</div>
          </div>
        </div>
      </div>
      <div class="envs">
        <div class="env"><div class="et"><i style="background:#2563EB"></i>LOCAL · 本地开发</div><b>Memurai 7.2（Redis 兼容）</b><span>127.0.0.1:6379 · 无密码直连，application.yml 中 spring.cache.type=redis</span></div>
        <div class="env"><div class="et"><i style="background:#0D9488"></i>TEST · 自动化测试</div><b>application-test.yml → Caffeine</b><span>maximumSize=1000 · expireAfterWrite=600s，无 Redis 的机器也能 mvn test</span></div>
        <div class="env"><div class="et"><i style="background:#D97706"></i>PROD · 生产建议</div><b>独立 Redis 实例 / 集群</b><span>启用密码（REDIS_PASSWORD 环境变量注入）、TLS 与内网访问，与本地差异只在连接配置</span></div>
      </div>
      <div class="paramrow">
        <span class="prm"><i></i><b>TTL</b> 10 分钟（600s）</span>
        <span class="prm"><i style="background:#7C3AED"></i><b>Value</b> GenericJackson2JsonRedisSerializer（JSON 含 @class 类型）</span>
        <span class="prm"><i style="background:#0D9488"></i><b>Key</b> StringRedisSerializer</span>
        <span class="prm"><i style="background:#D97706"></i><b>null</b> disableCachingNullValues 禁止缓存</span>
        <span class="prm"><i style="background:#475569"></i><b>入口</b> @Cacheable · @CacheEvict</span>
      </div>
      ''' + note('<b>选型理由：</b>课程详情读多写少，且包含 teacherName 关联字段，适合缓存；key 用业务前缀 + 缓存名 + 主键，便于排查与按模块批量清理。',
                 '<b>实测见 图 5-4</b>')
    return page(css, body)


def fig_redis_terminal():
    css = r'''
.tgrid{display:grid;grid-template-columns:1.42fr 1fr;gap:13px;align-items:stretch}
.term{border-radius:17px;overflow:hidden;background:linear-gradient(170deg,#0B1220,#0E1729 58%,#121A2E);box-shadow:0 14px 32px rgba(15,23,42,.28);border:1px solid rgba(148,163,184,.2)}
.tbar{height:40px;display:flex;align-items:center;gap:7px;padding:0 14px;background:rgba(255,255,255,.045);border-bottom:1px solid rgba(255,255,255,.08)}
.tdot{width:11px;height:11px;border-radius:50%}
.tbar span{margin-left:8px;font-size:12px;color:#94A3B8;font-weight:600;font-family:"Cascadia Code","Consolas",monospace}
.tbody{padding:13px 16px 14px;font-family:"Cascadia Code","Consolas","Noto Sans SC",monospace;font-size:12.5px;line-height:1.68;color:#E2E8F0}
.tl{white-space:pre-wrap;word-break:break-word}
.tl .pr{color:#38BDF8;font-weight:700}
.tl .cmd{color:#F8FAFC;font-weight:700}
.tl .ok{color:#34D399;font-weight:700}
.tl .key{color:#FDE68A}
.tl .val{color:#C4B5FD}
.tl .dim{color:#64748B}
.tl .warn{color:#FBBF24}
.tl .tag{color:#F472B6}
.tsep{height:1px;background:rgba(255,255,255,.09);margin:8px 0}
.right{display:flex;flex-direction:column;gap:10px}
.ins{border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 13px;background:linear-gradient(155deg,#fff,#F8FAFC);box-shadow:0 6px 15px rgba(15,23,42,.045);flex:1}
.inh{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.ii{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none;color:#fff}
.int{font-size:14.5px;font-weight:900;color:#0F172A}
.inv{font-size:21px;font-weight:900;color:#1D4ED8;letter-spacing:-.3px;line-height:1.25}
.inv small{font-size:12px;color:#64748B;font-weight:700;letter-spacing:0;margin-left:4px}
.ind{font-size:12.3px;color:#64748B;line-height:1.5;margin-top:3px}
.ind code{font-family:"Cascadia Code","Consolas",monospace;font-size:11.3px;color:#1D4ED8;background:#EFF6FF;border:1px solid #DBEAFE;border-radius:4px;padding:0 4px}
'''
    OB, CB = '{', '}'
    body = head('EVIDENCE · 缓存实证', '课程详情缓存实测：键 / TTL / 精准失效 / 回填',
                '本地真实运行环境（8081 端口 + Memurai 7.2）实时采集：管理员 GET 课程 2 触发缓存，Redis 中可直接观察键、TTL 与 JSON 值；修改后键立即被清除',
                ['<span class="tag g">实测 · 非构造</span>', '<span class="tag">courseId = 2</span>']) + f"""
      <div class="tgrid">
        <div class="term">
          <div class="tbar"><span class="tdot" style="background:#F87171"></span><span class="tdot" style="background:#FBBF24"></span><span class="tdot" style="background:#34D399"></span>
            <span>Memurai 7.2（Redis 兼容）· 127.0.0.1:6379 · 学生成绩管理系统 8081</span></div>
          <div class="tbody">
            <div class="tl"><span class="pr">$</span> <span class="cmd">curl -s -b JSESSIONID=$SID http://localhost:8081/api/courses/2</span>   <span class="dim"># 管理员已登录</span></div>
            <div class="tl"><span class="val">{OB}"code":200,"message":"success","data":{OB}"id":2,"name":"大学数学","teacherId":10,</span></div>
            <div class="tl"><span class="val"> "teacherName":"李四老师","courseDate":"周一上午10点","selectedNum":25,"maxNum":50,</span></div>
            <div class="tl"><span class="val"> "info":"高等数学基础课程，培养数学思维。"{CB},{CB}"timestamp":"2026-12-16T13:31:18+08:00"{CB}</span></div>
            <div class="tsep"></div>
            <div class="tl"><span class="pr">127.0.0.1:6379&gt;</span> <span class="cmd">KEYS sm:cache:*</span></div>
            <div class="tl"><span class="dim">1)</span> <span class="key">"sm:cache:courseDetail::2"</span></div>
            <div class="tl"><span class="pr">127.0.0.1:6379&gt;</span> <span class="cmd">TTL sm:cache:courseDetail::2</span></div>
            <div class="tl"><span class="ok">(integer) 600</span>   <span class="dim"># 10 分钟过期，与 entryTtl(Duration.ofMinutes(10)) 一致</span></div>
            <div class="tl"><span class="pr">127.0.0.1:6379&gt;</span> <span class="cmd">GET sm:cache:courseDetail::2</span></div>
            <div class="tl"><span class="val">"{OB}\\"@class\\":\\"com.wdd.studentmanager.api.course.vo.CourseVO\\",\\"id\\":2,"</span></div>
            <div class="tl"><span class="val"> \\"name\\":\\"大学数学\\",\\"teacherId\\":10,\\"teacherName\\":\\"李四老师\\","</span></div>
            <div class="tl"><span class="val"> \\"courseDate\\":\\"周一上午10点\\",\\"selectedNum\\":25,\\"maxNum\\":50,</span></div>
            <div class="tl"><span class="val"> \\"info\\":\\"高等数学基础课程，培养数学思维。\\"{CB}"</span></div>
            <div class="tsep"></div>
            <div class="tl"><span class="dim"># 修改课程（管理员 PUT，载荷保持原值，仅演示 @CacheEvict 精准失效）</span></div>
            <div class="tl"><span class="pr">$</span> <span class="cmd">curl -s -X PUT -b JSESSIONID=$SID -H 'Content-Type: application/json' \\</span></div>
            <div class="tl"><span class="cmd">      -d '{OB}"name":"大学数学","teacherId":10,"courseDate":"周一上午10点","maxNum":50,"info":"..."{CB}' \\</span></div>
            <div class="tl"><span class="cmd">      http://localhost:8081/api/courses/2</span>   →   <span class="ok">HTTP 200 · {OB}"code":200,...{CB}</span></div>
            <div class="tl"><span class="pr">127.0.0.1:6379&gt;</span> <span class="cmd">EXISTS sm:cache:courseDetail::2</span></div>
            <div class="tl"><span class="warn">(integer) 0</span>   <span class="dim"># 方法成功后 @CacheEvict 精准删除对应 key</span></div>
            <div class="tl"><span class="pr">$</span> <span class="cmd">curl -s -b JSESSIONID=$SID http://localhost:8081/api/courses/2</span>   →   <span class="ok">HTTP 200 最新数据</span></div>
            <div class="tl"><span class="pr">127.0.0.1:6379&gt;</span> <span class="cmd">TTL sm:cache:courseDetail::2</span></div>
            <div class="tl"><span class="ok">(integer) 600</span>   <span class="dim"># 回源 MySQL 后重新写入缓存，TTL 重置</span></div>
          </div>
        </div>
        <div class="right">
          <div class="ins">
            <div class="inh"><div class="ii" style="background:linear-gradient(135deg,#2563EB,#60A5FA)">{icon('key', 16, '#fff')}</div><div class="int">实际生成的缓存键</div></div>
            <div class="inv mono" style="font-size:16px">sm:cache:courseDetail::2</div>
            <div class="ind"><code>sm:cache:</code> 统一前缀 → <code>courseDetail</code> 缓存名 → <code>::</code> 分隔 → <code>2</code> 课程主键；可执行 <code>KEYS sm:cache:*</code> 按业务排查。</div>
          </div>
          <div class="ins">
            <div class="inh"><div class="ii" style="background:linear-gradient(135deg,#0D9488,#34D399)">{icon('check', 16, '#fff')}</div><div class="int">缓存值内容</div></div>
            <div class="ind" style="margin-top:0">GenericJackson2JsonRedisSerializer 写入的 JSON 带 <code>@class</code> 类型信息，读取时可直接还原为 <code>CourseVO</code>，其中包含关联字段 <b>teacherName = 李四老师</b>、已选人数 25 / 容量 50。</div>
          </div>
          <div class="ins">
            <div class="inh"><div class="ii" style="background:linear-gradient(135deg,#D97706,#FBBF24)">{icon('refresh', 16, '#fff')}</div><div class="int">失效与回填闭环</div></div>
            <div class="ind" style="margin-top:0">修改成功后键立即消失（<code>EXISTS = 0</code>），下一次查询重新回源 MySQL 并以新值回填，TTL 重置为 600 秒——满足“改了数据后再查必须返回新值”。</div>
          </div>
          <div class="ins" style="background:linear-gradient(140deg,#0B1220,#1E1B4B);border-color:#1E293B">
            <div class="inh"><div class="ii" style="background:rgba(255,255,255,.12)">{icon('shield', 16, '#93C5FD')}</div><div class="int" style="color:#fff">降级容错</div></div>
            <div class="ind" style="color:#CBD5E1;margin-top:0">Redis 不可用时 CacheErrorHandler 只记录 <code style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.15);color:#FDE68A">[缓存降级]</code> 告警并放行，请求自动查库，业务不中断。</div>
          </div>
        </div>
      </div>
      """ + note('<b>说明：</b>以上输出为 2026-12-16 本机实测记录；PUT 使用与原记录相同的字段值，仅用于演示缓存失效，不改变业务数据。',
                 '<b>复现：执行 sql.sql → 启动系统 → 依次执行上述命令</b>')
    return page(css, body)


if __name__ == '__main__':
    render_many([
        ('13-Redis缓存流程图.png', fig_redis_flow()),
        ('14-Redis缓存实证终端.png', fig_redis_terminal()),
    ])
