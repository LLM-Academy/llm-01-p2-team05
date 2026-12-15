#!/bin/zsh
# 한 장 맵 결과 정리: 받기 → 1920×2400 키우기(png, webp) → 캐릭터 크기 비교 → 픽셀 점수
# 쓰는 법: zsh 도구/한장_마무리.sh {번호_이름} {힉스필드 결과 URL}
#   예: zsh 도구/한장_마무리.sh 9_금병산 https://.../hf_....png
set -e
cd "$(dirname "$0")/.."
P="$1"; URL="$2"
PY=/private/tmp/claude-501/s/323568689189/scratchpad/imgenv2/bin/python
R="결과/${P}_한장_"
curl -sL -o "${R}원본.png" "$URL"
"$PY" -I - "$R" "결과/${P}_캐릭터비교.png" <<'PY'
import sys
from PIL import Image
R, C = sys.argv[1], sys.argv[2]
im = Image.open(R + '원본.png').convert('RGB')
print('원본 크기', im.size)
o = im.resize((1920, 2400), Image.LANCZOS)
o.save(R + '1920.png'); o.save(R + '1920.webp', quality=88)
h = Image.open('../게임_데모/img/hero_f.png').convert('RGBA').crop((140, 0, 280, 240)).resize((105, 180), Image.NEAREST)
c = o.copy(); c.paste(h, (960 - 52, 2250 - 172), h)
c.resize((960, 1200), Image.LANCZOS).save(C)
PY
"$PY" -I 도구/그림체_재기.py "${R}1920.png" | tail -1
