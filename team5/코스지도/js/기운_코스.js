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
@keyframes csFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes csBob{0%,100%{translate:0 0}50%{translate:0 -5px}}
@keyframes csTw{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
@keyframes csIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.rv{opacity:0;transform:translateY(26px);transition:opacity .6s ease,transform .6s ease}
.rv.in{opacity:1;transform:none}

/* 오프닝 */
.cs-intro{position:fixed;inset:0;z-index:12;display:none;align-items:center;justify-content:center;background:#efe3c8 url('img/story/한지_스크롤_배경.png');background-size:440px auto;cursor:pointer}
.cs-intro.play{display:flex;animation:ciOut .5s ease 3.1s forwards}
.ci-stage{position:relative;width:min(560px,94vw);height:min(440px,92vw)}
.ci-yun{position:absolute;left:-4%;bottom:0;width:64%;opacity:0;transform:translateX(-40px)}
.cs-intro.play .ci-yun{animation:ciYun .7s cubic-bezier(.3,.8,.3,1) .1s forwards}
.ci-strokes img{position:absolute;height:min(580px,124vw);width:auto;clip-path:inset(0 0 100% 0)}
.ci-s1{left:62%;top:50%;transform:translate(-50%,-50%) rotate(-78deg)}
.ci-s2{left:66%;top:66%;height:min(400px,86vw)!important;transform:translate(-50%,-50%) rotate(-96deg);opacity:.85}
.cs-intro.play .ci-s1{animation:ciDraw .7s cubic-bezier(.5,0,.3,1) .75s forwards}
.cs-intro.play .ci-s2{animation:ciDraw .55s cubic-bezier(.5,0,.3,1) 1.25s forwards}
.ci-ttl{position:absolute;right:0;top:10%;width:62%;text-align:center;clip-path:inset(0 100% 0 0)}
.cs-intro.play .ci-ttl{animation:ciDraw .9s steps(9,end) 1.55s forwards}
.ci-ttl small{display:block;font-size:13px;color:#9a6a2e;font-weight:700;letter-spacing:.08em}
.ci-ttl b{display:block;font-family:'Nanum Brush Script','Gowun Batang',serif;font-size:clamp(50px,14vw,80px);line-height:1.05;color:#1e160e}
.ci-ttl span{display:block;font-family:'Gowun Batang',serif;color:#5a3e1e;font-size:17px}
.ci-skip{position:absolute;bottom:22px;left:0;right:0;text-align:center;color:#9a6a2e;font-size:12.5px;opacity:.75}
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
.cs-nb.n3{right:-2%;bottom:0;width:36%;transform:rotate(6deg)}.cs-nb.n3 .nb-lb{right:4%;top:-30px}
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
.cs-emo{position:absolute;top:-44px;right:-6px;font-size:46px;line-height:1;z-index:2;transform:rotate(10deg);filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 4px 6px rgba(0,0,0,.25));animation:csBob 2.8s ease-in-out infinite}
.cs-stop.cs-r .cs-emo{right:auto;left:-6px;transform:rotate(-10deg)}
.cs-k{font-size:13px;color:#9a6a2e;font-weight:700;letter-spacing:.04em;margin-left:10px}
.cs-card h4{margin:3px 0 6px 10px;font-size:20px;line-height:1.3;color:#2a1d10;font-family:'Gowun Batang',serif}
.cs-card p{margin:0 0 0 10px;font-size:15px;color:#5a4a36;line-height:1.6}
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
.cs-stop.flash .cs-card{animation:csFlash 1.1s ease}
@keyframes csFlash{0%{box-shadow:0 0 0 0 rgba(224,178,114,.95)}100%{box-shadow:0 0 0 16px rgba(224,178,114,0)}}

/* 붓길 + 구간 이동 */
.cs-conn{position:relative;z-index:0;height:76px;margin:-14px 0 -10px;pointer-events:none}
.cs-conn img{position:absolute;left:50%;top:50%;height:150px;width:auto;transform:translate(-50%,-50%) rotate(-30deg) scaleX(.8);clip-path:inset(0 0 100% 0);transition:clip-path 1s cubic-bezier(.4,.1,.3,1)}
.cs-conn.flip img{transform:translate(-50%,-50%) rotate(30deg) scaleX(.8)}
.cs-conn.in img{clip-path:inset(0 0 0 0)}
.cs-leg{position:absolute;left:50%;top:50%;z-index:2;transform:translate(-50%,-50%);pointer-events:auto;font-size:13px;font-weight:700;white-space:nowrap;padding:5px 12px;border-radius:99px;background:#fffaf0;border:1.5px solid #5a3e1e;color:#3a2a18;box-shadow:0 3px 8px rgba(0,0,0,.15);opacity:0;transition:opacity .4s ease .8s}
.cs-conn.in .cs-leg{opacity:1}

/* 숙제 */
.cs-hw{position:relative;z-index:1;background:#f8f1e0;border:1px solid rgba(90,62,30,.22);border-radius:24px;padding:22px 20px;text-align:center;margin-top:6px}
.cs-hw img{width:128px;height:128px;object-fit:contain;margin:-8px auto 6px;display:block;animation:csFloat 3s ease-in-out infinite}
.cs-hw p{margin:0 0 14px;font-size:16px}
.cs-hw button{border:none;border-radius:99px;padding:13px 22px;background:#5a3e1e;color:#fff3dd;font-weight:700;font-size:15px;cursor:pointer}
#cs-card-canvas{display:none}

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
.cc-fab{position:fixed;right:18px;bottom:20px;z-index:6;border:none;border-radius:99px;padding:15px 22px;background:#5a3e1e;color:#fff3dd;font-weight:700;font-size:15.5px;box-shadow:0 8px 20px rgba(40,25,10,.35);cursor:pointer;animation:csBob 2.6s ease-in-out infinite}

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
.pm-win{position:absolute;z-index:2;left:50%;top:54px;transform:translateX(-50%);width:min(780px,calc((100vh - 270px)*16/9),94vw);aspect-ratio:16/9;padding:12px;box-sizing:border-box;border-radius:10px;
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
 .vn2-choices{right:6px;bottom:8px;max-width:72%}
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
  <div class="cs-top"><span style="font-size:22px">🖌️</span><b>기운 받는 코스</b><button class="close" onclick="closeCourse()" aria-label="닫기">×</button></div>
  <div class="cs-intro" id="cs-intro">
    <div class="ci-stage">
      <img class="ci-yun" src="img/story/윤_붓_포즈_s.png" alt="">
      <div class="ci-strokes"><img class="ci-s1" src="img/story/붓길.png" alt=""><img class="ci-s2" src="img/story/붓길.png" alt=""></div>
      <div class="ci-ttl"><small id="ci-sub"></small><b id="ci-name"></b><span>기운 받는 하루 코스</span></div>
    </div>
    <p class="ci-skip">눌러서 건너뛰기</p>
  </div>
  <div class="cs-wrap" id="cs-wrap"></div>
  <button class="cc-fab" id="cc-fab">💬 윤 도령과 코스 짜기</button>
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
function dist(a,b){if(!a||!b||a.lat==null||b.lat==null)return null;const R=6371,r=x=>x*Math.PI/180;const dLa=r(b.lat-a.lat),dLo=r(b.lon-a.lon);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function nearby(id,max){const p=P[id];return P.filter(q=>q.id!==id&&q.lat!=null).map(q=>({q,d:dist(p,q)})).filter(x=>x.d!=null&&x.d<(max||35)).sort((a,b)=>a.d-b.d)}
function spotEmo(n){for(const[k,e]of[['전망','🔭'],['산성','🏯'],['성','🏯'],['사','🛕'],['절','🛕'],['온천','♨️'],['호수','🏞️'],['저수지','🏞️'],['폭포','💦'],['계곡','💦'],['바다','🌊'],['해변','🏖️'],['시장','🏮'],['원도심','🏮'],['월드','🎡'],['공원','🌳'],['숲','🌲'],['길','🥾'],['박물관','🏛️'],['마을','🏡'],['다리','🌉']])if(n.includes(k))return e;return '🧭'}
function foodEmo(m){for(const[k,e]of[['카페','☕'],['커피','☕'],['차','🍵'],['빵','🥐'],['디저트','🍰'],['국수','🍜'],['냉면','🍜'],['면','🍜'],['수제비','🍜'],['한정식','🍱'],['정식','🍱'],['밥상','🍱'],['백반','🍱'],['탕','🍲'],['찌개','🍲'],['전골','🍲'],['국','🍲'],['해물','🦐'],['회','🐟'],['장어','🐟'],['닭','🍗'],['삼겹','🥩'],['고기','🥩'],['갈비','🥩'],['돈까스','🍛'],['두부','🫕'],['비빔','🍚'],['떡','🍡'],['만두','🥟']])if(m.includes(k))return e;return '🍚'}
function stopEmo(s){return s.type==='place'?(EL_EMO[(P[s.pid]||{}).el]||'✨'):s.type==='eat'||s.type==='cafe'?foodEmo(s.menu||s.h||''):spotEmo(s.h||'')}
function kakaoSearch(name,region){return 'https://map.kakao.com/link/search/'+encodeURIComponent(String(name).replace(/\s*\(.*?\)\s*/g,' ').trim()+(region?' '+region:''))}
function hashN(t){let h=0;for(const c of String(t))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)}
const EAT_T=[(m,e)=>`${m}로 ${e} 기운까지 든든하게 채워 가자.`,(m,e)=>`${m} 한 그릇이면 오후 길도 거뜬해. ${e} 기운 보충!`,(m,e)=>`범이 픽! ${m} 먹으면서 받은 기운을 몸에 붙여 두자.`,(m,e)=>`걷느라 배고플 때쯤 ${m}. ${e} 기운이 차오를 거야.`];
const CAFE_T=[m=>`${m} 한 잔 하면서 오늘 받은 기운을 정리해 보자.`,m=>`다리 쉬어 갈 겸 ${m}. 오늘 빈 소원을 한 줄 적어 봐.`,m=>`${m} 앞에 앉아서 기운이 가라앉을 시간을 주자.`];
function eatStop(id,e,label,alts){const p=P[id];const cafe=CAFE_RE.test(e.m);const el=ELNAME[e.el]||'';const k=hashN(e.n);
  return {type:cafe?'cafe':'eat',k:label||(cafe?'쉬어 가기':'채우기'),h:e.n,menu:e.m,
    t:cafe?CAFE_T[k%CAFE_T.length](e.m):EAT_T[k%EAT_T.length](e.m,el),
    o:e.o||'',c:e.c||'',tel:e.tel||'',link:e.cid?`https://place.map.kakao.com/${e.cid}`:((window.COURSE_XY||{})[id+'|'+e.n]?`https://map.kakao.com/link/map/${encodeURIComponent(e.n.replace(/\s*\(.*?\)\s*/g,' ').trim())},${COURSE_XY[id+'|'+e.n][0]},${COURSE_XY[id+'|'+e.n][1]}`:kakaoSearch(e.n,p.region)),alts:alts||[]}}

/* 육하원칙 대답으로 코스를 만든다 (AI 없이 바로) */
function buildCourse(id,pr){pr=pr||{};const p=P[id];const ar=AR(id);const r=state.result;
  const myW=r?r.wishes:[];const w=(pr.why&&p.wish.includes(pr.why))?pr.why:(myW.find(x=>p.wish.includes(x))||p.wish[0]);
  const hk=(typeof hkFor==='function'&&hkFor(p,w))||p.title||'';
  const eats=(ar.eats||[]);const meals=eats.filter(e=>!CAFE_RE.test(e.m));const cafes=eats.filter(e=>CAFE_RE.test(e.m));
  const need=r&&r.need;
  let meal=null;
  if(pr.who==='가족이랑')meal=meals.find(e=>/한정식|정식|밥상|백반|국수|칼국수|두부|추어/.test(e.m));
  if(!meal&&pr.who==='연인이랑')meal=meals.find(e=>/파스타|돈까스|고기|삼겹|갈비|한정식/.test(e.m));
  meal=meal||meals.find(e=>need&&e.el===need)||meals.find(e=>e.el===p.el)||meals[0]||null;
  const steps=[{type:'place',pid:id,k:'기운 받기',h:p.name,t:hk}];
  const spot=(ar.spots||[])[0];
  const late=pr.when==='해 질 녘';const short=pr.when==='해 질 녘'||pr.len==='반나절';
  const spotStop=spot?{type:'walk',k:late?'노을 보기':'굳히기',h:spot,t:late?`해 질 녘엔 여기서 노을을 보며 기운을 굳혀 봐.`:`${p.name}에서 멀지 않은 곳이야. 천천히 걸으면서 방금 받은 기운을 몸에 익혀 봐.`,link:kakaoSearch(spot,p.region)}:null;
  if(spotStop&&pr.what!=='맛집'&&!late)steps.push(spotStop);
  const rank=e=>(need&&e.el===need?2:0)+(e.el===p.el?1:0)+(e.t?0.5:0);
  const mealAlts=meal?meals.filter(e=>e!==meal).sort((a,b)=>rank(b)-rank(a)).slice(0,pr.what==='맛집'?4:3):[];
  if(meal&&pr.what!=='카페'||meal&&!cafes.length)steps.push(eatStop(id,meal,pr.what==='맛집'?'맛집 고르기':'',mealAlts));
  const cafe=cafes[0];
  if(cafe&&(pr.what==='카페'||pr.who==='연인이랑'||!short))steps.push(eatStop(id,cafe,'',cafes.slice(1,4)));
  else if(!cafe&&(pr.what==='카페'||pr.who==='연인이랑')&&ar.shop)steps.push({type:'cafe',k:'쉬어 가기',h:ar.shop.replace(/\s*\(.*?\)\s*/g,''),t:'근처 번화가에서 마음에 드는 찻집에 들러 쉬어 가자. (가게는 지도에서 골라 봐)',link:kakaoSearch(ar.shop.replace(/\s*\(.*?\)\s*/g,'')+' 카페','')});
  if(pr.what==='명당'||(!short&&pr.len==='하루 종일')){const lim=pr.move==='걸어서'?3:pr.move==='대중교통'?15:35;const nb=nearby(id,lim)[0];
    if(nb)steps.push({type:'place',pid:nb.q.id,k:'명당 하나 더',h:nb.q.name,t:`${ELNAME[nb.q.el]} 기운이 모인 곳이야. ${nb.q.title||''}`.trim()})}
  if(late&&spotStop)steps.push(spotStop);
  if(steps.length<2&&spotStop)steps.push(spotStop);
  return steps.slice(0,5)}

/* 확인한 버스 노선 (2026-12 웹 조사 · 노선은 바뀔 수 있으니 길찾기로 다시 확인) */
const BUS={0:'802번 간선버스 → 종점 "보문산공원" 하차',11:'312번 간선버스 → 종점 "뿌리공원" 하차',7:'314번 버스(윗사정삼거리↔동춘당) → 동춘당 하차'};
/* 교통 안내 (지역별 일반 안내 — 노선 번호는 지도 앱에서 확인) */
function moveTip(id,pr){const p=P[id];const shop=AR(id).shop||'';const m=(pr&&pr.move)||'';
  const base={대전:'대전은 시내버스와 도시철도 1호선이 잘 돼 있어. 산·공원은 입구 가까운 정류장까지 버스로 가서 걸어 올라가면 돼.',
    세종:'세종은 BRT(간선급행버스)와 시내버스로 다니기 좋아. 외곽 명당은 배차가 길 수 있으니 시간표를 먼저 봐.',
    충남:'충남 명당은 시골에 있는 곳이 많아서 버스가 하루 몇 대뿐일 수 있어. 시외버스로 가까운 읍내까지 간 뒤 택시를 타거나, 차로 가는 걸 추천해.',
    충북:'충북 명당은 산과 물가에 있는 곳이 많아. 시외버스로 가까운 터미널까지 간 뒤 시내버스·택시로 갈아타거나, 차로 가는 게 편해.'}[p.region]||'가까운 터미널이나 역까지 간 뒤 시내버스·택시로 갈아타면 돼.';
  const from=pr&&pr.where==='기차역·터미널에서'?' 기차역이나 터미널에서 출발하면 지도 앱의 대중교통 길찾기로 첫 정거장까지 노선을 확인해.':'';
  const car=m==='차'?' 차로 간다면 명당 입구 주차장을 먼저 찾아 두자.':m==='걸어서'?' 걸어서 다닐 거라 가까운 곳 위주로 짰어.':'';
  return {ic:m==='차'?'🚗':m==='걸어서'?'🚶':'🚌',t:base+from+car+(shop?` 번화가는 ${shop}.`:''),bus:BUS[id]||''}}
function areaOf(n){const m=String(n||'').match(/\(([^)]*?(동|읍|면|리|가))\)/);return m?m[1]:''}
function carMin(km){return Math.max(5,Math.round((km/32*60+3)/5)*5)}
function walkMin(km){return Math.max(3,Math.round(km/4*60))}
(function(){const st=document.createElement("style");st.textContent=".cs-go{display:inline-block;margin:4px 0 0 6px;padding:3px 9px;border-radius:8px;background:#fee500;color:#191919!important;font-size:12px;font-weight:700;text-decoration:none}.cs-go.n{background:#03c75a;color:#fff!important}";document.head.appendChild(st)})();
/* ================= 코스 그리기 ================= */

/* ===== 실제 도로 기준 이동 시간 (코스_이동시간.js) ===== */
function stopXY(s,id){if(s.pid!=null&&P[s.pid]&&P[s.pid].lat!=null)return [P[s.pid].lat,P[s.pid].lon,0];const X=window.COURSE_XY||{};return X[id+'|'+s.h]||X['DJ|'+s.h]||null}
function realLeg(a,b){const id=S&&S.id,R=(window.COURSE_RT||{})[id];const ka=a.pid!=null?'P'+a.pid:String(a.h),kb=b.pid!=null?'P'+b.pid:String(b.h);
  const A=stopXY(a,id),B=stopXY(b,id);const sd=A&&B?dist({lat:A[0],lon:A[1]},{lat:B[0],lon:B[1]}):null;
  if(R){const i=R.k.indexOf(ka),j=R.k.indexOf(kb);if(i>=0&&j>=0&&R.m[i][j]!=null){let m=R.m[i][j],d=R.d[i][j];const odd=sd!=null&&d>sd*2.6+2;
    if(!odd){if(d>2&&m>d/15*60)m=d/32*60;return {m,d,real:1}}}}
  if(!A||!B)return null;const km=sd*1.35;return {m:km/38*60,d:+km.toFixed(1),real:0}}
function legInfo(a,b){const r=realLeg(a,b);if(!r)return null;
  if(r.d<=1.2)return {w:1,m:Math.max(3,Math.round(r.d/4*60)),d:r.d,real:r.real};
  let m=r.m*1.15+3;m=m<15?Math.round(m):Math.round(m/5)*5;return {w:0,m:Math.max(3,m),d:r.d,real:r.real}}
function legText(a,b){const L=legInfo(a,b);if(!L)return '🗺️ 이동 시간은 길찾기로 확인해 줘';
  const ap=(stopXY(a,S.id)||[])[2]||(stopXY(b,S.id)||[])[2]||!L.real;
  return (L.w?'🚶 걸어서 약 ':'🚗 차로 약 ')+L.m+'분 · '+L.d+'km'+(ap?' (대략)':'')+(!L.w&&L.m>=20?' · 버스는 더 걸려':'')}
function legLinks(a,b){const A=stopXY(a,S.id),B=stopXY(b,S.id);const nm=s=>encodeURIComponent(String(s.h).replace(/\s*\(.*?\)\s*/g,' ').trim());
  const k=A&&B?`https://map.kakao.com/link/from/${nm(a)},${A[0]},${A[1]}/to/${nm(b)},${B[0]},${B[1]}`:(B?`https://map.kakao.com/link/to/${nm(b)},${B[0]},${B[1]}`:kakaoSearch(b.h,P[S.id].region));
  const n=`https://map.naver.com/p/search/${nm(b)}`;
  return ` <a class="cs-go" href="${k}" target="_blank" rel="noopener">카카오 길찾기</a> <a class="cs-go n" href="${n}" target="_blank" rel="noopener">네이버지도</a>`}
function legMin(a,b){const L=legInfo(a,b);return L?{m:L.m,w:!!L.w}:{m:15,w:false}}
function distMap(){const {id,steps}=S;const p=P[id];const W=360,C=W/2,R=150;
  const rOf=min=>Math.min(R,Math.sqrt(min/30)*R);
  const pts=[{x:C,y:C,s:steps[0]}];let fb=-60;
  for(let i=1;i<steps.length;i++){const s=steps[i];let ang;
    const tot=steps.slice(1,i+1).reduce((acc,_,k)=>acc+legMin(steps[k],steps[k+1]).m,0);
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
function render(flash){const {id,steps}=S;const p=P[id];
  const nb=nearby(id,35).slice(0,3);
  let h=`<div class="rv cs-hero"><div class="cs-ttl"><small>${esc(p.region)} · ${ELNAME[p.el]} 기운 하루 코스</small><b>${esc(p.name)}</b><span>윤 도령과 범이가 길을 안내할게</span></div>
    <div class="cs-col">
      <img class="cs-ph1" src="img/sticker/${id}.webp" alt="${esc(p.name)} 사진" onerror="this.src='img/places/${id}.jpg'">
      ${nb.map((x,k)=>`<div class="cs-nb n${k+1}"><img src="img/sticker/${x.q.id}.webp" alt="" onerror="this.parentNode.remove()"><span class="nb-lb">${esc(x.q.name)}<small>근처 명당 · ${x.d.toFixed(1)}km</small></span></div>`).join('')}
      <i class="tape t1"></i><i class="tape t2"></i><span class="cs-tag">📍 ${esc(p.name)}</span>
      <span class="deco d1">✦</span><span class="deco d2">✦</span><span class="deco d3">✧</span>
    </div></div>`;
  const mt=moveTip(id,S.prefs);
  const busLink=window.mapGo?mapGo.kakaoURL(p):'';
  h+=`<div class="rv cs-move"><span class="ic">${mt.ic}</span><b>이렇게 다니면 편해</b>${mt.bus?`<p class="bus">🚌 <b>${esc(p.name)} 가는 버스</b> ${esc(mt.bus)}</p>`:`<p class="bus">🚌 <b>${esc(p.name)} 가는 버스</b> 노선 번호는 아직 못 모았어. <a href="${esc(busLink)}" target="_blank" rel="noopener noreferrer">카카오맵 대중교통 길찾기</a>에서 바로 확인해 줘.</p>`}<p>${esc(mt.t)}</p>${mt.bus?'<p class="src">※ 2026년 12월 기준 노선이야. 바뀔 수 있으니 타기 전에 길찾기로 확인해 줘.</p>':''}</div>`;
  h+=(window.CourseMap&&CourseMap.has(id))?CourseMap.slot(id,steps.map((s,i)=>({h:s.h,type:s.type,pid:s.pid,leg:i?legText(steps[i-1],s):''})),P):distMap();
  steps.forEach((s,i)=>{const side=i%2===0?'cs-l':'cs-r';
    if(i>0)h+=`<div class="rv cs-conn${i%2===0?' flip':''}"><img src="img/story/붓길.png" alt=""><span class="cs-leg">${esc(legText(steps[i-1],s))}${legLinks(steps[i-1],s)}</span></div>`;
    else h+=`<div class="rv cs-conn flip"><img src="img/story/붓길.png" alt=""></div>`;
    const fig=s.type==='place'?`<img class="cs-char" src="img/story/윤_가리키는_포즈_s.png" alt="">`:`<span class="cs-slot"></span>`;
    const ph=s.type==='place'&&s.pid!==id?`<img class="cs-ph" src="img/sticker/${s.pid}.webp" alt="" onerror="this.remove()">`:'';
    const link=s.link||(s.type==='place'&&window.mapGo?mapGo.kakaoURL(P[s.pid]):'');
    const meta=[link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">📍 카카오맵 길찾기</a>`:'',s.o?`<span>🕘 ${esc(s.o)}</span>`:'',s.c?`<span>휴무 ${esc(s.c)}</span>`:'',s.tel?`<span>☎ ${esc(s.tel)}</span>`:''].join('');
    const alts=(s.alts||[]).length?`<div class="cs-alt"><b>추천 후보지!</b><div>${s.alts.map((e,k)=>`<button type="button" onclick="csSwap(${i},${k})">${foodEmo(e.m)} ${esc(e.n.replace(/\s*\(.*?\)\s*/g,''))}<small>${esc(e.m)}</small></button>`).join('')}</div></div>`:'';
    h+=`<div class="rv cs-stop ${side}${flash&&flash.includes(i)?' flash':''}" data-i="${i}">${fig}
      <div class="cs-card"><div class="cs-pin">${i+1}</div><span class="cs-emo">${stopEmo(s)}</span><div class="cs-k">${esc(s.k||TYPE_K[s.type]||'')}</div><h4>${esc(s.h)}</h4><p>${esc(s.t||'')}</p>${ph}${meta?`<div class="cs-meta">${meta}</div>`:''}${alts}</div></div>`});
  h+=`<div class="rv cs-conn"><img src="img/story/붓길.png" alt=""></div>
    <div class="rv cs-hw"><img src="img/story/범이_숙제_쪽지_s.png" alt="">
      <p>오늘의 숙제 · <b>${esc(p.name)}</b>에서 받은 ${ELNAME[p.el]} 기운, 한 줄로 남겨 봐</p>
      <button onclick="shareCourseCard(${id})">🧧 공유카드 만들기</button><div id="cs-dl" style="margin-top:12px"></div></div>
    <div class="cs-walker" id="cs-walker"><div class="cw-bub" id="cw-bub"></div><img src="img/story/범이_걷는_포즈_s.png" alt=""></div>`;
  const wrap=$('cs-wrap');wrap.innerHTML=h;walk.cur=-1;
  const items=[...wrap.querySelectorAll('.rv')];
  const show=(gap,start)=>{items.forEach((el,i)=>setTimeout(()=>el.classList.add('in'),start+i*gap));setTimeout(()=>walkUpdate(true),start+items.length*gap+300)};
  if(S.introDone)show(70,0);else S.reveal=()=>show(220,80)}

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
function introPlay(){const p=P[S.id];const it=$('cs-intro');$('ci-name').textContent=p.name;$('ci-sub').textContent=`${p.region} · ${ELNAME[p.el]} 기운`;
  it.style.display='';it.classList.remove('play');void it.offsetWidth;it.classList.add('play');clearTimeout(S.introT);S.introT=setTimeout(introEnd,3600)}
function introEnd(){if(!S||S.introDone)return;S.introDone=true;clearTimeout(S.introT);const it=$('cs-intro');it.classList.remove('play');it.style.display='none';
  if(S.reveal){S.reveal();S.reveal=null}}
$('cs-intro').onclick=introEnd;

/* ================= 열고 닫기 ================= */
window.openCourse=function(id){window.curCourseId=id;try{document.getElementById('toon').classList.remove('on')}catch(e){}
  S={id,prefs:{},steps:buildCourse(id,{}),msgs:[],busy:false,introDone:false,vn:false};
  render();root.classList.add('on');root.scrollTop=0;vnReset();if(window.CourseOpening){S.introDone=false;CourseOpening.play(S,{P,ELNAME,legMin,legText,introEnd,vnOpen,esc})}else introPlay()};
window.closeCourse=function(){root.classList.remove('on');$('vn2').classList.remove('on')};
window.csSwap=function(i,k){const s=S.steps[i];if(!s||!s.alts||!s.alts[k])return;const pick=s.alts[k];
  const me=(AR(S.id).eats||[]).find(e=>e.n===s.h);const rest=s.alts.filter((_,j)=>j!==k);if(me)rest.unshift(me);
  S.steps[i]=eatStop(S.id,pick,s.k,rest.slice(0,4));const y=root.scrollTop;render([i]);root.scrollTop=y};
function redraw(steps){const old=S.steps.map(s=>s.h);S.steps=steps;const ch=steps.map((s,i)=>old[i]!==s.h?i:-1).filter(i=>i>=0);render(ch);root.scrollTop=0}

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
  V.timer=setInterval(()=>{i++;t.textContent=text.slice(0,i);if(i>=text.length)finishLine()},26)}
function finishLine(){clearInterval(V.timer);$('vn2-text').textContent=V.full;V.done=true;$('vn2-box').classList.add('done');
  if(!V.q.length&&V.after){const f=V.after;V.after=null;f()}}
function vnSay(lines,after){vnChoices([]);V.q=lines.slice();V.after=after||null;V.done=true;vnNext()}
function vnNext(){if(!V.done){finishLine();return}const l=V.q.shift();if(l)vnShow(l[0],l[1],l[2]);else if(V.after){const f=V.after;V.after=null;f()}}
function vnChoices(list){const c=$('vn2-choices');c.innerHTML='';
  list.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x.label;if(x.sub)b.className='vc-sub';b.style.animationDelay=(i*.06)+'s';
    b.onclick=e=>{e.stopPropagation();c.innerHTML='';x.fn()};c.appendChild(b)})}
$('vn2-box').onclick=()=>vnNext();
$('vn2-form').onclick=e=>e.stopPropagation();
$('vn2-form').onsubmit=e=>{e.preventDefault();aiSend()};
$('vn2-close').onclick=()=>vnClose();
$('cc-fab').onclick=()=>vnOpen();
$('vn2-logbtn').onclick=()=>{const l=$('vn2-log');l.innerHTML='';V.log.forEach(([n,t])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=n;p.append(b,document.createTextNode(t));l.appendChild(p)});l.classList.add('on');l.scrollTop=l.scrollHeight};
$('vn2-log').onclick=()=>$('vn2-log').classList.remove('on');

/* 육하원칙 질문 */
function QS(){const p=P[S.id];return [
  {key:'who',tag:'누구랑',ask:['윤','think','먼저 하나만 묻자. 누구랑 가?'],opts:['혼자 조용히','친구랑','연인이랑','가족이랑'],
    react:v=>v==='가족이랑'?['범이','excited','가족이랑! 그럼 다 같이 먹기 좋은 데로 찾아 줄게!']:v==='연인이랑'?['범이','wink','오~ 데이트구나? 분위기 좋은 데 넣어야겠다!']:v==='친구랑'?['범이','excited','친구랑 가면 더 신나지!']:['윤','smile','혼자 가는 길도 좋아. 조용히 기운을 받기엔 그게 제일이지.']},
  {key:'when',tag:'언제',ask:['윤','base','언제 갈 생각이야?'],opts:['아침부터 하루 종일','오후 반나절','해 질 녘'],
    react:v=>v==='해 질 녘'?['윤','smile','해 질 녘이면 노을 보는 곳을 마지막에 둘게.']:['범이','smile',v==='아침부터 하루 종일'?'하루 종일이면 여기저기 다 가 보자!':'반나절이면 꼭 필요한 데만 골라야지!']},
  {key:'where',tag:'어디서',ask:['윤','base','어디서 출발해?'],opts:['기차역·터미널에서','집에서','이미 근처야'],
    react:v=>['윤','smile',v==='이미 근처야'?`그럼 바로 ${p.name}부터 가면 되겠다.`:'알았어. 가는 길도 같이 알려 줄게.']},
  {key:'move',tag:'어떻게',ask:['범이','curious','뭐 타고 가? 범이는 버스 좋아!'],opts:['대중교통','차','걸어서 다닐래'],
    react:v=>v==='차'?['윤','base','차로 가면 조금 먼 명당도 하나 더 들를 수 있어.']:v==='걸어서 다닐래'?['범이','proud','걸어 다니면 기운이 더 잘 붙는대!']:['윤','smile','버스·지하철 타는 법은 코스 위쪽에 적어 둘게.']},
  {key:'what',tag:'무엇을',ask:['범이','drool','거기서 뭐가 제일 하고 싶어?'],opts:['맛집이 제일 중요','카페에서 쉬기','명당 더 돌기','조용히 산책'],
    react:v=>v.startsWith('맛집')?['범이','drool','헤헤… 맛있는 거 두 군데 넣어 줄게!']:v.startsWith('카페')?['범이','smile','쉬어 가는 것도 중요해!']:v.startsWith('명당')?['윤','grin','욕심 많네. 가까운 명당을 하나 더 이어 줄게.']:['윤','smile','걷기 좋은 곳으로 기운을 굳히자.']},
  {key:'why',tag:'왜',ask:['윤','firm','마지막으로… 이번에 가장 빌고 싶은 건 뭐야?'],opts:[...p.wish.slice(0,3),'그냥 기분 전환'],
    react:v=>v==='그냥 기분 전환'?['범이','wink','기분 전환도 훌륭한 소원이야!']:['윤','smile',`${v} 이야기라면 ${p.name}이 잘 들어 줄 거야.`]}]}
function stepDots(n){$('vn2-step').innerHTML=QS().map((q,i)=>`<i class="${i<=n?'on':''}" ">${q.tag}</i>`).join('')}
function askQ(n){const qs=QS();if(n>=qs.length){finishQ();return}const q=qs[n];stepDots(n);
  vnSay([q.ask],()=>vnChoices([...q.opts.map(o=>({label:o,fn:()=>answer(n,o)})),{label:'건너뛰고 바로 코스 받기',sub:1,fn:()=>finishQ()}]))}
function answer(n,v){const q=QS()[n];V.log.push(['나',v]);
  const map={who:v,when:v,where:v,move:v==='걸어서 다닐래'?'걸어서':v,what:v.startsWith('맛집')?'맛집':v.startsWith('카페')?'카페':v.startsWith('명당')?'명당':'산책',why:v};
  S.prefs[q.key]=map[q.key];if(q.key==='when'){S.prefs.when=v==='해 질 녘'?'해 질 녘':'';S.prefs.len=v==='오후 반나절'?'반나절':'하루 종일'}
  vnSay([q.react(v)],()=>askQ(n+1))}
function finishQ(){const steps=buildCourse(S.id,S.prefs);redraw(steps);stepDots(99);
  const names=steps.map(s=>s.h).join(' → ');
  vnSay([['윤','grin','좋아, 붓으로 길을 다시 그렸어.'],['범이','excited',`${names}! 🐾`],['윤','smile','더 바꾸고 싶은 게 있으면 아래에 직접 말해 줘.']],
    ()=>vnChoices([{label:'🖌️ 코스 보러 가기',fn:vnClose},{label:'처음부터 다시 물어봐',sub:1,fn:()=>{S.prefs={};askQ(0)}}]))}
function vnOpen(){const v=$('vn2');$('vn2-bg').style.backgroundImage=`url('img/place/${S.id}.jpg'),url('img/places/${S.id}.jpg')`;v.classList.add('on');$('cc-fab').style.display='none';
  if(!S.vn){S.vn=true;V.log=[];const p=P[S.id];
    vnSay([['윤','smile',`${p.name}에 가는구나. 오늘 하루 기운 코스, 나랑 같이 짜 보자.`],['범이','excited','나도 갈래! 맛있는 데 꼭 넣어 줘!'],['윤','base','누가·언제·어디서·어떻게·무엇을·왜, 여섯 가지만 물어볼게.']],()=>askQ(0))}}
function vnClose(){$('vn2').classList.remove('on');$('cc-fab').style.display='';setTimeout(()=>walkUpdate(true),250)}
function vnReset(){V.q=[];V.log=[];clearInterval(V.timer);$('vn2-choices').innerHTML='';$('vn2').classList.remove('on');$('cc-fab').style.display='';$('vn2-step').innerHTML=''}

/* 직접 말하기 → AI (데이터에 있는 장소만) */
function context(){const {id,steps,prefs}=S;const p=P[id];const ar=AR(id);const r=state.result;
  return {명당:{pid:id,name:p.name,region:p.region,기운:ELNAME[p.el],소원:p.wish,이야기:p.title,주의:p.care||''},
    내사주:r?{채워야할기운:ELNAME[r.need]||r.need,고민:r.wishes}:null,고른답:prefs,
    근처식당:(ar.eats||[]).map(e=>({name:e.n,menu:e.m,기운:ELNAME[e.el]||e.el,영업:e.o||'',휴무:e.c||'',카페:CAFE_RE.test(e.m)})),
    근처볼거리:ar.spots||[],근처번화가:ar.shop||'',교통안내:moveTip(id,prefs).t,
    근처명당:nearby(id,35).slice(0,5).map(x=>({pid:x.q.id,name:x.q.name,기운:ELNAME[x.q.el],거리km:+x.d.toFixed(1)})),
    지금코스:steps.map(s=>({type:s.type,title:s.h,desc:s.t}))}}
function parse(text){const lines=[];let choices=[];
  text.split('\n').map(x=>x.trim()).filter(Boolean).forEach(l=>{const c=l.match(/^선택\s*[:：]\s*(.+)$/);if(c){choices=c[1].split('|').map(x=>x.trim()).filter(Boolean).slice(0,3);return}
    const m=l.match(/^(윤|윤 도령|범이)\s*(?:\(([a-z]+)\))?\s*[:：]\s*(.+)$/);
    if(m)lines.push([m[1]==='범이'?'범이':'윤',m[2]||'',m[3]]);else if(lines.length)lines[lines.length-1][2]+=' '+l;else lines.push(['윤','',l])});
  return {lines,choices}}
let samplePromise=null;
function getSample(){if(!samplePromise)samplePromise=new Promise(res=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;res(null)}},8000);
  try{(window.claude&&window.claude.use?window.claude.use('sample'):Promise.resolve(null)).then(s=>{if(!done){done=true;clearTimeout(t);res(s)}}).catch(()=>{if(!done){done=true;clearTimeout(t);res(null)}})}catch(e){done=true;clearTimeout(t);res(null)}});
  return samplePromise}
async function aiSend(preset){const inp=$('vn2-input');const text=(preset||inp.value).trim();if(!text||S.busy)return;inp.value='';V.log.push(['나',text]);vnChoices([]);
  const sample=await getSample();
  if(!sample){samplePromise=null;vnSay([['범이','cry','앗, 여기선 윤 도령이 직접 대답을 못 해… 대신 질문에 답하면 코스를 짜 줄게!']],()=>vnChoices([{label:'질문에 답하기',fn:()=>askQ(0)},{label:'🖌️ 코스 보러 가기',fn:vnClose}]));return}
  S.busy=true;$('vn2-send').disabled=true;S.msgs.push({role:'user',content:text});
  vnShow('범이','curious','<span class="vn-dots">윤 도령이 지도를 펼쳐 보는 중<i>.</i><i>.</i><i>.</i></span>',true);
  let changed=false;const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),45000);
  const sys=`너는 비주얼 노벨처럼 흘러가는 '소원길' 앱의 대화 작가야. 등장인물:
- 윤 도령: 지관(풍수 보는 도령), 다정하고 차분한 반말. 표정: ${YUN_F.join(',')}
- 범이: 아기 호랑이, 먹을 거 좋아하고 들뜬 반말. 표정: ${HONG_F.join(',')}
사용자와 대화하며 이 명당을 중심으로 하루 기운 코스를 함께 짜 줘.
출력 형식(꼭 지켜, 다른 말 없이):
윤(표정): 대사
범이(표정): 대사
선택: 보기1 | 보기2 | 보기3
- 대사 2~4줄, 한 줄 60자 이내. 마지막 줄에 짧은 선택지 2~3개.
- 코스를 바꿀 땐 먼저 set_course 도구를 불러. 2~5곳, 보통 첫 곳은 이 명당(type:place, pid:${S.id}).
- 장소 이름은 데이터(근처식당·근처볼거리·근처명당·명당)에 있는 것만. 없는 가게·영업시간을 지어내지 마. 데이터에 없으면 '근처 번화가에서 찾아보기'처럼 일반적으로.
- 교통은 데이터의 교통안내와 거리km만 써. 버스 번호·노선·소요시간은 지어내지 말고 '카카오맵 길찾기 버튼으로 확인'하라고 해.
- 다른 명당을 넣으면 type:place와 그 pid. 사주 이야기는 재미와 참고용 톤.
데이터(JSON): ${JSON.stringify(context())}`;
  const tools=[{name:'set_course',description:'화면의 코스를 새로 그린다. 순서대로 2~5개 정거장.',
    inputSchema:{type:'object',properties:{stops:{type:'array',minItems:2,maxItems:5,items:{type:'object',properties:{
      type:{type:'string',enum:['place','walk','spot','eat','cafe']},pid:{type:'integer',description:'type이 place일 때 명당 id'},
      label:{type:'string',description:'짧은 단계 이름 예: 기운 받기, 굳히기, 채우기, 쉬어 가기'},title:{type:'string'},desc:{type:'string',description:'한두 문장, 반말'}},required:['type','title','desc']}}},required:['stops']},
    execute:inp=>{const st=(inp&&inp.stops)||[];if(st.length<2)throw new Error('정거장은 2곳 이상');const ar=AR(S.id);
      const steps=st.slice(0,5).map(s=>{const t=['place','walk','spot','eat','cafe'].includes(s.type)?s.type:'spot';
        if(t==='place'){const pid=Number.isInteger(s.pid)&&P[s.pid]?s.pid:S.id;return {type:'place',pid,k:String(s.label||'기운 받기').slice(0,12),h:P[pid].name,t:String(s.desc||'').slice(0,160)}}
        const e=(ar.eats||[]).find(x=>x.n===s.title||x.n.startsWith(String(s.title).split(' (')[0]));
        if(e){const o=eatStop(S.id,e,String(s.label||'').slice(0,12)||undefined);o.t=String(s.desc||o.t).slice(0,160);return o}
        return {type:t,k:String(s.label||TYPE_K[t]).slice(0,12),h:String(s.title||'').slice(0,40),t:String(s.desc||'').slice(0,160),link:kakaoSearch(s.title||'',P[S.id].region)}});
      redraw(steps);changed=true;return 'ok: 코스 반영됨'}}];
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

/* ================= 공유카드 ================= */
window.shareCourseCard=function(id){const p=P[id];const cv=$('cs-card-canvas');const ctx=cv.getContext('2d');
  const bg=new Image(),fig=new Image();let n=0;const done=()=>{if(++n<2)return;
   ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(bg,0,0,cv.width,cv.height);ctx.drawImage(fig,cv.width/2-130,cv.height-470,260,260);
   ctx.textAlign='center';ctx.fillStyle='#5a3e1e';
   ctx.font='700 40px "Gowun Batang",serif';ctx.fillText('소원길 · 기운 코스',cv.width/2,130);
   ctx.font='700 52px "Gowun Batang",serif';ctx.fillText(p.name,cv.width/2,236);
   ctx.font='28px -apple-system,"Noto Sans KR",sans-serif';ctx.fillText(`${ELNAME[p.el]} 기운 받고 코스 완주!`,cv.width/2,290);
   ctx.font='24px -apple-system,"Noto Sans KR",sans-serif';ctx.fillStyle='#7a6346';
   (S&&S.id===id?S.steps:[]).slice(0,5).forEach((s,i)=>ctx.fillText(`${i+1}. ${s.h}`.slice(0,26),cv.width/2,370+i*44));
   ctx.fillText(todayStr(),cv.width/2,cv.height-60);
   const url=cv.toDataURL('image/png');
   $('cs-dl').innerHTML=`<img src="${url}" alt="공유카드" style="width:100%;border-radius:12px;margin-bottom:10px"><button id="cs-save-btn">이미지로 저장</button>`;
   $('cs-save-btn').onclick=async()=>{const name=`소원길_${p.name.replace(/\s/g,'')}_공유카드.png`;
     try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(dl){const blob=await (await fetch(url)).blob();await dl.save({filename:name,data:blob});return}}catch(e){}
     const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}};
  bg.onload=done;fig.onload=done;bg.src='img/story/한지_공유카드_배경.png';fig.src='img/story/범이_숙제_쪽지_s.png'};
})();
