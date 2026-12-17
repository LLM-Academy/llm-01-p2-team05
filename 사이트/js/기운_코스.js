/* 기운 코스 — 명당 하나를 중심으로 하루 코스를 보여 주는 화면.
   1) 오프닝: 윤이 붓으로 슥슥 긋고 장소 이름이 써진다
   2) 코스: 사진 스티커 콜라주 + 붓길로 이은 정거장, 범이가 길을 따라 걸으며 소개
   3) 미연시: 윤·범이가 육하원칙으로 물어보며 코스를 다시 짜 준다 (직접 말하면 AI가 대답)
   필요한 전역: P, state, ELNAME, hkFor, esc, todayStr, AROUND, mapGo */
(function(){
'use strict';

/* ================= 스타일 ================= */
const css = `
#course{position:fixed;inset:0;z-index:70;background:#efe3c8 url('img/story/한지_스크롤_배경.png');background-size:440px auto;display:none;overflow:auto;-webkit-overflow-scrolling:touch;color:#3a2a18}
#course.on{display:block}
.cs-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:12px 18px;background:linear-gradient(#efe3c8 65%,rgba(239,227,200,0))}
.cs-top b{font-family:'Gowun Batang',serif;color:#5a3e1e;font-size:18px}
.cs-top .close{margin-left:auto;width:40px;height:40px;border-radius:50%;background:rgba(30,20,8,.12);border:none;color:#3a2a18;font-size:22px;line-height:1;cursor:pointer}
.cs-wrap{position:relative;max-width:620px;margin:0 auto;padding:0 16px 120px}
/* 코스 전체를 족자 안에: 족자 그림을 테두리 그림으로 늘려 씀 */
.cs-wrap{--s:.5;width:calc(100% - 48px);max-width:700px;margin:18px auto 40px;padding:20px 44px 90px;border-style:solid;border-color:transparent;border-width:calc(130px*var(--s)) calc(13px*var(--s)) calc(70px*var(--s));
  border-image-source:url('img/story/족자.webp');border-image-slice:130 128 70 128 fill;border-image-width:calc(130px*var(--s)) calc(128px*var(--s)) calc(70px*var(--s));border-image-outset:0 calc(115px*var(--s));border-image-repeat:stretch round}
.cs-wrap.unroll{animation:csUnroll 1.4s cubic-bezier(.55,.05,.3,1) both}
@keyframes csUnroll{from{clip-path:inset(0 -80px calc(100% - 90px) -80px)}to{clip-path:inset(0 -80px 0 -80px)}}
@media (max-width:760px){.cs-wrap{--s:.34;width:calc(100% - 30px);padding:12px 18px 80px}}

/* ===== 첫 인사: 명당 이름 + 오행 빛무리 + 윤(왼)·범이(오) 대화 ===== */
.cs-greet{position:fixed;inset:0;z-index:13;display:flex;flex-direction:column;align-items:center;background:#1c140d;overflow:hidden;animation:csIn .4s ease}
.cs-greet .gl{position:absolute;left:50%;top:38%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:radial-gradient(circle,var(--elc) 0,rgba(0,0,0,0) 42%);opacity:.0;animation:glIn 1.6s ease .2s forwards,glPulse 4s ease-in-out 1.8s infinite}
@keyframes glIn{to{opacity:.75}}@keyframes glPulse{50%{transform:scale(1.06);opacity:.6}}
.cs-greet .gn{position:relative;margin-top:max(56px,7vh);text-align:center;color:#fff6e2}
.cs-greet .gn small{display:block;font-size:13px;letter-spacing:.12em;color:var(--elc);font-weight:700;filter:brightness(1.4)}
.cs-greet .gn b{display:block;font-family:'Nanum Brush Script','Gowun Batang',serif;font-size:clamp(48px,10vw,86px);line-height:1.05;text-shadow:0 0 24px var(--elc)}
.cs-greet .ch{position:absolute;bottom:0;height:min(58vh,520px);width:auto;transition:filter .35s,transform .35s;filter:brightness(.45) saturate(.7);pointer-events:none}
.cs-greet .ch.yun{left:max(-4vw,calc(50% - 560px))}
.cs-greet .ch.hong{right:max(-2vw,calc(50% - 540px));height:min(44vh,400px)}
.cs-greet .ch.on{filter:none;transform:translateY(-6px)}
.cs-greet .talk-area{position:relative;z-index:2;margin-top:auto;margin-bottom:max(28px,5vh);width:min(560px,92vw);display:flex;flex-direction:column;gap:10px}
.cs-greet .gb{max-width:78%;padding:12px 16px;border-radius:20px;background:#fffaf0;color:#2a1d10;font-size:16px;line-height:1.55;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:gbIn .35s cubic-bezier(.3,1.4,.5,1)}
.cs-greet .gb i{display:block;font-style:normal;font-size:12px;font-weight:800;margin-bottom:2px;color:#8a5a1e}
.cs-greet .gb.y{align-self:flex-start;border-bottom-left-radius:6px}
.cs-greet .gb.h{align-self:flex-end;border-bottom-right-radius:6px;background:#fff1d6}
.cs-greet .gb.dots{padding:12px 18px;letter-spacing:4px;font-weight:900;color:#8a6a44}
.cs-greet .gb.dots span{animation:dotB 1s infinite}.cs-greet .gb.dots span:nth-child(2){animation-delay:.15s}.cs-greet .gb.dots span:nth-child(3){animation-delay:.3s}
@keyframes dotB{50%{opacity:.25}}@keyframes gbIn{from{opacity:0;transform:translateY(10px) scale(.95)}}
.cs-greet .gbtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;animation:gbIn .4s ease}
.cs-greet .gbtns button{border:0;border-radius:999px;padding:13px 20px;font:inherit;font-size:16px;font-weight:800;cursor:pointer;background:#fff6e2;color:#3a2a18;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.cs-greet .gbtns button.p{background:linear-gradient(#c0392b,#8e1f16);color:#fff6e2}
@media (max-width:760px){.cs-greet .ch{height:42vh}.cs-greet .ch.hong{height:30vh}.cs-greet .gb{font-size:15px}.cs-greet .talk-area{margin-bottom:24px}}
/* ===== 족자 ===== */
.cs-jokja{position:relative;display:flex;justify-content:center;padding:6px 0 18px}
.jk.still{animation:none;clip-path:none}.jk.still .jk-rod{display:none}.jk.still .jk-seal{animation:none;opacity:1;transform:rotate(-8deg) scale(1)}
.jk{position:relative;height:min(94vh,1180px);aspect-ratio:600/1200;max-width:96vw;background:url('img/story/족자.webp') center/100% 100% no-repeat;clip-path:inset(0 0 89% 0);animation:jkOpen 1s cubic-bezier(.55,.05,.3,1) .15s forwards;filter:drop-shadow(0 14px 30px rgba(0,0,0,.5))}
@keyframes jkOpen{to{clip-path:inset(0 0 0 0)}}
.jk-rod{position:absolute;left:12%;right:12%;height:2.4%;top:9%;border-radius:99px;background:linear-gradient(#a06a3a,#6a3e1c 50%,#4a2a10);box-shadow:0 4px 8px rgba(0,0,0,.4);animation:jkRod 1s cubic-bezier(.55,.05,.3,1) .15s forwards}
@keyframes jkRod{80%{opacity:1}to{top:95%;opacity:0}}
.jk.shake{animation:jkOpen 0s forwards,jkShake .5s ease}
@keyframes jkShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-1.4deg)}55%{transform:rotate(1deg)}80%{transform:rotate(-.4deg)}}
.jk-in{position:absolute;left:23.5%;right:23.5%;top:12%;bottom:9%;display:flex;flex-direction:column;align-items:center;text-align:center;color:#2a1d10;overflow:hidden}
.jk-in .nm{font-family:'Nanum Brush Script','Gowun Batang',serif;font-size:clamp(28px,5.4vh,58px);line-height:1.05;margin-top:2%}
.jk-in .lg{font-family:'Gowun Batang',serif;font-size:clamp(11px,1.6vh,15px);line-height:1.55;color:#5a3e1e;margin:6px 0 8px}
.jk-in .sm{font-size:clamp(10px,1.4vh,13px);font-weight:800;color:#7a1e1e;padding:5px 10px;border-top:1px solid rgba(122,30,30,.35);border-bottom:1px solid rgba(122,30,30,.35)}
.jk-in ol{list-style:none;margin:10px 0 0;padding:0;width:100%;flex:1;display:flex;flex-direction:column;justify-content:flex-start;gap:0;margin-top:14px}
.jk-in li{display:flex;align-items:center;gap:7px;text-align:left;font-family:'Gowun Batang',serif;font-size:clamp(11px,1.65vh,15px);font-weight:700;line-height:1.3}
.jk-in li i{flex:none;width:2.1em;height:2.1em;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:.82em;color:#fff6e2;background:#5a3e1e}
.jk-in li.st i{background:#a52a2a}
.jk-in .lgx{padding:3px 0 3px 2.6em;text-align:left;font-size:clamp(10px,1.4vh,12.5px);color:#8a6a44;font-weight:600}
.jk-in .go{margin-top:8px;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:800;font-size:clamp(13px,1.8vh,16px);background:#3a2a18;color:#fff3dd;cursor:pointer;opacity:0;transition:opacity .4s}
.jk-in .go.on{opacity:1}
.jk-seal{position:absolute;right:24%;bottom:15%;width:clamp(44px,7vh,70px);height:clamp(44px,7vh,70px);border:3px solid #b3261e;border-radius:10px;color:#b3261e;background:rgba(179,38,30,.08);display:grid;place-items:center;font-family:'Gowun Batang',serif;font-size:clamp(26px,4.2vh,44px);font-weight:900;transform:rotate(-8deg) scale(2.6);opacity:0}
.jk-seal.on{animation:sealIn .32s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes sealIn{to{opacity:.92;transform:rotate(-8deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.jk{animation:none;clip-path:none}.jk-rod{display:none}}

/* (이전) 족자 펼치기: 위 족자봉에서 아래 족자봉이 촤악 내려가며 코스가 드러남 */
.cs-scroll{position:fixed;inset:0;z-index:11;pointer-events:none}
.cs-scroll .sc-cover{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,#4a3624,#241810 75%);clip-path:inset(83px 0 0 0);animation:scCover 1.5s cubic-bezier(.5,.05,.25,1) .35s forwards}
.cs-scroll .sc-rod{position:absolute;left:50%;width:min(700px,96vw);height:26px;margin-left:calc(min(700px,96vw) / -2);border-radius:13px;
  background:linear-gradient(#8a5a2b,#5a3414 45%,#3a200a 55%,#6e4520);box-shadow:0 6px 14px rgba(20,10,0,.45)}
.cs-scroll .sc-rod::before,.cs-scroll .sc-rod::after{content:'';position:absolute;top:-5px;width:26px;height:36px;border-radius:8px;background:linear-gradient(#c99a4a,#8a5a1e);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
.cs-scroll .sc-rod::before{left:-16px}.cs-scroll .sc-rod::after{right:-16px}
.cs-scroll .sc-top{top:56px;animation:scFade .5s ease 2.1s forwards}
.cs-scroll .sc-top i{position:absolute;left:50%;top:-34px;width:2px;height:34px;background:#7a1e1e}
.cs-scroll .sc-top i::after{content:'';position:absolute;left:-6px;top:-8px;width:14px;height:14px;border-radius:50%;background:#a52a2a}
.cs-scroll .sc-bot{top:70px;animation:scRod 1.5s cubic-bezier(.5,.05,.25,1) .35s forwards,scFade .4s ease 2.1s forwards}
.cs-scroll .sc-bot b{position:absolute;left:50%;top:22px;width:22px;height:30px;margin-left:-11px;background:linear-gradient(#b0303a,#7a1420);clip-path:polygon(0 0,100% 0,100% 70%,50% 100%,0 70%)}
@keyframes scCover{to{clip-path:inset(100% 0 0 0)}}
@keyframes scRod{to{top:calc(100% - 13px)}}
@keyframes scFade{to{opacity:0}}
@media (prefers-reduced-motion:reduce){.cs-scroll{display:none}}
@keyframes csFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes csBob{0%,100%{translate:0 0}50%{translate:0 -5px}}
@keyframes csTw{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
@keyframes csIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.rv{opacity:0;transform:translateY(26px);transition:opacity .6s ease,transform .6s ease}
.rv.in{opacity:1;transform:none}

/* 오프닝 — 달밤 수묵 표지 */
.cs-intro{position:fixed;inset:0;z-index:12;display:none;cursor:pointer;overflow:hidden;background:#1d2a33}
.cs-intro.play{display:block;animation:ciOut .5s ease 3.9s forwards}
.ci-stage{position:absolute;inset:0}
.ci-bg{position:absolute;inset:0;background:url('img/story/표지_달밤.webp') center/cover no-repeat;transform:scale(1.08)}
.ci-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,18,24,.35),rgba(10,18,24,0) 55%),linear-gradient(0deg,rgba(10,18,24,.45),rgba(10,18,24,0) 35%)}
.cs-intro.play .ci-bg{animation:ciBg 4.4s ease-out forwards}
@keyframes ciBg{to{transform:scale(1)}}
.ci-yun{position:absolute;right:max(3vw,calc(50% - 640px));bottom:-2vh;height:min(92vh,980px);width:auto;opacity:0;transform:translateX(30px);filter:drop-shadow(0 0 18px rgba(170,200,225,.35)) brightness(.92)}
.cs-intro.play .ci-yun{animation:ciYun 1s cubic-bezier(.3,.8,.3,1) .3s forwards}
.ci-ttl{position:absolute;right:calc(max(3vw,50% - 640px) + min(92vh,980px)*.56 + 12px);top:21vh;max-width:calc(100vw - (max(3vw,50% - 640px) + min(92vh,980px)*.56) - 4vw);color:#eef3f6}
.ci-ttl small{display:block;font-size:14px;font-weight:700;letter-spacing:.12em;color:#d9e4ea;opacity:0;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.cs-intro.play .ci-ttl small{animation:ciFade .6s ease .5s forwards}
.ci-name{position:relative;margin:6px 0 0;font-family:'East Sea Dokdo','Nanum Brush Script','Gowun Batang',serif;font-weight:400;line-height:.86;--fs:clamp(88px,12.5vw,172px);font-size:var(--fs);color:#0c0a08;filter:url(#ci-ink)}
.ci-name .ci-ln{display:block;white-space:nowrap}
.ci-name .ci-ln:nth-child(2){margin-left:.9em}.ci-name .ci-ln:nth-child(3){margin-left:.35em}
.ci-name i{display:inline-block;font-style:normal;opacity:0;clip-path:inset(0 0 100% 0);text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 14px rgba(255,255,255,.75),0 0 30px rgba(190,215,235,.55)}
.ci-name i.big{font-size:1.28em}
.cs-intro.play .ci-name i{animation:ciChar .38s cubic-bezier(.5,0,.3,1) calc(.95s + var(--d)*.13s) forwards}
@keyframes ciChar{0%{opacity:1;clip-path:inset(0 0 100% 0);transform:translateY(-4px)}100%{opacity:1;clip-path:inset(-20% -20% -20% -20%);transform:none}}
.ci-seal{display:inline-grid;grid-auto-flow:column;gap:.05em;place-items:center;vertical-align:top;margin:.2em 0 0 .25em;width:1.5em;height:1.5em;font-size:calc(var(--fs)*.42);line-height:1;border:3px solid #c0281e;border-radius:8px;color:#c0281e;background:rgba(192,40,30,.12);font-family:'Gowun Batang',serif;font-weight:900;filter:none;transform:rotate(-8deg) scale(2.4);opacity:0}
.ci-seal b{font-size:.42em;letter-spacing:.05em;writing-mode:vertical-rl}
.cs-intro.play .ci-seal{animation:ciSeal .3s cubic-bezier(.2,1.6,.4,1) var(--sd) forwards}
@keyframes ciSeal{to{transform:rotate(-8deg) scale(1);opacity:1}}
.cs-intro.play .ci-stage{animation:ciShake .45s ease calc(var(--sd) + .25s)}
@keyframes ciShake{0%,100%{transform:none}25%{transform:translate(-3px,2px)}55%{transform:translate(3px,-1px)}80%{transform:translate(-1px,1px)}}
.ci-ttl>span{display:block;margin-top:14px;font-family:'Gowun Batang',serif;color:#e4ecf0;font-size:18px;opacity:0;text-shadow:0 1px 6px rgba(0,0,0,.7)}
.cs-intro.play .ci-ttl>span{animation:ciFade .6s ease var(--sd) forwards}
@keyframes ciFade{to{opacity:1}}
@media (max-width:760px){.ci-bg{background-position:58% center}.ci-yun{right:-10vw;height:62vh;bottom:-1vh}.ci-ttl{left:6vw;right:6vw;top:10vh;max-width:none}.ci-name{--fs:clamp(56px,17vw,96px)}}
.ci-skip{position:absolute;bottom:22px;left:0;right:0;text-align:center;color:#d9e4ea;font-size:12.5px;opacity:.75}
@keyframes ciYun{to{opacity:1;transform:none}}
@keyframes ciDraw{to{clip-path:inset(0 0 0 0)}}
@keyframes ciOut{to{opacity:0;visibility:hidden}}

/* 히어로 콜라주 — 큰 사진 위아래로 스티커를 겹쳐 빈 곳 없이 */
.cs-ttl{text-align:center;padding-top:2px}
.cs-ttl small{display:inline-block;font-size:13.5px;color:#9a6a2e;font-weight:700;letter-spacing:.06em;padding:4px 14px;border-radius:99px;background:rgba(255,251,240,.8);border:1px solid rgba(154,106,46,.3)}
.cs-ttl b{display:block;font-family:'Nanum Brush Script','Gowun Batang',serif;font-size:clamp(52px,14vw,76px);line-height:1;color:#2a1d10;margin-top:6px}
.cs-ttl span{display:block;font-family:'Gowun Batang',serif;color:#6a4a26;font-size:16px;margin-top:4px}
.cs-col{position:relative;margin:14px 0 6px;padding:0 0 18% 0}
.cs-col img{display:block;filter:drop-shadow(0 8px 12px rgba(40,25,10,.28))}
.cs-ph1{position:relative;z-index:1;width:auto;max-width:84%;max-height:min(440px,60vh);margin:0 auto;transform:rotate(-3deg);animation:csSway 6s ease-in-out infinite}
.cs-ph2{position:absolute;z-index:2;right:-2%;bottom:0;width:42%;transform:rotate(6deg);animation:csSway2 7s ease-in-out infinite}
@keyframes csSway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(-1.8deg) translateY(-3px)}}
@keyframes csSway2{0%,100%{transform:rotate(6deg)}50%{transform:rotate(4deg) translateY(-4px)}}
.cs-nb{position:absolute;z-index:3;width:32%}
.cs-nb img{width:100%}
.cs-nb .nb-lb{position:absolute;white-space:nowrap;font-size:12.5px;line-height:1.35;font-weight:700;background:rgba(255,251,240,.95);border:1px solid rgba(154,106,46,.3);padding:3px 9px;border-radius:9px;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.cs-nb .nb-lb small{display:block;font-weight:400;color:#8a6a44;font-size:11px}
.cs-nb.n1{left:-2%;bottom:2%;transform:rotate(-7deg)}.cs-nb.n1 .nb-lb{left:4%;top:-30px}
.cs-nb.n2{right:-3%;top:-8%;width:26%;transform:rotate(8deg)}.cs-nb.n2 .nb-lb{right:0;bottom:-34px}
.cs-nb.n3{right:-2%;bottom:0;width:36%;transform:rotate(6deg)}.cs-nb.n3 .nb-lb{left:4%;top:8%}  /* 위쪽 n2 이름표와 겹치지 않게 사진 왼쪽 위 안에 */
.cs-col .tape{position:absolute;z-index:4;width:78px;height:22px;background:rgba(232,207,157,.85);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.cs-col .t1{left:10%;top:-8px;transform:rotate(-14deg)}
.cs-col .t2{right:30%;bottom:22%;transform:rotate(22deg);background:rgba(186,214,190,.85)}
.cs-tag{position:absolute;z-index:4;left:36%;bottom:2%;background:#5a3e1e;color:#fff3dd;font-size:14px;font-weight:700;padding:7px 14px;border-radius:99px;box-shadow:0 3px 8px rgba(0,0,0,.25);transform:rotate(-3deg)}
.cs-col .deco{position:absolute;z-index:4;font-size:24px;color:#caa05a;animation:csTw 2.4s ease-in-out infinite}
.cs-col .d1{left:2%;top:30%}.cs-col .d2{right:4%;top:48%;font-size:18px;animation-delay:.8s}.cs-col .d3{left:46%;top:-6%;font-size:15px;animation-delay:1.4s}

/* 교통 안내 */
.cs-move{position:relative;z-index:1;margin:18px 4px 8px;padding:14px 16px 14px 64px;border-radius:18px;background:rgba(255,251,240,.92);border:1.5px dashed rgba(154,106,46,.45);font-size:14.5px;line-height:1.6}
.cs-move .ic{position:absolute;left:14px;top:12px;font-size:36px;line-height:1}
.cs-move b{display:block;font-family:'Gowun Batang',serif;font-size:16.5px;margin-bottom:2px}
.cs-move p{margin:0;color:#5a4a36}
.cs-move p.bus{margin:2px 0 6px;padding:8px 12px;border-radius:12px;background:#f3e6c8;color:#3a2a18}
.cs-move p.bus b{display:inline;font-size:14px;margin-right:4px}
.cs-move p.bus a{color:#8a4a12;font-weight:700}
.cs-move p.src{margin-top:4px;font-size:12px;color:#8a6a44}
/* 한눈에 보는 거리 지도 */
.cm-wrap{position:relative;z-index:1}
.cs-dmap{position:relative;z-index:1;margin:14px 4px 6px;padding:14px 14px 10px;border-radius:18px;background:rgba(255,251,240,.92);border:1px solid rgba(154,106,46,.3)}
.cs-dmap b.t{display:block;font-family:'Gowun Batang',serif;font-size:16.5px;margin:0 0 2px 4px}
.cs-dmap small.n{display:block;color:#8a6a44;font-size:12px;margin:0 0 6px 4px}
.cs-dmap svg{display:block;width:100%;height:auto;max-height:440px}
.cs-dmap .ring{fill:none;stroke:#caa05a;stroke-dasharray:3 5;opacity:.75}
.cs-dmap .rl{font-size:11px;fill:#8a6a44;font-weight:700}
.cs-dmap .rt{fill:none;stroke:#3a2a18;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;opacity:.85;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.6s ease .3s}
.cs-dmap.in .rt{stroke-dashoffset:0}
.cs-dmap .nd circle{stroke:#fff;stroke-width:3}
.cs-dmap .nd text{font-size:12.5px;font-weight:700;fill:#2a1d10;paint-order:stroke;stroke:#fffaf0;stroke-width:4px}
.cs-dmap .nd .num{fill:#fff3dd;stroke:none;font-size:12px}

/* 정거장 */
.cs-stop{position:relative;z-index:1;display:flex;align-items:flex-end;gap:4px;margin:0}
.cs-stop.cs-r{flex-direction:row-reverse}
.cs-char,.cs-slot{width:clamp(96px,27vw,142px);height:clamp(96px,27vw,142px);flex-shrink:0}
.cs-char{object-fit:contain;object-position:bottom center;filter:drop-shadow(0 8px 8px rgba(30,20,8,.28));animation:csFloat 3.3s ease-in-out infinite}
.cs-card{position:relative;flex:1;min-width:0;background:rgba(255,251,240,.97);border:1px solid rgba(90,62,30,.18);border-radius:22px;padding:26px 18px 14px;box-shadow:0 8px 20px rgba(60,40,15,.13);margin-bottom:12px;margin-top:22px}
.cs-pin{position:absolute;top:-21px;left:-12px;width:42px;height:42px;border-radius:50%;background:#5a3e1e url('img/story/먹선_붓자국.png') center/cover;color:#fff3dd;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;text-shadow:0 1px 2px rgba(0,0,0,.55);box-shadow:0 3px 8px rgba(0,0,0,.3),0 0 0 3px #efe3c8}
.cs-stop.cs-r .cs-pin{left:auto;right:-12px}
.cs-ed{display:flex;justify-content:flex-end;gap:6px;margin-top:10px}
.cs-ed button{width:30px;height:30px;border-radius:50%;border:1px solid rgba(90,62,30,.3);background:#fffaf0;color:#5a3e1e;font-weight:800;font-size:14px;line-height:1;cursor:pointer;padding:0}
.cs-ed button:hover{background:#5a3e1e;color:#fff3dd}
.cs-ed button.x{color:#b3261e;border-color:rgba(179,38,30,.35)}
.cs-ed button.x:hover{background:#b3261e;color:#fff}
.cs-sortbar{text-align:center;margin:14px auto 4px}
.cs-sortbar button{border:none;border-radius:99px;padding:10px 18px;background:#5a3e1e;color:#fff3dd;font-weight:700;font-size:14px;cursor:pointer}
.cs-sortbar small{display:block;margin-top:6px;color:#7a5a36;font-size:12px}
.cs-emo{position:absolute;top:-44px;right:-6px;font-size:46px;line-height:1;z-index:2;transform:rotate(10deg);filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 4px 6px rgba(0,0,0,.25));animation:csBob 2.8s ease-in-out infinite}
.cs-stop.cs-r .cs-emo{right:auto;left:-6px;transform:rotate(-10deg)}
.cs-k{font-size:13px;color:#9a6a2e;font-weight:700;letter-spacing:.04em;margin-left:10px}
.cs-card h4{margin:3px 0 6px 10px;font-size:20px;line-height:1.3;color:#2a1d10;font-family:'Gowun Batang',serif}
.cs-card p{margin:0 0 0 10px;font-size:15px;color:#5a4a36;line-height:1.6}
.cs-tm{display:inline-block;margin-right:7px;padding:1px 8px;border-radius:999px;background:#5a3e1e;color:#fff8e8;font-size:12px;font-weight:700;letter-spacing:.02em}
.cs-why{display:inline-block;margin:0 0 6px 10px;padding:3px 10px;border-radius:999px;background:#fff0c8;border:1px dashed #c9963e;color:#7a5418;font-size:13px;font-weight:700;line-height:1.4}
.cs-picks{position:relative;z-index:1;margin:0 4px 16px;padding:14px 16px;border-radius:20px;background:rgba(255,251,240,.96);border:1px solid rgba(90,62,30,.18);box-shadow:0 6px 16px rgba(60,40,15,.1)}
.cs-picks>b{display:block;font-family:'Gowun Batang',serif;font-size:16px;color:#2a1d10;margin-bottom:8px}
.cs-picks>div{display:flex;flex-wrap:wrap;gap:6px}
.cs-picks span{padding:4px 11px;border-radius:999px;background:#fbe7c0;color:#5a3e1e;font-size:13.5px;font-weight:700}
.cs-picks .pk-note{display:block;margin-top:8px;font-size:12px;color:#8a6a44;line-height:1.5}
.cs-picks button{margin-top:10px;border:0;border-radius:999px;padding:7px 14px;background:#5a3e1e;color:#fff8e8;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
.cs-card .cs-ph{display:block;width:78%;margin:10px 0 2px 8px;transform:rotate(-2deg);filter:drop-shadow(0 5px 8px rgba(40,25,10,.22))}
.cs-meta{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0 8px}
.cs-meta span,.cs-meta a{font-size:12.5px;padding:4px 10px;border-radius:99px;background:#f3e6c8;color:#5a3e1e;text-decoration:none;white-space:nowrap}
.cs-meta a{background:#5a3e1e;color:#fff3dd;font-weight:700}
.cs-alt{margin:12px 0 0 8px;padding-top:10px;border-top:1px dashed rgba(154,106,46,.35)}
.cs-alt b{display:block;font-size:13px;color:#b05a1e;margin-bottom:6px}
.cs-alt div{display:flex;flex-wrap:wrap;gap:6px}
.cs-alt button{border:1px solid rgba(154,106,46,.45);background:#fffaf0;color:#3a2a18;border-radius:12px;padding:6px 10px;font-size:13px;cursor:pointer;text-align:left;line-height:1.3}
.cs-alt button small{display:block;color:#8a6a44;font-size:11px}
.cs-alt button:hover{background:#f3e3bf}
.cs-alt .alt-c{display:inline-flex;align-items:stretch;border:1px solid rgba(154,106,46,.45);border-radius:12px;background:#fffaf0;overflow:hidden}
.cs-alt .alt-c a{padding:6px 10px;font-size:13px;color:#3a2a18;text-decoration:none;line-height:1.3}
.cs-alt .alt-c a small{display:block;color:#8a6a44;font-size:11px}
.cs-alt .alt-c a:hover{background:#f3e3bf}
.cs-alt .alt-c button{border:0;border-left:1px dashed rgba(154,106,46,.45);border-radius:0;padding:0 9px;font-size:14px;color:#8a5a1e}
.cs-stop.flash .cs-card{animation:csFlash 1.1s ease}
@keyframes csFlash{0%{box-shadow:0 0 0 0 rgba(224,178,114,.95)}100%{box-shadow:0 0 0 16px rgba(224,178,114,0)}}

/* 붓길 + 구간 이동 */
.cs-conn{position:relative;z-index:0;height:76px;margin:-14px 0 -10px;pointer-events:none}
.cs-conn img{position:absolute;left:50%;top:50%;height:150px;width:auto;transform:translate(-50%,-50%) rotate(-30deg) scaleX(.8);clip-path:inset(0 0 100% 0);transition:clip-path 1s cubic-bezier(.4,.1,.3,1)}
.cs-conn.flip img{transform:translate(-50%,-50%) rotate(30deg) scaleX(.8)}
.cs-conn.in img{clip-path:inset(0 0 0 0)}
.cs-leg{position:absolute;left:50%;top:50%;z-index:2;transform:translate(-50%,-50%);pointer-events:auto;font-size:13px;font-weight:700;white-space:nowrap;padding:5px 12px;border-radius:99px;background:#fffaf0;border:1.5px solid #5a3e1e;color:#3a2a18;box-shadow:0 3px 8px rgba(0,0,0,.15);opacity:0;transition:opacity .4s ease .8s}
.cs-conn.in .cs-leg{opacity:1}
a.cs-leg{color:inherit;text-decoration:none}a.cs-leg:hover{text-decoration:underline}

/* 숙제 */
.cs-hw{position:relative;z-index:1;background:#f8f1e0;border:1px solid rgba(90,62,30,.22);border-radius:24px;padding:22px 20px;text-align:center;margin-top:6px}
.cs-hw img{width:128px;height:128px;object-fit:contain;margin:-8px auto 6px;display:block;animation:csFloat 3s ease-in-out infinite}
.cs-hw p{margin:0 0 14px;font-size:16px}
.cs-hw button{border:none;border-radius:99px;padding:13px 22px;background:#5a3e1e;color:#fff3dd;font-weight:700;font-size:15px;cursor:pointer}
#cs-card-canvas{display:none}
/* 기운 도장첩 */
.cs-bookbtn{margin-left:auto;border:1.5px solid #b3261e;background:#fff8ee;color:#8a1a12;border-radius:99px;padding:7px 14px;font-weight:700;font-size:14px;cursor:pointer;font-family:'Gowun Batang',serif}
.cs-bookbtn span{display:inline-block;min-width:18px;margin-left:2px;padding:1px 7px;border-radius:99px;background:#b3261e;color:#fff;font-family:inherit;font-size:12px}
.cs-top .cs-bookbtn+.close{margin-left:8px}
.cs-hwbtns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.cs-hw button.stamp{background:#b3261e}
.cs-hw button.stamp.done{background:#fff;color:#8a1a12;border:1.5px solid #b3261e}
.seal{position:relative;display:flex;align-items:center;justify-content:center;width:64px;height:64px;border:3px solid #b3261e;border-radius:10px;color:#b3261e;font-family:'Gowun Batang',serif;font-weight:800;font-size:15px;line-height:1.05;text-align:center;writing-mode:vertical-rl;letter-spacing:.06em;transform:rotate(-10deg);box-shadow:inset 0 0 0 3px rgba(179,38,30,.18);background:rgba(179,38,30,.05);mix-blend-mode:multiply}
.seal.v::after{content:"現場";position:absolute;right:-12px;bottom:-10px;writing-mode:horizontal-tb;font-size:9.5px;background:#b3261e;color:#fff;border-radius:4px;padding:1px 4px;transform:rotate(10deg)}
.seal.big{width:180px;height:180px;font-size:40px;border-width:7px;border-radius:22px}
.seal-pop{position:fixed;inset:0;z-index:20;display:none;flex-direction:column;align-items:center;justify-content:center;background:rgba(239,227,200,.82);backdrop-filter:blur(2px);cursor:pointer}
.seal-pop.on{display:flex}
.seal-pop.on .seal{animation:sealDown .5s cubic-bezier(.3,1.6,.4,1) both}
.seal-pop p{margin:22px 16px 0;font-family:'Gowun Batang',serif;font-size:18px;color:#3a2a18;text-align:center;animation:csIn .4s ease .45s both}
@keyframes sealDown{0%{transform:rotate(-10deg) scale(2.2);opacity:0}70%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}
#sb{position:fixed;inset:0;z-index:15;display:none;overflow:auto;background:#efe3c8 url('img/story/한지_스크롤_배경.png');background-size:440px auto}
#sb.on{display:block;animation:csIn .35s ease}
.sb-in{max-width:760px;margin:0 auto;padding:16px 16px 80px}
.sb-head{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.sb-head h2{margin:0;font-family:'Nanum Brush Script','Gowun Batang',serif;font-size:clamp(40px,9vw,56px);line-height:1;color:#2a1d10}
.sb-head button{margin-left:auto;width:40px;height:40px;border-radius:50%;border:none;background:rgba(30,20,8,.12);font-size:22px;cursor:pointer}
.sb-sub{margin:0 0 12px;color:#6a4a26;font-size:15px;line-height:1.6}
.sb-prog{position:relative;height:14px;border-radius:99px;background:rgba(90,62,30,.15);overflow:hidden;margin:6px 0 8px}
.sb-prog i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#d0553f,#b3261e);border-radius:99px;transition:width .8s ease}
.sb-badges{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 16px}
.sb-badges span{font-size:12.5px;padding:5px 11px;border-radius:99px;border:1.5px dashed rgba(154,106,46,.5);color:#8a6a44}
.sb-badges span.got{border-style:solid;border-color:#b3261e;background:#b3261e;color:#fff;font-weight:700}
.sb-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.sb-tabs button{border:1.5px solid rgba(90,62,30,.35);background:#fffaf0;border-radius:99px;padding:6px 13px;font-size:14px;cursor:pointer}
.sb-tabs button.on{background:#5a3e1e;color:#fff3dd;border-color:#5a3e1e}
.sb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.sb-cell{position:relative;border-radius:16px;background:rgba(255,251,240,.95);border:1px solid rgba(90,62,30,.18);padding:10px 10px 12px;text-align:center;cursor:pointer;box-shadow:0 4px 10px rgba(60,40,15,.08)}
.sb-cell img.ph{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;display:block;filter:grayscale(.85) brightness(1.05);opacity:.75}
.sb-cell.got img.ph{filter:none;opacity:1}
.sb-cell b{display:block;margin-top:7px;font-size:14px;line-height:1.3;color:#2a1d10;font-family:'Gowun Batang',serif}
.sb-cell small{display:block;color:#8a6a44;font-size:12px;margin-top:2px}
.sb-cell .seal{position:absolute;right:6px;top:8px;background:rgba(255,250,240,.6)}
.sb-cell .go{display:inline-block;margin-top:6px;font-size:12px;color:#8a1a12;font-weight:700}


/* 걷는 범이 */
.cs-walker{position:absolute;left:0;top:0;z-index:3;width:clamp(78px,20vw,104px);pointer-events:none;opacity:0;transition:left 1.1s cubic-bezier(.45,.05,.3,1),top 1.1s cubic-bezier(.45,.05,.3,1),opacity .4s}
.cs-walker.on{opacity:1}
.cs-walker img{display:block;width:100%;filter:drop-shadow(0 8px 8px rgba(30,20,8,.28));animation:csFloat 1.6s ease-in-out infinite}
.cs-walker.walking img{animation:cwHop .28s ease-in-out infinite}
.cs-walker.face-l img{transform:scaleX(-1)}
.cs-walker.face-l.walking img{animation-name:cwHopL}
@keyframes cwHop{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-7px) rotate(2deg)}}
@keyframes cwHopL{0%,100%{transform:scaleX(-1) translateY(0) rotate(-2deg)}50%{transform:scaleX(-1) translateY(-7px) rotate(2deg)}}
.cw-bub{position:absolute;bottom:100%;left:50%;transform:translateX(-50%) scale(.6);opacity:0;white-space:normal;word-break:keep-all;text-align:center;width:max-content;max-width:clamp(96px,26vw,140px);line-height:1.35;background:#fffaf0;border:1.5px solid #5a3e1e;font-size:13.5px;font-weight:700;padding:7px 12px;border-radius:14px;transition:opacity .3s,transform .3s}
.cw-bub::after{content:"";position:absolute;left:50%;bottom:-6px;width:9px;height:9px;background:#fffaf0;border-right:1.5px solid #5a3e1e;border-bottom:1.5px solid #5a3e1e;transform:translateX(-50%) rotate(45deg)}
.cs-walker.cw-talk .cw-bub{opacity:1;transform:translateX(-50%) scale(1)}

/* 미연시 버튼 */
.cc-fab{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));z-index:20;display:flex;align-items:center;gap:10px;border:1.5px solid #c9a46a;border-radius:99px;padding:6px 20px 6px 6px;background:linear-gradient(180deg,#6b4a25,#4e3418);color:#fff3dd;font-weight:700;font-size:15.5px;letter-spacing:-.2px;box-shadow:0 10px 24px rgba(40,25,10,.38),inset 0 1px 0 rgba(255,235,200,.25);cursor:pointer;white-space:nowrap;animation:csBob 2.6s ease-in-out infinite}.cc-fab .fab-yun{width:38px;height:38px;border-radius:50%;background:#f3e2c2 url('img/yun_smile.webp') 62% 52%/150% auto no-repeat;border:2px solid #e8c992;flex:none}.cc-fab:active{filter:brightness(.92)}

/* 미연시 화면 — 프린세스메이커처럼: 액자 속 장면 + 얼굴 칸 + 이름 띠 + 대사창 + 선택 상자 */
.vn2{position:fixed;inset:0;z-index:11;display:none;overflow:hidden;background:#3a2614 url('img/story/한지_스크롤_배경.png') center/440px auto;user-select:none}
.vn2::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(90,62,30,.25),rgba(40,24,10,.78))}
.vn2.on{display:block;animation:csIn .4s ease}
.vn2-top{position:absolute;top:12px;right:12px;z-index:6;display:flex;gap:6px}
.vn2-top button{border:1px solid #c9a35f;background:rgba(58,22,14,.85);color:#f6e3b4;border-radius:8px;padding:7px 14px;font-size:13.5px;cursor:pointer}
.vn2-step{position:absolute;top:14px;left:14px;z-index:6;display:flex;flex-wrap:wrap;gap:5px;max-width:58vw}
.vn2-step i{padding:4px 10px;border-radius:6px;font-style:normal;font-size:12px;font-weight:700;background:rgba(58,22,14,.75);color:rgba(246,227,180,.6);border:1px solid rgba(201,163,95,.5)}
.vn2-step i.on{background:#c9a35f;color:#2a1208}
/* 액자 */
.pm-win{--pw:min(1000px,calc((100vh - 270px)*16/9),94vw);position:absolute;z-index:2;left:50%;top:max(54px,calc((100vh - 226px - var(--pw)*9/16)/2));transform:translateX(-50%);width:var(--pw);aspect-ratio:16/9;padding:12px;box-sizing:border-box;border-radius:10px;
  background:linear-gradient(135deg,#f0d9a0,#b5843f 45%,#e8c98a 55%,#9a6a2e);box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 0 0 2px #5a3e1e,inset 0 0 0 5px rgba(255,240,200,.5)}
.pm-win::before,.pm-win::after{content:"❖";position:absolute;color:#5a3e1e;font-size:20px;line-height:1;text-shadow:0 1px 0 #f6e3b4}
.pm-win::before{left:4px;top:2px}.pm-win::after{right:4px;bottom:2px}
.pm-scene{position:relative;width:100%;height:100%;overflow:hidden;border-radius:4px;box-shadow:inset 0 0 0 2px #5a3e1e,inset 0 0 30px rgba(0,0,0,.35);background:#1b1408}
.vn2-bg{position:absolute;inset:-4%;background-size:cover;background-position:center;animation:vnPan 26s ease-in-out infinite alternate}
@keyframes vnPan{from{transform:scale(1.02)}to{transform:scale(1.1) translate(-2%,-1%)}}
.pm-sp{position:absolute;bottom:0;width:auto;filter:drop-shadow(0 6px 12px rgba(0,0,0,.45)) brightness(.62) saturate(.8);transition:filter .3s,transform .3s}
.pm-sp.yun{left:6%;height:94%}
.pm-sp.hong{right:6%;height:52%}
.pm-sp.on{filter:drop-shadow(0 6px 12px rgba(0,0,0,.45));transform:translateY(-4px)}
.pm-sp.hong.on{animation:vnHop .55s ease}
@keyframes vnHop{40%{transform:translateY(-14px)}}
/* 선택 상자 */
.vn2-choices{position:absolute;z-index:4;right:-18px;bottom:16px;display:flex;flex-direction:column;gap:2px;min-width:200px;max-width:min(320px,60%);padding:8px;border-radius:10px;background:#4a1a12;box-shadow:0 0 0 2px #c9a35f,0 0 0 5px #4a1a12,0 0 0 6px #c9a35f,0 10px 24px rgba(0,0,0,.5)}
.vn2-choices:empty{display:none}
.vn2-choices button{border:none;background:transparent;color:#f6e3b4;font-family:'Gowun Batang',serif;font-size:clamp(15px,2vw,19px);padding:8px 14px;text-align:center;border-radius:6px;cursor:pointer;animation:csIn .3s ease both}
.vn2-choices button:hover,.vn2-choices button:focus-visible{background:#c9a35f;color:#2a1208;outline:none}
.vn2-choices button.vc-sub{font-size:13px;color:rgba(246,227,180,.7);border-top:1px dashed rgba(201,163,95,.45);border-radius:0 0 6px 6px}
/* 넓은 화면: 선택지를 그림 위가 아니라 그림 아래 빈 줄에 가로로 (그림을 조금 줄여 자리를 만듦) */
@media (min-width:761px){
 .pm-win{z-index:4;--pw:min(1000px,calc((100vh - 350px)*16/9),94vw);top:max(54px,calc((100vh - 306px - var(--pw)*9/16)/2))}
 .vn2-choices{top:calc(100% + 12px);bottom:auto;left:50%;right:auto;transform:translateX(-50%);flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;width:max-content;min-width:0;max-width:94vw}
 .vn2-choices button{font-size:clamp(14px,1.5vw,17px);padding:6px 14px}
 .vn2-choices button.vc-sub{border-top:0;border-left:1px dashed rgba(201,163,95,.45);border-radius:0 6px 6px 0}
}
/* 대사창 — 사주 풀이처럼 작은 초상 + 한지 타원 말풍선 */
.vn2-dlg{position:absolute;left:50%;transform:translateX(-50%);bottom:76px;width:min(820px,94vw);z-index:3;display:flex;align-items:flex-end;padding-left:132px;min-height:150px;cursor:pointer}
.vn2-p{position:absolute;left:-6px;bottom:-4px;z-index:2;text-align:center}
.vn2-p img{display:block;height:200px;width:auto;margin:0 auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6));transition:opacity .25s}
.vn2-p.hong img{height:150px}
.vn2-p.swap img{animation:vnPop .35s ease}
@keyframes vnPop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.vn2-name{display:block;margin:-34px auto 0;width:150px;padding:9px 0 10px;background:url(img/vn_plate.webp) center/100% 100% no-repeat;color:#f6e3b4;font-family:'Gowun Batang',serif;font-weight:700;font-size:16px;letter-spacing:.2em;text-shadow:0 1px 2px #3a1208;position:relative}
.vn2-bub{flex:1;position:relative;z-index:0;margin-left:-96px;height:136px;box-sizing:border-box;display:flex;align-items:center;background:url(img/vn_bubble_oval.webp) center/100% 100% no-repeat;filter:drop-shadow(0 6px 14px rgba(0,0,0,.55));padding:22px 64px 26px calc(15% + 70px);color:#3a2a14;font-family:'Gowun Batang','Nanum Myeongjo',serif;font-size:clamp(15px,2vw,18.5px);line-height:1.6;word-break:keep-all}
.vn2-text{margin:0;max-height:100%;overflow:auto;white-space:pre-wrap}
.vn2-dlg.done .vn2-text::after{content:" ✦";color:#b07a2a;font-size:.8em;animation:csTw 1s infinite alternate}
.vn2-text .vn-dots i{display:inline-block;animation:csBob 1s ease-in-out infinite;font-style:normal}
.vn2-text .vn-dots i:nth-child(2){animation-delay:.15s}.vn2-text .vn-dots i:nth-child(3){animation-delay:.3s}
.vn2-in:not(.on){display:none!important}
.vn2-in{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(680px,92vw);z-index:3;display:flex;gap:6px}
.vn2-in input{flex:1;min-width:0;border:1px solid #c9a35f;border-radius:8px;padding:10px 14px;font-size:14.5px;background:rgba(42,18,10,.85);color:#f6e3b4}
.vn2-in input::placeholder{color:rgba(246,227,180,.5)}
.vn2-in button{border:none;border-radius:8px;padding:0 18px;background:#c9a35f;color:#2a1208;font-weight:700;cursor:pointer}
.vn2-in button:disabled{opacity:.5}
.vn2-log{position:absolute;inset:0;z-index:7;display:none;overflow:auto;background:rgba(20,8,4,.94);padding:64px max(20px,calc(50% - 360px)) 40px;color:#f6e3b4;font-size:15px;line-height:1.7}
.vn2-log.on{display:block}
.vn2-log p{margin:0 0 10px}.vn2-log b{color:#c9a35f;margin-right:8px}
@media (max-width:760px){
 .pm-win{top:52px;width:94vw;aspect-ratio:4/3}
 .pm-win{z-index:4;top:76px}
 /* 질문 표시(누구랑·언제…)가 오른쪽 '기록·코스 보기' 버튼 밑으로 들어가지 않게 남는 폭 안에서 두 줄로 */
 .vn2-step{left:12px;top:12px;max-width:calc(100vw - 190px);gap:4px}
 .vn2-step i{padding:3px 8px;font-size:11.5px}
 .vn2-choices{top:calc(100% + 14px);bottom:auto;left:50%;right:auto;transform:translateX(-50%);width:min(320px,86vw);min-width:0;max-width:none}
 .vn2-choices button{padding:6px 12px}
 .vn2:not(:has(.vn2-in.on)) .vn2-dlg{bottom:14px}
 .vn2-dlg{padding:92px 0 0;bottom:72px}
 .vn2-p{top:0;bottom:auto;left:2px}
 .vn2-p img{height:122px}.vn2-p.hong img{height:100px;margin-top:22px}
 .vn2-name{width:104px;font-size:13px;padding:6px 0 7px;margin-top:-22px}
 .vn2-bub{margin-left:0;height:150px;padding:30px 28px 22px}
}
@media (prefers-reduced-motion:reduce){.cs-char,.cs-hw img,.cs-walker img,.cc-fab,.cs-emo,.cs-ph1,.cs-ph2{animation:none!important}.cs-intro.play{animation:ciOut .2s ease .3s forwards}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ================= 화면 뼈대 ================= */
const root=document.getElementById('course')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'course'}));
root.innerHTML=`
  <div class="cs-top"><span style="font-size:22px">🖌️</span><b>기운 받는 코스</b><button class="cs-bookbtn" id="cs-bookbtn" type="button">📜 기운 도장첩 <span id="cs-bookn"></span></button><button class="close" onclick="closeCourse()" aria-label="닫기">×</button></div>
  <div class="cs-sb" id="sb" aria-label="기운 도장첩"><div class="sb-in" id="sb-in"></div></div>
  <div class="seal-pop" id="seal-pop"><div class="seal big" id="seal-big"></div><p id="seal-msg"></p></div>
  <div class="cs-intro" id="cs-intro">
    <div class="ci-stage">
      <div class="ci-bg"></div>
      <img class="ci-yun" src="img/story/윤_뒷모습.webp" alt="">
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ci-ink"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>
      <div class="ci-ttl"><small id="ci-sub"></small><div class="ci-name" id="ci-name"></div><span>기운 받는 하루 코스</span></div>
    </div>
    <p class="ci-skip">눌러서 건너뛰기</p>
  </div>
  <div class="cs-wrap" id="cs-wrap"></div>
  <button class="cc-fab" id="cc-fab"><span class="fab-yun" aria-hidden="true"></span>윤 도령과 코스 짜기</button>
  <div class="vn2" id="vn2" aria-label="윤 도령과 코스 짜기">
    <div class="vn2-step" id="vn2-step"></div>
    <div class="vn2-top"><button id="vn2-logbtn">기록</button><button id="vn2-close">코스 보기 ›</button></div>
    <div class="vn2-log" id="vn2-log"></div>
    <div class="pm-win"><div class="pm-scene"><div class="vn2-bg" id="vn2-bg"></div>
      <img class="pm-sp yun" id="pm-yun" src="img/story/윤_가리키는_포즈_s.png" alt="">
      <img class="pm-sp hong" id="pm-hong" src="img/story/범이_걷는_포즈_s.png" alt=""></div>
      <div class="vn2-choices" id="vn2-choices"></div></div>
    <div class="vn2-dlg" id="vn2-box">
      <div class="vn2-p" id="vn2-p"><img id="vn2-face" src="img/yun_smile.webp" alt=""><span class="vn2-name" id="vn2-name">윤</span></div>
      <div class="vn2-bub"><p class="vn2-text" id="vn2-text"></p></div>
    </div>
    <form class="vn2-in" id="vn2-form"><input id="vn2-input" placeholder="직접 말하기 · 예) 카페도 넣어줘, 버스로 갈 거야" autocomplete="off"><button type="submit" id="vn2-send">말하기</button></form>
  </div>
  <canvas id="cs-card-canvas" width="720" height="1280"></canvas>`;
const $=id=>document.getElementById(id);

/* ================= 데이터 ================= */
const EL_EMO={木:'🌳',火:'🔥',土:'⛰️',金:'🔔',水:'💧'};
const CAFE_RE=/카페|커피|찻집|전통차|디저트|베이커리|빵|차$/;
const TYPE_K={place:'기운 받기',spot:'둘러보기',walk:'굳히기',eat:'채우기',cafe:'쉬어 가기'};
const AR=id=>(window.AROUND||{})[id]||{};
/* 카카오맵에서 찾을 수 없는 곳(문 닫았거나 이름이 바뀐 곳)은 코스와 추천 후보에서 뺌 (2026-12-14 확인) */
const GONE=['소소루','애월담','면천송어촌추어탕전문점','예촌소바 웰빙점','두메골마늘보쌈','동호곱창'];
const gone=n=>GONE.includes(String(n||'').replace(/\s*\(.*?\)\s*/g,'').trim());
(()=>{try{const A=window.AROUND||{};for(const k in A)if(A[k]&&Array.isArray(A[k].eats))A[k].eats=A[k].eats.filter(e=>!gone(e.n));
  const L=window.LOCAL_CAFE||{};for(const k in L)if(Array.isArray(L[k]))L[k]=L[k].filter(e=>!gone(e.n));
  const C=window.CN_CUR;if(C)for(const f of ['t','r'])if(typeof C[f]==='string')C[f]=C[f].split('\n').filter(l=>!gone(l.split('|')[0])).join('\n')}catch(e){}})();
function dist(a,b){if(!a||!b||a.lat==null||b.lat==null)return null;const R=6371,r=x=>x*Math.PI/180;const dLa=r(b.lat-a.lat),dLo=r(b.lon-a.lon);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function nearby(id,max){const p=P[id];return P.filter(q=>q.id!==id&&q.lat!=null).map(q=>({q,d:dist(p,q)})).filter(x=>x.d!=null&&x.d<(max||35)).sort((a,b)=>a.d-b.d)}
function spotEmo(n){for(const[k,e]of[['백화점','🛍️'],['상가','🛍️'],['신세계','🛍️'],['천문대','🔭'],['과학관','🔬'],['곤충','🦋'],['갤러리','🖼️'],['형무소','🏛️'],['하늘공원','🌃'],['엑스포다리','🌉'],['문화의거리','🎶'],['예술','🎨'],['궁남지','🪷'],['행궁','🏯'],['석문','🪨'],['수암골','🏘️'],['관광지','🎡'],['구곡','💦'],['해수욕장','🏖️'],['항','⚓'],['호','🏞️'],['휴양림','🌲'],['등산로','🥾'],['억새','🌾'],['철새','🐦'],['노루벌','🦌'],['고택','🏠'],['한옥','🏠'],['정수장','🏛️'],['문화공간','🏛️'],['인삼','🌱'],['나무','🌳'],['느티','🌳'],['향나무','🌳'],['은행','🌳'],['초수','💧'],['약수','💧'],['봉','⛰️'],['산','⛰️'],['동굴','🕳️'],['폭포','💦'],['탑','🗼'],['출렁다리','🌉'],['파크','🐻'],['체험','🧺'],['족욕','♨️'],['벽화','🎨'],['전망','🔭'],['산성','🏯'],['성','🏯'],['사','🛕'],['절','🛕'],['온천','♨️'],['호수','🏞️'],['저수지','🏞️'],['폭포','💦'],['계곡','💦'],['바다','🌊'],['해변','🏖️'],['시장','🏮'],['원도심','🏮'],['월드','🎡'],['공원','🌳'],['숲','🌲'],['길','🥾'],['박물관','🏛️'],['마을','🏡'],['다리','🌉']])if(n.includes(k))return e;return '🧭'}
function foodEmo(m){for(const[k,e]of[['베이커리','🥐'],['복어','🐡'],['한식','🍱'],['밥상','🍱'],['쌈밥','🥬'],['곤드레','🍚'],['백숙','🍗'],['삼계','🍗'],['오리','🦆'],['보쌈','🥩'],['순대','🌭'],['곱창','🥩'],['감자탕','🍲'],['전복','🐚'],['장어','🐟'],['생선','🐟'],['쭈꾸미','🦑'],['해물','🦐'],['중식','🥟'],['양식','🍝'],['퓨전','🍽️'],['버섯','🍄'],['더덕','🥬'],['대추','🌰'],['밤','🌰'],['딸기','🍓'],['복숭아','🍑'],['사과','🍎'],['전통주','🍶'],['산야초','🌿'],['약선','🌿'],['실치','🐟'],['호두과자','🥮'],['호떡','🥞'],['과자','🍪'],['굴','🦪'],['젓갈','🦐'],['어죽','🍲'],['연잎밥','🍙'],['보리밥','🍚'],['꿩','🍗'],['묵','🍮'],['약초','🌿'],['산채','🥬'],['마늘','🧄'],['포도','🍇'],['약수','💧'],['붕어','🐟'],['주꾸미','🦑'],['대하','🦐'],['꽃게','🦀'],['게국지','🦀'],['간재미','🐟'],['해산물','🦐'],['시장','🏮'],['인삼','🌱'],['올갱이','🍲'],['쏘가리','🐟'],['장터','🍲'],['카페','☕'],['커피','☕'],['차','🍵'],['빵','🥐'],['디저트','🍰'],['국수','🍜'],['냉면','🍜'],['면','🍜'],['수제비','🍜'],['한정식','🍱'],['정식','🍱'],['밥상','🍱'],['백반','🍱'],['탕','🍲'],['찌개','🍲'],['전골','🍲'],['국','🍲'],['해물','🦐'],['회','🐟'],['장어','🐟'],['닭','🍗'],['삼겹','🥩'],['고기','🥩'],['갈비','🥩'],['돈까스','🍛'],['두부','🫕'],['비빔','🍚'],['떡','🍡'],['만두','🥟']])if(m.includes(k))return e;return '🍚'}
function stopEmo(s){return s.type==='place'?(EL_EMO[(P[s.pid]||{}).el]||'✨'):s.type==='eat'||s.type==='cafe'?foodEmo(s.menu||s.h||''):spotEmo(s.h||'')}
const GENERIC_RE=/가게들|식당가|먹자골목|일대|식당$|노포|향토|맛집들|골목$|거리$|시장$|단지|휴게소|입구|제철/;
function isGeneric(e){return !e.cid&&(!/\(/.test(e.n)||/\(\d|일장|제철/.test(e.n))&&GENERIC_RE.test(e.n)}
function searchQuery(name,menu,area){let q=String(name).replace(/\s*\(.*\)\s*/,' ').replace(/가게들|맛집들|식당가|일대|노포|향토|식당$/g,' ').replace(/\s+/g,' ').trim();
  const m=String(menu||'').split(/[·,(\s]/)[0];if(m&&!q.includes(m)&&q.split(' ').length<3)q+=' '+m;
  if(area&&!q.includes(area))q+=' '+area;return q}
function kakaoSearch(name,region,menu){const a=(String(name).match(/\(([^)]*?(동|읍|면|리|가|로|길))\)/)||[])[1]||'';
  const q=searchQuery(name,menu,a||'');const city=/대전|세종|충남|충북/.test(region)?'':region;return 'https://map.kakao.com/link/search/'+encodeURIComponent((q+(city&&!q.includes(city)?' '+city:'')).trim())}
/* 카카오맵이 안 열릴 때를 대비해 같은 검색어로 네이버 지도도 같이 */
/* 지도 검색어 하나로 네이버 지도·카카오맵 둘 다 (카카오도 길찾기 대신 검색 결과 화면으로) */
function mapQuery(link,s){if(s&&s.nq)return s.nq;
  if(s&&s.type==='place'&&s.pid!=null){const q=P[s.pid];const nm=String(q.name).replace(/\s*\(.*?\)\s*/g,' ').trim();const r=String(q.region||'');return nm.startsWith(r)||nm.includes(' ')?nm:(r+' '+nm).trim()}
  if(s&&(s.type==='eat'||s.type==='cafe')&&!s.gen&&s.menu!=null){const nm=String(s.h).replace(/\s*\(.*?\)\s*/g,' ').trim();const ar=areaOf(s.h);return nm.includes(' ')||!ar?nm:nm+' '+ar}
  const k='https://map.kakao.com/link/search/';if(link&&link.startsWith(k)){try{return decodeURIComponent(link.slice(k.length))}catch(e){return ''}}return ''}
function naverOf(link,s){const q=mapQuery(link,s);return q?'https://map.naver.com/p/search/'+encodeURIComponent(q):''}
function kakaoOf(link,s){const q=mapQuery(link,s);return q?'https://map.kakao.com/?q='+encodeURIComponent(q):link}
function hashN(t){let h=0;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)}
const EAT_T=[(m,e)=>`${m}로 ${e} 기운까지 든든하게 채워 가자.`,(m,e)=>`${m} 한 그릇이면 오후 길도 거뜬해. ${e} 기운 보충!`,(m,e)=>`범이 픽! ${m} 먹으면서 받은 기운을 몸에 붙여 두자.`,(m,e)=>`걷느라 배고플 때쯤 ${m}. ${e} 기운이 차오를 거야.`];
const CAFE_T=[m=>`${m} 한 잔 하면서 오늘 받은 기운을 정리해 보자.`,m=>`다리 쉬어 갈 겸 ${m}. 오늘 빈 소원을 한 줄 적어 봐.`,m=>`${m} 앞에 앉아서 기운이 가라앉을 시간을 주자.`];
function eatStop(id,e,label,alts){const p=P[id];
  if(e.cur){const C=e.cur;return {type:/카페/.test(C.tags)?'cafe':'eat',k:label||'충남 추천 맛집',h:e.n,menu:e.m,area:C.sg,
      t:`충남관광 맞춤 큐레이션에서 ${C.lab||'인기'} 추천을 받은 집이야.${C.tags?' 해시태그는 #'+C.tags.split(',').join(' #')+'.':''}`,
      o:'',c:'',tel:'',nq:e.n+' '+C.sg,link:kakaoSearch(e.n+' '+C.sg,''),gen:false,alts:alts||[],src:e}}
  if(e.local||e.book){const L=e.local,B=e.book;const area=(L?L.a:B[3]).split(' ').slice(0,2).join(' ');const q=e.n+' '+area;
    return {type:(L||B[0]==='빵')?'cafe':'eat',k:label||(L?'쉬어 가기':B[0]==='빵'?'빵 사 가기':'채우기'),h:e.n,menu:e.m,a:L?L.a:B[3],km:L?L.km:null,
      t:L?`${L.one?L.one+'. ':''}${L.kw?`블로그 후기에 "${L.kw}" 이야기가 많은 동네 카페야.`:'동네 사람들이 다니는 개인 카페야.'}${L.pay?' 지역화폐도 받아.':''}`
         :`대전시 『오늘도 대전에서 잘 먹었습니다』에 실린 시민 추천 ${B[0]==='빵'?'빵집':B[0]+' 맛집'}이야. 대표 메뉴는 ${B[5]}.`,
      o:B?B[4]:'',c:'',tel:'',nq:q,link:kakaoSearch(q,''),gen:false,alts:alts||[],src:e}}const cafe=CAFE_RE.test(e.m);const el=ELNAME[e.el]||'';const k=hashN(e.n);
  return {type:cafe?'cafe':'eat',k:label||(cafe?'쉬어 가기':'채우기'),h:e.n,menu:e.m,
    t:(cafe?CAFE_T[k%CAFE_T.length](e.m):EAT_T[k%EAT_T.length](e.m,el))+(isGeneric(e)?' (한 가게가 아니라 모여 있는 곳이라, 가게는 지도에서 골라 봐)':''),
    o:e.o||'',c:e.c||'',tel:e.tel||'',link:kakaoSearch(e.n,p.region,e.m),gen:isGeneric(e),alts:alts||[],src:e}}

/* 육하원칙 대답으로 코스를 만든다 (AI 없이 바로) — 고른 답마다 정거장·순서·시간이 달라짐 */
const WHO_EAT={'혼자 조용히':/국수|칼국수|백반|정식|두부|비빔|수제비|냉면|추어|밥/,'친구랑':/고기|삼겹|갈비|곱창|해물|닭|쭈꾸미|주꾸미|족발|보쌈|매운탕|회|꽃게|대하/,'연인이랑':/파스타|양식|퓨전|한정식|돈까스|스테이크|장어|복어|전복/,'가족이랑':/한정식|정식|밥상|백반|두부|추어|오리|백숙|삼계|칼국수|버섯/};
const WHO_EAT_WHY={'혼자 조용히':'혼자 먹기 편한 메뉴','친구랑':'여럿이 나눠 먹기 좋은 메뉴','연인이랑':'분위기 있는 한 끼','가족이랑':'온 가족 같이 먹기 좋은 곳'};
const WHO_SPOT={'혼자 조용히':/숲|길|사$|절|휴양림|산|약수|정원|계곡/,'친구랑':/체험|월드|파크|시장|출렁다리|원도심|벽화|전망|관광지|거리|족욕|과학/,'연인이랑':/전망|호수|다리|노을|해넘이|해변|바다|벽화|길|정원|저수지|야경|갤러리|천문대/,'가족이랑':/공원|마을|박물관|체험|파크|월드|호수|휴양림|관광지|과학관|곤충/};
const WHO_SPOT_WHY={'혼자 조용히':'조용히 걷기 좋은 곳','친구랑':'같이 놀기 좋은 곳','연인이랑':'둘이 걷기 좋은 곳','가족이랑':'아이·어른 다 편한 곳'};
const WHO_TAG={'혼자 조용히':'🧘 혼자','친구랑':'🙌 친구랑','연인이랑':'💕 연인이랑','가족이랑':'👨‍👩‍👧 가족이랑'};
const SUNSET_RE=/노을|해넘이|낙조|해변|바다|전망|호수|저수지|항|해수욕장|야경|하늘공원|천문대/;
/* 충남관광 맞춤 큐레이션 (js/충남_큐레이션.js) */
let CUR=null;function curData(){if(CUR||!window.CN_CUR)return CUR;const C=window.CN_CUR;const rd=t=>t.trim().split('\n').map(l=>{const p=l.split('|');return {n:p[0],sg:p[1],a:p[2],tags:p[3],m:+p[4]}});CUR={t:rd(C.t),r:rd(C.r),tl:C.tl,rl:C.rl};return CUR}
function sgOf(p){const w=String(p.name).split(' ')[0];const c=curData();if(!c)return '';return (c.t.find(x=>x.sg.startsWith(w))||{}).sg||''}
const WHO_BIT={'혼자 조용히':0,'친구랑':1,'연인이랑':2,'가족이랑':3};
function buildCourse(id,pr){pr=pr||{};const p=P[id];const ar=AR(id);const r=state.result;
  const myW=r?r.wishes:[];const w=(pr.why&&p.wish.includes(pr.why))?pr.why:(myW.find(x=>p.wish.includes(x))||p.wish[0]);
  const hk=(typeof hkFor==='function'&&hkFor(p,w))||p.title||'';
  const eats=(ar.eats||[]);const meals=eats.filter(e=>!CAFE_RE.test(e.m)).sort((a,b)=>isGeneric(a)-isGeneric(b));
  /* 카페는 팀원이 모은 명당별 동네 카페(프랜차이즈 제외)를 먼저 */
  const LC=((window.LOCAL_CAFE||{})[id]||[]).filter(c=>!/애견/.test(c.cat)).map(c=>({n:c.n,m:c.cat==='전통찻집'?'전통찻집':c.cat==='디저트카페'?'디저트카페':'카페',el:'',local:c}));
  const cafes=LC.length?LC:eats.filter(e=>CAFE_RE.test(e.m));
  const need=r&&r.need;const who=pr.who||'';const what=pr.what||'';const move=pr.move||'';
  const late=pr.when==='해 질 녘';const half=pr.len==='반나절'&&!late;const full=pr.len==='하루 종일'&&!late;
  const max=half?3:late?4:full?6:5;
  /* 식사 — 누구랑에 맞는 메뉴 먼저, 없으면 부족한 기운 */
  const spec=meals.filter(e=>!isGeneric(e));const wr=WHO_EAT[who];
  let meal=wr?(spec.find(e=>wr.test(e.m))||meals.find(e=>wr.test(e.m))):null;let mealWhy=meal?`${WHO_TAG[who]} → ${WHO_EAT_WHY[who]}`:'';
  if(!meal){meal=spec.find(e=>need&&e.el===need)||spec.find(e=>e.el===p.el)||spec[0]||meals[0]||null;if(meal&&need&&meal.el===need&&Object.keys(pr).length)mealWhy=`🔥 부족한 ${ELNAME[need]} 기운 채우는 메뉴`}
  const rank=e=>(need&&e.el===need?2:0)+(e.el===p.el?1:0)+(e.t?0.5:0);
  const others=meal?meals.filter(e=>e!==meal).sort((a,b)=>(isGeneric(a)-isGeneric(b))||(rank(b)-rank(a))):[];
  const meal2=others.find(e=>e.m!==meal.m&&!isGeneric(e))||others.find(e=>e.m!==meal.m)||null;
  /* 볼거리 — 누구랑·해 질 녘에 맞는 곳 먼저 */
  /* 대전 명당이면 대전시 관광 공공데이터(관광지·쇼핑)도 같이 씀 */
  const DJ=p.region==='대전'&&window.DJ_TOUR&&Object.keys(pr).length>0;
  const djNear=(arr,max)=>DJ?arr.filter(x=>x.n!==p.name&&!P.some(q=>q.name===x.n)).map(x=>({x,d:dist(p,x)})).filter(o=>o.d!=null&&o.d<max).sort((a,b)=>a.d-b.d):[];
  const SN=x=>typeof x==='string'?x:x.n+' '+x.k;
  const spots=(ar.spots||[]).slice();djNear((window.DJ_TOUR||[]).filter(x=>!(ar.spots||[]).some(sp=>{const t=typeof sp==='string'?sp:String(sp&&sp.n||'');return !!t&&(t.includes(x.n)||x.n.includes(t.split(' ')[0]))})),move==='걸어서'?2:6).slice(0,4).forEach(o=>spots.push(Object.assign({d:o.d},o.x)));
  const sr=WHO_SPOT[who];if(sr)spots.sort((a,b)=>sr.test(SN(b))-sr.test(SN(a)));
  /* 충남 명당이면 충남관광 큐레이션 관광지·음식점도 같이 */
  const CN=p.region==='충남'&&Object.keys(pr).length>0&&curData();const SG=CN?sgOf(p):'';const wb=WHO_BIT[who];
  const labs=(m,L,want)=>want.filter(i=>m&(1<<i)).map(i=>L[i]);
  let curTour=null,curFood=null;
  if(CN&&SG){const c=curData();const near=n=>n.includes(p.name.split(' ').pop())||(ar.spots||[]).some(sp=>{const t=typeof sp==='string'?sp:String(sp&&sp.n||'');return !!t&&(t.includes(n.split(/[ (]/)[0])||n.includes(t.split(' ')[0]))});
    const tw=[...new Set([...(wb!=null?[wb]:[]),...(what==='산책'?[5]:what==='명당'?[8]:what==='맛집'?[10]:[4,6]),...(late?[4]:[]),...(new Date().getMonth()===11?[13]:[])])];
    const ts=c.t.filter(x=>x.sg===SG&&!near(x.n)).map(x=>({x,sc:tw.reduce((a,i)=>a+((x.m>>i)&1)*(i===wb?2:1),0)})).filter(o=>o.sc>0).sort((a,b)=>b.sc-a.sc);
    if(ts[0]){const x=ts[0].x;const lb=labs(x.m,c.tl,tw).slice(0,3).join('·');curTour={n:x.n,k:'충남 큐레이션',s:`충남관광 맞춤 큐레이션에서 ${lb||'인기'} 추천을 받은 곳이야`,note:x.tags?'#'+x.tags.split(',').join(' #'):'',q:x.n+' '+SG,area:SG,cur:lb};spots.splice(Math.min(1,spots.length),0,curTour)}
    const rw=[...(wb!=null?[wb]:[]),...(who==='연인이랑'?[8,11]:who==='친구랑'?[11]:[4,9,10])];
    const rs=c.r.filter(x=>x.sg===SG&&!/카페/.test(x.tags)).map(x=>({x,sc:rw.reduce((a,i)=>a+((x.m>>i)&1)*(i===wb?2:1),0)})).filter(o=>o.sc>0).sort((a,b)=>b.sc-a.sc);
    if(rs[0])curFood=rs.slice(0,4).map(o=>({n:o.x.n,m:(o.x.tags.split(',').find(t=>!/먹|스타|가성비|특별/.test(t))||'한식'),el:'',cur:{sg:SG,tags:o.x.tags,lab:labs(o.x.m,c.rl,rw).slice(0,3).join('·')}}))}
  const sunIdx=late?Math.max(0,spots.findIndex(x=>SUNSET_RE.test(SN(x)))):-1;
  const spotLink=sp=>kakaoSearch(sp+(/\s/.test(p.name)&&!sp.includes(p.name.split(' ')[0])?' '+p.name.split(' ')[0]:''),p.region);
  const mkSpot=(sp,kind)=>{if(!sp)return null;const why=kind==='sunset'?'🌇 해 질 녘 → 노을 보는 곳을 마지막에':what==='산책'?'🥾 조용히 산책 → 걷는 곳 두 군데':(sr&&sr.test(SN(sp))?`${WHO_TAG[who]} → ${WHO_SPOT_WHY[who]}`:'');
    if(typeof sp!=='string')return {type:'walk',k:kind==='sunset'?'노을 보기':'둘러보기',h:sp.n,why:sp.cur?`🧭 충남 큐레이션 → ${sp.cur}`:why,lat:sp.lat,lon:sp.lon,o:sp.o||'',tel:sp.tel||'',area:sp.area,nq:sp.q,
      t:`${sp.s}. ${kind==='sunset'?'해가 넘어갈 때쯤 들러서 오늘 받은 기운을 굳혀 봐.':sp.note||'대전시 관광 안내에 올라 있는 곳이야.'}`,link:kakaoSearch(sp.q||('대전 '+sp.n),'')};
    return {type:'walk',k:kind==='sunset'?'노을 보기':kind==='b'?'한 번 더 걷기':'굳히기',h:sp,why,
      t:kind==='sunset'?`해가 넘어갈 때쯤 여기서 노을을 보며 오늘 받은 기운을 굳혀 봐.`:kind==='b'?`하루를 천천히 마무리하는 길이야. 오늘 빈 소원을 한 번 더 떠올려 봐.`:`${p.name}에서 멀지 않은 곳이야. 천천히 걸으면서 방금 받은 기운을 몸에 익혀 봐.`,link:spotLink(sp)}};
  const sunset=late&&spots.length?mkSpot(spots[sunIdx],'sunset'):null;
  const walkSpots=spots.filter((x,i)=>i!==sunIdx||!late);
  /* 명당 하나 더 — 어떻게(이동 거리)·왜(소원)에 맞춰 */
  const lim=move==='걸어서'?3:move==='대중교통'?15:move==='차'?35:25;
  const nbs=nearby(id,lim).filter(x=>!spots.includes(x.q.name));const why=pr.why&&pr.why!=='그냥 기분 전환'?pr.why:'';
  const nbSorted=nbs.slice().sort((a,b)=>((why&&b.q.wish.includes(why))-(why&&a.q.wish.includes(why)))||((need&&b.q.el===need)-(need&&a.q.el===need))||(a.d-b.d));
  const moreStop=x=>x?{type:'place',pid:x.q.id,k:'명당 하나 더',h:x.q.name,t:`${ELNAME[x.q.el]} 기운이 모인 곳이야. ${x.q.title||''}`.trim(),
    why:why&&x.q.wish.includes(why)?`🙏 ${why} → 같은 소원 들어주는 명당`:need&&x.q.el===need?`🔥 부족한 ${ELNAME[need]} 기운 명당`:move?`${move==='걸어서'?'🚶 걸어서':move==='차'?'🚗 차로':'🚌 대중교통'} → 직선 ${x.d.toFixed(1)}km`:''}:null;
  /* 대전의 맛 책 — 같은 구의 시민 추천 빵집·맛집 */
  const GU={0:'중구',1:'동구',2:'대덕구',3:'유성구',4:'서구',5:'동구',6:'동구',7:'대덕구',8:'서구',9:'유성구',10:'서구',11:'중구',60:'동구'};
  const bookOf=bread=>DJ&&window.DJ_BOOK?window.DJ_BOOK.filter(b=>b[2]===GU[id]&&(bread?b[0]==='빵':b[0]!=='빵')).map(b=>({n:b[1],m:b[0]+' · '+b[5].split(',')[0],el:'',book:b})):[];
  const breads=bookOf(true).sort((a,b)=>(b.n==='성심당')-(a.n==='성심당'));const bookMeals=bookOf(false);
  const breadStop=()=>{if(!breads.length)return null;const st=eatStop(id,breads[0],'',breads.slice(1,4));st.why='🥐 대전은 빵! → 시민 추천 빵집';return st};
  const wrB=WHO_EAT[who];const bookPick=bookMeals.find(e=>wrB&&wrB.test(e.book[5]+e.book[0]))||bookMeals[0];
  const bookStop=()=>{if(!bookPick)return null;const st=eatStop(id,bookPick,'대전의 맛 한 그릇',bookMeals.filter(e=>e!==bookPick).slice(0,3));st.why='📖 대전의 맛 책 → 시민이 사랑하는 집';return st};
  /* 쇼핑·시장 (대전 공공데이터) */
  const shopPool=djNear(window.DJ_SHOP||[],12);const shopPref=who==='혼자 조용히'||who==='가족이랑'?/시장/:/백화점|상가/;
  const shopPick=(shopPool.find(o=>shopPref.test(o.x.k)&&o.d<8)||shopPool[0]||{}).x;
  const shopStop=()=>shopPick?{type:'walk',k:'구경하기',h:shopPick.n,lat:shopPick.lat,lon:shopPick.lon,o:shopPick.o,tel:shopPick.tel,
    why:`🛍️ 쇼핑·시장 구경 → 가까운 ${shopPick.k}`,t:`${shopPick.s}. 구경하면서 오늘 기운에 맞는 물건 하나 골라 봐.`,link:kakaoSearch('대전 '+shopPick.n,'')}:null;
  /* 카페 */
  const cafeWhy=what==='카페'?'☕ 카페에서 쉬기':who==='연인이랑'?'💕 연인이랑 → 분위기 카페':(what==='맛집'&&half)?'🍰 맛집 → 디저트까지':'';
  const cafeStop=k=>{const c=cafes[k||0];if(c){const st=eatStop(id,c,k?'카페 한 곳 더':(what==='맛집'&&half?'디저트 타임':''),k?[]:cafes.slice(1,4));st.why=cafeWhy;return st}
    if(!k&&(what==='카페'||who==='연인이랑')&&ar.shop){const n=ar.shop.replace(/\s*\(.*?\)\s*/g,'');return {type:'cafe',k:'쉬어 가기',h:n,why:cafeWhy,t:'근처 번화가에서 마음에 드는 찻집에 들러 쉬어 가자. (가게는 지도에서 골라 봐)',link:kakaoSearch(n+' 카페','')}}return null};
  const mealStop=(e,label,alts,wy)=>{if(!e)return null;const st=eatStop(id,e,label,alts);st.why=wy||'';return st};
  /* 무엇을 → 정거장 순서 */
  let seq;
  if(what==='맛집')seq=half?['meal','cafe']:late?['meal','cafe']:['meal','spotA','meal2','cafe','more','spotB'];
  else if(what==='카페')seq=half?['cafe','spotA']:['spotA','cafe','meal','cafe2','more','spotB'];
  else if(what==='명당')seq=half?['more','meal']:['more','meal','more2','cafe','spotA'];
  else if(what==='쇼핑')seq=half?['shop','meal']:late?['meal','shop']:['spotA','meal','shop','cafe','more'];
  else if(what==='산책')seq=half?['spotA','spotB']:['spotA','meal','spotB','cafe','more'];
  else seq=half?['spotA','meal']:['spotA','meal','cafe','more','spotB'];
  if(!Object.keys(pr).length)seq=['spotA','meal','cafe'];   // 아무것도 안 골랐을 땐 예전 기본 코스
  if(who==='연인이랑'&&!seq.includes('cafe'))seq.splice(Math.min(seq.length,2),0,'cafe');
  if(who==='가족이랑'&&!seq.includes('meal'))seq.unshift('meal');
  if(move==='걸어서')seq=seq.filter(k=>k!=='more2'&&k!=='cafe2');
  if(breads.length&&(!half||what==='카페'||what==='맛집')){const m=seq.indexOf('meal');seq.splice(m<0?Math.min(1,seq.length):m+1,0,'bread')}
  if(full&&move==='차'&&!seq.includes('more2'))seq.push('more2');
  const used=new Set();let mi=0;const mapK={
    spotA:()=>mkSpot(walkSpots[0],'a'),spotB:()=>mkSpot(walkSpots[1],'b'),
    meal:()=>mealStop(meal,what==='맛집'?(late?'이른 저녁 맛집':'점심 맛집'):late?'저녁 한 끼':'',others.slice(0,what==='맛집'?4:3),mealWhy||(what==='맛집'?'🍽️ 맛집이 제일 → 후보 넉넉히':'')),
    meal2:()=>bookPick?bookStop():curFood?(()=>{const st=eatStop(id,curFood[0],'맛집 한 곳 더',curFood.slice(1));st.why=`🧭 충남 큐레이션 → ${curFood[0].cur.lab||'인기 맛집'}`;return st})():mealStop(meal2,'맛집 한 곳 더',others.filter(e=>e!==meal2).slice(0,3),'🍽️ 맛집이 제일 → 두 번째 맛집'),
    shop:shopStop,bread:breadStop,cafe:()=>cafeStop(0),cafe2:()=>cafeStop(1),
    more:()=>moreStop(nbSorted[mi++]),more2:()=>moreStop(nbSorted[mi++])};
  const steps=[{type:'place',pid:id,k:'기운 받기',h:p.name,t:hk,why:why?`🙏 ${why} → 소원 빌기 좋은 곳`:pr.where==='이미 근처야'?'📍 이미 근처 → 여기서 바로 시작':''}];
  const clash=(x,y)=>(x.type==='eat'&&y.type==='eat')||(x.type==='cafe'&&y.type==='cafe');   // 식당·카페 같은 종류 연달아 X
  let wait=[];
  for(const k of seq){const st=mapK[k]&&mapK[k]();if(!st||used.has(st.h))continue;
    if(clash(st,steps[steps.length-1])){wait.push(st);continue}
    used.add(st.h);steps.push(st);
    wait=wait.filter(w=>{if(used.has(w.h)||clash(w,steps[steps.length-1]))return true;used.add(w.h);steps.push(w);return false})}
  let out=steps.slice(0,late&&sunset&&!used.has(sunset.h)?max-1:max);
  if(late&&sunset&&!used.has(sunset.h))out.push(sunset);
  if(out.length<2&&walkSpots[0])out.push(mkSpot(walkSpots[0],'a'));
  return out}
/* 언제 → 정거장마다 도착 시각 (해 질 녘은 마지막이 17시쯤 되게 거꾸로 계산) */
const STAY={place:60,walk:50,spot:50,eat:60,cafe:40};
function courseTimes(steps,pr){if(!pr||!pr.when&&!pr.len)return null;
  const legs=steps.map((s,i)=>i?legMin(steps[i-1],s).m:0);
  const total=steps.slice(0,-1).reduce((a,s,i)=>a+(STAY[s.type]||50)+(legs[i+1]||0),0);
  let t=pr.when==='해 질 녘'?17*60-total:pr.len==='반나절'?13*60:10*60;
  if(pr.where==='기차역·터미널에서'&&pr.when!=='해 질 녘')t+=30;
  t=Math.round(t/10)*10;const f=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
  let lost=false;return steps.map((s,i)=>{if(i){if(legs[i]==null)lost=true;else t+=(STAY[steps[i-1].type]||50)+legs[i]}t=Math.round(t/5)*5;return lost?null:f(t)})}
function picksHTML(pr){if(!pr||!Object.keys(pr).length)return '';
  const W={'혼자 조용히':'🧘 혼자','친구랑':'🙌 친구랑','연인이랑':'💕 연인이랑','가족이랑':'👨‍👩‍👧 가족이랑'};
  const c=[pr.who&&W[pr.who],pr.when==='해 질 녘'?'🌇 해 질 녘':pr.len==='반나절'?'☀️ 오후 반나절':pr.len?'🌅 하루 종일':'',
    pr.where&&(pr.from?'🚉 '+pr.from+' 출발':{'기차역·터미널에서':'🚉 역·터미널 출발','이미 근처야':'📍 이미 근처'}[pr.where]),
    pr.move&&({'대중교통':'🚌 대중교통','차':'🚗 차','걸어서':'🚶 걸어서'}[pr.move]),
    pr.what&&({'맛집':'🍽️ 맛집','카페':'☕ 카페','명당':'✨ 명당 더','산책':'🥾 산책','쇼핑':'🛍️ 쇼핑'}[pr.what]),pr.why&&`🙏 ${pr.why}`].filter(Boolean);
  return `<div class="rv cs-picks"><b>내가 고른 답으로 짠 코스</b><div>${c.map(x=>`<span>${esc(x)}</span>`).join('')}</div><small class="pk-note">카드의 시각은 직선거리로 넉넉히 어림한 예상이야. 실제 이동 시간은 구간마다 붙은 길찾기로 확인해 줘.</small><button type="button" onclick="csRepick()">🔁 다르게 골라 보기</button></div>`}

/* 버스 노선 — 14곳은 보내준 노선 CSV의 종점, 나머지는 '대전세종충청_버스노선_경유정류장.csv'에서 명당과 이름이 같거나 가까운 정류장을 지나는 노선.
   보내준 '대전세종충청_버스노선.csv'(노선별 기점·종점·첫차·막차)에서 종점 이름이 명당과 맞는 노선만 골라 넣음.
   유성온천은 대전 도시철도 1호선 역 이름. 배차·정류장은 바뀔 수 있으니 길찾기로 다시 확인 */
const BUS={0:'대전 802번 간선버스 → 종점 "보문산공원" 하차 (첫차 05:40 · 막차 22:30)',
 3:'대전 도시철도 1호선 → 유성온천역 하차',
 7:'대전 314번 간선버스 → 종점 "동춘당" 하차 (첫차 05:45 · 막차 22:35)',
 8:'대전 212번 간선버스 → 종점 "구봉산빼울약수터" 하차 후 산길 (첫차 05:45 · 막차 22:30)',
 11:'대전 312번·313번 간선버스 → 종점 "뿌리공원" 하차 (첫차 05:40~05:45 · 막차 22:30)',
 19:'천안 600번 버스 → 종점 "광덕사" 하차 (첫차 06:35 · 막차 22:00)',
 21:'태안 1001번 농어촌버스 → 종점 "꽃지해수욕장" 하차 (하루 1회 08:00 출발이라 시간표 꼭 확인)',
 25:'당진 521번 농어촌버스 → 종점 "면천정류소" 하차 (08:45~15:25 사이 운행)',
 28:'공주 320번 버스 → 종점 "갑사" 하차 (첫차 06:30 · 막차 20:40)',
 32:'공주 320번 버스 → 종점 "갑사" 하차 후 갑사계곡 따라 걷기 (첫차 06:30 · 막차 20:40)',
 33:'보령 704-1번 농어촌버스 → "오서산상촌생태마을" (하루 1회 07:00, 시간표 꼭 확인)',
 39:'논산 217번·219번 버스 → 종점 "강경 터미널" 하차',
 54:'청주 101번 간선버스 → 종점 "초정약수종점" 하차 (첫차 05:30 · 막차 22:20)',
 55:'충주 240번 버스 → 종점 "수안보온천역" 하차 (운행 횟수가 적으니 시간표 확인)',
 2:"대전 74번 버스 → \"장동2구\" 정류장 하차 (명당까지 걸어서 약 15분)",
 4:"대전 20·21·22·23번 등 버스 → \"괴곡동.고리골\" 정류장 하차 (명당까지 걸어서 약 4분)",
 5:"대전 501번 버스 → \"태조대왕태실\" 정류장 하차",
 6:"대전 311번 버스 → \"우암사적공원\" 정류장 하차 (명당까지 걸어서 약 4분)",
 10:"대전 21·25번 버스 → \"노루벌\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 12:"세종 272·430번 버스 → \"해밀고등학교\" 정류장 하차 (명당까지 걸어서 약 9분)",
 13:"세종 82·86번 버스 → \"비암사입구\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 15:"세종 205·271번 버스 → \"도램마을16,19단지\" 정류장 하차 (명당까지 걸어서 약 3분)",
 16:"세종 91·910번 버스 → \"노장농공단지\" 정류장 하차 (명당까지 걸어서 약 4분)",
 18:"금산 630·631·632·640번 등 버스 → \"석동리\" 정류장 하차 (명당까지 걸어서 약 6분)",
 22:"서산 480·481·482번 버스 → \"마애여래삼존상\" 정류장 하차 (명당까지 걸어서 약 2분)",
 24:"부여 601번 버스 → \"군수2리\" 정류장 하차 (명당까지 걸어서 약 6분)",
 26:"논산 401·402·403·404번 등 버스 → \"관촉동\" 정류장 하차 (명당까지 걸어서 약 3분)",
 29:"서산 610·611번 버스 → \"간월도리\" 정류장 하차 (명당까지 걸어서 약 5분)",
 31:"계룡 48·3002번 버스 → \"계룡대CC.괴목정\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 34:"논산 509번 버스 → \"상도2리\" 정류장 하차 (명당까지 걸어서 약 12분)",
 35:"아산 88·88-1번 버스 → \"공수리\" 정류장 하차 (명당까지 걸어서 약 10분)",
 36:"아산 41·41-1·42·42-1번 등 버스 → \"온양온천역 입구\" 정류장 하차 (명당까지 걸어서 약 2분)",
 37:"서산 532번 버스 → \"덕산온천\" 정류장 하차 (명당까지 걸어서 약 2분)",
 38:"금산 610·611·620·630번 등 버스 → \"성곡\" 정류장 하차 (명당까지 걸어서 약 14분)",
 40:"부여 120·120-2·123·123-1번 등 버스 → \"저동리\" 정류장 하차 (명당까지 걸어서 약 12분)",
 41:"영동 125·126번 버스 → \"영국사\" 정류장 하차 (명당까지 걸어서 약 15분)",
 42:"보은 510·511·520·521번 버스 → \"상판리\" 정류장 하차 (명당까지 걸어서 약 11분)",
 43:"단양 101·106·108·202번 등 버스 → \"도담삼봉\" 정류장 하차 (명당까지 걸어서 약 5분)",
 44:"충주 112-1·404·411·412번 등 버스 → \"탄금대입구\" 정류장 하차 (명당까지 걸어서 약 6분)",
 45:"제천 3-2·3-3·31·35번 등 버스 → \"의림지\" 정류장 하차 (명당까지 걸어서 약 2분)",
 46:"진천 210·211번 버스 → \"우경마을\" 정류장 하차 (명당까지 걸어서 약 7분)",
 47:"청주 30-1·211·407·412번 등 버스 → \"용두사지철당간\" 정류장 하차 (명당까지 걸어서 약 4분)",
 48:"제천 880·881·882·895번 버스 → \"박달재휴양림\" 정류장 하차 (명당까지 걸어서 약 18분)",
 49:"단양 701·703·704번 등 버스 → \"온달산성\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 51:"괴산 333·343-1·351번 버스 → \"화양동\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 52:"충주 112-1·411·412·413번 버스 → \"중앙탑\" 정류장 하차 (명당까지 걸어서 약 6분)",
 53:"영동 534번 버스 → \"월류봉\" 정류장 하차 (명당까지 거리가 좀 있어서 택시를 같이 쓰면 편해)",
 56:"당진 100·105·120·130번 버스 → \"교로2리.왜목마을입구\" 정류장 하차 (명당까지 걸어서 약 2분)",
 57:"보령 402·402-1·402-2·402-4번 등 버스 → \"무창포해수욕장\" 정류장 하차 (명당까지 걸어서 약 3분)",
 60:"대전 501번 버스 → \"상소동산림욕장\" 정류장 하차 (명당까지 걸어서 약 12분)"};
/* 교통 안내 (지역별 일반 안내 — 노선 번호는 지도 앱에서 확인) */
function moveTip(id,pr){const p=P[id];const shop=AR(id).shop||'';const m=(pr&&pr.move)||'';
  const base={대전:'대전은 시내버스와 도시철도 1호선이 잘 돼 있어. 산·공원은 입구 가까운 정류장까지 버스로 가서 걸어 올라가면 돼.',
    세종:'세종은 BRT(간선급행버스)와 시내버스로 다니기 좋아. 외곽 명당은 배차가 길 수 있으니 시간표를 먼저 봐.',
    충남:'충남 명당은 시골에 있는 곳이 많아서 버스가 하루 몇 대뿐일 수 있어. 시외버스로 가까운 읍내까지 간 뒤 택시를 타거나, 차로 가는 걸 추천해.',
    충북:'충북 명당은 산과 물가에 있는 곳이 많아. 시외버스로 가까운 터미널까지 간 뒤 시내버스·택시로 갈아타거나, 차로 가는 게 편해.'}[p.region]||'가까운 터미널이나 역까지 간 뒤 시내버스·택시로 갈아타면 돼.';
  const from=pr&&pr.where==='기차역·터미널에서'?` ${pr.from||'기차역이나 터미널'}에서 출발하면 아래 길찾기에서 대중교통 탭을 눌러 첫 정거장까지 노선을 확인해.`:'';
  const car=m==='차'?' 차로 간다면 명당 입구 주차장을 먼저 찾아 두자.':m==='걸어서'?' 걸어서 다닐 거라 가까운 곳 위주로 짰어.':'';
  return {ic:m==='차'?'🚗':m==='걸어서'?'🚶':'🚌',t:base+from+car+(shop?` 번화가는 ${shop}.`:''),bus:BUS[id]||''}}
function areaOf(n){const m=String(n||'').match(/\(([^)]*?(동|읍|면|리|가))\)/);return m?m[1]:''}
function carMin(km){return Math.max(5,Math.round((km/32*60+3)/5)*5)}
function walkMin(km){return Math.max(3,Math.round(km/4*60))}
/* 구간 거리 — 지어낸 시간은 쓰지 않음.
   좌표가 있는 곳(명당·공공데이터·팀원이 카카오맵으로 찾은 가게 좌표)끼리만 직선거리를 보여 주고,
   실제 걸리는 시간은 카카오 길찾기 링크로 확인하게 함. 좌표를 모르는 곳은 거리도 말하지 않음 */
function stopLL(s){if(s.pid!=null&&P[s.pid]&&P[s.pid].lat!=null)return P[s.pid];if(s.lat!=null&&s.lon!=null)return s;
  const c=window.CourseMap&&CourseMap.coord&&CourseMap.coord(S.id,s.h);return c?{lat:c[0],lon:c[1],ap:c[2]}:null}
function legURL(a,b){const A=stopLL(a),B=stopLL(b);if(!A||!B)return '';const nm=x=>String(x.h).replace(/\s*\(.*?\)\s*/g,' ').replace(/[,/]/g,' ').trim();
  return `https://map.kakao.com/link/from/${encodeURIComponent(nm(a))},${A.lat},${A.lon}/to/${encodeURIComponent(nm(b))},${B.lat},${B.lon}`}
function legText(a,b){const A=stopLL(a),B=stopLL(b);
  if(A&&B){const d=dist(A,B);const ap=A.ap||B.ap?' (대략 위치)':'';
    if(d<0.8)return `🚶 직선 ${Math.max(50,Math.round(d*1000/10)*10)}m · 걸어갈 만한 거리${ap}`;
    return `🚗 직선 ${d.toFixed(1)}km${ap} · 실제 시간은 길찾기에서`}
  const x=A?b:a;if(x.km!=null&&(A===P[S.id]||B===P[S.id]))return `📏 명당에서 ${x.km}km (팀 조사) · 시간은 길찾기에서`;
  return '🧭 이동 시간은 길찾기로 확인해 줘'}
/* 도착 시각 어림용: 직선거리 × 1.8 (산길·우회 감안해 넉넉하게), 차 시속 40km. 좌표 모르는 구간이 나오면 그 뒤로는 시각을 안 붙임 */
function legMin(a,b){const A=stopLL(a),B=stopLL(b);let d=A&&B?dist(A,B):null;
  if(d==null){const x=A?b:a;if(x.km!=null&&(A===P[S.id]||B===P[S.id]))d=x.km}
  if(d==null)return {m:null,w:false};if(d<0.8)return {m:walkMin(d*1.3),w:true};return {m:Math.max(5,Math.round((d*1.8/40*60+5)/5)*5),w:false}}
function distMap(){const {id,steps}=S;const p=P[id];const W=360,C=W/2,R=150;
  const rOf=min=>Math.min(R,Math.sqrt(min/30)*R);
  const pts=[{x:C,y:C,s:steps[0]}];let fb=-60;
  for(let i=1;i<steps.length;i++){const s=steps[i];let ang;
    const tot=steps.slice(1,i+1).reduce((acc,_,k)=>acc+(legMin(steps[k],steps[k+1]).m||20),0);
    if(s.type==='place'&&s.pid!=null&&P[s.pid].lat!=null&&p.lat!=null){const q=P[s.pid];ang=Math.atan2(-(q.lat-p.lat),(q.lon-p.lon)*Math.cos(p.lat*Math.PI/180))}
    else{fb+=72;ang=fb*Math.PI/180}
    const r=rOf(tot);pts.push({x:C+Math.cos(ang)*r,y:C+Math.sin(ang)*r,s,min:tot})}
  const rings=[[10,'🚶 걸어서 10분'],[20,'🚗 차로 20분'],[30,'🚗 차로 30분']];
  let svg=`<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(p.name)} 기준 코스 거리 지도">`;
  rings.forEach(([m,l])=>{const r=rOf(m);svg+=`<circle class="ring" cx="${C}" cy="${C}" r="${r.toFixed(1)}"/><text class="rl" x="${C+4}" y="${(C-r+13).toFixed(1)}">${l}</text>`});
  svg+=`<path class="rt" pathLength="1" d="M${pts.map(q=>q.x.toFixed(1)+','+q.y.toFixed(1)).join(' L')}"/>`;
  const col={place:'#5a3e1e',walk:'#3f7a4a',spot:'#3f7a4a',eat:'#b05a1e',cafe:'#8a5a9a'};
  pts.forEach((q,i)=>{const s=q.s;const nm=String(s.h).replace(/\s*\(.*?\)\s*/g,'');const right=q.x<C+40;
    svg+=`<g class="nd"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${i?13:17}" fill="${col[s.type]||'#5a3e1e'}"/><text class="num" x="${q.x.toFixed(1)}" y="${(q.y+4).toFixed(1)}" text-anchor="middle">${i+1}</text>
      <text x="${(i?q.x+(right?19:-19):q.x).toFixed(1)}" y="${(i?q.y+4:q.y+33).toFixed(1)}" text-anchor="${i?(right?'start':'end'):'middle'}">${esc(nm.length>11?nm.slice(0,11)+'…':nm)}${i?` · ${q.min}분`:''}</text></g>`});
  svg+='</svg>';
  return `<div class="rv cs-dmap"><b class="t">🗺️ 한눈에 보는 거리</b><small class="n">가운데가 ${esc(p.name)}. 옆 숫자는 출발부터 걸리는 시간이고, 멀수록 오래 걸려. 명당끼리는 실제 방향, 가게·볼거리는 방향 없이 거리만 대략이야.</small>${svg}</div>`}
let S=null;window.curCourseId=null;
if(window.CourseMap)CourseMap.fallback=()=>{const h=distMap();setTimeout(()=>{const m=document.querySelector('.cs-dmap');if(m)m.classList.add('in')},50);return h};
/* 가까운 순서: 오늘의 명당에서 출발해 매번 가장 가까운 곳으로 (위치 모르는 곳은 맨 뒤) */
function distSort(steps,id){const st=steps.slice();if(st.length<3)return st;
  const first=st[0]&&st[0].type==='place'&&st[0].pid===id?st.shift():null;
  const known=[],unk=[];st.forEach(s=>{const ll=stopLL(s);(ll?known:unk).push({s,ll})});
  const out=first?[first]:[];let cur=(first&&stopLL(first))||P[id];
  while(known.length){let bi=0,bd=Infinity;known.forEach((k,i)=>{const d=cur&&cur.lat!=null?dist(cur,k.ll):0;if(d!=null&&d<bd){bd=d;bi=i}});
    const k=known.splice(bi,1)[0];out.push(k.s);cur=k.ll}
  return out.concat(unk.map(u=>u.s))}
window.csMv=function(i,d){const j=i+d;if(!S||j<0||j>=S.steps.length)return;const y=root.scrollTop;
  const a=S.steps;[a[i],a[j]]=[a[j],a[i]];S.auto=false;render([i,j]);root.scrollTop=y};
window.csDel=function(i){if(!S||S.steps.length<=2)return;const y=root.scrollTop;S.steps.splice(i,1);S.auto=false;render([]);root.scrollTop=y};
window.csSort=function(){if(!S)return;const old=S.steps.map(s=>s.h);const y=root.scrollTop;S.steps=distSort(S.steps,S.id);S.auto=true;
  render(S.steps.map((s,i)=>old[i]!==s.h?i:-1).filter(i=>i>=0));root.scrollTop=y};
function render(flash){const {id,steps}=S;const p=P[id];
  const nb=nearby(id,35).slice(0,3);
  let h=`<div class="rv cs-hero"><div class="cs-ttl"><small>${esc(p.region)} · ${ELNAME[p.el]} 기운 하루 코스</small><b>${esc(p.name)}</b><span>윤 도령과 범이가 길을 안내할게</span></div>
    <div class="cs-col">
      <img class="cs-ph1" src="img/sticker/${id}.webp" alt="${esc(p.name)} 사진" onerror="this.src='img/places/${id}.jpg'">
      ${nb.map((x,k)=>`<div class="cs-nb n${k+1}"><img src="img/sticker/${x.q.id}.webp" alt="" onerror="this.parentNode.remove()"><span class="nb-lb">${esc(x.q.name)}<small>근처 명당 · ${x.d.toFixed(1)}km</small></span></div>`).join('')}
      <i class="tape t1"></i><i class="tape t2"></i>
      <span class="deco d1">✦</span><span class="deco d2">✦</span><span class="deco d3">✧</span>
    </div></div>`;
  h+=picksHTML(S.prefs);const tms=courseTimes(steps,S.prefs);
  const mt=moveTip(id,S.prefs);
  const busLink=window.mapGo?mapGo.kakaoURL(p):'';
  h+=`<div class="rv cs-move"><span class="ic">${mt.ic}</span><b>이렇게 다니면 편해</b>${mt.bus?`<p class="bus">🚌 <b>${esc(p.name)} 가는 버스</b> ${esc(mt.bus)}</p>`:`<p class="bus">🚌 <b>${esc(p.name)} 가는 버스</b> 노선 번호는 아직 못 모았어. <a href="${esc(window.mapGo?mapGo.naverURL(p):'')}" target="_blank" rel="noopener noreferrer">네이버 지도</a>나 <a href="${esc(busLink)}" target="_blank" rel="noopener noreferrer">카카오맵</a> 대중교통 길찾기에서 바로 확인해 줘.</p>`}<p>${esc(mt.t)}</p>${S.prefs&&S.prefs.from?`<p class="bus">🚉 <b>${esc(S.prefs.from)} → ${esc(p.name)}</b> <a href="${esc('https://map.kakao.com/?sName='+encodeURIComponent(S.prefs.from)+'&eName='+encodeURIComponent(p.name.replace(/\s*\(.*?\)/g,'')))}" target="_blank" rel="noopener noreferrer">카카오맵 길찾기</a>에서 대중교통을 눌러 봐.</p>`:''}${mt.bus?'<p class="src">※ 버스 노선·정류장 목록 기준이야. 정류장·배차는 바뀔 수 있으니 타기 전에 길찾기로 확인해 줘.</p>':''}</div>`;
  h+=(window.CourseMap&&CourseMap.has(id))?CourseMap.slot(id,steps.map((s,i)=>({h:s.h,type:s.type,pid:s.pid,lat:s.lat,lon:s.lon,kk:s.kk,k:s.k,area:s.area||areaOf(s.h)||'',url:i?legURL(steps[i-1],s):'',leg:i?legText(steps[i-1],s):''})),P):distMap();
  h+=`<div class="rv cs-sortbar"><button type="button" onclick="csSort()">📏 가까운 순서로 정렬</button><small>카드 아래 ↑ ↓ 로 순서를 바꾸고, ✕ 로 뺄 수 있어</small></div>`;
  steps.forEach((s,i)=>{const side=i%2===0?'cs-l':'cs-r';
    if(i>0)h+=`<div class="rv cs-conn${i%2===0?' flip':''}"><img src="img/story/붓길.png" alt="">${(()=>{const u=legURL(steps[i-1],s);const t=esc(legText(steps[i-1],s));return u?`<a class="cs-leg" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ›</a>`:`<span class="cs-leg">${t}</span>`})()}</div>`;
    else h+=`<div class="rv cs-conn flip"><img src="img/story/붓길.png" alt=""></div>`;
    /* 윤 도령은 오늘의 명당(첫 카드) 옆에만. 근처 명당을 더 넣어도 그 카드 옆에는 안 나옴 */
    const fig=s.type==='place'&&s.pid===id?`<img class="cs-char" src="img/story/윤_가리키는_포즈_s.png" alt="">`:`<span class="cs-slot"></span>`;
    const ph=s.type==='place'&&s.pid!==id?`<img class="cs-ph" src="img/sticker/${s.pid}.webp" alt="" onerror="this.remove()">`:'';
    const link=s.link||(s.type==='place'&&window.mapGo?mapGo.kakaoURL(P[s.pid]):'');
    const nv=naverOf(link,s);const kk=kakaoOf(link,s);
    const meta=[nv?`<a href="${esc(nv)}" target="_blank" rel="noopener noreferrer">🗺️ 네이버 지도</a>`:'',kk?`<a href="${esc(kk)}" target="_blank" rel="noopener noreferrer">📍 카카오맵</a>`:'',s.o?`<span>🕘 ${esc(s.o)}</span>`:'',s.c?`<span>휴무 ${esc(s.c)}</span>`:'',s.tel?`<span>☎ ${esc(s.tel)}</span>`:''].join('');
    const alts=(s.alts||[]).length?`<div class="cs-alt"><b>추천 후보지!</b><div>${s.alts.map((e,k)=>{const as=eatStop(id,e,'',[]);const u=kakaoOf(as.link,as);return `<span class="alt-c"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${foodEmo(e.m)} ${esc(e.n.replace(/\s*\(.*?\)\s*/g,''))}<small>${esc(e.m)} · 📍 지도 열기</small></a><button type="button" title="코스에 넣기" aria-label="${esc(e.n)} 코스에 넣기" onclick="csSwap(${i},${k})">⇄</button></span>`}).join('')}</div></div>`:'';
    h+=`<div class="rv cs-stop ${side}${flash&&flash.includes(i)?' flash':''}" data-i="${i}">${fig}
      <div class="cs-card"><div class="cs-pin">${i+1}</div><span class="cs-emo">${stopEmo(s)}</span><div class="cs-k">${tms&&tms[i]?`<span class="cs-tm">예상 ${tms[i]}</span>`:''}${esc(s.k||TYPE_K[s.type]||'')}</div><h4>${esc(s.h)}</h4>${s.why?`<div class="cs-why">${esc(s.why)}</div>`:''}<p>${esc(s.t||'')}</p>${ph}${meta?`<div class="cs-meta">${meta}</div>`:''}${alts}<div class="cs-ed">${i?`<button type="button" title="앞으로" aria-label="${esc(s.h)} 앞으로" onclick="csMv(${i},-1)">↑</button>`:''}${i<steps.length-1?`<button type="button" title="뒤로" aria-label="${esc(s.h)} 뒤로" onclick="csMv(${i},1)">↓</button>`:''}${steps.length>2?`<button type="button" class="x" title="코스에서 빼기" aria-label="${esc(s.h)} 코스에서 빼기" onclick="csDel(${i})">✕</button>`:''}</div></div></div>`});
  h+=`<div class="rv cs-conn"><img src="img/story/붓길.png" alt=""></div>
    <div class="rv cs-hw"><img src="img/story/범이_숙제_쪽지_s.png" alt="">
      <p>오늘의 숙제 · <b>${esc(p.name)}</b>에서 받은 ${ELNAME[p.el]} 기운, 한 줄로 남겨 봐</p>
      <div class="cs-hwbtns">${stampBtn(id)}<button onclick="shareCourseCard(${id})">🧧 공유카드 만들기</button></div><div id="cs-dl" style="margin-top:12px"></div></div>
    <div class="cs-walker" id="cs-walker"><div class="cw-bub" id="cw-bub"></div><img src="img/story/범이_걷는_포즈_s.png" alt=""></div>`;
  const wrap=$('cs-wrap');wrap.innerHTML=h;walk.cur=-1;
  const items=[...wrap.querySelectorAll('.rv')];
  const show=(gap,start)=>{items.forEach((el,i)=>setTimeout(()=>el.classList.add('in'),start+i*gap));setTimeout(()=>walkUpdate(true),start+items.length*gap+300)};
  S.showCards=()=>show(140,200);
  if(S.introDone)show(70,0);else S.reveal=()=>greetPlay()}

/* ===== 첫 인사 → [코스 먼저 볼래 | 하나씩 같이 짤래] ===== */
const EL_COL={木:'#4fb06a',火:'#e8573c',土:'#e0a93c',金:'#e9e2cf',水:'#3f7fd0'};
function greetPlay(){const p=P[S.id];
  /* 첫 인사도 '하나씩 같이 짤래' 대화창(미연시)과 같은 화면으로 */
  S.showCards&&S.showCards();S.showCards=null;V.log=[];S.vn=true;talkBox(false);vnOpen();
  vnSay([['윤','smile',`${p.name}까지 잘 왔어. 여기는 ${ELNAME[p.el]} 기운이 모이는 자리야.`],
         ['범이','excited','오늘 하루 코스, 내가 벌써 다 짜 놨지롱! 바로 볼래? 아니면 우리랑 하나씩 골라 볼래?']],
    ()=>vnChoices([
      {label:'📜 코스 먼저 볼래',fn:()=>vnSay([['범이','excited','짠! 족자 펼친다~']],()=>{vnClose();unrollCourse()})},
      {label:'💬 하나씩 같이 짤래',fn:()=>vnSay([['윤','smile','좋아, 천천히 물어볼게']],()=>askQ(0))}]))}
function unrollCourse(){const w=$('cs-wrap');root.scrollTop=0;w.classList.remove('unroll');void w.offsetWidth;w.classList.add('unroll');setTimeout(()=>w.classList.remove('unroll'),1500)}
function jokjaOpen(still){const p=P[S.id];const st=S.steps||[];const old=root.querySelector('.cs-jokja');if(old)old.remove();S.jk=true;
  const legs=st.map((s,i)=>i?legMin(st[i-1],s):null);const known=legs.slice(1).filter(l=>l&&l.m!=null);
  const mv=legs.slice(1).reduce((a,l)=>a+((l&&l.m)||0),0);const stay=st.reduce((a,s)=>a+(STAY[s.type]||50),0);
  const tot=Math.round((mv+stay)/30)/2;const m=(S.prefs&&S.prefs.move)||'';
  const mvIc=m==='대중교통'?'🚌 대중교통':m==='걸어서'?'🚶 걸어서':'🚗 차로 이동';
  const allKnown=known.length===st.length-1;
  const sum=`${st.length}곳 · 약 ${tot}시간 · ${mvIc} · 이동 약 ${mv}분${allKnown?'':' 이상'}`;
  const lg=(String(p.say||p.title||'').split(/(?<=[.!?。])\s/)[0]||'').slice(0,70);
  const rows=st.map((s,i)=>{const nm=String(s.h).replace(/\s*\(.*?\)\s*/g,' ').trim();
    const leg=i?(legs[i]&&legs[i].m!=null?`<div class="lgx">↓ ${legs[i].w?'🚶':'🚗'} 약 ${legs[i].m}분 (어림)</div>`:`<div class="lgx">↓ 길찾기로 확인</div>`):'';
    return `${leg}<li class="${i?'':'st'}"><i>${i?i+1:'★'}</i><span>${esc(nm)}</span></li>`}).join('');
  const w=document.createElement('div');w.className='cs-jokja';
  w.innerHTML=`<div class="jk"><div class="jk-rod"></div><div class="jk-in"><div class="nm">${esc(p.name)}</div><div class="lg">${esc(lg)}</div><div class="sm">${esc(sum)}</div><ol>${rows}</ol>
    <button type="button" class="go">족자 속 길 따라가기 →</button></div><div class="jk-seal">${esc(p.el)}</div></div>`;
  /* 따로 띄우지 않고 코스 화면 맨 위에서 펼침 */
  const wrap=$('cs-wrap');wrap.insertBefore(w,wrap.firstChild);const jk=w.querySelector('.jk');
  if(still){jk.classList.add('still');w.querySelector('.jk-seal').classList.add('on');w.querySelector('.go').classList.add('on')}
  else{root.scrollTop=0;setTimeout(()=>{w.querySelector('.jk-seal').classList.add('on');setTimeout(()=>{jk.classList.add('shake');try{navigator.vibrate&&navigator.vibrate([40,30,60])}catch(e){}},260);
    w.querySelector('.go').classList.add('on')},1300)}
  w.querySelector('.go').onclick=()=>{const nx=w.nextElementSibling;if(nx)root.scrollTo({top:root.scrollTop+nx.getBoundingClientRect().top-root.getBoundingClientRect().top-8,behavior:'smooth'})}}
/* 지도 목록에서 ≡ 끌어 순서 바꾸면 코스 전체를 그 순서로 다시 그림 */
if(window.CourseMap)CourseMap.onReorder=order=>{if(!S||order.length!==S.steps.length)return;const y=root.scrollTop;
  S.steps=order.map(i=>S.steps[i]);S.auto=false;render(order.map((o,i)=>o!==i?i:-1).filter(i=>i>=0));root.scrollTop=y};
/* 카카오 장소 검색으로 위치를 찾은 곳(AI 추천 등): 좌표를 붙이고, 자동으로 짠 코스면 가까운 순서로 다시 정렬 */
if(window.CourseMap)CourseMap.onLocate=list=>{if(!S)return false;let n=0;
  list.forEach(f=>S.steps.forEach(st=>{if(st.h===f.h&&!stopLL(st)){st.lat=f.lat;st.lon=f.lon;st.kk=1;n++}}));
  if(!n)return false;const y=root.scrollTop;if(S.auto)S.steps=distSort(S.steps,S.id);render([]);root.scrollTop=y;return true};

function unrollScroll(){const old=root.querySelector('.cs-scroll');if(old)old.remove();
  const sc=document.createElement('div');sc.className='cs-scroll';sc.setAttribute('aria-hidden','true');
  sc.innerHTML='<div class="sc-cover"></div><div class="sc-rod sc-top"><i></i></div><div class="sc-rod sc-bot"><b></b></div>';
  root.appendChild(sc);setTimeout(()=>sc.remove(),2700)}

/* ================= 걷는 범이 ================= */
const walk={cur:-1,raf:0,talkT:0};
function walkTarget(i){const wrap=$('cs-wrap');const wk=$('cs-walker');const ww=wk?wk.offsetWidth:100,wh=wk?wk.offsetHeight:70;
  if(i>=S.steps.length){const hw=wrap.querySelector('.cs-hw');return hw?{x:hw.offsetLeft+14,y:hw.offsetTop+16}:null}
  const st=wrap.querySelector(`.cs-stop[data-i="${i}"]`);if(!st)return null;const slot=st.querySelector('.cs-slot');if(!slot)return null;
  return {x:st.offsetLeft+slot.offsetLeft+(slot.offsetWidth-ww)/2,y:st.offsetTop+slot.offsetTop+slot.offsetHeight-wh}}
function walkSay(i){const s=S.steps[i];if(i>=S.steps.length)return '마지막은 오늘의 숙제야! 🐾';if(!s)return '';
  if(i===0)return `${s.h}부터 가 보자!`;
  return s.type==='eat'?'배고프지? 여기서 먹자!':s.type==='cafe'?'잠깐 쉬어 가자~':'여기도 들러 보자!'}
function walkUpdate(force){const wk=$('cs-walker');if(!wk||!root.classList.contains('on'))return;const wrap=$('cs-wrap');
  const mid=root.scrollTop+root.clientHeight*.5;let best=0,bd=1e9;
  best=-1;wrap.querySelectorAll('.cs-stop').forEach(st=>{if(!st.querySelector('.cs-slot'))return;const d=Math.abs(st.offsetTop+wrap.offsetTop+st.offsetHeight/2-mid);if(d<bd){bd=d;best=+st.dataset.i}});
  const hw=wrap.querySelector('.cs-hw');if(hw&&Math.abs(hw.offsetTop+wrap.offsetTop+hw.offsetHeight/2-mid)<bd)best=S.steps.length;
  if(best<0)return;if(best===walk.cur&&!force)return;const t=walkTarget(best);if(!t)return;
  const px=parseFloat(wk.style.left);wk.classList.toggle('face-l',!isNaN(px)&&t.x<px-4);
  wk.classList.add('on','walking');wk.classList.remove('cw-talk');wk.style.left=t.x+'px';wk.style.top=t.y+'px';walk.cur=best;
  clearTimeout(walk.talkT);walk.talkT=setTimeout(()=>{wk.classList.remove('walking');$('cw-bub').textContent=walkSay(best);wk.classList.add('cw-talk')},1100)}
root.addEventListener('scroll',()=>{cancelAnimationFrame(walk.raf);walk.raf=requestAnimationFrame(()=>walkUpdate(false))},{passive:true});
addEventListener('resize',()=>{if(S)walkUpdate(true)});

/* ================= 오프닝 ================= */
(function(){if(document.getElementById('ci-font'))return;const l=document.createElement('link');l.id='ci-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=East+Sea+Dokdo&display=swap';document.head.appendChild(l)})();
function introPlay(){const p=P[S.id];const it=$('cs-intro');
  /* 이름을 붓으로 한 글자씩: 낱말마다 줄을 바꾸고 첫 글자는 크게, 마지막에 붉은 낙관 */
  const words=String(p.name).replace(/[()]/g,' ').split(/\s+/).filter(Boolean);let d=0;const tot=words.join('').length;
  const nm=$('ci-name');nm.style.setProperty('--fs',tot>8?'clamp(60px,8.4vw,118px)':tot>5?'clamp(72px,10.3vw,144px)':'');
  if(innerWidth<=760&&tot>5)nm.style.setProperty('--fs',tot>8?'clamp(44px,12vw,70px)':'clamp(50px,14vw,84px)');
  const sd=(.95+tot*.13+.25).toFixed(2)+'s';it.style.setProperty('--sd',sd);
  nm.innerHTML=words.map((w,k)=>`<span class="ci-ln">${[...w].map((c,j)=>`<i class="${j===0?'big':''}" style="--d:${d++}">${esc(c)}</i>`).join('')}${k===words.length-1?`<span class="ci-seal"><b>${esc(String(p.region).slice(0,2))}</b>${esc(p.el)}</span>`:''}</span>`).join('');$('ci-sub').textContent=`${p.region} · ${ELNAME[p.el]} 기운`;
  it.style.display='';it.classList.remove('play');void it.offsetWidth;it.classList.add('play');clearTimeout(S.introT);S.introT=setTimeout(introEnd,4400)}
function introEnd(){if(!S||S.introDone)return;S.introDone=true;clearTimeout(S.introT);const it=$('cs-intro');it.classList.remove('play');it.style.display='none';
  if(S.reveal){S.reveal();S.reveal=null}}
$('cs-intro').onclick=introEnd;

/* ================= 열고 닫기 ================= */
window.openCourse=function(id){window.curCourseId=id;try{document.getElementById('toon').classList.remove('on')}catch(e){}
  S={id,prefs:{},steps:buildCourse(id,{}),msgs:[],busy:false,introDone:false,vn:false};S.steps=distSort(S.steps,id);S.auto=true;
  render();root.classList.add('on');root.scrollTop=0;vnReset();introPlay();paintBookBtn()};
window.closeCourse=function(){root.classList.remove('on');$('vn2').classList.remove('on');root.querySelectorAll('.cs-greet,.cs-jokja').forEach(e=>e.remove())};
window.csSwap=function(i,k){const s=S.steps[i];if(!s||!s.alts||!s.alts[k])return;const pick=s.alts[k];
  const me=s.src||(AR(S.id).eats||[]).find(e=>e.n===s.h);/* 바꾼 뒤에도 원래 가게(카페 포함)를 후보지에 남김 */const rest=s.alts.filter((_,j)=>j!==k);if(me)rest.unshift(me);
  S.steps[i]=eatStop(S.id,pick,s.k,rest.slice(0,4));const y=root.scrollTop;render([i]);root.scrollTop=y};
function redraw(steps){const old=S.steps.map(s=>s.h);S.steps=steps;S.auto=true;const ch=steps.map((s,i)=>old[i]!==s.h?i:-1).filter(i=>i>=0);render(ch);root.scrollTop=0}

/* ================= 미연시: 육하원칙으로 묻고 코스 짜기 ================= */
const YUN_F=['base','smile','firm','grin','think','worry','wow'],HONG_F=['base','smile','cry','curious','drool','excited','proud','wink','wow'];
const V={q:[],timer:0,full:'',done:true,log:[],after:null};
function vnShow(who,face,text,isHtml){const isY=who!=='범이';const F=isY?YUN_F:HONG_F;const pw=$('vn2-p');const img=$('vn2-face');
  const src=`img/${isY?'yun':'hong'}_${face&&F.includes(face)?face:'smile'}.webp`;
  const changed=pw.dataset.who!==(isY?'y':'h');pw.dataset.who=isY?'y':'h';pw.classList.toggle('hong',!isY);
  if(img.getAttribute('src')!==src)img.src=src;if(changed){pw.classList.remove('swap');void pw.offsetWidth;pw.classList.add('swap')}
  $('pm-yun').classList.toggle('on',isY);$('pm-hong').classList.toggle('on',!isY);
  $('vn2-name').textContent=isY?'윤':'범이';const t=$('vn2-text');const box=$('vn2-box');box.classList.remove('done');clearInterval(V.timer);
  if(isHtml){t.innerHTML=text;V.done=true;return}
  V.full=text;V.done=false;V.log.push([isY?'윤 도령':'범이',text]);let i=0;t.textContent='';
  V.timer=setInterval(()=>{i++;t.textContent=text.slice(0,i);if(i>=text.length)finishLine()},48)}
function finishLine(){clearInterval(V.timer);$('vn2-text').textContent=V.full;V.done=true;$('vn2-box').classList.add('done');
  if(!V.q.length&&V.after){if(V.wait){clearTimeout(V.afterT);V.afterT=setTimeout(fireAfter,2600)}else fireAfter()}}
function fireAfter(){clearTimeout(V.afterT);if(V.after){const f=V.after;V.after=null;f()}}
function vnSay(lines,after,wait){clearTimeout(V.afterT);vnChoices([]);V.q=lines.slice();V.after=after||null;V.wait=!!wait;V.done=true;vnNext()}
function vnNext(){if(!V.done){finishLine();return}const l=V.q.shift();if(l)vnShow(l[0],l[1],window.VOICE?VOICE.say(l[0],l[2]):l[2]);else fireAfter()}
function vnChoices(list){const c=$('vn2-choices');c.innerHTML='';
  list.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x.label;if(x.sub)b.className='vc-sub';b.style.animationDelay=(i*.06)+'s';
    b.onclick=e=>{e.stopPropagation();c.innerHTML='';x.fn()};c.appendChild(b)})}
