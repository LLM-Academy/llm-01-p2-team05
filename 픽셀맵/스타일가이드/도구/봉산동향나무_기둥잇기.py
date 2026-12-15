# 봉산동 향나무 위 그림: 가지에 닿지 않고 끊긴 받침기둥 4개를 가지 속까지 이어 그림
# 쓰는 법: python -I 봉산동향나무_기둥잇기.py <고치기 전 1920x1080.png> <저장할 png>
import sys
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGB')
FADE=12   # 꼭대기에서 이만큼은 가지 색에 서서히 섞임(잘린 끝이 안 보이게)
def column(x0,x1,y_top,y_bot,body0,body1,tex_x0=None):
    tx=x0 if tex_x0 is None else tex_x0
    w,h=x1-x0,y_bot-y_top
    tex=im.crop((tx,body0,tx+w,body1)).resize((w,h),Image.NEAREST)
    base=im.crop((x0,y_top,x1,y_bot))
    tp,bp=tex.load(),base.load()
    for y in range(h):
        f=0.5+0.5*min(1,(y/h)/0.8)          # 위(가지 그늘) 0.5 → 아래쪽 20%는 원래 밝기
        a=min(1,(y+1)/FADE)                  # 맨 위는 원래 가지 그림이 비치게
        for x in range(w):
            r,g,b=tp[x,y]; r,g,b=r*f,g*f,b*f*0.95
            R,G,B=bp[x,y]
            tp[x,y]=(int(R+(r-R)*a),int(G+(g-G)*a),int(B+(b-B)*a))
    im.paste(tex,(x0,y_top))
# 왼쪽 두 개, 오른쪽 끝 하나: 둥근 꼭대기를 덮고 가지(어두운 갈색 줄기 띠) 속까지
column(612,633,486,624,630,680)
column(749,767,484,624,630,680)
column(1385,1405,500,624,630,690)
# 오른쪽 안쪽(x 1295~1318)은 짧게 잘린 그루터기 → 오른쪽 끝 기둥 무늬로 새 기둥을 세움
im.paste(im.crop((1286,636,1291,656)),(1291,636))           # 그루터기 왼쪽 끝 밝은 점을 옆 땅 색으로
column(1296,1316,522,672,630,680,tex_x0=1385)
im.paste(im.crop((1385,680,1405,706)),(1296,672))            # 밑동(풀 덮인 아래쪽)
im.save(out); print('ok')
