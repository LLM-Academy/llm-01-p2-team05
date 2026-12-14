/* 일주 캐릭터: 날 기둥(일주)의 띠 동물 12마리 × 천간 색 5가지 = 60가지.
   그림은 동물마다 한 장(img/zodiac/<동물>.webp)에 木·火·土·金·水 다섯 색이 가로로 들어 있음.
   사주를 넣으면 범이가 '너는 ○○ ○○야!' 하고 알려 주고, 그 캐릭터가 마우스를 따라다님., 이 기기에는 일주 두 글자만 기억해 둠. */
(function(){
const EN={子:'rat',丑:'ox',寅:'tiger',卯:'rabbit',辰:'dragon',巳:'snake',午:'horse',未:'sheep',申:'monkey',酉:'rooster',戌:'dog',亥:'pig'};
const AR={sheep:.939,dragon:1.136,monkey:.967,ox:1.061,dog:.994,tiger:.827,horse:.788,rooster:.755,rat:.764,rabbit:.633,snake:.758,pig:.988};
const IDX={甲:0,乙:0,丙:1,丁:1,戊:2,己:2,庚:3,辛:3,壬:4,癸:4};
const KEY='mdm_ilju',LKEY='mdm_ilju_look';
const COLS=['푸른','붉은','노란','흰','검은'],SW=['#3d78c9','#d2493b','#d9b23c','#c7cdd6','#2b3140'];
const ANC={dog:.375,dragon:.389,horse:.281,monkey:.506,ox:.386,pig:.426,rabbit:.524,rat:.496,rooster:.281,sheep:.389,snake:.406,tiger:.405};
const HEAD=[['','없음'],['🎀','리본'],['🌸','꽃'],['👑','왕관'],['🍀','네잎클로버'],['⭐','별']];
const HAND=[['','없음'],['🏮','등불'],['🖌️','붓'],['🧧','복주머니'],['🌙','달'],['🍡','경단']];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(x,d)=>typeof x==='number'&&isFinite(x)?Math.max(-.2,Math.min(1.2,x)):d;
function look(){let o={};try{o=JSON.parse(localStorage.getItem(LKEY)||'{}')||{}}catch(e){}
  return {c:Number.isInteger(o.c)&&o.c>=0&&o.c<5?o.c:null,head:typeof o.head==='string'?o.head.slice(0,8):'',hand:typeof o.hand==='string'?o.hand.slice(0,8):'',name:typeof o.name==='string'?o.name.slice(0,8):'',
    hx:num(o.hx,null),hy:num(o.hy,null),ax:num(o.ax,null),ay:num(o.ay,null)}}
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
#ilju-edit .ie-row i{width:24px;height:24px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}
#ilju-edit .ie-pic{display:flex;justify-content:center;touch-action:none}
#ilju-edit .ie-pic .ilju-acc{pointer-events:auto;cursor:grab;touch-action:none}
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
    const idx=lk.c!=null?lk.c:IDX[v[0]];const q=pos(lk,an);
    return `<span class="ilju-pic" role="img" aria-label="내 일주 캐릭터" style="width:${w}px;height:${h}px"><span class="ilju-sp" style="background-image:url('${src(v)}');background-position:${idx*25}% 50%"></span>`+
      (lk.head?`<span class="ilju-acc" data-a="h" style="left:${q.hx*100}%;top:${q.hy*100}%;font-size:${Math.round(h*.3)}px">${esc(lk.head)}</span>`:'')+
      (lk.hand?`<span class="ilju-acc" data-a="a" style="left:${q.ax*100}%;top:${q.ay*100}%;font-size:${Math.round(h*.26)}px">${esc(lk.hand)}</span>`:'')+`</span>`},
  name(v){v=v||cur();if(!ok(v))return '';const lk=look();const idx=lk.c!=null?lk.c:IDX[v[0]];return `${COLS[idx]} ${ANK[v[1]]}`},
  nick(){return look().name||''},
  look:()=>look(),
  /* 캐릭터 그림을 캔버스에 그림 (공유 카드용). cx: 가운데 x, by: 발끝 y */
  draw(ctx,cx,by,h,v){v=v||cur();if(!ok(v))return Promise.resolve(false);const lk=look();const an=EN[v[1]];const idx=lk.c!=null?lk.c:IDX[v[0]];const q=pos(lk,an);
    return new Promise(res=>{const img=new Image();img.onload=()=>{const fw=img.width/5,fh=img.height,w=h*fw/fh,x=cx-w/2,y=by-h;
      ctx.drawImage(img,idx*fw,0,fw,fh,x,y,w,h);ctx.textAlign='center';ctx.textBaseline='middle';
      if(lk.head){ctx.font=`${Math.round(h*.3)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;ctx.fillText(lk.head,x+w*q.hx,y+h*(q.hy+.05))}
      if(lk.hand){ctx.font=`${Math.round(h*.26)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;ctx.fillText(lk.hand,x+w*q.ax,y+h*(q.ay+.06))}
      res(true)};img.onerror=()=>res(false);img.src=src(v)})},
  /* 꾸미기 창: 털 색 · 머리/손 소품(끌어서 옮기기) · 이름 · AI 에이전트에게 말로 꾸미기 */
  edit(done){const v=cur();if(!v){alert('사주를 먼저 넣으면 내 일주 캐릭터가 생겨요!');return}
    let lk={...look()};const an=EN[v[1]];const old=document.getElementById('ilju-edit');if(old)old.remove();
    const w=document.createElement('div');w.id='ilju-edit';w.setAttribute('role','dialog');w.setAttribute('aria-label','내 캐릭터 꾸미기');
    const title=()=>{const idx=lk.c!=null?lk.c:IDX[v[0]];return esc(COLS[idx]+' '+ANK[v[1]])+(lk.name?` · ${esc(lk.name)}`:'')};
    const chips=(arr,key)=>arr.map(([e,l])=>`<button type="button" data-k="${key}" data-v="${e}" class="${(lk[key]||'')===e?'on':''}">${e||'✕'}<small>${l}</small></button>`).join('');
    const prev=()=>{const pv=w.querySelector('.ie-pic');if(pv)pv.innerHTML=ILJU.pic(v,170,lk);const t=w.querySelector('.ie-pv b');if(t)t.innerHTML=title()};
    const paint=()=>{const idx=lk.c!=null?lk.c:IDX[v[0]];
      w.innerHTML=`<div class="ie-box"><h3>내 캐릭터 꾸미기</h3><div class="ie-pv"><div class="ie-pic"></div><b></b><small>${v}일 · 소품은 손가락이나 마우스로 끌어서 옮길 수 있어</small></div>
        <div class="ie-ai"><b>🤖 AI 에이전트 범이에게 말로 꾸미기</b><div><input id="ie-say" maxlength="80" placeholder="예) 빨간 털에 왕관 씌우고 이름은 가연소"><button type="button" class="ie-go">꾸며 줘</button></div><small id="ie-ai-msg"></small></div>
        <p>털 색</p><div class="ie-row">${COLS.map((c,i)=>`<button type="button" data-k="c" data-v="${i}" class="${idx===i?'on':''}"><i style="background:${SW[i]}"></i><small>${c}</small></button>`).join('')}</div>
        <p>머리에 얹기</p><div class="ie-row">${chips(HEAD,'head')}</div>
        <p>손에 들기</p><div class="ie-row">${chips(HAND,'hand')}</div>
        <p>이름 짓기</p><input id="ie-name" maxlength="8" placeholder="예) 느긋이" value="${esc(lk.name||'')}">
        <div class="ie-btns"><button type="button" class="ie-x">닫기</button><button type="button" class="ie-ok">이대로 할래</button></div></div>`;prev()};
    paint();document.body.appendChild(w);
    /* 이름은 칠 때마다 위 미리보기에 바로 반영 */
    w.addEventListener('input',e=>{if(e.target.id==='ie-name'){lk.name=e.target.value.trim().slice(0,8);const t=w.querySelector('.ie-pv b');if(t)t.innerHTML=title()}});
    w.addEventListener('keydown',e=>{if(e.target.id==='ie-say'&&e.key==='Enter'){e.preventDefault();ask()}});
    /* 소품 끌어 옮기기 */
    w.addEventListener('pointerdown',e=>{const acc=e.target.closest('.ilju-acc');if(!acc)return;e.preventDefault();const box=acc.parentElement.getBoundingClientRect();
      const k=acc.dataset.a;try{acc.setPointerCapture(e.pointerId)}catch(x){}
      const mv=ev=>{const fx=Math.max(-.1,Math.min(1.1,(ev.clientX-box.left)/box.width)),fy=Math.max(-.15,Math.min(1.05,(ev.clientY-box.top)/box.height));
        acc.style.left=fx*100+'%';acc.style.top=fy*100+'%';if(k==='h'){lk.hx=fx;lk.hy=fy}else{lk.ax=fx;lk.ay=fy}};
      const up=()=>{acc.removeEventListener('pointermove',mv);acc.removeEventListener('pointerup',up);acc.removeEventListener('pointercancel',up)};
      acc.addEventListener('pointermove',mv);acc.addEventListener('pointerup',up);acc.addEventListener('pointercancel',up)});
    const keepName=()=>{const i=w.querySelector('#ie-name');if(i)i.value=lk.name||''};
    w.addEventListener('click',e=>{if(e.target===w){w.remove();return}const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('ie-x')){w.remove();return}
      if(b.classList.contains('ie-go')){ask();return}
      if(b.classList.contains('ie-ok')){try{localStorage.setItem(LKEY,JSON.stringify(lk))}catch(er){}w.remove();ILJU.apply();done&&done();return}
      const k=b.dataset.k;if(!k)return;lk[k]=k==='c'?+b.dataset.v:b.dataset.v;if(k==='head'){lk.hx=null;lk.hy=null}if(k==='hand'){lk.ax=null;lk.ay=null}
      const say=w.querySelector('#ie-say').value;paint();keepName();w.querySelector('#ie-say').value=say});
    /* AI 에이전트: 하고 싶은 말을 꾸미기 설정으로 바꿈 (AI를 못 쓰는 곳에서는 낱말로 알아듣기) */
    async function ask(){const inp=w.querySelector('#ie-say'),msg=w.querySelector('#ie-ai-msg');const t=(inp.value||'').trim();if(!t)return;
      msg.textContent='범이가 생각하는 중…';let r=null;
      try{const sample=window.claude&&window.claude.use?await Promise.race([window.claude.use('sample'),new Promise(x=>setTimeout(()=>x(null),6000))]):null;
        if(sample){const res=await sample([{role:'user',content:`너는 '소원길' 앱의 캐릭터 꾸미기 AI 에이전트 '범이'야. 사용자의 일주 캐릭터는 ${ANK[v[1]]}야.
지금 상태: ${JSON.stringify({털색:lk.c!=null?COLS[lk.c]:COLS[IDX[v[0]]],머리:lk.head,손:lk.hand,이름:lk.name})}
털색은 0=푸른 1=붉은 2=노란 3=흰(연회색) 4=검은 중 하나. 머리·손 소품은 그 물건을 나타내는 이모지 1개(없애려면 빈 문자열). 이름은 8자 이내.
사용자 말: "${t.replace(/"/g,"'")}"
바꿀 것만 담아 JSON 한 줄로만 답해. 형식: {"c":숫자,"head":"이모지","hand":"이모지","name":"이름","say":"범이가 하는 짧은 반말 한마디"}`}],{cache:false,modelTier:'quick'});
          const m=String(res&&res.text||'').match(/\{[\s\S]*\}/);if(m)r=JSON.parse(m[0])}}catch(e){r=null}
      if(!r)r=guess(t);
      if(Number.isInteger(r.c)&&r.c>=0&&r.c<5)lk.c=r.c;
      if(typeof r.head==='string'&&[...r.head].length<=4){lk.head=r.head;lk.hx=null;lk.hy=null}
      if(typeof r.hand==='string'&&[...r.hand].length<=4){lk.hand=r.hand;lk.ax=null;lk.ay=null}
      if(typeof r.name==='string'&&r.name.trim())lk.name=r.name.trim().slice(0,8);
      paint();keepName();w.querySelector('#ie-ai-msg').textContent='🐯 '+(r.say||'이렇게 꾸며 봤어! 마음에 들면 "이대로 할래"를 눌러 줘.')}
    function guess(t){const r={};const C=[[/파랑|파란|푸른|청/,0],[/빨강|빨간|붉은|적/,1],[/노랑|노란|황금|금색/,2],[/흰|하얀|회색|은색|백/,3],[/검정|검은|까만|흑/,4]];
      for(const [re,i] of C)if(re.test(t)){r.c=i;break}
      for(const [e,l] of HEAD)if(e&&t.includes(l))r.head=e;for(const [e,l] of HAND)if(e&&t.includes(l))r.hand=e;
      if(/모자|머리.*(빼|벗|없)/.test(t)&&/빼|벗|없/.test(t))r.head='';
      const n=t.match(/이름(?:은|을|는)?\s*['"]?([^\s'",.!]{1,8})/);if(n&&!/바꿔|지어/.test(n[1]))r.name=n[1];
      r.say=Object.keys(r).length?'말한 대로 꾸며 봤어!':'음… 잘 못 알아들었어. "빨간 털에 왕관"처럼 말해 줄래?';return r}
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
        if(!seen){seen=true;x=tx;y=ty}f.style.opacity='1';if(!raf)raf=requestAnimationFrame(step)},{passive:true});
      document.documentElement.addEventListener('mouseleave',()=>{f.style.opacity='0'});}
    f.innerHTML=this.pic(v,58);const sp=f.firstChild;if(sp){sp.style.margin='0';sp.style.filter='drop-shadow(0 3px 5px rgba(0,0,0,.35))'}
    const old=document.getElementById('ilju-cursor');if(old)old.remove()}
};
try{ILJU.apply()}catch(e){}
})();
