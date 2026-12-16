/* 일주 캐릭터: 날 기둥(일주)의 띠 동물 12마리 × 천간 색 5가지 = 60가지.
   그림은 동물마다 한 장(img/zodiac/<동물>.webp)에 木·火·土·金·水 다섯 색이 가로로 들어 있음.
   사주를 넣으면 범이가 '너는 ○○ ○○야!' 하고 알려 주고, 그 캐릭터가 마우스를 따라다님., 이 기기에는 일주 두 글자만 기억해 둠. */
(function(){
const EN={子:'rat',丑:'ox',寅:'tiger',卯:'rabbit',辰:'dragon',巳:'snake',午:'horse',未:'sheep',申:'monkey',酉:'rooster',戌:'dog',亥:'pig'};
const AR={sheep:.939,dragon:1.136,monkey:.967,ox:1.061,dog:.994,tiger:.827,horse:.788,rooster:.755,rat:.806,rabbit:.633,snake:.758,pig:.988};
const IDX={甲:0,乙:0,丙:1,丁:1,戊:2,己:2,庚:3,辛:3,壬:4,癸:4};
const KEY='mdm_ilju',LKEY='mdm_ilju_look';
const COLS=['푸른','붉은','노란','흰','검은'],SW=['#3d78c9','#d2493b','#d9b23c','#c7cdd6','#2b3140'];
const ANC={dog:.375,dragon:.389,horse:.281,monkey:.506,ox:.386,pig:.426,rabbit:.524,rat:.5,rooster:.281,sheep:.389,snake:.406,tiger:.405};
const HEAD=[['','없음'],['🎀','리본'],['🌸','꽃'],['👑','왕관'],['🍀','네잎클로버'],['⭐','별']];
const HAND=[['','없음'],['🏮','등불'],['🖌️','붓'],['🧧','복주머니'],['🌙','달'],['🍡','경단']];
/* 직접 붙이는 스티커: 누르면 캐릭터 위에 붙고, 끌어서 옮김 */
const STK=[['꾸밈','🎀👑🎩🧢🕶️👓🌸🌷🌻🍀🌿🍁'],['반짝','✨⭐🌟💫💖💕💗💎🌈☀️🌙☁️❄️🔥💧'],['우리 것','🏮🧧🖌️🪭🎐📿🪷🍡🍵🍙🧿🎎'],['간식','🍓🍑🍊🍰🧁🍩🍭🧋🍙🍪'],['표정','😊😆🥰😎😳😴💤💢❓❗💬🎵']];
const STK_MAX=20;
/* 그림체(필터)와 기운(빛무리) */
const STY={'':['기본',''],ink:['수묵화','grayscale(1) contrast(1.35) brightness(1.06)'],sketch:['연필 스케치','grayscale(1) contrast(2.4) brightness(1.3)'],
  sepia:['옛날 사진','sepia(.85) saturate(1.15) contrast(1.05)'],pastel:['파스텔','saturate(.55) brightness(1.15) contrast(.88)'],
  neon:['네온','saturate(2.3) contrast(1.25) brightness(1.08)'],gold:['황금','sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(1.06)'],
  dream:['몽환','hue-rotate(35deg) saturate(1.35) brightness(1.06)'],mono:['흑백','grayscale(1)'],pixel:['픽셀 게임','']};
const AURA={'':['없음',''],gold:['금빛','#ffd451'],pink:['분홍빛','#ff8fc8'],blue:['푸른빛','#6fc3ff'],green:['초록빛','#7be08f'],purple:['보랏빛','#b58cff'],red:['붉은빛','#ff6b5b'],white:['흰빛','#ffffff']};
const auraF=a=>AURA[a]&&AURA[a][1]?`drop-shadow(0 0 6px ${AURA[a][1]}) drop-shadow(0 0 14px ${AURA[a][1]})`:'';
const clamp=(x,a,b,d)=>typeof x==='number'&&isFinite(x)?Math.max(a,Math.min(b,x)):d;
/* 픽셀 그림체용: 스프라이트 한 칸을 작게 줄였다 키운 그림 */
/* 픽셀 그림체: 옛 휴대용 게임기 도트 캐릭터처럼
   작게 줄이기(가로 84칸: 모자이크처럼 보이지 않게 잘게) → 채도 올리고 색을 16가지로 줄이기 → 혼자 튀는 점 지우기 → 가장자리 투명도 딱 끊기 → 바깥에 1칸 진한 테두리 → 크게 키울 때 각진 픽셀 그대로 */
const PXC={};function pixelURL(src,idx,cb,n){n=n||5;const k=src.slice(0,80)+'#'+idx+'#'+n;if(PXC[k])return void setTimeout(()=>cb(PXC[k]));const im=new Image();im.onload=()=>{
  const fw=im.width/n,fh=im.height,sw=84,sh=Math.max(8,Math.round(sw*fh/fw));
  const c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,idx*fw,0,fw,fh,1,1,sw-2,sh-2);
  const D=g.getImageData(0,0,sw,sh),d=D.data,A=new Uint8Array(sw*sh),N=sw*sh;
  /* 1) 투명도 딱 끊고, 채도·대비 조금 올리기 */
  for(let i=0;i<N;i++){const o=i*4;if(d[o+3]<120){d[o+3]=0;continue}A[i]=1;d[o+3]=255;
    const m=(d[o]+d[o+1]+d[o+2])/3;for(let c=0;c<3;c++)d[o+c]=Math.max(0,Math.min(255,((m+(d[o+c]-m)*1.3)-128)*1.08+132))}
  /* 2) 색을 16가지로 줄이기 (도트 게임처럼 넓고 평평한 색 면) */
  const K=16,P=[],ids=[];for(let i=0;i<N;i++)if(A[i])ids.push(i);
  for(let j=0;j<K&&ids.length;j++){const o=ids[Math.floor((j+.5)*ids.length/K)]*4;P.push([d[o],d[o+1],d[o+2]])}
  const L=new Int16Array(N).fill(-1);
  for(let it=0;it<8;it++){const S=P.map(()=>[0,0,0,0]);
    for(const i of ids){const o=i*4;let b=0,bd=1e9;for(let j=0;j<P.length;j++){const e=d[o]-P[j][0],f=d[o+1]-P[j][1],h=d[o+2]-P[j][2],t=e*e*.3+f*f*.59+h*h*.11;if(t<bd){bd=t;b=j}}
      L[i]=b;S[b][0]+=d[o];S[b][1]+=d[o+1];S[b][2]+=d[o+2];S[b][3]++}
    P.forEach((c,j)=>{if(S[j][3])P[j]=[S[j][0]/S[j][3],S[j][1]/S[j][3],S[j][2]/S[j][3]]})}
  /* 3) 혼자 튀는 점 지우기: 옆 네 칸과 색이 하나도 안 맞으면 옆에서 가장 많은 색으로 */
  for(let pass=0;pass<2;pass++){const L2=L.slice();for(const i of ids){const x=i%sw,y=(i/sw)|0,cnt={};let same=0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=sw||Y>=sh)continue;const l=L[Y*sw+X];if(l<0)continue;if(l===L[i])same++;cnt[l]=(cnt[l]||0)+1}
    if(!same){let best=L[i],bc=0;for(const l in cnt)if(cnt[l]>bc){bc=cnt[l];best=+l}L2[i]=best}}L.set(L2)}
  for(const i of ids){const o=i*4,c=P[L[i]];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2]}
  /* 바깥 테두리: 투명한 칸인데 옆에 캐릭터가 있으면, 그 옆 색을 아주 어둡게 해서 칠함 */
  const at=(x,y)=>x>=0&&y>=0&&x<sw&&y<sh&&A[y*sw+x];
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){if(A[y*sw+x])continue;let nb=-1;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(at(x+dx,y+dy)){nb=(y+dy)*sw+x+dx;break}
    if(nb<0)continue;const o=(y*sw+x)*4,p=nb*4;d[o]=d[p]*.28|0;d[o+1]=d[p+1]*.28|0;d[o+2]=d[p+2]*.32+8|0;d[o+3]=255}
  g.putImageData(D,0,0);PXC[k]=c.toDataURL();cb(PXC[k])};im.src=src}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(x,d)=>typeof x==='number'&&isFinite(x)?Math.max(-.2,Math.min(1.2,x)):d;