$('vn2-box').onclick=()=>vnNext();
$('vn2-form').onclick=e=>e.stopPropagation();
$('vn2-form').onsubmit=e=>{e.preventDefault();aiSend()};
$('vn2-close').onclick=()=>vnClose();
$('cc-fab').onclick=()=>{const fresh=!S.vn;vnOpen();/* 코스를 본 뒤 다시 불러낸 거면 바로 직접 말할 수 있게 */if(!fresh&&!V.q.length&&!$('vn2-choices').children.length)talkBox(true)};
$('vn2-logbtn').onclick=()=>{const l=$('vn2-log');l.innerHTML='';V.log.forEach(([n,t])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=n;p.append(b,document.createTextNode(t));l.appendChild(p)});l.classList.add('on');l.scrollTop=l.scrollHeight};
$('vn2-log').onclick=()=>$('vn2-log').classList.remove('on');

/* 육하원칙 질문 */
/* 출발지 선택지 — 지역별 큰 기차역·터미널 (집 주소는 모르니 묻지 않음) */
const FROM_ST={대전:['대전역','서대전역','대전복합터미널','유성시외버스터미널'],세종:['오송역','세종고속시외버스터미널'],충남:['천안아산역','천안종합버스터미널'],충북:['오송역','청주고속버스터미널']};
function QS(){const p=P[S.id];return [
  {key:'who',tag:'누구랑',ask:['윤','think','먼저 하나만 묻자. 누구랑 가?'],opts:['혼자 조용히','친구랑','연인이랑','가족이랑'],
    react:v=>v==='가족이랑'?['범이','excited','가족이랑! 그럼 다 같이 먹기 좋은 데로 찾아 줄게!']:v==='연인이랑'?['범이','wink','오~ 데이트구나? 분위기 좋은 데 넣어야겠다!']:v==='친구랑'?['범이','excited','친구랑 가면 더 신나지!']:['윤','smile','혼자 가는 길도 좋아. 조용히 기운을 받기엔 그게 제일이지.']},
  {key:'when',tag:'언제',ask:['윤','base','언제 갈 생각이야?'],opts:['아침부터 하루 종일','오후 반나절','해 질 녘'],
    react:v=>v==='해 질 녘'?['윤','smile','해 질 녘이면 노을 보는 곳을 마지막에 둘게.']:['범이','smile',v==='아침부터 하루 종일'?'하루 종일이면 여기저기 다 가 보자!':'반나절이면 꼭 필요한 데만 골라야지!']},
  {key:'where',tag:'어디서',ask:['윤','base','어느 역이나 터미널에서 출발해?'],opts:[...(FROM_ST[p.region]||[]),'이미 근처야'],
    react:v=>['윤','smile',v==='이미 근처야'?`그럼 바로 ${p.name}부터 가면 되겠다.`:`${v}에서 가는 대중교통 길도 같이 알려 줄게.`]},
  {key:'move',tag:'어떻게',ask:['범이','curious','뭐 타고 가? 범이는 버스 좋아!'],opts:['대중교통','차','걸어서 다닐래'],
    react:v=>v==='차'?['윤','base','차로 가면 조금 먼 명당도 하나 더 들를 수 있어.']:v==='걸어서 다닐래'?['범이','proud','걸어 다니면 기운이 더 잘 붙는대!']:['윤','smile','버스·지하철 타는 법은 코스 위쪽에 적어 둘게.']},
  {key:'what',tag:'무엇을',ask:['범이','drool','거기서 뭐가 제일 하고 싶어?'],opts:['맛집이 제일 중요','카페에서 쉬기','명당 더 돌기','조용히 산책',...(p.region==='대전'&&window.DJ_SHOP?['쇼핑·시장 구경']:[])],
    react:v=>v.startsWith('쇼핑')?['범이','excited','시장 구경 좋아! 맛있는 것도 사 먹자!']:v.startsWith('맛집')?['범이','drool','헤헤… 맛있는 거 두 군데 넣어 줄게!']:v.startsWith('카페')?['범이','smile','쉬어 가는 것도 중요해!']:v.startsWith('명당')?['윤','grin','욕심 많네. 가까운 명당을 하나 더 이어 줄게.']:['윤','smile','걷기 좋은 곳으로 기운을 굳히자.']},
  {key:'why',tag:'왜',ask:['윤','firm','마지막으로… 이번에 가장 빌고 싶은 건 뭐야?'],opts:[...p.wish.slice(0,3),'그냥 기분 전환'],
    react:v=>v==='그냥 기분 전환'?['범이','wink','기분 전환도 훌륭한 소원이야!']:['윤','smile',`${v} 이야기라면 ${p.name}이 잘 들어 줄 거야.`]}]}
