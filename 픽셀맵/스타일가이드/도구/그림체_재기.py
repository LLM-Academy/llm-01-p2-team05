"""새 맵 그림의 픽셀 느낌(점이 얼마나 촘촘한지)이 기준 맵(면천 은행나무·봉산동 향나무)과 비슷한지 잰다.
색·밝기·모양은 장소마다 달라도 되므로 재지 않는다.
사용: python -I 그림체_재기.py 그림1.png [그림2.png ...]
- 너비 1920(게임 크기)으로 맞춘 뒤, 옆 칸과 색이 확 바뀌는 곳의 비율(점 경계)을 잰다.
  작은 점이 촘촘하면 높고, 점이 굵거나 흐리면 낮다.
- 기준 (2026-12-14): 은행나무·향나무 세로맵 0.065~0.071, 위 그림 0.088~0.108 → 0.06 이상이면 통과.
  탄금대 2k(굵은 블록) 0.038, 탄금대 1k 한 장(흐림) 0.059 → 다름.
- 세로맵 전체나 위 그림으로 잰다. 아래 그림(1024px를 키운 것)만 따로 재면 0.04쯤으로 낮게 나온다.
"""
import sys
import numpy as np
from PIL import Image

LO_EDGE = 0.06
for p in sys.argv[1:]:
    im = Image.open(p).convert('RGB')
    if im.width != 1920:
        im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    a = np.asarray(im).astype(int)
    edge = (np.abs(np.diff(a, axis=1)).sum(2) > 30).mean()
    print(f'{"통과" if edge >= LO_EDGE else "다름"}  점경계 {edge:.3f}  {p}')
