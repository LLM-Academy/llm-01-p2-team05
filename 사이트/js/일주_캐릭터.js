/* 일주 캐릭터: 날 기둥(일주)의 띠 동물 12마리 × 천간 색 5가지 = 60가지.
   그림은 동물마다 한 장(img/zodiac/<동물>.webp)에 木·火·土·金·水 다섯 색이 가로로 들어 있음.
   사주를 넣으면 범이가 '너는 ○○ ○○야!' 하고 알려 주고, 그 캐릭터가 마우스를 따라다님., 이 기기에는 일주 두 글자만 기억해 둠. */
(function(){
const EN={子:'rat',丑:'ox',寅:'tiger',卯:'rabbit',辰:'dragon',巳:'snake',午:'horse',未:'sheep',申:'monkey',酉:'rooster',戌:'dog',亥:'pig'};
const AR={sheep:.939,dragon:1.136,monkey:.967,ox:1.061,dog:.994,tiger:.827,horse:.788,rooster:.755,rat:.764,rabbit:.633,snake:.758,pig:.988};
const IDX={甲:0,乙:0,丙:1,丁:1,戊:2,己:2,庚:3,辛:3,壬:4,癸:4};
const KEY='mdm_ilju';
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
st.textContent='.ilju-pic{display:block;margin:10px auto 2px;background-repeat:no-repeat;background-size:500% 100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18))}';
document.head.appendChild(st);
window.ILJU={
  get:cur,
  /* 말풍선 등에 넣는 캐릭터 그림 */
  pic(v,h){v=v||cur();if(!ok(v))return '';h=h||120;const a=AR[EN[v[1]]]||1;
    return `<span class="ilju-pic" role="img" aria-label="내 일주 캐릭터" style="width:${Math.round(h*a)}px;height:${h}px;background-image:url('${src(v)}');background-position:${IDX[v[0]]*25}% 50%"></span>`},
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