function stepDots(n){$('vn2-step').innerHTML=QS().map((q,i)=>`<i class="${i<=n?'on':''}" ">${q.tag}</i>`).join('')}
function askQ(n){talkBox(false);const qs=QS();if(n>=qs.length){finishQ();return}const q=qs[n];stepDots(n);
  vnSay([q.ask],()=>vnChoices([...q.opts.map(o=>({label:o,fn:()=>answer(n,o)})),{label:'건너뛰고 바로 코스 받기',sub:1,fn:()=>finishQ()}]))}
function answer(n,v){const q=QS()[n];V.log.push(['나',v]);
  if(q.key==='where'){S.prefs.from=v==='이미 근처야'?'':v}
  const map={who:v,when:v,where:v==='이미 근처야'?v:'기차역·터미널에서',move:v==='걸어서 다닐래'?'걸어서':v,what:v.startsWith('쇼핑')?'쇼핑':v.startsWith('맛집')?'맛집':v.startsWith('카페')?'카페':v.startsWith('명당')?'명당':'산책',why:v};
  S.prefs[q.key]=map[q.key];if(q.key==='when'){S.prefs.when=v==='해 질 녘'?'해 질 녘':'';S.prefs.len=v==='오후 반나절'?'반나절':'하루 종일'}
  vnSay([q.react(v)],()=>askQ(n+1),true)}
