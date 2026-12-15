"""AI 원본을 16:9로 살짝 자르고 1920x1080으로 맞춘다 (픽셀 후처리 없음).
사용: python 크기_맞추기.py 원본.png 결과이름   → 결과이름_1920x1080.png / .webp
"""
import sys
from PIL import Image
src, name = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size
if w / h > 16 / 9:                      # 옆이 넓으면 양옆을 자름
    tw = round(h * 16 / 9); x0 = (w - tw) // 2; im = im.crop((x0, 0, x0 + tw, h))
else:                                   # 위아래가 길면 위아래를 자름
    th = round(w * 9 / 16); y0 = (h - th) // 2; im = im.crop((0, y0, w, y0 + th))
im = im.resize((1920, 1080), Image.LANCZOS)
im.save(f'{name}_1920x1080.png'); im.save(f'{name}_1920x1080.webp', quality=90)
print('ok', im.size)
