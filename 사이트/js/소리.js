/* 소원길 소리: 배경음악 2곡 + 효과음. 첫 터치 뒤에만 재생(브라우저 자동재생 규칙), 오른쪽 아래 버튼으로 끄고 켜기. */
(function(){
const A=n=>{const a=new Audio('sound/'+n+'.mp3');a.preload='auto';return a};
const BGM={main:A('bgm_main_soweongil'),story:A('bgm_saju_story')};Object.values(BGM).forEach(a=>{a.loop=true;a.volume=0});
let on=true;try{on=localStorage.getItem('swg_sound')!=='off'}catch(e){}
let cur=null,unlocked=false;
function fade(a,to,ms){const from=a.volume,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*Math.max(0,k)));if(k<1)requestAnimationFrame(f);else if(to===0)a.pause()})(t0)}
function bgm(k){if(cur===k&&!BGM[k].paused)return;const prev=cur;cur=k;if(!on||!unlocked)return;if(prev&&BGM[prev]&&prev!==k)fade(BGM[prev],0,900);const a=BGM[k];a.play().then(()=>fade(a,.35,1200)).catch(()=>{})}
function sfx(n,v){if(!on||!unlocked)return;const a=A(n);a.volume=v||.6;a.play().catch(()=>{})}
window.SWG={bgm,sfx};
const btn=document.createElement('button');btn.id='swgSnd';btn.setAttribute('aria-label','소리 켜기/끄기');
btn.style.cssText='position:fixed;right:14px;bottom:14px;z-index:400;width:44px;height:44px;border-radius:50%;border:1px solid rgba(227,183,122,.6);background:rgba(5,10,10,.7);color:#e3b77a;font-size:18px;cursor:pointer';
const paint=()=>btn.textContent=on?'🔊':'🔈';paint();
btn.onclick=e=>{e.stopPropagation();on=!on;try{localStorage.setItem('swg_sound',on?'on':'off')}catch(x){}paint();
  if(on){unlocked=true;const k=cur||'main';cur=null;bgm(k)}else Object.values(BGM).forEach(a=>fade(a,0,400))};
document.body.appendChild(btn);
addEventListener('pointerdown',()=>{if(!unlocked){unlocked=true;bgm(cur||'main')}},{capture:true});
document.addEventListener('click',e=>{const b=e.target.closest('button,a.enter-s');if(b&&b!==btn)click()},true);
const wrap=(name,fn)=>{const o=window[name];if(typeof o!=='function')return;window[name]=function(){const r=o.apply(this,arguments);try{fn.apply(this,arguments)}catch(e){}return r}};
wrap('startPrologue',()=>{sfx('sfx_enter',.5);bgm('story')});
/* 대사를 넘길 때마다 딸깍 (프롤로그·사주 이야기·안내 대화 모두) */
let lastClick=0;const click=()=>{const t=Date.now();if(t-lastClick<150)return;lastClick=t;sfx('sfx_click',.35)};
wrap('vnAdvance',click);
/* 프롤로그: 이름 적은 등불이 켜질 때 */
wrap('showScene',i=>{try{if(PROLOGUE[i]&&PROLOGUE[i].lamp)sfx('sfx_lamp_on',.6)}catch(e){}});
wrap('quickStart',()=>{if(document.getElementById('qBirth').value)sfx('sfx_wind_chime',.5)});
wrap('submitSaju',()=>bgm('story'));
wrap('openToon',()=>{sfx('sfx_place_reveal',.55);bgm('story')});
wrap('toonPalm',()=>sfx('sfx_buff',.65));
wrap('closeToon',()=>bgm('main'));
wrap('enter',()=>{sfx('sfx_temple_bell',.5)});
wrap('exitStage',()=>{sfx('sfx_light_off',.4);bgm('main')});
wrap('endPrologue',()=>bgm('main'));
wrap('sajuStory',()=>{sfx('sfx_beomi_pop',.5);bgm('story')});
wrap('startGuideAt',()=>sfx('sfx_beomi_pop',.45));
/* 사주 이야기 화면: 한지에 글씨 → 붓 소리, 나침반 → 패철 소리 */
wrap('showRitual',()=>{const st=document.getElementById('rstage');if(!st)return;if(st.querySelector('.hanji'))sfx('sfx_brush',.55);else if(st.querySelector('.compass'))sfx('sfx_compass_spin',.5);});
})();