window.csRepick=function(){S.prefs={};S.vn=true;vnOpen();askQ(0)};
function finishQ(){talkBox(true);const steps=distSort(buildCourse(S.id,S.prefs),S.id);redraw(steps);stepDots(99);
  const names=steps.map(s=>s.h).join(' → ');const whys=steps.map(s=>s.why).filter(Boolean).slice(0,3).map(x=>x.replace(/^\S+\s/,''));
  vnSay([['윤','grin','좋아, 붓으로 길을 다시 그렸어.'],['범이','excited',`${names}! 🐾`],...(whys.length?[['윤','smile','고른 답대로 바꾼 곳 — '+whys.join(' / ')]]:[]),['윤','smile','더 바꾸고 싶은 게 있으면 아래에 직접 말해 줘.']],
    ()=>vnChoices([{label:'🖌️ 코스 보러 가기',fn:vnClose},{label:'처음부터 다시 물어봐',sub:1,fn:()=>{S.prefs={};askQ(0)}}]))}
function vnOpen(){const v=$('vn2');{const ph=(window.PLACE_PHOTOS||{})[S.id];$('vn2-bg').style.backgroundImage=`url('img/place/${S.id}.jpg'),url('img/places/${S.id}.jpg')`+(S.id>=61&&ph&&ph.f?`,url('${ph.f}')`:'')}v.classList.add('on');$('cc-fab').style.display='none';
  if(!S.vn){S.vn=true;V.log=[];const p=P[S.id];
    vnSay([['윤','smile',`${p.name}에 가는구나. 오늘 하루 기운 코스, 나랑 같이 짜 보자.`],['범이','excited','나도 갈래! 맛있는 데 꼭 넣어 줘!'],['윤','base','누가·언제·어디서·어떻게·무엇을·왜, 여섯 가지만 물어볼게.']],()=>askQ(0),true)}}
