# -*- coding: utf-8 -*-
"""报告统计图：成绩分布、班级人数分布、测试结果统计。数据来自真实数据库与测试报告。"""
import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'SimSun']
plt.rcParams['axes.unicode_minus'] = False

OUT = os.path.join(os.path.dirname(__file__), '..', '..', '大作业报告', '图表')
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)

INDIGO = '#2563EB'; PURPLE = '#3B82F6'; TEAL = '#0EA5A4'; AMBER = '#D97706'
INK = '#0B0C0E'; MUTED = '#6B7280'; GRID = '#E5E7EB'


def style_axes(ax):
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color(GRID)
    ax.spines['bottom'].set_color(GRID)
    ax.yaxis.grid(True, color=GRID, lw=0.8, alpha=0.7)
    ax.set_axisbelow(True)
    ax.tick_params(colors=MUTED, labelsize=9)


def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path, bbox_inches='tight', facecolor='white', dpi=300)
    plt.close(fig)
    print('saved', path)


# 图10 成绩分布（真实数据）
def score_distribution():
    bands = ['40-49', '50-59', '60-69', '70-79', '80-89', '90-100']
    counts = [28, 55, 55, 55, 55, 52]
    fig, ax = plt.subplots(figsize=(10, 5.6), dpi=300)
    colors = [AMBER, AMBER, INDIGO, INDIGO, TEAL, PURPLE]
    bars = ax.bar(bands, counts, color=colors, width=0.62, zorder=3)
    for b, c in zip(bars, counts):
        ax.text(b.get_x()+b.get_width()/2, c+1, str(c), ha='center', fontsize=10,
                fontweight='bold', color=INK)
    ax.set_title('图10  全校成绩分布（真实数据，共 300 条）', fontsize=15, fontweight='bold', color=INK, pad=14)
    ax.set_xlabel('分数段', fontsize=11, color=INK)
    ax.set_ylabel('记录数', fontsize=11, color=INK)
    style_axes(ax)
    save(fig, '10-成绩分布图.png')


# 图11 班级人数分布（真实数据）
def class_size():
    names = ['软件一班', '数学一班', '计算机科学\n与技术一班', '软件二班',
             '计算机科学\n与技术二班', '网络工程一班', '人工智能一班', '数据科学与\n大数据技术一班']
    counts = [9, 7, 8, 8, 7, 7, 7, 8]
    fig, ax = plt.subplots(figsize=(11, 5.6), dpi=300)
    bars = ax.bar(range(len(names)), counts, color=INDIGO, width=0.6, zorder=3)
    for i, (b, c) in enumerate(zip(bars, counts)):
        ax.text(b.get_x()+b.get_width()/2, c+0.15, str(c), ha='center', fontsize=10,
                fontweight='bold', color=INK)
    ax.set_xticks(range(len(names)))
    ax.set_xticklabels(names, fontsize=8.6)
    ax.set_title('图11  各班级学生人数分布（真实数据，共 61 人）', fontsize=15, fontweight='bold', color=INK, pad=14)
    ax.set_ylabel('学生人数', fontsize=11, color=INK)
    style_axes(ax)
    save(fig, '11-班级人数分布图.png')


# 图12 测试结果统计
def test_results():
    categories = ['集成测试\n(ApiIntegrationTests)', '全量CRUD测试\n(FullCrudTests)',
                  '上下文测试\n(ApplicationTests)', '工具测试\n(IteratorTest)']
    passed = [14, 6, 15, 1]
    fig, ax = plt.subplots(figsize=(10, 5.4), dpi=300)
    y = range(len(categories))
    bars = ax.barh(list(y), passed, color=[INDIGO, PURPLE, TEAL, AMBER], height=0.55, zorder=3)
    for b, v in zip(bars, passed):
        ax.text(v+0.3, b.get_y()+b.get_height()/2, f'{v} 通过', va='center', fontsize=10,
                fontweight='bold', color=INK)
    ax.set_yticks(list(y)); ax.set_yticklabels(categories, fontsize=9.5)
    ax.invert_yaxis()
    ax.set_xlim(0, 18)
    ax.set_title('图12  自动化测试执行结果（36 用例 · 0 失败 · 0 跳过）', fontsize=14.5, fontweight='bold', color=INK, pad=14)
    ax.set_xlabel('通过用例数', fontsize=11, color=INK)
    style_axes(ax)
    ax.xaxis.grid(True, color=GRID, lw=0.8, alpha=0.7)
    save(fig, '12-测试结果统计图.png')


if __name__ == '__main__':
    score_distribution()
    class_size()
    test_results()
    print('统计图全部生成')
