/* 범이 문자: 사주 이야기 마지막 [범이 문자] 장면을 아이폰 목업 + 문자(iMessage) 화면으로 보여 준다.
   stageFor·showRitual을 감싸서 쓴다. 필요한 파일: img/phone_frame.png, img/hong_smile.webp */
(function(){
const css=`
.bmsg{position:relative;height:min(76vh,640px);aspect-ratio:1104/2222;max-width:86vw;filter:drop-shadow(0 18px 40px rgba(0,0,0,.6));cursor:pointer}
.bmsg .frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
.bmsg .scr{position:absolute;left:5.5%;top:2.2%;width:89%;height:95.6%;background:#fff;overflow:hidden;display:flex;flex-direction:column;
 font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Pretendard','Noto Sans KR',sans-serif;color:#000;border-radius:13%/6.5%}
.bmsg .sb{display:flex;justify-content:space-between;align-items:center;padding:3.2% 9% 0;font-size:clamp(10px,1.9vh,14px);font-weight:600;height:5.5%}
.bmsg .sb i{font-style:normal;letter-spacing:1px;font-size:.85em}
.bmsg .hd{display:flex;flex-direction:column;align-items:center;padding:2.5% 0 2.5%;border-bottom:1px solid #e5e5ea;background:#f7f7f8;position:relative}
.bmsg .hd .bk{position:absolute;left:5%;top:38%;color:#0a84ff;font-size:clamp(16px,3vh,24px);line-height:1}
.bmsg .hd img{width:clamp(34px,7vh,54px);height:clamp(34px,7vh,54px);border-radius:50%;object-fit:cover;object-position:50% 18%;background:#d9d9de}
.bmsg .hd b{font-size:clamp(10px,1.6vh,12px);font-weight:500;margin-top:4px;color:#111}
.bmsg .hd b:after{content:' ›';color:#8e8e93}
.bmsg .body{flex:1;padding:4% 5%;display:flex;flex-direction:column;gap:6px;overflow:hidden}
.bmsg .dt{text-align:center;font-size:clamp(9px,1.4vh,11px);color:#8e8e93;margin:2px 0 6px}
.bmsg .dt b{font-weight:600}
.bmsg .bmb{align-self:flex-start;max-width:78%;background:#e9e9eb;color:#000;border-radius:18px;padding:8px 12px;font-size:clamp(12px,2vh,15px);line-height:1.38;
 position:relative;display:none;transform-origin:left bottom;word-break:keep-all}
.bmsg .bmb.show{display:block;animation:bmin .35s cubic-bezier(.3,1.4,.6,1)}
@keyframes bmin{from{opacity:0;transform:translateY(8px) scale(.94)}to{opacity:1;transform:none}}
.bmsg .bmb.last:before{content:"";position:absolute;left:-6px;bottom:0;width:16px;height:16px;background:#e9e9eb;border-bottom-right-radius:14px}
.bmsg .bmb.last:after{content:"";position:absolute;left:-10px;bottom:0;width:10px;height:16px;background:#fff;border-bottom-right-radius:10px}
.bmsg .bmb.me{align-self:flex-end;background:#0a84ff;color:#fff;transform-origin:right bottom}
.bmsg .typing{align-self:flex-start;background:#e9e9eb;border-radius:18px;padding:10px 13px;display:none;gap:4px}
.bmsg .typing.on{display:flex}
.bmsg .typing i{width:7px;height:7px;border-radius:50%;background:#8e8e93;animation:bmdot 1s infinite}
.bmsg .typing i:nth-child(2){animation-delay:.15s}.bmsg .typing i:nth-child(3){animation-delay:.3s}
@keyframes bmdot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.bmsg .rd{align-self:flex-end;font-size:clamp(9px,1.3vh,11px);color:#8e8e93;opacity:0;transition:opacity .3s}
.bmsg .rd.show{opacity:1}
.bmsg .inp{display:flex;align-items:center;gap:8px;padding:2.5% 5% 6%}
.bmsg .inp .pl{width:clamp(22px,3.6vh,28px);height:clamp(22px,3.6vh,28px);border-radius:50%;background:#e9e9eb;color:#8e8e93;display:grid;place-items:center;font-size:clamp(14px,2.4vh,18px);flex:none}
.bmsg .inp .fd{flex:1;border:1px solid #d1d1d6;border-radius:18px;padding:5px 12px;font-size:clamp(11px,1.8vh,14px);color:#c7c7cc;display:flex;justify-content:space-between;align-items:center}
.bmsg .inp .fd s{text-decoration:none;color:#8e8e93}
.bmsg .home{position:absolute;bottom:1.6%;left:50%;transform:translateX(-50%);width:36%;height:5px;border-radius:3px;background:#111}
/* 문자가 다 도착하면 휴대폰 아래에 '누르면 돌아가요' 안내 (휴대폰 화면에서는 아래 대사 창이 숨겨져 있어서) */
.bmsg .bhint{position:absolute;left:50%;top:calc(100% + 14px);transform:translate(-50%,4px);white-space:nowrap;font-size:13px;letter-spacing:.02em;color:#e9dcc2;opacity:0;transition:opacity .6s,transform .6s;pointer-events:none}
.bmsg .bhint.on{opacity:.85;transform:translate(-50%,0);animation:bhint 2.4s ease-in-out .6s infinite}
@keyframes bhint{0%,100%{opacity:.85}50%{opacity:.45}}
#ritual .rstage:has(.bmsg){top:7vh;transform:none!important}
#ritual:has(.bmsg) .cap{visibility:hidden}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 문장 끝(? ! . ~ ,)에서 말풍선을 2~3개로 나눈다 */
function split(t){
 const p=t.match(/[^?!.~]+[?!.~]+|[^?!.~]+$/g)||[t];const out=[];
 p.map(s=>s.trim()).filter(Boolean).forEach(s=>{if(out.length&&(out[out.length-1].length<6||out.length>=3))out[out.length-1]+=' '+s;else out.push(s)});
 return out}
function now(){const d=new Date(),h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0');return (h%12||12)+':'+m}
function phoneHTML(text){
 const bubbles=split(text).map(b=>window.VOICE?VOICE.hong(b):b);
 return `<div class="bmsg" id="bmsg"><img class="frame" src="img/phone_frame.png" alt="">
 <div class="scr"><div class="sb"><span>8:00</span><i>▂▄▆ ᯤ ▭</i></div>
  <div class="hd"><span class="bk">‹</span><img src="img/hong_smile.webp" alt="범이"><b>범이</b></div>
  <div class="body"><div class="dt"><b>문자 메시지</b><br>오늘 오전 8:00</div>
   ${bubbles.map((b,k)=>`<div class="bmb${k===bubbles.length-1?' last':''}">${esc(b)}</div>`).join('')}
   <div class="typing"><i></i><i></i><i></i></div></div>
  <div class="inp"><span class="pl">+</span><span class="fd">문자 메시지<s>🎤</s></span></div>
  <div class="home"></div></div><div class="bhint">화면을 누르면 돌아가요</div></div>`}

const oStage=window.stageFor;
if(typeof oStage==='function')window.stageFor=function(t){
 if(/^\[범이 문자\]/.test(t)){return {html:phoneHTML(t.replace(/^\[범이 문자\]\s*/,'')),bmsg:true}}
 return oStage.apply(this,arguments)};

/* 말풍선이 하나씩 도착: 입력 중(…) → 말풍선 */
let timers=[];
function play(){timers.forEach(clearTimeout);timers=[];const box=document.getElementById('bmsg');if(!box)return;
 const bs=[...box.querySelectorAll('.bmb')],ty=box.querySelector('.typing'),body=box.querySelector('.body');
 let t=500;
 bs.forEach((b,k)=>{
  timers.push(setTimeout(()=>{ty.classList.add('on');body.insertBefore(ty,b)},t));t+=900+Math.min(900,b.textContent.length*18);
  timers.push(setTimeout(()=>{ty.classList.remove('on');b.classList.add('show');try{window.SWG&&SWG.sfx(k===0?'sfx_beomi_pop':'sfx_click',k===0?.55:.3)}catch(e){}},t));t+=350});
 timers.push(setTimeout(()=>{const h=box.querySelector('.bhint');h&&h.classList.add('on')},t+500));
 if(typeof rLock!=='undefined')rLock=Date.now()+Math.min(t,4500)}
const oShow=window.showRitual;
if(typeof oShow==='function')window.showRitual=function(){const r=oShow.apply(this,arguments);try{if(document.getElementById('bmsg'))play();else{timers.forEach(clearTimeout);timers=[]}}catch(e){}return r};
})();