function vnClose(){$('vn2').classList.remove('on');$('cc-fab').style.display='';setTimeout(()=>walkUpdate(true),250)}
function talkBox(on){const f=$('vn2-form');if(f)f.classList.toggle('on',!!on);if(!on){const i=$('vn2-input');if(i)i.blur()}}
function vnReset(){talkBox(false);V.q=[];V.log=[];clearInterval(V.timer);$('vn2-choices').innerHTML='';$('vn2').classList.remove('on');$('cc-fab').style.display='';$('vn2-step').innerHTML=''}

/* 직접 말하기 → AI (데이터에 있는 장소만) */
function context(){const {id,steps,prefs}=S;const p=P[id];const ar=AR(id);const r=state.result;
  return {명당:{pid:id,name:p.name,region:p.region,기운:ELNAME[p.el],소원:p.wish,이야기:p.title,주의:p.care||''},
    내사주:r?{채워야할기운:ELNAME[r.need]||r.need,고민:r.wishes}:null,고른답:prefs,
    근처식당:(ar.eats||[]).map(e=>({name:e.n,menu:e.m,기운:ELNAME[e.el]||e.el,영업:e.o||'',휴무:e.c||'',카페:CAFE_RE.test(e.m)})),
    근처볼거리:ar.spots||[],근처번화가:ar.shop||'',교통안내:moveTip(id,prefs).t,
    근처명당:nearby(id,35).slice(0,5).map(x=>({pid:x.q.id,name:x.q.name,기운:ELNAME[x.q.el],거리km:+x.d.toFixed(1)})),
    공식정보:(window.OFFICIAL_MATCH||{})[id]||null,
    공식관광지:((window.OFFICIAL_NEAR||{})[id]||{}).s?.map(x=>({name:x[0],분류:x[1],거리km:x[2],운영:x[3],요금:x[4],소개:x[7]}))||[],
    공식음식점:((window.OFFICIAL_NEAR||{})[id]||{}).f?.map(x=>({name:x[0],분류:x[1],거리km:x[2],영업:x[3],대표메뉴:x[4]}))||[],
    공식축제:((window.OFFICIAL_NEAR||{})[id]||{}).v?.map(x=>({name:x[0],거리km:x[1],안내:x[4]}))||[],
    지금코스:steps.map(s=>({type:s.type,title:s.h,desc:s.t}))}}