function look(){let o={};try{o=JSON.parse(localStorage.getItem(LKEY)||'{}')||{}}catch(e){}
  return {c:Number.isInteger(o.c)&&o.c>=0&&o.c<5?o.c:null,head:'',hand:'',name:typeof o.name==='string'?o.name.slice(0,8):'',
    hx:num(o.hx,null),hy:num(o.hy,null),ax:num(o.ax,null),ay:num(o.ay,null),
    st:STY[o.st]?o.st:'',au:AURA[o.au]?o.au:'',sz:clamp(o.sz,.6,1.5,1),fl:!!o.fl,tl:clamp(o.tl,-25,25,0),deco:'',stk:Array.isArray(o.stk)?o.stk.filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&a[0].length<=8).slice(0,STK_MAX).map(a=>[a[0],clamp(a[1],-.2,1.2,.5),clamp(a[2],-.2,1.2,.4),clamp(a[3],.5,2.5,1)]):[]}}
const pos=(lk,an)=>({hx:lk.hx??(ANC[an]||.42),hy:lk.hy??0,ax:lk.ax??.82,ay:lk.ay??.66});
const COLK={甲:'푸른',乙:'푸른',丙:'붉은',丁:'붉은',戊:'노란',己:'노란',庚:'흰',辛:'흰',壬:'검은',癸:'검은'};
const ANK={子:'쥐',丑:'소',寅:'호랑이',卯:'토끼',辰:'용',巳:'뱀',午:'말',未:'양',申:'원숭이',酉:'닭',戌:'개',亥:'돼지'};
const fine=()=>{try{return matchMedia('(any-pointer:fine)').matches||matchMedia('(hover:hover)').matches}catch(e){return false}};
const ok=v=>typeof v==='string'&&v.length===2&&IDX[v[0]]!=null&&EN[v[1]];
function cur(){let v=null;
  /* index.html의 state는 let/const라 window에 붙지 않아서 이름으로 직접 읽음 */
  try{const S=typeof state!=='undefined'?state:window.state;const d=S&&S.result&&S.result.saju&&S.result.saju.pillars&&S.result.saju.pillars.day;if(d)v=d.stem+d.branch}catch(e){}
  if(ok(v)){try{localStorage.setItem(KEY,v)}catch(e){}return v}
  try{v=localStorage.getItem(KEY)}catch(e){}return ok(v)?v:null}
