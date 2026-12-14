/* 코스 오프닝: 윤 도령·범이가 먼저 말을 걸고 "코스 먼저 볼래? 하나씩 같이 짤래?"를 물어본다.
   - 코스 먼저 → 족자가 위에서 아래로 쫙 펼쳐지며 오늘 코스 요약(순서·실제 이동시간)과 낙관이 찍힘 → 눌러서 코스 화면으로
   - 같이 짜기 → 기존 윤 도령 대화(vnOpen)로 바로 이어짐
   필요: img/yun_*.webp, img/hong_*.webp, img/story/한지_스크롤_배경.png (이미 있는 그림만 씀) */
(function(){
const ELC={木:'#4f9a5a',火:'#c8553f',土:'#b8923f',金:'#8d969c',水:'#2f4a70'};
const ICON={place:'★',eat:'🍚',cafe:'☕',walk:'🌿',spot:'🌿'};
const css=`
#co{position:fixed;inset:0;z-index:14;display:none;overflow:hidden;font-family:'Gowun Batang',serif;color:#3a2a18;
 background:radial-gradient(ellipse at 50% 35%,rgba(255,240,205,.0),rgba(40,24,10,.55)),#e9dbbd url('img/story/한지_스크롤_배경.png') center/440px auto}
#co.on{display:block;animation:coIn .45s ease}
@keyframes coIn{from{opacity:0}}
#co .glow{position:absolute;left:50%;top:38%;width:120vmin;height:120vmin;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,var(--elc) 0,transparent 62%);opacity:.22;animation:coGlow 5s ease-in-out infinite}
@keyframes coGlow{50%{opacity:.34;transform:translate(-50%,-50%) scale(1.05)}}
.co-chat{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;max-width:520px;margin:0 auto;padding:0 14px calc(18px + env(safe-area-inset-bottom))}
.co-head{position:absolute;top:calc(18px + env(safe-area-inset-top));left:0;right:0;text-align:center}
.co-head small{display:inline-block;padding:4px 14px;border-radius:99px;background:rgba(255,250,238,.85);border:1px solid rgba(154,106,46,.35);color:#9a6a2e;font-size:13px;letter-spacing:.06em}
.co-head b{display:block;font-family:'Nanum Brush Script',serif;font-size:clamp(46px,13vw,68px);line-height:1.05;margin-top:6px;color:#2a1d10}
.co-ppl{position:absolute;left:0;right:0;top:26%;bottom:44%;display:flex;justify-content:space-between;align-items:flex-end;max-width:520px;margin:0 auto;pointer-events:none}
.co-ppl img{height:100%;max-height:340px;width:auto;filter:drop-shadow(0 10px 18px rgba(40,25,10,.35));transition:transform .4s,filter .4s;transform:translateY(14px);opacity:0;animation:coUp .6s ease forwards}
.co-ppl img.h{animation-delay:.25s;transform-origin:bottom}
.co-ppl img.dim{filter:drop-shadow(0 10px 18px rgba(40,25,10,.35)) brightness(.72)}
@keyframes coUp{to{transform:none;opacity:1}}
.co-log{display:flex;flex-direction:column;gap:8px;max-height:38vh;overflow:auto;padding-bottom:6px}
.co-b{max-width:84%;padding:11px 15px;border-radius:16px;font-size:15.5px;line-height:1.6;box-shadow:0 3px 10px rgba(60,35,10,.18);animation:coB .35s ease}
.co-b i{display:block;font-style:normal;font-size:12px;font-weight:700;margin-bottom:2px}
.co-b.y{align-self:flex-start;background:#fffaf0;border:1px solid #e2cfa6;border-bottom-left-radius:4px}.co-b.y i{color:#5a3e1e}
.co-b.h{align-self:flex-end;background:#fff1dc;border:1px solid #f0c38a;border-bottom-right-radius:4px}.co-b.h i{color:#c06a1e}
.co-b.me{align-self:flex-end;background:#3a2614;color:#f6e3b4;border-bottom-right-radius:4px}
@keyframes coB{from{opacity:0;transform:translateY(8px)}}
.co-dots{align-self:flex-start;padding:10px 14px;border-radius:14px;background:#fffaf0;font-size:18px;letter-spacing:3px;color:#9a6a2e}
.co-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;opacity:0;transform:translateY(8px);transition:.35s}
.co-opts.on{opacity:1;transform:none}
.co-opts button{min-height:64px;border-radius:14px;border:1.5px solid #8a5a24;background:#fffaf0;color:#3a2614;font:700 15px 'Gowun Batang',serif;cursor:pointer;line-height:1.35;padding:8px}
.co-opts button small{display:block;font-weight:400;font-size:12px;color:#8a6a46;margin-top:2px}
.co-opts button.main{background:#3a2614;color:#f6e3b4;border-color:#3a2614}.co-opts button.main small{color:#d9c39a}
.co-skip{position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;border:0;background:rgba(58,38,20,.12);color:#5a3e1e;border-radius:99px;padding:6px 12px;font-size:12px;cursor:pointer}
/* 족자 */
.co-scr{position:absolute;inset:0;display:none;align-items:flex-start;justify-content:center;padding-top:calc(30px + env(safe-area-inset-top));background:rgba(30,18,8,.55)}
.co-scr.on{display:flex;animation:coIn .3s}
.jz{position:relative;width:min(380px,86vw)}
.jz-rod{position:relative;z-index:3;height:22px;margin:0 -16px;border-radius:11px;background:linear-gradient(#7a4a22,#4a2a10 55%,#2e1808);box-shadow:0 4px 10px rgba(0,0,0,.4)}
.jz-rod::before,.jz-rod::after{content:"";position:absolute;top:-4px;width:20px;height:30px;border-radius:8px;background:linear-gradient(#c9a35f,#8a6424)}
.jz-rod::before{left:-8px}.jz-rod::after{right:-8px}
.jz-rod.top .cord{position:absolute;left:50%;top:-34px;width:2px;height:34px;background:#6a3a1a;transform:translateX(-50%)}
.jz-paper{position:relative;z-index:2;margin:0 2px;height:0;overflow:hidden;background:#f7efdc url('img/story/한지_스크롤_배경.png') center/360px auto;border-left:10px solid #6b3f22;border-right:10px solid #6b3f22;box-shadow:inset 0 0 40px rgba(120,80,30,.25);transition:height 1.15s cubic-bezier(.45,.05,.25,1)}
.jz-in{padding:22px 20px 26px;text-align:center}
.jz-in small{color:#9a6a2e;font-size:12.5px;letter-spacing:.12em}
.jz-in h2{margin:4px 0 2px;font-family:'Nanum Brush Script',serif;font-weight:400;font-size:52px;line-height:1.05;color:#1e1408}
.jz-in .say{font-size:14px;color:#6a4a26;margin:0 0 12px;line-height:1.6}
.jz-sum{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.jz-sum span{font-size:12.5px;padding:3px 10px;border-radius:99px;background:rgba(90,62,30,.08);border:1px solid rgba(90,62,30,.2)}
.jz-route{list-style:none;margin:0 auto;padding:0;max-width:290px;text-align:left}
.jz-route li{position:relative;display:flex;gap:10px;align-items:flex-start;padding:0 0 14px 0}
.jz-route li .n{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;background:#5a3e1e;box-shadow:0 0 0 3px #f7efdc}
.jz-route li:not(:last-child)::after{content:"";position:absolute;left:13px;top:30px;bottom:2px;border-left:2px dashed rgba(90,62,30,.45)}
.jz-route b{display:block;font-size:15px}.jz-route em{display:block;font-style:normal;font-size:12px;color:#8a6a46;margin-top:1px}
.jz-seal{position:absolute;right:18px;bottom:62px;width:58px;height:58px;border-radius:8px;border:3px solid #b3261e;color:#b3261e;display:flex;align-items:center;justify-content:center;font:900 30px 'Nanum Myeongjo',serif;transform:rotate(-8deg) scale(2.4);opacity:0;background:rgba(179,38,30,.06)}
.jz-seal.on{animation:seal .35s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes seal{to{transform:rotate(-8deg) scale(1);opacity:.92}}
.jz.shake{animation:shake .25s}@keyframes shake{25%{transform:translateY(3px)}75%{transform:translateY(-2px)}}
.jz-go{display:block;margin:16px auto 0;padding:12px 26px;border:0;border-radius:99px;background:#3a2614;color:#f6e3b4;font:700 15px 'Gowun Batang',serif;cursor:pointer;opacity:0;transition:.4s}
.jz-go.on{opacity:1}
`;
const $=id=>document.getElementById(id);
function ensure(){if($('co'))return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const d=document.createElement('div');d.id='co';d.innerHTML=`<div class="glow"></div><button class="co-skip" id="co-skip">건너뛰기</button>
  <div class="co-head"><small id="co-sub"></small><b id="co-name"></b></div>
  <div class="co-ppl"><img class="y" id="co-yun" alt="윤 도령"><img class="h" id="co-hong" alt="범이"></div>
  <div class="co-chat"><div class="co-log" id="co-log"></div><div class="co-opts" id="co-opts">
   <button class="main" id="co-a">📜 코스 먼저 볼래<small>다 짜 둔 하루를 족자로 펼쳐 줘</small></button>
   <button id="co-b">💬 하나씩 같이 짤래<small>윤 도령·범이랑 골라 가며</small></button></div></div>
  <div class="co-scr" id="co-scr"><div class="jz" id="jz"><div class="jz-rod top"><i class="cord"></i></div><div class="jz-paper" id="jz-paper"><div class="jz-in" id="jz-in"></div></div><div class="jz-rod"></div><div class="jz-seal" id="jz-seal"></div></div></div>`;
 document.body.appendChild(d)}
let T=[];const later=(f,ms)=>T.push(setTimeout(f,ms));
function face(img,who,f){img.src=`img/${who}_${f}.webp`;img.onerror=()=>{img.onerror=null;img.src=`img/${who}_smile.webp`}}
function say(who,text){const log=$('co-log');const dots=document.createElement('div');dots.className='co-dots';dots.textContent='···';log.appendChild(dots);log.scrollTop=log.scrollHeight;
 return new Promise(r=>later(()=>{dots.remove();const b=document.createElement('div');b.className='co-b '+(who==='윤'?'y':who==='범이'?'h':'me');b.innerHTML=(who==='나'?'':`<i>${who==='윤'?'윤 도령':'범이'}</i>`)+text;log.appendChild(b);log.scrollTop=log.scrollHeight;
  $('co-yun').classList.toggle('dim',who==='범이');$('co-hong').classList.toggle('dim',who==='윤');r()},Math.min(1300,450+text.length*18)))}
window.CourseOpening={play(S,ctx){const {P,ELNAME,legMin,legText,introEnd,vnOpen,esc}=ctx;ensure();T.forEach(clearTimeout);T=[];
 const p=P[S.id],el=p.el,co=$('co');co.style.setProperty('--elc',ELC[el]||'#b8923f');
 let nm='';try{nm=(window.state&&(state.name||state.nick))||''}catch(e){}
 $('co-sub').textContent=`${p.region} · ${ELNAME[el]} 기운 하루 코스`;$('co-name').textContent=p.name;$('co-log').innerHTML='';$('co-opts').classList.remove('on');$('co-scr').classList.remove('on');
 face($('co-yun'),'yun','smile');face($('co-hong'),'hong','excited');co.classList.add('on');
 const done=()=>{co.classList.remove('on');T.forEach(clearTimeout);introEnd()};
 $('co-skip').onclick=done;
 (async()=>{await say('윤',`${nm?esc(nm)+', ':''}<b>${esc(p.name)}</b>까지 잘 왔어. 여기는 <b>${ELNAME[el]}</b> 기운이 모이는 자리야.`);
  face($('co-hong'),'hong','wink');await say('범이','오늘 하루 코스, 내가 벌써 다 짜 놨지롱! 바로 볼래? 아니면 우리랑 하나씩 골라 볼래?');
  $('co-opts').classList.add('on')})();
 $('co-b').onclick=async()=>{$('co-opts').classList.remove('on');await say('나','하나씩 같이 짤래');face($('co-yun'),'yun','grin');await say('윤','좋아, 천천히 물어볼게. 마음 가는 대로 골라 줘.');later(()=>{done();try{vnOpen()}catch(e){}},500)};
 $('co-a').onclick=async()=>{$('co-opts').classList.remove('on');await say('나','코스 먼저 볼래');face($('co-hong'),'hong','proud');await say('범이','짠! 족자 펼친다~');later(()=>unroll(S,ctx,done),350)}},
};
function unroll(S,ctx,done){const {P,ELNAME,legMin,legText,esc}=ctx;const p=P[S.id];const st=S.steps;
 let tot=0,car=0;for(let i=1;i<st.length;i++){const L=legMin(st[i-1],st[i]);tot+=L.m;if(!L.w)car=1}
 const stay=st.length*50;const hrs=Math.round((tot+stay)/30)/2;
 $('jz-in').innerHTML=`<small>${esc(p.region)} · ${ELNAME[p.el]} 기운</small><h2>${esc(p.name)}</h2><p class="say">${esc(p.title||'')}</p>
  <div class="jz-sum"><span>${st.length}곳</span><span>약 ${hrs}시간</span><span>${car?'🚗 차로 이동':'🚶 걸어서'}</span><span>이동 ${tot}분</span></div>
  <ol class="jz-route">${st.map((s,i)=>`<li><span class="n" style="${i?'':'background:#b3261e'}">${i?i+1:'★'}</span><div><b>${({place:'',eat:'🍚 ',cafe:'☕ ',walk:'🌿 ',spot:'🌿 '})[s.type]||''}${esc(String(s.h).replace(/\s*\(.*?\)\s*/g,' ').trim())}</b><em>${i?esc(legText(st[i-1],s)):'출발 · 기운 받기'}</em></div></li>`).join('')}</ol>
  <button class="jz-go" id="jz-go">족자 속 길 따라가기 →</button>`;
 const seal=$('jz-seal');seal.textContent=p.el;seal.classList.remove('on');$('co-scr').classList.add('on');
 const paper=$('jz-paper');paper.style.height='0px';const H=$('jz-in').scrollHeight;const maxH=window.innerHeight-130;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{paper.style.height=Math.min(H,maxH)+'px';if(H>maxH)paper.style.overflowY='auto'}));
 later(()=>{seal.classList.add('on');later(()=>{$('jz').classList.add('shake');try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}$('jz-go').classList.add('on')},300)},1250);
 $('jz-go').onclick=done;}
})();