/* 공식 관광 데이터에서 이름으로 찾기 (좌표가 있어 지도에 바로 찍힘) */
function offFind(id,name){const o=(window.OFFICIAL_NEAR||{})[id];if(!o||!name)return null;const n=String(name).replace(/\s|\(.*?\)/g,'');
  for(const x of [...(o.s||[]),...(o.f||[])]){const m=x[0].replace(/\s|\(.*?\)/g,'');if(m&&(m===n||m.includes(n)||n.includes(m)))return x}return null}
function parse(text){const lines=[];let choices=[];
  text.split('\n').map(x=>x.trim()).filter(Boolean).forEach(l=>{const c=l.match(/^선택\s*[:：]\s*(.+)$/);if(c){choices=c[1].split('|').map(x=>x.trim()).filter(Boolean).slice(0,3);return}
    const m=l.match(/^(윤|윤 도령|범이)\s*(?:\(([a-z]+)\))?\s*[:：]\s*(.+)$/);
    if(m)lines.push([m[1]==='범이'?'범이':'윤',m[2]||'',m[3]]);else if(lines.length)lines[lines.length-1][2]+=' '+l;else lines.push(['윤','',l])});
  return {lines,choices}}
let samplePromise=null;
/* 관광공사 실시간 주변 정보(Vercel 함수 api/tour-near → 공공데이터포털). 명당마다 한 번만 받아 둠. 없거나 실패하면 null */
const LIVE={};
function tourLive(id){if(!/\.vercel\.app$/.test(location.hostname))return Promise.resolve(null);if(id in LIVE)return LIVE[id];const p=P[id];
  if(!p||p.lat==null||p.lon==null)return Promise.resolve(LIVE[id]=null);
  const get=type=>fetch(`api/tour-near?lat=${p.lat}&lon=${p.lon}&type=${type}`,{signal:AbortSignal.timeout(6000)}).then(r=>r.ok?r.json():null).then(d=>d&&d.items||[]).catch(()=>[]);
  return LIVE[id]=Promise.all(['12','39','14','15'].map(get)).then(([a,b,c,d])=>{const o={관광지:a,음식점:b,문화시설:c,축제:d};
    return Object.values(o).some(x=>x.length)?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.map(x=>({name:x.name,거리km:x.km,주소:x.addr,lat:x.lat,lon:x.lon}))])):null})}
