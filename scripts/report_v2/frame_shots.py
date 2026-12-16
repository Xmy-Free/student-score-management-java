# -*- coding: utf-8 -*-
"""把真实运行截图装进统一的窗口/手机画框，生成可直接排版的 PNG。"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = r'E:/project/大三上/学生管理系统_Java_SpringBoot/交付物/运行截图'
RAW = os.path.join(ROOT, 'raw')
OUT = os.path.join(ROOT, 'framed')
os.makedirs(OUT, exist_ok=True)

FONT_PATH = r'C:/Windows/Fonts/msyh.ttc'
FONT = ImageFont.truetype(FONT_PATH, 17)

SHADOW_COLOR = (15, 23, 42, 70)
LINE = (226, 232, 240, 255)

ROUTES = {
    '01-登录页': 'localhost:8081/system/login',
    '02-工作台': 'localhost:8081/system/index',
    '03-学生管理': 'localhost:8081/student/student_list',
    '04-教师管理': 'localhost:8081/teacher/teacher_list',
    '05-班级管理': 'localhost:8081/clazz/clazz_list',
    '06-课程管理': 'localhost:8081/course/course_list',
    '07-成绩列表': 'localhost:8081/score/score_list',
    '08-个人中心': 'localhost:8081/system/personalView',
    '10-学生管理新增抽屉': 'localhost:8081/student/student_list#drawer',
}


def rounded_mask(size, radius):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return m


def shadow_canvas(window_size, radius, pad=40, offset_y=16, blur=28):
    W = window_size[0] + pad * 2
    H = window_size[1] + pad * 2
    canvas = Image.new('RGBA', (W, H), (255, 255, 255, 0))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    x0, y0 = pad, pad + offset_y
    d.rounded_rectangle([x0, y0, x0 + window_size[0] - 1, y0 + window_size[1] - 1], radius=radius, fill=SHADOW_COLOR)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh)
    return canvas


def desktop(name, file, chrome_h=52, url=None):
    shot = Image.open(os.path.join(RAW, file)).convert('RGB')
    w, h = shot.size
    win_w, win_h = w, h + chrome_h
    win = Image.new('RGB', (win_w, win_h), (255, 255, 255))
    d = ImageDraw.Draw(win)
    # 浏览器 chrome 栏
    d.rectangle([0, 0, win_w, chrome_h], fill=(241, 245, 249))
    d.line([0, chrome_h - 1, win_w, chrome_h - 1], fill=(226, 232, 240), width=1)
    for i, c in enumerate([(248, 113, 113), (251, 191, 36), (52, 211, 153)]):
        cx = 30 + i * 26
        d.ellipse([cx - 8, chrome_h // 2 - 8, cx + 8, chrome_h // 2 + 8], fill=c)
    if url is None:
        url = 'localhost:8081'
    pill_w = 640
    px0 = (win_w - pill_w) // 2
    py0 = (chrome_h - 32) // 2
    d.rounded_rectangle([px0, py0, px0 + pill_w, py0 + 32], radius=16, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    lock = '● '
    tw = d.textlength(url, font=FONT)
    tx = px0 + (pill_w - tw) // 2
    d.text((tx, py0 + 4), url, font=FONT, fill=(100, 116, 139))
    win.paste(shot, (0, chrome_h))
    # 圆角 + 细边
    mask = rounded_mask((win_w, win_h), 22)
    win_rgba = Image.new('RGBA', (win_w, win_h), (0, 0, 0, 0))
    win_rgba.paste(win, (0, 0), mask)
    ImageDraw.Draw(win_rgba).rounded_rectangle([0, 0, win_w - 1, win_h - 1], radius=22, outline=(203, 213, 225, 255), width=1)
    canvas = shadow_canvas((win_w, win_h), 22)
    canvas.alpha_composite(win_rgba, (40, 40))
    canvas.save(os.path.join(OUT, name + '.png'))
    print('framed', name, canvas.size)


def phone(name, file, radius=44, bezel=16):
    shot = Image.open(os.path.join(RAW, file)).convert('RGB')
    w, h = shot.size
    win_w, win_h = w + bezel * 2, h + bezel * 2
    win = Image.new('RGB', (win_w, win_h), (11, 18, 32))
    smask = rounded_mask((w, h), radius - 6)
    win.paste(shot, (bezel, bezel), smask)
    mask = rounded_mask((win_w, win_h), radius)
    win_rgba = Image.new('RGBA', (win_w, win_h), (0, 0, 0, 0))
    win_rgba.paste(win, (0, 0), mask)
    canvas = shadow_canvas((win_w, win_h), radius, pad=34, offset_y=14, blur=26)
    canvas.alpha_composite(win_rgba, (34, 34))
    canvas.save(os.path.join(OUT, name + '.png'))
    print('framed', name, canvas.size)


if __name__ == '__main__':
    for key, file in [
        ('01-登录页', '01-登录页.png'),
        ('02-工作台', '02-工作台.png'),
        ('03-学生管理', '03-学生管理.png'),
        ('04-教师管理', '04-教师管理.png'),
        ('05-班级管理', '05-班级管理.png'),
        ('06-课程管理', '06-课程管理.png'),
        ('07-成绩列表', '07-成绩列表.png'),
        ('08-个人中心', '08-个人中心.png'),
        ('10-学生管理新增抽屉', '10-学生管理新增抽屉.png'),
    ]:
        desktop(key, file, url=ROUTES.get(key))
    phone('09-移动端学生管理', '09-移动端学生管理.png')
    # 清掉旧命名文件避免混淆（移动到 .workbuddy/tmp）
    old_dir = r'E:/project/大三上/学生管理系统_Java_SpringBoot/.workbuddy/tmp/old_shots'
    os.makedirs(old_dir, exist_ok=True)
    for f in os.listdir(ROOT):
        p = os.path.join(ROOT, f)
        if os.path.isfile(p) and f.lower().endswith('.png'):
            import shutil
            shutil.move(p, os.path.join(old_dir, f))
            print('moved old', f)
