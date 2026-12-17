// 生成 .impeccable/design.json 侧车（与 DESIGN.md frontmatter 对应）：node scripts/redesign/build-design-sidecar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const colors = {
  'brand-600': ['primary', 'Ink Indigo', '#533AFD'],
  'brand-700': ['primary', 'Ink Indigo Hover', '#4434D4'],
  'brand-800': ['primary', 'Ink Indigo Press', '#372BAE'],
  'brand-100': ['primary', 'Indigo Tint', '#E9E5FF'],
  'brand-50': ['primary', 'Indigo Mist', '#F3F1FF'],
  'brand-on-dark': ['primary', 'Indigo on Dark', '#A5B4FF'],
  'ink-900': ['neutral', 'Night Navy', '#0A1C2E'],
  'ink-800': ['neutral', 'Registrar Ink', '#0D253D'],
  'ink-700': ['neutral', 'Lifted Navy', '#172B45'],
  'ink-600': ['neutral', 'Secondary Ink', '#273951'],
  'ink-500': ['neutral', 'Muted Ink', '#5A6A80'],
  'ink-400': ['neutral', 'Quiet Ink', '#64748D'],
  canvas: ['neutral', 'Mist Paper', '#F6F9FC'],
  surface: ['neutral', 'White Surface', '#FFFFFF'],
  'surface-sunken': ['neutral', 'Sunken', '#EEF3F8'],
  'surface-muted': ['neutral', 'Muted Surface', '#F8FAFC'],
  line: ['neutral', 'Hairline', '#E3E8EE'],
  'line-strong': ['neutral', 'Hairline Strong', '#C9D4E1'],
  'line-soft': ['neutral', 'Hairline Soft', '#EDF1F6'],
  'sidebar-text': ['neutral', 'Sidebar Text', '#E8EEF6'],
  'sidebar-item': ['neutral', 'Sidebar Item', '#B9C8DA'],
  'sidebar-muted': ['neutral', 'Sidebar Muted', '#8FA3BC'],
  'sidebar-line': ['neutral', 'Sidebar Hairline', 'rgba(255,255,255,0.09)'],
  'success-600': ['tertiary', 'Pass Green', '#0B7A54'],
  'success-50': ['tertiary', 'Pass Green Tint', '#E6F6EF'],
  'warning-600': ['tertiary', 'Attention Amber', '#A85A06'],
  'warning-50': ['tertiary', 'Attention Amber Tint', '#FFF4E5'],
  'danger-600': ['tertiary', 'Fail Red', '#C62A2F'],
  'danger-700': ['tertiary', 'Fail Red Press', '#A62026'],
  'danger-50': ['tertiary', 'Fail Red Tint', '#FDECEC'],
  'danger-line': ['tertiary', 'Fail Red Line', '#F1C4C4'],
  'success-on-dark': ['tertiary', 'Success on Dark', '#7EE0B5'],
  'danger-on-dark': ['tertiary', 'Danger on Dark', '#FFB4B4'],
  overlay: ['neutral', 'Overlay Scrim', 'rgba(10,28,46,0.48)'],
  'chart-1': ['primary', 'Chart Indigo', '#533AFD'],
  'chart-2': ['tertiary', 'Chart Teal', '#12A594'],
  'chart-3': ['tertiary', 'Chart Amber', '#F2A93B'],
  'chart-4': ['neutral', 'Chart Slate', '#8C9BB0']
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
function mix(rgb, target, t) {
  return '#' + rgb.map((v, i) => Math.round(v + (target[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function ramp(hex) {
  if (!hex.startsWith('#')) return [];
  const rgb = hexToRgb(hex);
  // 8 steps: dark (~15% L) → light (~95% L) by mixing toward black / white
  const stops = [];
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    if (t < 0.5) stops.push(mix(rgb, [8, 18, 30], (0.5 - t) * 1.3));
    else stops.push(mix(rgb, [255, 255, 255], (t - 0.5) * 1.65));
  }
  return stops;
}

const colorMeta = {};
for (const [name, [role, displayName, hex]] of Object.entries(colors)) {
  colorMeta[name] = { role, displayName, canonical: hex, tonalRamp: ramp(hex) };
}

const typographyMeta = {
  display: { displayName: 'Display', purpose: '登录页左幅大标题，clamp(32px–46px)。' },
  'title-xl': { displayName: 'Title XL', purpose: '登录卡标题与工作台大数字。' },
  'heading-1': { displayName: 'Heading 1', purpose: '页面主标题。' },
  'heading-3': { displayName: 'Heading 3', purpose: '个人页姓名、摘录卡数字、头像首字。' },
  subheading: { displayName: 'Subheading', purpose: '抽屉标题。' },
  'modal-title': { displayName: 'Modal Title', purpose: '模态标题。' },
  'heading-2': { displayName: 'Heading 2', purpose: '面板标题。' },
  kpi: { displayName: 'KPI', purpose: '指标数字。' },
  brand: { displayName: 'Brand', purpose: '品牌名称。' },
  'body-lg': { displayName: 'Body LG', purpose: '登录页说明文字。' },
  body: { displayName: 'Body', purpose: '正文与表格正文。' },
  small: { displayName: 'Small', purpose: '按钮、表单标签与次要信息。' },
  label: { displayName: 'Label', purpose: '徽章、分组标题、表头。' },
  'table-head': { displayName: 'Table Head', purpose: '表头与等宽标识。' },
  mono: { displayName: 'Mono', purpose: '学号、工号、编号与验证码。' }
};

const components = [
  {
    name: 'Primary Button', kind: 'button', refersTo: 'button-primary',
    description: '每屏唯一主操作，靛蓝实心，无投影无渐变。',
    html: '<button class="ds-btn ds-btn--primary" type="button">新增学生</button>',
    css: '.ds-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 16px;border-radius:8px;border:1px solid transparent;font:500 13.5px/1 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;cursor:pointer;transition:background .14s cubic-bezier(.2,.7,.2,1)}.ds-btn--primary{background:#533AFD;color:#fff}.ds-btn--primary:hover{background:#4434D4}.ds-btn--primary:active{background:#372BAE}.ds-btn--primary:focus-visible{outline:2px solid #533AFD;outline-offset:2px}'
  },
  {
    name: 'Secondary Button', kind: 'button', refersTo: 'button-secondary',
    description: '白底发丝线描边，承载低权重动作。',
    html: '<button class="ds-btn2" type="button">导出</button>',
    css: '.ds-btn2{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:8px;border:1px solid #E3E8EE;background:#FFFFFF;color:#0D253D;font:500 13.5px/1 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;cursor:pointer;transition:background .14s,border-color .14s}.ds-btn2:hover{background:#F8FAFC;border-color:#C9D4E1}.ds-btn2:focus-visible{outline:2px solid #533AFD;outline-offset:2px}'
  },
  {
    name: 'Input', kind: 'input', refersTo: 'input',
    description: '38px 高、白底发丝线、聚焦靛蓝描边与外环。',
    html: '<label class="ds-field"><span class="ds-label">学生姓名</span><input class="ds-input" type="text" placeholder="请输入学生姓名"></label>',
    css: '.ds-field{display:flex;flex-direction:column;gap:6px}.ds-label{font:500 12.5px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;color:#273951}.ds-input{width:100%;height:38px;padding:0 12px;border:1px solid #E3E8EE;border-radius:8px;background:#FFFFFF;color:#0D253D;font:400 14px/1.4 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif}.ds-input::placeholder{color:#64748D}.ds-input:hover{border-color:#C9D4E1}.ds-input:focus{outline:none;border-color:#533AFD;box-shadow:0 0 0 3px rgba(83,58,253,.18)}'
  },
  {
    name: 'Panel', kind: 'card', refersTo: 'panel',
    description: '白面 + 1px 发丝线 + 12px 圆角，面板内不再嵌套卡片。',
    html: '<section class="ds-panel"><h3 class="ds-panel-title">成绩概览</h3><p class="ds-panel-desc">全部成绩记录聚合</p><div class="ds-panel-row"><span>平均分</span><strong>76.4</strong></div></section>',
    css: '.ds-panel{padding:20px 22px;background:#FFFFFF;border:1px solid #E3E8EE;border-radius:12px;box-shadow:0 1px 2px rgba(13,37,61,.04)}.ds-panel-title{margin:0;font:600 16px/1.4 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;color:#0D253D}.ds-panel-desc{margin:2px 0 12px;font:400 12.5px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;color:#5A6A80}.ds-panel-row{display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid #EDF1F6;font:400 13px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;color:#5A6A80}.ds-panel-row strong{font-weight:600;color:#0D253D;font-variant-numeric:tabular-nums}'
  },
  {
    name: 'Active Nav Item', kind: 'nav', refersTo: 'nav-item-active',
    description: '深蓝侧栏中的当前项：整块 #172B45 底 + 白字 + 浅靛图标，无侧边色条。',
    html: '<div class="ds-nav"><a class="ds-nav-item" href="#">工作台</a><a class="ds-nav-item ds-nav-item--active" href="#" aria-current="page">学生管理</a></div>',
    css: '.ds-nav{display:flex;flex-direction:column;gap:2px;width:200px;padding:8px;background:#0A1C2E;border-radius:12px}.ds-nav-item{display:flex;align-items:center;height:40px;padding:0 12px;border-radius:8px;color:#B9C8DA;text-decoration:none;font:400 14px/1 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif}.ds-nav-item:hover{background:rgba(255,255,255,.06);color:#fff}.ds-nav-item--active{background:#172B45;color:#fff;font-weight:500}.ds-nav-item:focus-visible{outline:2px solid #A5B4FF;outline-offset:2px}'
  },
  {
    name: 'Status Badge', kind: 'chip', refersTo: 'badge',
    description: '胶囊浅底深字，颜色必须与文字成对。',
    html: '<div class="ds-badges"><span class="ds-badge ds-badge--brand">优秀</span><span class="ds-badge ds-badge--success">合格</span><span class="ds-badge ds-badge--danger">不及格</span></div>',
    css: '.ds-badges{display:flex;gap:8px;flex-wrap:wrap}.ds-badge{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;font:500 12px/1 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif}.ds-badge--brand{background:#E9E5FF;color:#4434D4}.ds-badge--success{background:#E6F6EF;color:#0B7A54}.ds-badge--danger{background:#FDECEC;color:#C62A2F}'
  },
  {
    name: 'Table Header Cell', kind: 'custom', refersTo: 'table-head',
    description: '44px 高、表头微灰底、发丝线分隔，数字列右对齐等宽。',
    html: '<table class="ds-table"><thead><tr><th>学号</th><th>姓名</th><th class="ds-num">成绩</th></tr></thead><tbody><tr><td class="ds-mono">SN20241001</td><td>李思远</td><td class="ds-num ds-strong">86.5</td></tr></tbody></table>',
    css: '.ds-table{width:100%;max-width:420px;border-collapse:separate;border-spacing:0;font:400 13.5px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;color:#273951}.ds-table th{height:44px;padding:0 14px;text-align:left;background:#F8FAFC;border-bottom:1px solid #E3E8EE;color:#273951;font-size:12.5px;font-weight:600}.ds-table td{height:52px;padding:0 14px;border-bottom:1px solid #EDF1F6}.ds-table tr:last-child td{border-bottom:0}.ds-num{text-align:right;font-variant-numeric:tabular-nums}.ds-strong{font-weight:600;color:#0D253D}.ds-mono{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;color:#273951}'
  },
  {
    name: 'Toast', kind: 'custom', refersTo: 'badge',
    description: '右上角深墨底白字，成功 / 失败带图标，4 秒自动消失。',
    html: '<div class="ds-toast"><span class="ds-toast-icon">✓</span><span>添加成功</span></div>',
    css: '.ds-toast{display:inline-flex;align-items:center;gap:8px;max-width:320px;padding:10px 14px;border-radius:12px;background:#0D253D;color:#fff;font:400 13px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif;box-shadow:0 12px 32px -8px rgba(10,28,46,.18),0 2px 6px rgba(10,28,46,.06)}.ds-toast-icon{color:#7EE0B5;font-weight:600}'
  },
  {
    name: 'Login Ledger Card', kind: 'card', refersTo: 'panel',
    description: '登录左幅的成绩单摘录卡：真实课程平均分与等级，承担展示产品职责。',
    html: '<div class="ds-ledger"><div class="ds-ledger-head"><span>2026 春季学期 · 成绩概览</span><span class="ds-ledger-term">全部课程</span></div><div class="ds-ledger-row"><span>数据结构</span><span class="ds-track"><span class="ds-fill" style="width:82%"></span></span><strong>82.0</strong><span class="ds-tag">合格</span></div></div>',
    css: '.ds-ledger{width:360px;padding:16px 18px;background:#0A1C2E;border:1px solid rgba(255,255,255,.12);border-radius:16px;color:#E8EEF6;font:400 12.5px/1.5 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei UI",sans-serif}.ds-ledger-head{display:flex;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.1);font-size:13.5px;font-weight:500}.ds-ledger-term{color:#8FA3BC;font-size:12px}.ds-ledger-row{display:grid;grid-template-columns:78px 1fr 36px 44px;align-items:center;gap:8px;padding-top:12px}.ds-track{height:5px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}.ds-fill{display:block;height:100%;border-radius:999px;background:#A5B4FF}.ds-ledger-row strong{text-align:right;color:#fff;font-variant-numeric:tabular-nums}.ds-tag{display:inline-flex;align-items:center;justify-content:center;height:20px;border-radius:999px;background:rgba(165,180,255,.16);color:#A5B4FF;font-size:12px}'
  }
];

const narrative = {
  northStar: 'The Ledger Room（墨蓝档案室）',
  overview: '这间档案室的气质来自教务主任的办公桌：一盏冷白台灯照着裁切整齐的成绩册，深蓝布面封皮压住纸角，唯一的彩色是一枚用来盖章的靛蓝印泥。界面据此建立秩序——深海军蓝的侧栏与登录左幅提供框架感，冷雾蓝纸面承载整天阅读的表格，白色面板只用 1px 发丝线与纸面分开；颜色被严格限制为「结构色（海军蓝与冷灰）+ 一个动作色（靛蓝）」，其余色彩只承担成绩与状态的语义。',
  keyCharacteristics: [
    '深海军蓝框架（#0A1C2E / #0D253D）配冷雾蓝纸面（#F6F9FC）与白面板，冷暖对比明确而非中性灰。',
    '单一靛蓝强调（#533AFD）只给主按钮、链接、选中行、焦点环；不用渐变按钮、不用发光描边。',
    '1px 发丝线（#E3E8EE）与极小投影分层，不用重投影或大圆角堆叠。',
    '等宽数字（tabular-nums）贯穿 KPI、表格、分页；学号 / 工号 / 验证码用等宽字体。',
    '表格是主角：52px 行高、吸顶表头、右对齐数值、悬浮才出现的行操作、批量操作计数可见。',
    '颜色必带文字：优秀 / 合格 / 不及格、角色、选课进度都有文字标签，不靠颜色单独传达。'
  ],
  rules: [
    { name: 'The One Stamp Rule', body: '每屏只允许一个实心靛蓝按钮；其余动作使用白底描边、幽灵或文字按钮。靛蓝不做大面积装饰底色（登录左幅除外，且只用于小面积强调）。', section: 'colors' },
    { name: 'The Ink on Dark Rule', body: '深色表面上的文字只用 #E8EEF6 / #8FA3BC / #A5B4FF，不得把浅色面的 #5A6A80 或 #533AFD 放上深底。', section: 'colors' },
    { name: 'The Hairline First Rule', body: '平面上的容器优先用 1px --line 与背景色区分；只有覆盖在内容之上的层才使用投影。禁止彩色光晕投影与零偏移彩色阴影。', section: 'elevation' }
  ],
  dos: [
    'Do 用 --brand-600 #533AFD 只标记每屏唯一主操作、选中态与焦点；每屏实心靛蓝按钮 ≤1。',
    'Do 保持页面底色 --canvas #F6F9FC、面板 --surface #FFFFFF、1px --line #E3E8EE 的纸面关系。',
    'Do 给所有数字设置 font-variant-numeric: tabular-nums 并右对齐数值列。',
    'Do 为抽屉、模态、Toast、空状态、加载态、错误态与禁用态提供完整样式和键盘路径。',
    'Do 保持中文文案与原文一致，标题 24px/600、正文 14px/400。'
  ],
  donts: [
    'Don\'t 使用紫蓝渐变按钮、渐变文字、彩色发光投影、深底彩色径向光晕或大面积玻璃拟态。',
    'Don\'t 使用侧边单条色条装饰激活态、指标卡或提示条；用整块浅底或完整边框表达。',
    'Don\'t 在面板内嵌套第二层圆角卡片。',
    'Don\'t 在标题上方加眉题、全大写小字标签或胶囊小标。',
    'Don\'t 使用 12px 以下正文、低于 4.5:1 的正文对比度或把灰色文字放在色块上。',
    'Don\'t 引入外链字体、CDN、外部图片或任何品牌 logo；不新增原系统不存在的功能入口。'
  ]
};

const sidecar = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString(),
  title: 'Design System: StudentManager Redesign — The Ledger Room',
  extensions: {
    colorMeta,
    typographyMeta,
    shadows: [
      { name: 'card', value: '0 1px 2px rgba(13, 37, 61, 0.04)', purpose: '白色面板极弱接地感。' },
      { name: 'pop', value: '0 12px 32px -8px rgba(10, 28, 46, 0.18), 0 2px 6px rgba(10, 28, 46, 0.06)', purpose: '登录卡、搜索下拉、Toast。' },
      { name: 'modal', value: '0 24px 64px -16px rgba(10, 28, 46, 0.30), 0 4px 12px rgba(10, 28, 46, 0.08)', purpose: '抽屉、模态与移动端侧栏。' },
      { name: 'ring-focus', value: '0 0 0 3px rgba(83, 58, 253, 0.18)', purpose: '输入聚焦外环。' }
    ],
    motion: [
      { name: 'ease-standard', value: 'cubic-bezier(0.2, 0.7, 0.2, 1)', purpose: '抽屉、模态、Toast 与悬停过渡。' },
      { name: 'dur-fast', value: '140ms', purpose: '按钮与导航悬停。' },
      { name: 'dur-base', value: '200ms', purpose: '抽屉 / 模态进出与 Toast。' }
    ],
    breakpoints: [
      { name: 'rail', value: '1180px' },
      { name: 'mobile-nav', value: '960px' },
      { name: 'tablet', value: '768px' },
      { name: 'phone', value: '640px' }
    ]
  },
  components,
  narrative
};

const out = path.join(root, '.impeccable/design.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(sidecar, null, 2), 'utf8');
console.log('sidecar written:', out, 'colors:', Object.keys(colorMeta).length, 'components:', components.length);