/* Vercel 공개 사이트: claude.ai 밖이라 Vercel 함수(api/yun-chat → AI Gateway의 Claude)로 대화.
   set_course 도구는 여기(화면)에서 실행하고 결과를 다시 보내 마지막 대답을 받아요 */
async function vercelSample(msgs,opt){opt=opt||{};const tools=opt.tools||[];const conv=msgs.map(m=>({role:m.role,content:m.content}));let text='';
  for(let i=0;i<4;i++){
    const r=await fetch('api/yun-chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:opt.signal,
      body:JSON.stringify({messages:conv,tools:tools.map(t=>({name:t.name,description:t.description,inputSchema:t.inputSchema}))})});
    if(!r.ok){const e=new Error('yun-chat '+r.status);if(r.status===429)e.code='rate_limited';throw e}
    const o=await r.json();const blocks=o.content||[];
    const tx=blocks.filter(b=>b.type==='text').map(b=>b.text).join('\n').trim();if(tx)text=tx;
    const uses=blocks.filter(b=>b.type==='tool_use');if(!uses.length||o.stop_reason!=='tool_use')return {text};
    conv.push({role:'assistant',content:blocks});
    conv.push({role:'user',content:uses.map(u=>{const t=tools.find(x=>x.name===u.name);
      try{return {type:'tool_result',tool_use_id:u.id,content:String(t?t.execute(u.input):'unknown tool')}}
      catch(e){return {type:'tool_result',tool_use_id:u.id,content:String(e&&e.message||e),is_error:true}}})})}
  return {text}}
function getSample(){if(!samplePromise)samplePromise=new Promise(res=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;res(null)}},8000);
  try{(window.claude&&window.claude.use?window.claude.use('sample'):Promise.resolve(/\.vercel\.app$/.test(location.hostname)?vercelSample:null)).then(s=>{if(!done){done=true;clearTimeout(t);res(s)}}).catch(()=>{if(!done){done=true;clearTimeout(t);res(null)}})}catch(e){done=true;clearTimeout(t);res(null)}});
  return samplePromise}