const src=v=>'img/zodiac/'+EN[v[1]]+'.webp';
const st=document.createElement('style');
st.textContent=`.ilju-pic{display:block;position:relative;margin:10px auto 2px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18))}
.ilju-sp{position:absolute;inset:0;background-repeat:no-repeat;background-size:500% 100%}
.ilju-acc{position:absolute;transform:translate(-50%,-35%);line-height:1;pointer-events:none}
.ilju-in{position:absolute;inset:0}
.ilju-stk{position:absolute;transform:translate(-50%,-50%);line-height:1;pointer-events:none;user-select:none}
.ilju-deco{position:absolute;transform:translate(-50%,-50%);line-height:1;pointer-events:none;animation:iljuTw 1.8s ease-in-out infinite}
@keyframes iljuTw{50%{transform:translate(-50%,-62%) scale(1.15)}}
#ilju-edit{position:fixed;inset:0;z-index:2147482000;background:rgba(20,14,8,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,"Noto Sans KR",sans-serif}
#ilju-edit .ie-box{width:min(420px,100%);max-height:92vh;overflow:auto;background:#fbf4e4;color:#2b1d0c;border-radius:18px;padding:18px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.4);border:1px solid #e3cfa6}
#ilju-edit h3{margin:0 0 6px;font-family:'Gowun Batang',serif;font-size:20px;text-align:center}
#ilju-edit .ie-pv{text-align:center;padding:6px 0 4px;background:radial-gradient(circle at 50% 45%,#fff 0,rgba(255,255,255,0) 65%)}
#ilju-edit .ie-pv b{display:block;font-size:17px;margin-top:2px}#ilju-edit .ie-pv small{color:#8a6a44;font-size:12px}
#ilju-edit p{margin:12px 0 6px;font-weight:800;font-size:13.5px;color:#7a5a2c}
#ilju-edit .ie-row{display:flex;flex-wrap:wrap;gap:6px}
#ilju-edit .ie-row button{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:54px;padding:6px 6px 5px;border:1.5px solid #e3cfa6;background:#fff;border-radius:12px;font-size:22px;line-height:1;cursor:pointer}
#ilju-edit .ie-row button small{font-size:11px;color:#7a5a2c}
#ilju-edit .ie-row button.on{border-color:#c0392b;box-shadow:0 0 0 2px rgba(192,57,43,.2)}
#ilju-edit .ie-sm button{flex-direction:row;font-size:13px;min-width:0;padding:7px 10px;gap:5px}#ilju-edit .ie-sm button i{width:14px;height:14px}
#ilju-edit .ie-row i{width:24px;height:24px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}
#ilju-edit .ie-pic{display:flex;justify-content:center;touch-action:none}
#ilju-edit .ie-pic .ilju-stk{pointer-events:auto;cursor:grab;touch-action:none}
#ilju-edit .ie-pic .ilju-stk.sel{outline:2px dashed #c0392b;outline-offset:2px;border-radius:6px}
#ilju-edit .ie-tool{display:flex;gap:6px;justify-content:center;margin:6px 0 0;min-height:30px}
#ilju-edit .ie-tool button{border:1.5px solid #e3cfa6;background:#fff;border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;font-weight:700;color:#5a3e1e;cursor:pointer}
#ilju-edit .ie-tool button:disabled{opacity:.4;cursor:default}
#ilju-edit .ie-stk-g{margin:2px 0 2px;font-size:12px;color:#8a6a44}
#ilju-edit .ie-stk{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
#ilju-edit .ie-stk button{border:1.5px solid #efe3c8;background:#fff;border-radius:10px;font-size:22px;line-height:1;padding:6px 0;cursor:pointer}
#ilju-edit .ie-stk button:active{transform:scale(.9)}
#ilju-edit .ie-ai{margin:10px 0 2px;padding:10px;border-radius:12px;background:#fff;border:1.5px dashed #d9b97a}
#ilju-edit .ie-ai b{display:block;font-size:13.5px;color:#7a3a1c;margin-bottom:6px}
#ilju-edit .ie-ai div{display:flex;gap:6px}#ilju-edit .ie-ai input{flex:1}
#ilju-edit .ie-ai .ie-go{border:0;border-radius:10px;padding:0 14px;background:#c0392b;color:#fff;font:inherit;font-weight:800;cursor:pointer;white-space:nowrap}
#ilju-edit .ie-ai small{display:block;margin-top:6px;font-size:12.5px;color:#5a3e1e}
#ilju-edit input{width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #e3cfa6;border-radius:10px;font:inherit;font-size:15px;background:#fff}
#ilju-edit .ie-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
#ilju-edit .ie-btns button{border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:800;cursor:pointer;background:#efe3c8;color:#5a3e1e}
#ilju-edit .ie-btns .ie-ok{background:#5a3e1e;color:#fff3dd}`;
document.head.appendChild(st);
window.ILJU={
  get:cur,
  /* 말풍선 등에 넣는 캐릭터 그림 (꾸민 털 색·소품 반영) */
  pic(v,h,lk){v=v||cur();if(!ok(v))return '';h=h||120;lk=lk||look();const an=EN[v[1]],a=AR[an]||1,w=Math.round(h*a);
    const idx=lk.c!=null?lk.c:IDX[v[0]];const q=pos(lk,an);const S=src(v);
    const tf=`transform:rotate(${lk.tl}deg) scale(${lk.fl?-lk.sz:lk.sz},${lk.sz});transform-origin:50% 100%;${lk.au?`filter:${auraF(lk.au)}`:''}`;
    let sp=`background-image:url('${S}');background-position:${idx*25}% 50%;${STY[lk.st]&&STY[lk.st][1]?`filter:${STY[lk.st][1]}`:''}`;
    let pid='';if(lk.st==='pixel'){pid='px'+Math.random().toString(36).slice(2,8);pixelURL(S,idx,u=>{const el=document.getElementById(pid);if(el){el.style.backgroundImage=`url('${u}')`;el.style.backgroundSize='100% 100%';el.style.backgroundPosition='0 0';el.style.imageRendering='pixelated'}})}
    const dk=[...(lk.deco||'')];const DP=[[8,12],[92,10],[4,62],[96,58],[22,-4],[78,-6]];
    return `<span class="ilju-pic" role="img" aria-label="내 일주 캐릭터" style="width:${w}px;height:${h}px"><span class="ilju-in" style="${tf}"><span class="ilju-sp"${pid?` id="${pid}"`:''} style="${sp}"></span>`+
      (lk.head?`<span class="ilju-acc" data-a="h" style="left:${q.hx*100}%;top:${q.hy*100}%;font-size:${Math.round(h*.3)}px">${esc(lk.head)}</span>`:'')+
      (lk.hand?`<span class="ilju-acc" data-a="a" style="left:${q.ax*100}%;top:${q.ay*100}%;font-size:${Math.round(h*.26)}px">${esc(lk.hand)}</span>`:'')+`</span>`+
      dk.map((e,i)=>`<span class="ilju-deco" style="left:${DP[i][0]}%;top:${DP[i][1]}%;font-size:${Math.round(h*.16)}px;animation-delay:${i*.35}s">${esc(e)}</span>`).join('')+
      (lk.stk||[]).map(([e,x,y,s],i)=>`<span class="ilju-stk" data-i="${i}" style="left:${x*100}%;top:${y*100}%;font-size:${Math.round(h*.22*s)}px">${esc(e)}</span>`).join('')+`</span>`},
  name(v){v=v||cur();if(!ok(v))return '';const lk=look();const idx=lk.c!=null?lk.c:IDX[v[0]];return `${COLS[idx]} ${ANK[v[1]]}`},
  nick(){return look().name||''},
  look:()=>look(),
  /* 캐릭터 그림을 캔버스에 그림 (공유 카드용). cx: 가운데 x, by: 발끝 y */
  draw(ctx,cx,by,h,v){v=v||cur();if(!ok(v))return Promise.resolve(false);const lk=look();const an=EN[v[1]];const idx=lk.c!=null?lk.c:IDX[v[0]];const q=pos(lk,an);
    const EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    return new Promise(res=>{const img=new Image();img.onload=()=>{const fw=img.width/5,fh=img.height,w=h*fw/fh;
      ctx.save();ctx.translate(cx,by);ctx.rotate(lk.tl*Math.PI/180);ctx.scale(lk.fl?-lk.sz:lk.sz,lk.sz);
      const f=[STY[lk.st]&&STY[lk.st][1]||'',auraF(lk.au)].filter(Boolean).join(' ');try{ctx.filter=f||'none'}catch(e){}
      if(lk.st==='pixel'&&img._px){ctx.imageSmoothingEnabled=false;ctx.drawImage(img._px,-w/2,-h,w,h);ctx.imageSmoothingEnabled=true}else ctx.drawImage(img,idx*fw,0,fw,fh,-w/2,-h,w,h);
      try{ctx.filter='none'}catch(e){}ctx.textAlign='center';ctx.textBaseline='middle';
      if(lk.head){ctx.font=`${Math.round(h*.3)}px ${EMO}`;ctx.fillText(lk.head,-w/2+w*q.hx,-h+h*(q.hy+.05))}
      if(lk.hand){ctx.font=`${Math.round(h*.26)}px ${EMO}`;ctx.fillText(lk.hand,-w/2+w*q.ax,-h+h*(q.ay+.06))}
      ctx.restore();
      const DP=[[8,12],[92,10],[4,62],[96,58],[22,-4],[78,-6]];ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(h*.16)}px ${EMO}`;
      [...(lk.deco||'')].forEach((e,i)=>ctx.fillText(e,cx-w/2+w*DP[i][0]/100,by-h+h*DP[i][1]/100));
      (lk.stk||[]).forEach(([e,x,y,s])=>{ctx.font=`${Math.round(h*.22*s)}px ${EMO}`;ctx.fillText(e,cx-w/2+w*x,by-h+h*y)});
      res(true)};img.onerror=()=>res(false);
      /* 픽셀 그림체면 도트 그림을 먼저 만들어 두고 그림 */
      if(lk.st==='pixel'){const run=img.onload;img.onload=()=>pixelURL(src(v),idx,u=>{const p=new Image();p.onload=()=>{img._px=p;run()};p.onerror=run;p.src=u})}
      img.src=src(v)})},
  /* 꾸미기 창: 털 색 · 그림체 · 빛무리 · 스티커(직접 붙이고 끌어서 옮기기) · 이름 */
  edit(done){const v=cur();if(!v){alert('사주를 먼저 넣으면 내 일주 캐릭터가 생겨요!');return}
    let lk={...look()};const an=EN[v[1]];const old=document.getElementById('ilju-edit');if(old)old.remove();
    const w=document.createElement('div');w.id='ilju-edit';w.setAttribute('role','dialog');w.setAttribute('aria-label','내 캐릭터 꾸미기');
    const title=()=>{const idx=lk.c!=null?lk.c:IDX[v[0]];return esc(COLS[idx]+' '+ANK[v[1]])+(lk.name?` · ${esc(lk.name)}`:'')};
    const chips=(arr,key)=>arr.map(([e,l])=>`<button type="button" data-k="${key}" data-v="${e}" class="${(lk[key]||'')===e?'on':''}">${e||'✕'}<small>${l}</small></button>`).join('');
    let sel=-1;
    const tools=()=>{const has=sel>=0&&lk.stk[sel];w.querySelectorAll('.ie-tool button').forEach(b=>b.disabled=b.dataset.t==='all'?!lk.stk.length:!has);
      w.querySelectorAll('.ie-pic .ilju-stk').forEach(el=>el.classList.toggle('sel',+el.dataset.i===sel))};
    const prev=()=>{const pv=w.querySelector('.ie-pic');if(pv)pv.innerHTML=ILJU.pic(v,170,lk);const t=w.querySelector('.ie-pv b');if(t)t.innerHTML=title();tools()};
    const paint=()=>{const idx=lk.c!=null?lk.c:IDX[v[0]];
      w.innerHTML=`<div class="ie-box"><h3>내 캐릭터 꾸미기</h3><div class="ie-pv"><div class="ie-pic"></div><b></b><small>${v}일 · 아래 스티커를 누르면 붙고, 붙인 스티커는 끌어서 옮길 수 있어</small>
        <div class="ie-tool"><button type="button" data-t="up">크게</button><button type="button" data-t="down">작게</button><button type="button" data-t="del">이 스티커 떼기</button><button type="button" data-t="all">모두 떼기</button></div></div>
        <p>털 색</p><div class="ie-row">${COLS.map((c,i)=>`<button type="button" data-k="c" data-v="${i}" class="${idx===i?'on':''}"><i style="background:${SW[i]}"></i><small>${c}</small></button>`).join('')}</div>
        <p>그림체</p><div class="ie-row ie-sm">${Object.entries(STY).map(([k,[l]])=>`<button type="button" data-k="st" data-v="${k}" class="${lk.st===k?'on':''}">${l}</button>`).join('')}</div>
        <p>기운 (빛무리)</p><div class="ie-row ie-sm">${Object.entries(AURA).map(([k,[l,c]])=>`<button type="button" data-k="au" data-v="${k}" class="${lk.au===k?'on':''}">${c?`<i style="background:${c}"></i>`:''}${l}</button>`).join('')}</div>
        <p>스티커 붙이기</p>${STK.map(([g,es])=>`<div class="ie-stk-g">${g}</div><div class="ie-stk">${[...new Intl.Segmenter().segment(es)].map(x=>`<button type="button" data-s="${x.segment}">${x.segment}</button>`).join('')}</div>`).join('')}
        <p>이름 짓기</p><input id="ie-name" maxlength="8" placeholder="예) 느긋이" value="${esc(lk.name||'')}">
        <div class="ie-btns"><button type="button" class="ie-x">닫기</button><button type="button" class="ie-ok">이대로 할래</button></div></div>`;prev()};
    paint();document.body.appendChild(w);
    /* 이름은 칠 때마다 위 미리보기에 바로 반영 */
    w.addEventListener('input',e=>{if(e.target.id==='ie-name'){lk.name=e.target.value.trim().slice(0,8);const t=w.querySelector('.ie-pv b');if(t)t.innerHTML=title()}});
    /* 스티커 누르면 고르기, 끌면 옮기기 */
    w.addEventListener('pointerdown',e=>{const el=e.target.closest('.ie-pic .ilju-stk');if(!el)return;e.preventDefault();const i=+el.dataset.i;sel=i;tools();
      const box=el.parentElement.getBoundingClientRect();try{el.setPointerCapture(e.pointerId)}catch(x){}
      const mv=ev=>{const fx=Math.max(-.2,Math.min(1.2,(ev.clientX-box.left)/box.width)),fy=Math.max(-.2,Math.min(1.2,(ev.clientY-box.top)/box.height));
        el.style.left=fx*100+'%';el.style.top=fy*100+'%';if(lk.stk[i]){lk.stk[i][1]=fx;lk.stk[i][2]=fy}};
      const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};
      el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
    const keepName=()=>{const i=w.querySelector('#ie-name');if(i)i.value=lk.name||''};
    w.addEventListener('click',e=>{if(e.target===w){w.remove();return}const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('ie-x')){w.remove();return}
      if(b.dataset.s){if(lk.stk.length>=STK_MAX)return;lk.stk=[...lk.stk,[b.dataset.s,.5+(Math.random()-.5)*.3,.35+(Math.random()-.5)*.3,1]];sel=lk.stk.length-1;prev();return}
      if(b.dataset.t){const t=b.dataset.t;if(t==='all'){lk.stk=[];sel=-1}else if(sel>=0&&lk.stk[sel]){
        if(t==='del'){lk.stk.splice(sel,1);sel=-1}else lk.stk[sel][3]=Math.max(.5,Math.min(2.5,lk.stk[sel][3]*(t==='up'?1.2:1/1.2)))}prev();return}
      if(b.classList.contains('ie-ok')){try{localStorage.setItem(LKEY,JSON.stringify(lk))}catch(er){}w.remove();ILJU.apply();done&&done();return}
      const k=b.dataset.k;if(!k)return;lk[k]=k==='c'?+b.dataset.v:b.dataset.v;paint();keepName()});
  },
  /* 생년월일을 넣은 직후 범이가 알려 주는 한 장면 */
  introStep(v){v=v||cur();if(!ok(v))return null;
    const nm=`${COLK[v[0]]} ${ANK[v[1]]}`;const c=nm.charCodeAt(nm.length-1)-44032,ya=c>=0&&c<11172&&c%28?'이야':'야';
    const t=[['범이',`잠깐! 태어난 날 두 글자를 보니까… 너는 <b>${nm}</b>${ya}!`,'뿌듯']];
    if(v[1]==='寅')t.push(['범이','나랑 같은 호랑이였구나범! 🐯','놀람']);
    if(fine())t.push(['범이',`이제부터 ${nm}${ya==='이야'?'이':'가'} 네 마우스를 졸졸 따라다닐 거야!`,'뿌듯']);
    return {html:`<div style="display:flex;justify-content:center;padding-top:4vh">${this.pic(v,Math.min(260,innerHeight*.32))}</div>`,talk:t}},
  /* 내 캐릭터가 마우스를 따라다님 (화면 요소를 가리거나 클릭을 막지 않음) */
  apply(){const v=cur();if(!v)return;let f=document.getElementById('ilju-follow');
    if(!f){f=document.createElement('div');f.id='ilju-follow';f.setAttribute('aria-hidden','true');document.body.appendChild(f);
      const S=f.style;S.cssText='position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .3s;will-change:transform';
      let tx=-200,ty=-200,x=-200,y=-200,dir=1,raf=0,seen=false;
      const step=()=>{x+=(tx-x)*.18;y+=(ty-y)*.18;const bob=Math.sin(performance.now()/180)*(Math.abs(tx-x)+Math.abs(ty-y)>2?3:1);
        f.style.transform=`translate(${x}px,${y+bob}px)`;f.firstChild&&(f.firstChild.style.transform=`scaleX(${dir})`);raf=requestAnimationFrame(step)};
      addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse'&&e.pointerType!=='pen')return;const nx=e.clientX+16,ny=e.clientY+18;if(nx<tx-1)dir=-1;else if(nx>tx+1)dir=1;tx=nx;ty=ny;
        if(!seen){seen=true;x=tx;y=ty}f.style.opacity='1';clearTimeout(f._idle);f._idle=setTimeout(()=>{f.style.opacity='.25'},1200);if(!raf)raf=requestAnimationFrame(step)},{passive:true});
      document.documentElement.addEventListener('mouseleave',()=>{f.style.opacity='0'});}
    f.innerHTML=this.pic(v,58);const sp=f.firstChild;if(sp){sp.style.margin='0';sp.style.filter='drop-shadow(0 3px 5px rgba(0,0,0,.35))'}
    const old=document.getElementById('ilju-cursor');if(old)old.remove()}
};
try{ILJU.apply()}catch(e){}
})();
