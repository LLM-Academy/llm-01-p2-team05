"""위 화면(1920x1080 확정 그림) 아래에 '아랫부분' 생성 그림을 이어 붙여 세로 맵을 만든다.
두 그림을 섞지 않고(겹쳐 보임·잎 잘림 방지), 겹치는 구간에서 두 그림이 가장 비슷한 선을 찾아 그 선을 따라 자른다.
사용: python 세로맵_이어붙이기.py 위_1920x1080.png 아래_원본.png 결과이름 [겹칠높이=180]
     → 결과이름_세로맵.png / .webp
"""
import sys
import numpy as np
from PIL import Image
top_p, low_p, name = sys.argv[1:4]
OV = int(sys.argv[4]) if len(sys.argv) > 4 else 180
top = np.asarray(Image.open(top_p).convert('RGB')).astype(int)
lowI = Image.open(low_p).convert('RGB')
lowI = lowI.resize((1920, round(lowI.height * 1920 / lowI.width)), Image.LANCZOS)
low = np.asarray(lowI).astype(int)
TH = top.shape[0]
A, B = top[TH - OV:TH], low[:OV]
E = ((A - B) ** 2).sum(2).astype(float)          # 겹치는 구간의 차이
W = E.shape[1]; C = E.copy(); back = np.zeros_like(E, int)
for x in range(1, W):                            # 왼쪽→오른쪽 최소 차이 선 찾기
    prev = C[:, x - 1]
    st = np.vstack([np.r_[np.inf, prev[:-1]], prev, np.r_[prev[1:], np.inf]])
    k = st.argmin(0); C[:, x] += st[k, np.arange(OV)]; back[:, x] = k - 1
y = int(C[:, -1].argmin()); cut = np.zeros(W, int)
for x in range(W - 1, -1, -1):
    cut[x] = y; y = int(np.clip(y + back[y, x], 0, OV - 1))
H = TH + low.shape[0] - OV
out = np.zeros((H, 1920, 3), int)
out[:TH - OV] = top[:TH - OV]; out[TH - OV:] = low
mask = np.arange(OV)[:, None] < cut[None, :]
out[TH - OV:TH] = np.where(mask[..., None], A, B)
img = Image.fromarray(out.clip(0, 255).astype('uint8'))
img.save(f'{name}_세로맵.png'); img.save(f'{name}_세로맵.webp', quality=90)
print('ok', img.size)