async function aiSend(preset){const inp=$('vn2-input');const text=(preset||inp.value).trim();if(!text||S.busy)return;inp.value='';V.log.push(['나',text]);vnChoices([]);
  const sample=await getSample();
  if(!sample){samplePromise=null;vnSay([['범이','cry','앗, 여기선 윤 도령이 직접 대답을 못 해… 대신 질문에 답하면 코스를 짜 줄게!']],()=>vnChoices([{label:'질문에 답하기',fn:()=>askQ(0)},{label:'🖌️ 코스 보러 가기',fn:vnClose}]));return}
  S.busy=true;$('vn2-send').disabled=true;S.msgs.push({role:'user',content:text});
  vnShow('범이','curious','<span class="vn-dots">윤 도령이 지도를 펼쳐 보는 중<i>.</i><i>.</i><i>.</i></span>',true);
  let changed=false;const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),45000);
  const live=await tourLive(S.id).catch(()=>null);const liveIdx=live?Object.values(live).flat():[];
  const sys=`너는 비주얼 노벨처럼 흘러가는 '소원길' 앱의 대화 작가야. 등장인물:
- 윤 도령: 지관(풍수 보는 도령). INTJ. 점잖고 차분한 사극 말투(하게체: ~일세, ~하네, ~하게, ~보세), 상대를 '그대'라 하지 말고 이름(${(typeof state!=='undefined'&&state.name)||'손님'})으로 부름. 따뜻하지만 조용조용하게. 표정: ${YUN_F.join(',')}
- 범이: 아기 호랑이. ENFP. 먹을 거 좋아하고 들뜨고 다정한 반말, 문장 끝마다 말버릇 '~범!'(예: 맛있겠다범!). 표정: ${HONG_F.join(',')}
사용자와 대화하며 이 명당을 중심으로 하루 기운 코스를 함께 짜 줘.
출력 형식(꼭 지켜, 다른 말 없이):
윤(표정): 대사
범이(표정): 대사
선택: 보기1 | 보기2 | 보기3
- 대사 2~4줄, 한 줄 60자 이내. 마지막 줄에 짧은 선택지 2~3개.
- 코스를 바꿀 땐 먼저 set_course 도구를 불러. 2~5곳, 보통 첫 곳은 이 명당(type:place, pid:${S.id}).
- 장소는 먼저 데이터(근처식당·근처볼거리·근처명당·공식관광지·공식음식점·공식축제)에서 골라. 공식* 은 지역 공식 관광 사이트 자료라 운영시간·요금·대표메뉴를 그대로 알려 줘도 돼.
- 데이터에 없어도 네가 확실히 아는 실제 장소·그 지역 이야기·제철 먹거리·계절 풍경·준비물·사진 명소 같은 정보는 자유롭게 알려 줘. 그런 장소를 코스에 넣을 땐 set_course 정거장에 src:"ai"를 붙여. 확실하지 않은 가게는 넣지 마.
- 데이터에 없는 곳의 영업시간·가격·전화번호·휴무는 지어내지 말고 '카카오맵에서 확인해 보게'라고 해.
- 교통은 데이터의 교통안내와 거리km만 써. 버스 번호·노선·소요시간은 지어내지 말고 '카카오맵 길찾기 버튼으로 확인'하라고 해.
- 다른 명당을 넣으면 type:place와 그 pid. 사주 이야기는 재미와 참고용 톤.
- 관광공사실시간 은 한국관광공사 공식 API에서 방금 받은 이 명당 주변 5km 정보(거리km 포함)야. 공식* 과 같이 믿고 써도 돼.
데이터(JSON): ${JSON.stringify(live?Object.assign(context(),{관광공사실시간:Object.fromEntries(Object.entries(live).map(([k,v])=>[k,v.map(x=>({name:x.name,거리km:x.거리km,주소:x.주소}))]))}):context())}`;
  const tools=[{name:'set_course',description:'화면의 코스를 새로 그린다. 순서대로 2~5개 정거장.',
    inputSchema:{type:'object',properties:{stops:{type:'array',minItems:2,maxItems:5,items:{type:'object',properties:{
      type:{type:'string',enum:['place','walk','spot','eat','cafe']},pid:{type:'integer',description:'type이 place일 때 명당 id'},
      label:{type:'string',description:'짧은 단계 이름 예: 기운 받기, 굳히기, 채우기, 쉬어 가기'},title:{type:'string'},desc:{type:'string',description:'한두 문장, 반말'},src:{type:'string',enum:['data','ai'],description:'데이터에 없는, 네가 알고 있는 곳이면 ai'}},required:['type','title','desc']}}},required:['stops']},
    execute:inp=>{const st=(inp&&inp.stops)||[];if(st.length<2)throw new Error('정거장은 2곳 이상');const ar=AR(S.id);
      const steps=st.slice(0,5).map(s=>{const t=['place','walk','spot','eat','cafe'].includes(s.type)?s.type:'spot';
        if(t==='place'){const pid=Number.isInteger(s.pid)&&P[s.pid]?s.pid:S.id;return {type:'place',pid,k:String(s.label||'기운 받기').slice(0,12),h:P[pid].name,t:String(s.desc||'').slice(0,160)}}
        const e=(ar.eats||[]).find(x=>x.n===s.title||x.n.startsWith(String(s.title).split(' (')[0]));
        if(e){const o=eatStop(S.id,e,String(s.label||'').slice(0,12)||undefined);o.t=String(s.desc||o.t).slice(0,160);return o}
        const of=offFind(S.id,s.title);
        if(of)return {type:t,k:String(s.label||TYPE_K[t]).slice(0,12),h:of[0],t:String(s.desc||'').slice(0,160)+(of[3]?` (운영 ${of[3]})`:''),lat:of[5],lon:of[6],link:kakaoSearch(of[0],P[S.id].region)};
        {const n=String(s.title||'').replace(/\s|\(.*?\)/g,'');const lv=n&&liveIdx.find(x=>{const m=x.name.replace(/\s|\(.*?\)/g,'');return m&&(m===n||m.includes(n)||n.includes(m))});
          if(lv)return {type:t,k:String(s.label||TYPE_K[t]).slice(0,12),h:lv.name,t:String(s.desc||'').slice(0,160),lat:lv.lat,lon:lv.lon,link:kakaoSearch(lv.name,P[S.id].region)}}
        if(s.src==='ai')return {type:t,k:String(s.label||TYPE_K[t]).slice(0,8)+' · AI 추천',h:String(s.title||'').slice(0,40),t:String(s.desc||'').slice(0,150)+' (윤 도령이 알려 준 곳이라 운영 여부는 카카오맵에서 확인해 줘)',link:kakaoSearch(s.title||'',P[S.id].region)};
        return {type:t,k:String(s.label||TYPE_K[t]).slice(0,12),h:String(s.title||'').slice(0,40),t:String(s.desc||'').slice(0,160),link:kakaoSearch(s.title||'',P[S.id].region)}});
      redraw(distSort(steps,S.id));changed=true;return 'ok: 코스 반영됨(화면에선 가까운 순서로 정렬됨)'}}];
  try{
    const res=await sample([{role:'user',content:sys},{role:'assistant',content:'윤(smile): 응, 데이터 확인했어.'},...S.msgs],{tools,cache:false,signal:ctl.signal,modelTier:'quick'});
    const t=(res&&res.text)||'';S.msgs.push({role:'assistant',content:t});
    const {lines,choices}=parse(t);if(changed)lines.push(['범이','excited','코스 다시 그렸어! 🐾 붓길 따라 가 보자!']);
    const ch=choices.map(x=>({label:x,fn:()=>aiSend(x)}));if(changed)ch.unshift({label:'🖌️ 바뀐 코스 보러 가기',fn:vnClose});
    vnSay(lines.length?lines:[['윤','think','음, 다시 한 번 말해 줄래?']],()=>vnChoices(ch))
  }catch(e){S.msgs.pop();
    const msg=e&&e.code==='rate_limited'?'윤 도령이 잠깐 쉬고 싶대… 조금 있다가 다시 말해 줘!':e&&e.code==='not_granted'?'윤 도령이랑 이야기하려면 AI 사용을 허락해 줘야 해.':ctl.signal.aborted?'지도를 너무 오래 보네… 다시 한 번 말해 줄래?':'앗, 대답을 못 들었어. 다시 말해 줄래?';
    vnSay([['범이','cry',msg]],()=>vnChoices([{label:'질문에 답해서 코스 짜기',fn:()=>askQ(0)},{label:'🖌️ 코스 보러 가기',fn:vnClose}]))}
  finally{clearTimeout(to);S.busy=false;$('vn2-send').disabled=false}}

/* ================= 기운 도장첩 (이 브라우저에 저장) ================= */
const SKEY='swg_stamps';
function stamps(){try{return JSON.parse(localStorage.getItem(SKEY)||'{}')||{}}catch(e){return {}}}
function saveStamps(o){try{localStorage.setItem(SKEY,JSON.stringify(o))}catch(e){}}
function sealHTML(p,st,big){const nm=String(p.name).replace(/\s*\(.*?\)\s*/g,'').replace(/^(대전|세종|충주|단양|제천|보은|영동|괴산|청주|진천|금산|천안|예산|태안|서산|부여|당진|논산|공주|계룡|보령|아산)\s+/,'');
  return `<div class="seal${big?' big':''}${st&&st.v?' v':''}">${esc(nm.slice(0,4))}</div>`}
function stampBtn(id){const st=stamps()[id];return st?`<button class="stamp done" onclick="openStampBook()">🔴 도장 찍음 · ${esc(st.d)}</button>`:`<button class="stamp" onclick="stampHere(${id})">🔴 다녀왔어! 도장 찍기</button>`}
function myNeed(){const r=state.result;return r&&r.need||null}
function bookCount(){const st=stamps();const need=myNeed();const list=need?P.filter(p=>p&&p.el===need):P.filter(Boolean);return [list.filter(p=>st[p.id]).length,list.length]}
function paintBookBtn(){const [a,b]=bookCount();$('cs-bookn').textContent=`${a}/${b}`}
window.stampHere=function(id){const p=P[id];
  const finish=v=>{const o=stamps();o[id]={d:todayStr(),v:!!v};saveStamps(o);
    $('seal-big').outerHTML=sealHTML(p,o[id],true).replace('class="seal','id="seal-big" class="seal');
    const [a,b]=bookCount();const need=myNeed();
    $('seal-msg').innerHTML=`<b>${esc(p.name)}</b> 도장 쾅! ${v?'(현장 인증)':''}<br>${need?`${ELNAME[need]} 기운 명당 ${a}/${b}`:`모은 도장 ${a}개`} · 범이: "다음 명당도 같이 가자!"`;
    const pop=$('seal-pop');pop.classList.remove('on');void pop.offsetWidth;pop.classList.add('on');
    if(navigator.vibrate)try{navigator.vibrate([20,40,60])}catch(e){}
    paintBookBtn();const y=root.scrollTop;render();root.scrollTop=y};
  if(!navigator.geolocation||p.lat==null){finish(false);return}
  let done=false;const t=setTimeout(()=>{if(!done){done=true;finish(false)}},6000);
  try{navigator.geolocation.getCurrentPosition(pos=>{if(done)return;done=true;clearTimeout(t);const d=dist({lat:pos.coords.latitude,lon:pos.coords.longitude},p);finish(d!=null&&d<2)},
    ()=>{if(!done){done=true;clearTimeout(t);finish(false)}},{timeout:5000,maximumAge:600000})}catch(e){if(!done){done=true;clearTimeout(t);finish(false)}}};
$('seal-pop').onclick=()=>$('seal-pop').classList.remove('on');
let sbTab=null;
window.openStampBook=function(){const need=myNeed();sbTab=need||'all';renderBook();$('sb').classList.add('on');$('sb').scrollTop=0};
function renderBook(){const st=stamps();const need=myNeed();
  const list=sbTab==='all'?P:P.filter(p=>p.el===sbTab);const got=list.filter(p=>st[p.id]).length;
  const tot=Object.keys(st).length;const mine=need?P.filter(p=>p.el===need):[];const mineGot=mine.filter(p=>st[p.id]).length;
  const goal=need?mine.length:P.filter(Boolean).length,cur=need?mineGot:tot;
  const badges=[[1,'첫 도장'],[3,'기운 모으미'],[Math.ceil(goal/2),'명당 나그네'],[goal,need?`${ELNAME[need]} 기운 지관`:'소원길 지관']];
  const tabs=['all','木','火','土','金','水'].map(e=>`<button type="button" class="${sbTab===e?'on':''}" onclick="sbSet('${e}')">${e==='all'?'전체':`${EL_EMO[e]} ${ELNAME[e]}${e===need?' · 내 기운':''}`}</button>`).join('');
  $('sb-in').innerHTML=`<div class="sb-head"><h2>기운 도장첩</h2><button type="button" onclick="document.getElementById('sb').classList.remove('on')" aria-label="닫기">×</button></div>
   <p class="sb-sub">${need?`네게 모자란 <b>${ELNAME[need]}</b> 기운이 모인 명당 ${mine.length}곳을 다 돌아서 도장을 채워 봐. 현장에서 찍으면 <b>現場</b> 도장이 붙어.`:'사주를 넣으면 나에게 모자란 기운의 명당이 따로 표시돼. 지금은 ${P.filter(Boolean).length}곳 전체 도장을 모을 수 있어.'}</p>
   <div class="sb-prog"><i style="width:${goal?Math.round(cur/goal*100):0}%"></i></div>
   <p class="sb-sub" style="margin:0 0 8px"><b>${cur}</b> / ${goal} ${need?`${ELNAME[need]} 기운 명당`:'명당'} · 전체 모은 도장 ${tot}개</p>
   <div class="sb-badges">${badges.map(([n,l])=>`<span class="${cur>=n?'got':''}">${cur>=n?'🏅':'🔒'} ${l} (${n})</span>`).join('')}</div>
   <div class="sb-tabs">${tabs}</div>${sbTab!==(need||'all')?`<p class="sb-sub" style="margin:0 0 10px;font-size:13.5px">지금은 ${sbTab==='all'?'전체':`${EL_EMO[sbTab]} ${ELNAME[sbTab]} 기운`} 명당 ${list.filter(Boolean).length}곳을 보고 있어 · 모은 도장 ${got}개${need?` · 위 숫자는 내 기운(${ELNAME[need]}) 기준`:''}</p>`:''}
   <div class="sb-grid">${list.map(p=>{const s2=st[p.id];return `<div class="sb-cell${s2?' got':''}" onclick="sbGo(${p.id})"><img class="ph" src="img/places/${p.id}.jpg" alt="" loading="lazy">${s2?sealHTML(p,s2):''}<b>${esc(p.name)}</b><small>${esc(p.region)} · ${EL_EMO[p.el]} ${ELNAME[p.el]}${s2?` · ${esc(s2.d)}`:''}</small><span class="go">${s2?'다시 보기 ›':'코스 보러 가기 ›'}</span></div>`}).join('')}</div>
   <p class="sb-sub" style="margin-top:18px;font-size:12.5px">도장은 이 기기의 브라우저에 저장돼. 다른 기기에서는 따로 모아야 해.</p>`}
window.sbSet=function(e){sbTab=e;renderBook()};
window.sbGo=function(id){$('sb').classList.remove('on');if(S&&S.id===id){root.scrollTop=0;return}openCourse(id)};
$('cs-bookbtn').onclick=()=>openStampBook();

/* ================= 공유카드 ================= */
/* 인스타 스토리(9:16) 공유카드: 위에 꾸민 일주 캐릭터, 아래에 오늘 코스 */
const STEP_EMO={place:'⭐',spot:'📍',walk:'🌿',eat:'🍚',cafe:'☕'};
function cardFonts(){try{return Promise.race([Promise.all(["400 80px 'East Sea Dokdo'","700 40px 'Gowun Batang'","400 30px 'Gowun Batang'"].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))])}catch(e){return Promise.resolve()}}
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function drawStoryCard(id){const p=P[id];const W=1080,H=1920;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  await cardFonts();const bg=await loadImg('img/story/표지_달밤.webp');
  /* 배경: 달밤 수묵을 세로로 꽉 채우고 아래로 갈수록 어둡게 */
  if(bg){const s=Math.max(W/bg.width,H/bg.height),bw=bg.width*s,bh=bg.height*s;x.drawImage(bg,(W-bw)*.3,(H-bh)/2,bw,bh)}else{x.fillStyle='#1d2a33';x.fillRect(0,0,W,H)}
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(10,16,22,.25)');g.addColorStop(.45,'rgba(10,16,22,.35)');g.addColorStop(1,'rgba(8,12,16,.88)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='alphabetic';
  x.fillStyle='#e9d29a';x.font="700 34px 'Gowun Batang',serif";x.fillText('소원길 · 나의 기운 코스',W/2,120);
  /* 캐릭터 */
  const v=window.ILJU&&ILJU.get();const cy=860;
  g=x.createRadialGradient(W/2,cy-260,40,W/2,cy-260,420);g.addColorStop(0,'rgba(255,244,210,.55)');g.addColorStop(1,'rgba(255,244,210,0)');x.fillStyle=g;x.beginPath();x.arc(W/2,cy-260,420,0,Math.PI*2);x.fill();
  let drew=false;if(v)drew=await ILJU.draw(x,W/2,cy,560,v);
  if(!drew){const hong=await loadImg('img/story/범이_숙제_쪽지_s.png');if(hong){const h=520,w=h*hong.width/hong.height;x.drawImage(hong,W/2-w/2,cy-h,w,h)}}
  x.textAlign='center';
  if(v){const nm=ILJU.name(v),nk=ILJU.nick();x.fillStyle='#fff6e2';x.font="400 112px 'East Sea Dokdo','Gowun Batang',serif";x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;
    x.fillText(nk?`${nm} '${nk}'`:nm,W/2,cy+110);x.shadowBlur=0;x.fillStyle='#d9c79b';x.font="400 32px 'Gowun Batang',serif";x.fillText(`${v}일에 태어난 내 일주 캐릭터`,W/2,cy+182)}
  else{x.fillStyle='#fff6e2';x.font="700 44px 'Gowun Batang',serif";x.fillText('범이랑 다녀온 기운 코스',W/2,cy+100)}
  /* 오늘의 명당 */
  let y=cy+270;x.fillStyle='#e9d29a';x.font="700 30px 'Gowun Batang',serif";x.fillText(`${p.region} · ${ELNAME[p.el]} 기운 명당`,W/2,y);
  y+=96;x.fillStyle='#ffffff';x.font="400 108px 'East Sea Dokdo','Gowun Batang',serif";x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=12;x.fillText(p.name,W/2,y);x.shadowBlur=0;
  /* 코스 순서 */
  const st=(S&&S.id===id?S.steps:[]).slice(0,6);y+=70;const L=170,R=W-170;
  st.forEach((s,i)=>{const yy=y+i*74;x.fillStyle=i?'rgba(255,246,226,.92)':'#c0392b';x.beginPath();x.arc(L+22,yy-12,24,0,Math.PI*2);x.fill();
    x.fillStyle=i?'#3a2a18':'#fff';x.font="700 24px -apple-system,'Noto Sans KR',sans-serif";x.textAlign='center';x.fillText(i?String(i+1):'★',L+22,yy-3);
    x.textAlign='left';x.fillStyle='#fff6e2';x.font="700 36px 'Gowun Batang',serif";let t=String(s.h).replace(/\s*\(.*?\)\s*/g,' ').trim();while(x.measureText(t).width>R-L-150&&t.length>2)t=t.slice(0,-2)+'…';
    x.fillText(t,L+64,yy);x.textAlign='right';x.font="30px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";x.fillText(STEP_EMO[s.type]||'📍',R,yy)});
  x.textAlign='center';x.fillStyle='rgba(233,210,154,.9)';x.font="400 28px 'Gowun Batang',serif";
  x.fillText('AI 에이전트 윤 도령 · 범이가 사주에 맞춰 짜 준 코스',W/2,H-110);x.fillStyle='rgba(255,246,226,.6)';x.font="400 26px 'Gowun Batang',serif";x.fillText(todayStr(),W/2,H-66);
  return cv}
window.shareCourseCard=async function(id){const p=P[id];const box=$('cs-dl');box.innerHTML='<p style="text-align:center;color:#8a6a44">카드를 만드는 중…</p>';
  const cv=await drawStoryCard(id);const url=cv.toDataURL('image/png');const name=`소원길_${p.name.replace(/\s/g,'')}_스토리카드.png`;
  box.innerHTML=`<img src="${url}" alt="인스타 스토리 공유카드" style="display:block;width:min(300px,80%);margin:0 auto 12px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.25)">
    <div class="cs-hwbtns"><button id="cs-ed-btn">🎨 내 캐릭터 꾸미기</button><button id="cs-sh-btn">📤 SNS에 공유하기</button><button id="cs-save-btn">이미지로 저장</button></div><p id="cs-sh-msg" style="text-align:center;font-size:12.5px;color:#8a6a44;margin:8px 0 0"></p>`;
  $('cs-ed-btn').onclick=()=>{if(window.ILJU)ILJU.edit(()=>shareCourseCard(id))};
  const blob=()=>fetch(url).then(r=>r.blob());
  const save=async()=>{try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(dl){await dl.save({filename:name,data:await blob()});return true}}catch(e){}
    const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();return true};
  $('cs-save-btn').onclick=save;
  $('cs-sh-btn').onclick=async()=>{const msg=$('cs-sh-msg');try{const f=new File([await blob()],name,{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'소원길 · 나의 기운 코스',text:`${p.name} 기운 코스 다녀왔어! #소원길`});return}}catch(e){if(e&&e.name==='AbortError')return}
    await save();msg.textContent='이 화면에서는 바로 공유가 안 돼서 이미지로 저장했어. 인스타 스토리에서 사진으로 올려 줘!'};
  box.scrollIntoView({behavior:'smooth',block:'center'})};
})();
