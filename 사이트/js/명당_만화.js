/* 명당 만화: '들어가 볼래' 뒤에 나오는 세로 스크롤 웹툰 한 화.
   칸 테두리 없이 그림·글이 한 줄기로 이어지는 방식 (그림 위아래를 배경색으로 녹여 다음 장면과 붙인다).
   순서: 도착 → 이곳의 옛이야기 → 그래서 너한테 맞는 이유(사주·고민) → 기운 받기 → 가서 해 볼 것.
   그림은 그림체 가이드로 그린 컷(img/cut*.jpg)·윤/범이 초상 + 장소 종류별 수묵 풍경, 글자는 전부 HTML.
   말풍선 하나에는 말하는 캐릭터 하나만.
   필요한 전역: P, state, storyS, storyR, RULE, FLOW, COLOR, ELNAME, hkFor, logVisit, openPlace, go, startGuideAt, gi */
(function(){
const css=`
@import url('https://fonts.googleapis.com/css2?family=Nanum+Brush+Script&display=swap');
#toon{position:fixed;inset:0;z-index:200;display:none;background:#05070d;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#toon.on{display:block}
#toon .tbar{position:sticky;top:0;z-index:9;display:flex;justify-content:space-between;align-items:center;gap:8px;width:min(448px,100%);margin:0 auto;padding:10px 12px;background:linear-gradient(#0d1324 60%,rgba(13,19,36,0))}
#toon .tbar button{min-height:38px;padding:6px 14px;border-radius:99px;border:1px solid rgba(224,178,114,.5);background:rgba(10,14,24,.7);color:#e8d9b8;font-size:13.5px;cursor:pointer}
#toon .tbar .ep{font-family:"Gowun Batang",serif;color:#e0b272;font-size:13.5px;text-align:center;flex:1}
#toon .strip{position:relative;width:min(448px,100%);margin:-58px auto 0;overflow:hidden;background:#0d1324}
.old{position:relative;background:radial-gradient(ellipse 95% 38% at 50% 22%,rgba(224,178,114,.20),rgba(224,178,114,0) 72%),radial-gradient(ellipse 90% 40% at 50% 80%,rgba(224,178,114,.10),rgba(224,178,114,0) 70%),#0d1324}
.old .ln small{color:#c9a46a}
.old .ln .br{color:#f2c98a;text-shadow:0 0 18px rgba(242,201,138,.35)}
.old .sc .pic.inkimg img.ph{filter:sepia(.55) saturate(.85) contrast(1.05) brightness(.9);mix-blend-mode:normal}
.old .sc .pic.ink svg{filter:sepia(.5) brightness(.85);mix-blend-mode:normal;opacity:1}
.old .sc .pic{-webkit-mask-image:radial-gradient(ellipse 72% 70% at 50% 50%,#000 55%,transparent 100%);mask-image:radial-gradient(ellipse 72% 70% at 50% 50%,#000 55%,transparent 100%)}
/* 두루마리 카드: 이야기 문장을 한곳에 모아 끊기지 않게 */
.old .scroll{position:relative;margin:4px 20px 34px;padding:26px 8px 18px;border-radius:6px;background:linear-gradient(rgba(242,201,138,.09),rgba(242,201,138,.03));border-top:1px solid rgba(224,178,114,.45);border-bottom:1px solid rgba(224,178,114,.45)}
.old .scroll::before{content:"✦";position:absolute;top:-11px;left:50%;transform:translateX(-50%);padding:0 10px;background:#0d1324;color:#e0b272;font-size:14px;line-height:20px}
.old .scroll .ln{padding:6px 18px}
.old .scroll .ln .nr.dk{color:#f1e6cc;font-weight:400;font-size:16.5px;line-height:1.9;text-shadow:none}
.old .scroll .ln:first-child .nr.dk{color:#f6dfae;font-size:18px}
.old .scroll .ln:nth-child(2){transition-delay:.25s}.old .scroll .ln:nth-child(3){transition-delay:.5s}.old .scroll .ln:nth-child(4){transition-delay:.75s}
/* 장면: 그림이 위아래로 녹아 배경과 이어진다 */
.sc{position:relative}
.sc .pic{position:relative;width:100%;overflow:hidden;-webkit-mask-image:linear-gradient(transparent 0,#000 16%,#000 82%,transparent 100%);mask-image:linear-gradient(transparent 0,#000 16%,#000 82%,transparent 100%)}
.sc .pic img.ph{display:block;width:100%;height:auto;transform:scale(1.08);transition:transform 9s ease-out}
.sc.in .pic img.ph{transform:scale(1)}
.sc .pic.sq img.ph{}
.sc .pic svg{display:block;width:100%;aspect-ratio:4/5}
.sc .pic.pan img.ph{}

.sc .pic.inkimg img.ph{filter:sepia(.85) saturate(.6) contrast(.95) brightness(1.08);mix-blend-mode:multiply}
.sc .pic.ink svg{filter:sepia(.9) saturate(.55) contrast(.9) brightness(1.15);mix-blend-mode:multiply;opacity:.85}
.sc .pic.port{display:flex;justify-content:center;align-items:flex-end;height:min(520px,118vw);-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.sc .pic.port img{height:92%;width:auto;max-width:96%;object-fit:contain;filter:drop-shadow(0 10px 30px rgba(0,0,0,.35));transform:translateY(20px);opacity:0;transition:transform 1s ease,opacity 1s ease}
.sc.in .pic.port img{transform:none;opacity:1}
.sc .pic.port.flip img{transform:translateY(20px) scaleX(-1)}.sc.in .pic.port.flip img{transform:scaleX(-1)}
.sc .glow{position:absolute;inset:0;background:radial-gradient(circle at var(--gx,50%) var(--gy,60%),var(--elc) 0%,transparent 55%);mix-blend-mode:screen;opacity:0;transition:opacity 2s ease .4s;pointer-events:none}
.sc.in .glow{opacity:.45}
/* 동그란 말풍선 (반투명, 한 명씩) */
.sc{display:flex;flex-direction:column;padding-bottom:10px}
.bb{position:relative;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;align-self:flex-start;word-break:keep-all;z-index:3;max-width:min(84%,340px);margin:4px 18px 10px;padding:12px 16px 13px;border-radius:18px;background:#f8f0de;color:#2a2219;font-family:"Gowun Batang",serif;font-size:15px;line-height:1.65;text-align:left;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transform:translateY(10px);transition:opacity .6s ease,transform .6s ease}
.bb::before{content:"";position:absolute;top:-7px;left:26px;width:14px;height:14px;background:#f8f0de;transform:rotate(45deg);border-radius:3px 0 0 0}
.bb[style*="right:"]{align-self:flex-end}.bb[style*="right:"]::before{left:auto;right:26px}
.sc .pic+.bb{margin-top:-6px}
.bb .nm{display:block;font-size:11.5px;letter-spacing:.14em;color:#9b6a2a;font-weight:700;margin-bottom:3px;font-family:"Gowun Batang",serif}
.bb .nm+span{display:block}
.bb b{color:#9b3a1e}
.sc.txt{padding:14px 0 6px}.sc.txt .bb::before{display:none}
/* 말풍선: 타원형, 테두리는 은은한 빛이 퍼지듯 (투명도 약 70%) */
.bb{border-radius:50%/50%;padding:16px 30px 17px;margin-left:14px;margin-right:14px;box-shadow:0 0 0 1.5px rgba(255,236,196,.7),0 0 14px 4px rgba(255,214,150,.7),0 0 36px 12px rgba(255,196,110,.3)}
.bb.wide{padding:18px 34px 19px}.bb.xl{padding:22px 40px 23px;border-radius:46%/50%}
.bb::before{left:24%;top:-6px;box-shadow:-1px -1px 0 .5px rgba(255,236,196,.7)}.bb[style*="right:"]::before{left:auto;right:24%}
.wsel{text-align:center;padding:6px 0 10px}
.wsel p{margin:0 0 10px;font-family:"Gowun Batang",serif;color:#e9dfc8;font-size:15px}
.wsel div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.wsel button{min-height:38px!important;padding:4px 14px;font-size:14px!important;font-weight:400!important}
.wsel button.on{background:#e0b272;color:#1b1408}
.in .bb,.bb.in{opacity:1;transform:none}
.in .bb.d2{transition-delay:.8s}.in .bb.d3{transition-delay:1.6s}
/* 글줄: 그림 사이를 잇는 큰 손글씨·내레이션 */
.ln{position:relative;word-break:keep-all;padding:30px 28px;text-align:center;opacity:0;transform:translateY(16px);transition:opacity .9s ease,transform .9s ease}
.ln.in{opacity:1;transform:none}
.ln .br{font-family:"Nanum Brush Script",cursive;font-size:38px;line-height:1.25;color:#b8412a}
.ln .br.lt{color:#f2c98a}
.ln .nr{font-family:"Gowun Batang",serif;font-size:16px;line-height:1.85;color:#e9dfc8}
.ln .nr.dk{color:#3b2c1c}
/* 옛이야기 글자: 그림은 그대로 두고 글자만 진한 먹색 + 한지색 빛 테두리로 또렷하게 */
.old .ln .nr.dk{color:#1e1408;font-weight:700;text-shadow:0 0 2px #f6ead0,0 0 6px #f3e4c2,0 0 12px #efdcb4,0 0 18px #efdcb4}
.ln small{display:block;font-family:"Gowun Batang",serif;font-size:12px;letter-spacing:.3em;color:#c9a46a;margin-bottom:8px}
.ln.ov{position:absolute;left:0;right:0;z-index:3}
.ln.ov.t{top:4%}.ln.ov.b{bottom:4%}
.sfx{position:absolute;z-index:4;font-family:"Nanum Brush Script",cursive;font-size:46px;color:#fff4d6;text-shadow:0 0 14px var(--elc),0 2px 0 rgba(0,0,0,.4);opacity:0;transform:rotate(-8deg) scale(.5);transition:.5s cubic-bezier(.3,1.8,.6,1) .5s}
.in .sfx{opacity:1;transform:rotate(-8deg)}
/* 내 여덟 글자 (테두리 없이 배경 위에) */
.pil{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:280px;margin:14px auto 0}
.pil div{text-align:center;font-size:11px;color:#c9bfa6}
.pil i{display:block;font-style:normal;font-family:"Nanum Myeongjo",serif;font-size:24px;font-weight:800;line-height:1.4;border-radius:8px;margin:3px 0;color:#fff}
.el-木{background:#4f9a5a}.el-火{background:#c8553f}.el-土{background:#b8923f}.el-金{background:#8d969c}.el-水{background:#2f4a70}
.pil i.dm{box-shadow:0 0 0 2px #e0b272,0 0 14px #e0b272}
/* 여덟 글자: 둥글고 굵은 한자 + 흰 테두리 + 오행 색 빛번짐 (네모 칸 없이) */
.pil{max-width:320px;gap:4px;position:relative}
.pil i{position:relative;background:none!important;box-shadow:none!important;font-size:38px;line-height:1.2;margin:0;font-family:'Zen Antique Soft','Nanum Myeongjo',sans-serif;font-weight:400;font-style:normal;color:var(--c,#e8667a);-webkit-text-stroke:.12em #fff;paint-order:stroke fill;filter:drop-shadow(0 0 5px rgba(255,255,255,.6)) drop-shadow(0 0 12px var(--c,#e8667a))}
.pil i::after{content:attr(data-t);position:absolute;inset:0;-webkit-text-stroke:.06em color-mix(in srgb,var(--c,#e8667a) 72%,#3a1020);color:var(--c,#e8667a);paint-order:stroke fill;filter:none}
.pil i.el-木{--c:#5cb86a}.pil i.el-火{--c:#e8667a}.pil i.el-土{--c:#e0a94a}.pil i.el-金{--c:#9aa6b2}.pil i.el-水{--c:#4f8fd6}
.pil i.dm{background:radial-gradient(circle,rgba(242,201,138,.45),rgba(242,201,138,0) 68%)!important;border-radius:50%}
/* 기운 막대가 위의 한자를 가리지 않게 (칸 높이를 막대에 맞춤) */
.bars5{height:auto;min-height:90px;margin-top:46px}
.bars5{display:flex;justify-content:center;gap:10px;margin-top:46px;align-items:flex-end;min-height:90px}
.bars5{gap:2px!important}
.bars5 div{width:64px;text-align:center;font-size:12px;color:#e9dfc8;display:flex;flex-direction:column;align-items:center}
/* 기운 그림: 개수(--k: 0~1)만큼 커짐 */
.bars5 .ill{display:block;height:calc(28px + var(--k,0)*50px);width:calc(28px + var(--k,0)*46px);transition:height 1.2s cubic-bezier(.3,1.4,.5,1);margin-bottom:6px}
.bars5 .ill svg{width:100%;height:100%;display:block;overflow:visible}
.bars5 [data-e="木"] .ill{filter:drop-shadow(0 4px 6px rgba(60,140,70,.35))}
.bars5 [data-e="火"] .ill{filter:drop-shadow(0 0 8px rgba(255,150,40,.75)) drop-shadow(0 0 18px rgba(255,90,20,.4));animation:t_flame 1.6s ease-in-out infinite alternate;transform-origin:50% 100%}
.bars5 [data-e="土"] .ill{filter:drop-shadow(0 4px 4px rgba(0,0,0,.45))}
.bars5 [data-e="金"] .ill{filter:drop-shadow(0 0 6px rgba(255,214,90,.55)) drop-shadow(0 4px 4px rgba(0,0,0,.4))}
.bars5 [data-e="水"] .ill{filter:drop-shadow(0 0 8px rgba(110,180,255,.5))}
.bars5 b{font-family:"Gowun Batang",serif;font-size:14px;color:#efe4c8;font-weight:700}
.bars5 small{font-size:12.5px;color:#c9a46a;margin-top:1px}
/* 0개: 그림자만 남은 점선 빈자리 */
.bars5 .empty .ill{height:40px;width:40px;border:2px dashed #e0b272;border-radius:50%;padding:6px;filter:grayscale(1) brightness(1.8);opacity:.5;animation:t_blink 1s infinite alternate}
.bars5 .empty b{color:#f2c98a}
/* 기운을 받아 채워지면 그림이 톡 나타남 */
.bars5 .filled .ill{border-color:transparent;padding:0;opacity:1;animation:t_pop .9s cubic-bezier(.3,1.6,.5,1)}
.bars5 .filled.empty .ill{filter:none}
@keyframes t_flame{from{transform:scaleY(.94) skewX(-2deg)}to{transform:scaleY(1.04) skewX(2deg)}}
@keyframes t_pop{0%{transform:scale(.3);opacity:0}100%{transform:none;opacity:1}}
@keyframes t_blink{to{opacity:.35}}
.palm{position:absolute;z-index:4;left:50%;bottom:9%;transform:translateX(-50%);width:120px;height:120px;border-radius:50%;border:2px dashed #f2c98a;background:radial-gradient(circle,rgba(242,201,138,.35),rgba(0,0,0,.15) 70%);display:flex;align-items:center;justify-content:center;cursor:pointer;animation:t_pulse 1.6s infinite}
.palm svg{width:58px;height:58px}
@keyframes t_pulse{50%{box-shadow:0 0 0 14px rgba(242,201,138,.15)}}
.palm.done{animation:none;border-style:solid;background:radial-gradient(circle,var(--elc) 0%,transparent 72%)}
.orbs{position:absolute;inset:0;pointer-events:none}
.orbs i{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--elc);box-shadow:0 0 12px var(--elc);opacity:0}
.palm.done .orbs i{animation:t_rise 1.6s ease-out forwards}
@keyframes t_rise{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),-140px)}}
.shara{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:5}
.shara b{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid #fff3cf;box-shadow:0 0 18px var(--elc),inset 0 0 14px var(--elc);opacity:0;animation:t_ring 1.3s ease-out forwards}
.shara b:nth-child(2){animation-delay:.25s}.shara b:nth-child(3){animation-delay:.5s}
@keyframes t_ring{0%{opacity:.95;transform:scale(.6)}100%{opacity:0;transform:scale(2.1)}}
.shara i{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);background:#fffbe8;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);filter:drop-shadow(0 0 6px var(--elc)) drop-shadow(0 0 3px #fff);opacity:0;animation:t_star 1.5s cubic-bezier(.2,.7,.3,1) var(--d) forwards}
@keyframes t_star{0%{opacity:0;transform:rotate(var(--a)) translateX(30px) rotate(0) scale(.3)}25%{opacity:1}70%{opacity:1}100%{opacity:0;transform:rotate(calc(var(--a) + 70deg)) translateX(var(--r)) rotate(180deg) scale(1)}}
.tmodal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(8,10,20,.6);opacity:0;transition:opacity .3s}
.tmodal.on{opacity:1}
#game-loading{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:rgba(6,8,16,.88);opacity:0;transition:opacity .25s}
#game-loading.on{opacity:1}
#game-loading .gl-box{display:flex;flex-direction:column;align-items:center;gap:10px;color:#f3e7cc;text-align:center;padding:0 24px}
#game-loading b{font-size:18px;color:#f2c98a}#game-loading small{font-size:14px;color:#cdbf9f}
#game-loading .gl-spin{width:42px;height:42px;border-radius:50%;border:3px solid rgba(242,201,138,.25);border-top-color:#f2c98a;animation:glspin 1s linear infinite}
@keyframes glspin{to{transform:rotate(360deg)}}
.tmodal .box{min-width:260px;max-width:86vw;padding:26px 26px 20px;border-radius:16px;background:#151a2c;border:1px solid #c9a35c;box-shadow:0 0 40px rgba(242,201,138,.18);text-align:center;color:#f3e7cc;font-size:16px;line-height:1.6;transform:translateY(8px);transition:transform .3s}
.tmodal.on .box{transform:none}
.tmodal .box small{display:block;margin-top:6px;font-size:13px;color:#a99f88}
.tmodal button{margin-top:18px;padding:8px 26px;border-radius:999px;border:1px solid #c9a35c;background:#c9a35c;color:#1b1408;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
@media (prefers-reduced-motion:reduce){.shara b,.shara i{animation-duration:.01s!important}}
.trx{padding:8px 26px 10px;font-family:"Gowun Batang",serif;color:#e9dfc8}
.trx .row2{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid rgba(224,178,114,.2);font-size:14.5px;line-height:1.6}
.trx .row2 b{flex:none;width:74px;color:#e0b272;font-size:12.5px;font-weight:400;padding-top:2px}
.trx ol{margin:0;padding-left:18px}
.trx .sw{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:6px;border:1px solid #fff4}
.tend{display:grid;gap:8px;padding:10px 20px 0}
.tend button{min-height:48px;border-radius:99px;font-weight:700;font-size:15px;cursor:pointer;border:1px solid #e0b272;background:transparent;color:#e0b272}
.tend button.go{background:#e0b272;color:#1b1408}
.tshare{display:flex;gap:8px;padding:10px 20px 0}.tshare button{flex:1;min-height:46px;border-radius:99px;border:1px solid rgba(224,178,114,.55);background:rgba(16,22,40,.6);color:#e8d9b8;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit}
.tend button.course-cta{background:linear-gradient(#f3e3bf,#e8cf9d);border-color:#caa05a;color:#5a3e1e;box-shadow:0 2px 10px rgba(224,178,114,.25)}
.tnote{margin:16px 16px 0;padding-bottom:40px;color:#8f8a7c;font-size:12px;text-align:center}
@media (prefers-reduced-motion:reduce){.sc .pic img,.bb,.ln,.sfx,.glow{transition:none!important}.palm{animation:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='toon';root.innerHTML='<div class="tbar"><button onclick="closeToon(true)">← 지도로</button><div class="ep" id="toon-ep"></div><button onclick="skipToon()">건너뛰기</button></div><div class="strip" id="toon-strip"></div>';
document.body.appendChild(root);

/* ---- 이름·조사 ---- */
const bat=n=>{const c=n.charCodeAt(n.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0};
/* 세 글자 이름이고 첫 글자가 흔한 성이면 성을 떼고 부름 (김민지→민지). 별명·두 글자·네 글자 이상은 그대로 */
const SUR='김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예봉경';
const first=n=>{const c=[...n];return c.length===3&&SUR.includes(c[0])?c.slice(1).join(''):n};
const nm=()=>first((state.name||'').trim());
const call=()=>nm()?nm()+(bat(nm())?'아':'야'):'친구야';           // 지수야 / 길동아
const subj=()=>nm()?nm()+(bat(nm())?'이가':'가'):'네가';
const you=()=>nm()?nm()+(bat(nm())?'이':''):'너';                    // 길동이 / 지수
const eul=w=>w+(bat(w)?'을':'를'),eun=w=>w+(bat(w)?'은':'는'),i_=w=>w+(bat(w)?'이':'가'),ro=w=>{const c=w.charCodeAt(w.length-1);const b=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0;return w+(b===0||b===8?'로':'으로')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sentences=t=>String(t).split(/(?<=[.!?])\s+/).filter(Boolean);

/* 오행 그림 (만화 그림체: 밤 배경 + 등불빛, 붓 질감). 코드로 그린 SVG라 외부 저작권 없음 */
const ELSVG=(()=>{
 let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,v=(a,b)=>a+R()*(b-a);
 const tex=(id,f,o)=>`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="${Math.round(v(1,90))}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${o} 0" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="t"/><feBlend in="SourceGraphic" in2="t" mode="multiply"/></filter>`;
 const rough=(id,f,sc)=>`<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="${Math.round(v(1,90))}"/><feDisplacementMap in="SourceGraphic" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
 /* 나무: 잎 덩어리를 여러 겹으로 쌓고, 오른쪽 위에 등불빛, 아래는 그늘 */
 let leaves='';const C=[[30,20,13],[17,27,10],[43,26,11],[22,13,8.5],[39,12,9],[30,32,9.5],[10,33,6],[50,33,6]];
 const shade=(l)=>`hsl(${v(95,120).toFixed(0)},${v(38,55).toFixed(0)}%,${l.toFixed(0)}%)`;
 C.forEach(([x,y,r])=>{for(let k=0;k<9;k++){const a=v(0,6.28),d=v(0,r*.75),cx=x+Math.cos(a)*d,cy=y+Math.sin(a)*d,rr=v(r*.35,r*.6),l=22+(1-(cy-4)/40)*18+(cx-30)/60*10;leaves+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rr.toFixed(1)}" fill="${shade(l)}"/>`}});
 let hi='';for(let k=0;k<26;k++){const x=v(20,52),y=v(6,26);if((x-34)**2/400+(y-14)**2/150>1)continue;hi+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${v(1,2.6).toFixed(1)}" fill="hsl(${v(70,95).toFixed(0)},70%,${v(58,72).toFixed(0)}%)" opacity="${v(.5,.95).toFixed(2)}"/>`}
 const wood=`<svg viewBox="0 0 60 64" preserveAspectRatio="xMidYMax meet"><defs>${rough('wR',.3,2.6)}${tex('wT',.7,.18)}<linearGradient id="wB" x1="0" x2="1"><stop offset="0" stop-color="#2a1a0f"/><stop offset=".55" stop-color="#6b4a2e"/><stop offset=".8" stop-color="#9a7048"/><stop offset="1" stop-color="#3a2414"/></linearGradient><radialGradient id="wL" cx=".72" cy=".2" r=".6"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="30" cy="62.3" rx="21" ry="2.6" fill="#0a0f08" opacity=".6"/><path d="M14 62 q4 -4 3 -1 q3 -5 2 0 q4 -4 3 1 M40 62 q3 -5 2 0 q4 -4 3 1 q3 -4 2 0" stroke="#4d7a3a" stroke-width="1" fill="none" opacity=".8"/>
<g filter="url(#wT)"><path d="M26.5 62.5 C27.5 55 28 49 26 43 C24 38 20 35 16 33 L18 32 C22 34 26 37 28 41 C29 36 29 31 28 27 L31 27 C31.5 32 31.5 37 31 42 C33 38 37 35 42 33 L43 34.5 C38 37 34 41 33 46 C32.5 52 33 57 34 62.5 Z" fill="url(#wB)"/></g>
<g filter="url(#wR)"><g filter="url(#wT)">${leaves}</g></g><g filter="url(#wR)">${hi}</g><ellipse cx="38" cy="15" rx="13" ry="10" fill="url(#wL)" style="mix-blend-mode:screen"/></svg>`;
 /* 불: 겹겹의 불혀를 흔들리는 노이즈로 일렁이게 + 불티 */
 let sparks='';for(let k=0;k<7;k++){const x=v(10,50),y=v(2,30);sparks+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${v(.5,1.3).toFixed(1)}" fill="#ffd27a"><animate attributeName="cy" values="${y.toFixed(1)};${(y-8).toFixed(1)}" dur="${v(1.4,2.6).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${v(1.4,2.6).toFixed(1)}s" repeatCount="indefinite"/></circle>`}
 const fire=`<svg viewBox="0 0 60 64" preserveAspectRatio="xMidYMax meet"><defs><filter id="fR" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".09 .045" numOctaves="2" seed="4"><animate attributeName="baseFrequency" values=".09 .045;.1 .06;.09 .045" dur="2.2s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".5"/></filter>
<radialGradient id="fA" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#f0641e"/><stop offset=".85" stop-color="#9a1f0c"/><stop offset="1" stop-color="#4a0d08" stop-opacity="0"/></radialGradient>
<radialGradient id="fB" cx=".5" cy=".85" r=".7"><stop offset="0" stop-color="#fff3c4"/><stop offset=".4" stop-color="#ffd257"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
<radialGradient id="fG" cx=".5" cy=".7" r=".5"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a1e" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="30" cy="44" rx="30" ry="22" fill="url(#fG)"/>
<g filter="url(#fR)"><path d="M30 3 C33 13 45 19 45 33 C50 29 50 22 49 18 C56 28 57 40 51 50 C46 58 39 62 30 62 C21 62 12 57 8 48 C4 38 8 28 13 22 C13 30 16 33 19 34 C16 22 25 14 30 3Z" fill="url(#fA)"/>
<path d="M30 20 C34 29 42 34 41 45 C40 54 35 59 30 59 C24 59 19 54 19 47 C19 40 24 37 26 32 C26 39 29 41 32 41 C30 34 29 27 30 20Z" fill="url(#fB)"/>
<path d="M30 38 C32 43 36 46 35 52 C34 56 32 58 30 58 C27.5 58 25 56 25 52.5 C25 48 28 45 30 38Z" fill="#fffbe6" opacity=".9"/></g>${sparks}</svg>`;
 /* 흙: 빛 받은 울퉁불퉁한 흙더미 (노이즈 조명) + 흙덩이 + 지푸라기 */
 let clods='';for(let k=0;k<16;k++){const x=v(3,57),y=v(57,62.5);clods+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${v(.8,2.2).toFixed(1)}" ry="${v(.6,1.4).toFixed(1)}" fill="hsl(25,${v(30,45).toFixed(0)}%,${v(12,26).toFixed(0)}%)"/>`}
 let straw='';for(let k=0;k<6;k++){const x=v(14,46),y=v(32,54),a=v(-.8,.8);straw+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a)*3.5).toFixed(1)} ${(Math.sin(a)*3.5-1).toFixed(1)}" stroke="#c9a15a" stroke-width=".45" opacity=".8"/>`}
 const earth=`<svg viewBox="0 0 60 64" preserveAspectRatio="xMidYMax meet"><defs><filter id="eL" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="7" result="n"/><feDiffuseLighting in="n" surfaceScale="2.2" lighting-color="#ffe2b0" result="l"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="lt"/><feBlend in="SourceGraphic" in2="lt" mode="multiply"/></filter>${rough('eR',.25,3)}
<radialGradient id="eG" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#b08260"/><stop offset=".45" stop-color="#6e4a30"/><stop offset=".85" stop-color="#3a2416"/><stop offset="1" stop-color="#1e120a"/></radialGradient><radialGradient id="eW" cx=".68" cy=".25" r=".5"><stop offset="0" stop-color="#ffcf86" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="30" cy="62" rx="29" ry="3" fill="#0b0704" opacity=".7"/>
<g filter="url(#eR)"><path d="M1.5 61.5 C5 53 11 45 17 38 C21 32 25 26.5 30 25.5 C34 25 38 28.5 42 34 C48 42 54 52 58.5 61.5 Z" fill="url(#eG)" filter="url(#eL)"/></g>
<path d="M1.5 61.5 C5 53 11 45 17 38 C21 32 25 26.5 30 25.5 C34 25 38 28.5 42 34 C48 42 54 52 58.5 61.5 Z" fill="url(#eW)"/>${clods}${straw}</svg>`;
 /* 쇠: 입체 금괴 (윗면·앞면·옆면, 각인, 반사광) */
 const bar=(x,y,w,s)=>{const d=w*.18,h=w*.36,t=w*.22;return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L${w} 0 L${w-d} ${-h} L${d} ${-h}Z" fill="url(#gF)"/><path d="M${d} ${-h} L${w-d} ${-h} L${w-d+t*.6} ${-h-t*.55} L${d+t*.6} ${-h-t*.55}Z" fill="url(#gT)"/><path d="M${w} 0 L${w+t*.6} ${-t*.55} L${w-d+t*.6} ${-h-t*.55} L${w-d} ${-h}Z" fill="url(#gS)"/><path d="M${d+1} ${-h+1} L${w-d-1} ${-h+1}" stroke="#fff8d0" stroke-width=".7" opacity=".9"/><text x="${w/2}" y="${-h*.32}" font-size="${h*.42}" text-anchor="middle" fill="#9a6a10" opacity=".55" font-family="serif" font-weight="700">金</text></g>`};
 const metal=`<svg viewBox="0 0 60 64" preserveAspectRatio="xMidYMax meet"><defs>${tex('gX',1.4,.18)}<linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".35" stop-color="#f1bd38"/><stop offset=".7" stop-color="#c98d16"/><stop offset="1" stop-color="#7a4f06"/></linearGradient><linearGradient id="gT" x1="0" x2="1"><stop offset="0" stop-color="#d9a52a"/><stop offset=".45" stop-color="#fff6c8"/><stop offset="1" stop-color="#e0ad35"/></linearGradient><linearGradient id="gS" x1="0" x2="1"><stop offset="0" stop-color="#a06c0c"/><stop offset="1" stop-color="#5e3d04"/></linearGradient><radialGradient id="gG" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#ffd25a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="30" cy="48" rx="30" ry="18" fill="url(#gG)"/><ellipse cx="30" cy="62.5" rx="28" ry="2.4" fill="#0b0804" opacity=".65"/>
<g filter="url(#gX)">${bar(1,62,26,1)}${bar(28,62,26,1)}${bar(14,50.5,26,1)}<g transform="rotate(-14 30 36)">${bar(18,40,24,1)}</g></g>
<g fill="#fffbe6"><path d="M50 8 l1.1 3.2 3.2 1.1 -3.2 1.1 -1.1 3.2 -1.1 -3.2 -3.2 -1.1 3.2 -1.1z"><animate attributeName="opacity" values="1;.2;1" dur="2.4s" repeatCount="indefinite"/></path><path d="M9 34 l.7 2 2 .7 -2 .7 -.7 2 -.7 -2 -2 -.7 2 -.7z" opacity=".8"/></g></svg>`;
 /* 물: 굴절이 비치는 물방울 + 왕관 모양 물튀김 + 퍼지는 물결 */
 const water=`<svg viewBox="0 0 60 64" preserveAspectRatio="xMidYMax meet"><defs><radialGradient id="aD" cx=".42" cy=".62" r=".75"><stop offset="0" stop-color="#eaf7ff"/><stop offset=".35" stop-color="#8fcaf2"/><stop offset=".75" stop-color="#3378bd"/><stop offset="1" stop-color="#1b4a86"/></radialGradient><linearGradient id="aC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbe9ff"/><stop offset="1" stop-color="#3e86cc"/></linearGradient><radialGradient id="aP" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#5aa6e8" stop-opacity="0"/><stop offset=".8" stop-color="#9ed2ff" stop-opacity=".7"/><stop offset="1" stop-color="#5aa6e8" stop-opacity="0"/></radialGradient>${rough('aR',.6,1.2)}</defs>
<ellipse cx="30" cy="57.5" rx="29" ry="6" fill="url(#aP)"><animate attributeName="rx" values="22;30;22" dur="3s" repeatCount="indefinite"/></ellipse>
<ellipse cx="30" cy="57.5" rx="18" ry="3.6" fill="none" stroke="#b9e1ff" stroke-width=".9" opacity=".8"/>
<g filter="url(#aR)"><path d="M17 58 C17 53 19 51 20 48 C21 51 21 53 22.5 55 C24 51 25 49 26 46.5 C27 50 27.5 52 30 54 C32.5 52 33 50 34 46.5 C35 49 36 51 37.5 55 C39 53 39 51 40 48 C41 51 43 53 43 58 Z" fill="url(#aC)" opacity=".9"/></g>
<path d="M30 4 C35.5 15 44 24 44 34.5 C44 42.5 37.8 48 30 48 C22.2 48 16 42.5 16 34.5 C16 24 24.5 15 30 4Z" fill="url(#aD)"/>
<path d="M30 4 C35.5 15 44 24 44 34.5 C44 42.5 37.8 48 30 48" fill="none" stroke="#0f3466" stroke-width=".7" opacity=".5"/>
<path d="M21.5 30 C20.5 35 21.5 40 25.5 43" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="35" cy="22" rx="1.6" ry="2.6" fill="#fff" opacity=".75" transform="rotate(25 35 22)"/>
<path d="M24 41 Q30 44 37 40" stroke="#d8f0ff" stroke-width=".8" fill="none" opacity=".6"/>
<circle cx="20" cy="45" r="1.4" fill="url(#aD)"/><circle cx="43.5" cy="44" r="1.7" fill="url(#aD)"/><circle cx="48" cy="38" r="1" fill="url(#aD)"/><circle cx="13" cy="40" r="1.1" fill="url(#aD)"/></svg>`;
 return {木:wood,火:fire,土:earth,金:metal,水:water};
})();
/* ---- 사주에서 쓸 값 ---- */
const SEL={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水','寅':'木','卯':'木','巳':'火','午':'火','辰':'土','戌':'土','丑':'土','未':'土','申':'金','酉':'金','亥':'水','子':'水'};
(function(){if(document.querySelector('link[href*="Zen+Antique+Soft"]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&display=swap&text=%E7%94%B2%E4%B9%99%E4%B8%99%E4%B8%81%E6%88%8A%E5%B7%B1%E5%BA%9A%E8%BE%9B%E5%A3%AC%E7%99%B8%E5%AD%90%E4%B8%91%E5%AF%85%E5%8D%AF%E8%BE%B0%E5%B7%B3%E5%8D%88%E6%9C%AA%E7%94%B3%E9%85%89%E6%88%8C%E4%BA%A5';document.head.appendChild(l)})();
function fitBubbles(root){
 // 글자 수 기준: 40자 이하는 한 말풍선, 넘으면 문장(안 되면 낱말) 단위로 34자 안팎씩 나눔
 const MAX=40,CH=36,len=h=>plain(h).length;
 const prot=h=>h.replace(/<[^>]*>/g,m=>m.replace(/\s/g,'\u0001')),unp=h=>h.replace(/\u0001/g,' ');
 const fix=h=>{const o=(h.match(/<b[\s>]/g)||[]).length,c=(h.match(/<\/b>/g)||[]).length;return o>c?h+'</b>':h};
 const pack=(units,lim)=>{const g=[];let cur='';units.forEach(u=>{const t=cur?cur+' '+u:u;if(cur&&len(t)>lim){g.push(cur);cur=u}else cur=t});if(cur)g.push(cur);return g};
 const size=(n,h)=>{n.classList.remove('wide','xl');const k=len(h)>24?'xl':len(h)>14?'wide':'';if(k)n.classList.add(k)};
 root.querySelectorAll('.sc>.bb').forEach(b=>{
  const s=b.lastElementChild;if(!s||b.classList.contains('cont'))return;
  const full=s.innerHTML;if(len(full)<=MAX)return;
  // 비슷한 길이로: 몇 개로 나눌지 정하고 한 조각 목표 길이를 맞춤
  const k=Math.ceil(len(full)/CH),lim=Math.ceil(len(full)/k)+4;
  let groups=pack(prot(full).split(/(?<=[.!?…~])\s+/).map(unp),lim);
  const bad=g=>g.some(x=>len(x)>lim+6)||g.length>k+1;
  if(bad(groups))groups=pack(prot(full).split(/(?<=[.!?…~,])\s+/).map(unp),lim);
  if(bad(groups))groups=pack(prot(full).split(/\s+/).map(unp),lim);
  // 마지막 조각이 너무 짧으면 앞 조각에 붙이기
  if(groups.length>1&&len(groups[groups.length-1])<10){const l=groups.pop();groups[groups.length-1]+=' '+l}
  if(groups.length<2)return;
  let open='';
  groups=groups.map(g=>{const h=open+g,ops=h.match(/<b[^>]*>/g)||[],c=(h.match(/<\/b>/g)||[]).length;const res=fix(h);open=ops.length>c?ops[ops.length-1]:'';return res});
  s.innerHTML=groups[0];size(b,groups[0]);let prev=b;
  groups.slice(1).forEach(g=>{const n=b.cloneNode(true);n.querySelector('.nm')?.remove();n.lastElementChild.innerHTML=g;size(n,g);n.classList.add('cont');prev.classList.add('more');prev.after(n);prev=n});
 })}
const ELC={木:'#6fbf73',火:'#e2725b',土:'#d9b45a',金:'#cfd6dc',水:'#5aa6e0'};
function me(){
  const S=(typeof storyS!=='undefined'&&storyS)||[],R=(typeof storyR!=='undefined'&&storyR)||{},s6=(S.find(s=>s.id==='s6')||{lines:[]}).lines;
  const nature=(s6.map(l=>l[2]).join(' ').match(/자연으로 치면 <mark>(.+?)<\/mark>/)||[])[1]||'';
  const card=((s6.find(l=>/^\[화면: 이름 카드\]/.test(l[2]))||[])[2]||'').replace(/^\[화면: 이름 카드\]\s*/,'');
  const P4=R.P||{},cnt=R.cnt||{};
  const sal=(R.sal||[]).map(s=>s.n);
  return {nature,card,dm:R.dm,P:P4,cnt,sal,need:state.result.need,avoid:state.result.avoid};
}

/* ---- 장소 종류 → 풍경 ---- */
function kindOf(p){const n=p.name,t=p.title+' '+(p.why||'');
  if(/온천|약수|용샘|초수|폭포|구곡|의림지|궁남지|바닷길|도담삼봉|간월암|꽃지|옥병계|월류봉|사인암/.test(n))return 'water';
  if(/나무|은행|향나무|백송|정이품송|느티|호두|괴목정|행단|노루벌|박달재/.test(n))return 'tree';
  if(/사$|사 |수덕사|관촉사|비암사|공우탑|쌀바위|미륵|정절사/.test(n))return 'temple';
  if(/산성/.test(n))return 'fort';
  if(/묘|태실/.test(n))return 'tomb';
  if(/마애|탄금대|농다리|석탑|철당간|바위|돌탑/.test(n))return 'rock';
  if(/고택|동춘당|사적공원|향교|서원|사당|뿌리공원/.test(n))return 'hanok';
  if(/시장|거리|마을/.test(n))return 'town';
  if(/산|봉|길|새재|고개|재/.test(n))return 'mountain';
  if(/물|샘|강|못|폭포/.test(t))return 'water';if(/나무|숲/.test(t))return 'tree';if(/바위|돌/.test(t))return 'rock';return 'mountain'}
const SKY={木:['#16302a','#2f5d4a','#a8d5a2'],火:['#2a1420','#7a2f2a','#f2a46a'],土:['#2a2212','#6b5530','#e8c77a'],金:['#1a2028','#4a5866','#dfe6ea'],水:['#0b1530','#1f3a66','#8fc3ee']};
function scene(kind,el,opt){opt=opt||{};const [s0,s1,s2]=SKY[el]||SKY.水,id='g'+Math.random().toString(36).slice(2,7);
  const hills=`<path d="M0 205 Q60 150 120 180 T240 165 T400 185 V300 H0Z" fill="${s1}" opacity=".55"/><path d="M0 235 Q80 195 170 222 T330 210 T400 226 V300 H0Z" fill="#1b1a16" opacity=".55"/>`;
  const ground=`<path d="M0 250 Q200 232 400 250 V300 H0Z" fill="#14120e"/>`;
  const stars=Array.from({length:18},(_,i)=>`<circle cx="${(i*67)%400}" cy="${(i*37)%110+8}" r="${i%3?0.9:1.5}" fill="#fff" opacity="${.35+(i%4)*.15}"/>`).join('');
  const glow=`<circle cx="${opt.gx||200}" cy="${opt.gy||200}" r="70" fill="url(#${id}r)" opacity=".9"/>`;
  const fg={
   water:`<path d="M0 248 Q200 236 400 248 V300 H0Z" fill="#0f1a26"/><ellipse cx="200" cy="262" rx="150" ry="22" fill="${s2}" opacity=".35"/><g stroke="${s2}" stroke-width="1.5" fill="none" opacity=".7"><ellipse cx="200" cy="262" rx="60" ry="7"/><ellipse cx="200" cy="262" rx="100" ry="12" opacity=".5"/></g><g stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"><path d="M170 250 q-8 -20 0 -38 q8 -18 0 -36"/><path d="M205 246 q-8 -22 0 -42 q8 -20 0 -40"/><path d="M238 250 q-8 -18 0 -34"/></g><path d="M300 248 L318 175 L336 248Z" fill="#1d2a22"/><path d="M60 250 L76 190 L92 250Z" fill="#1d2a22"/>`,
   tree:`${ground}<path d="M188 252 C186 210 182 180 170 160 M212 252 C214 212 220 182 232 162" stroke="#3a2a1a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M196 252 C196 200 200 170 200 150" stroke="#4a3622" stroke-width="22" fill="none"/><g fill="${el==='木'?'#3f7d4c':'#4a6b3a'}"><circle cx="200" cy="112" r="62"/><circle cx="140" cy="140" r="44"/><circle cx="262" cy="138" r="46"/><circle cx="170" cy="88" r="40"/><circle cx="236" cy="86" r="40"/></g><g fill="${s2}" opacity=".35"><circle cx="180" cy="96" r="18"/><circle cx="244" cy="118" r="14"/></g><path d="M150 246 h100" stroke="#c03a2b" stroke-width="3" opacity=".8"/>`,
   temple:`${ground}<rect x="120" y="190" width="160" height="58" fill="#3b2a1c"/><rect x="134" y="200" width="22" height="48" fill="#1c140d"/><rect x="244" y="200" width="22" height="48" fill="#1c140d"/><rect x="176" y="205" width="48" height="43" fill="${s2}" opacity=".55"/><path d="M84 192 Q200 160 316 192 L300 178 Q200 140 100 178Z" fill="#20262b"/><path d="M112 176 Q200 120 288 176" fill="#2a3238"/><path d="M84 192 q-8 -4 -12 -14 M316 192 q8 -4 12 -14" stroke="#20262b" stroke-width="5" fill="none"/>`,
   fort:`${ground}<path d="M0 240 L0 196 h20 v-10 h16 v10 h20 v-10 h16 v10 h20 v-10 h16 v10 h20 v-10 h16 v10 h20 L164 240Z" fill="#5a5146"/><path d="M236 240 L236 200 h20 v-10 h16 v10 h20 v-10 h16 v10 h20 v-10 h16 v10 h20 v-10 h16 v10 h16 V240Z" fill="#5a5146"/><path d="M164 240 V200 Q200 168 236 200 V240Z" fill="#4a4239"/><path d="M178 240 V214 Q200 194 222 214 V240Z" fill="${s2}" opacity=".5"/><g stroke="#3d362e" stroke-width="1" opacity=".6"><path d="M0 214 H164 M236 214 H400 M0 228 H164 M236 228 H400"/></g>`,
   tomb:`${ground}<ellipse cx="200" cy="246" rx="120" ry="44" fill="#4f5b33"/><ellipse cx="200" cy="232" rx="78" ry="30" fill="#66753f"/><rect x="186" y="236" width="28" height="18" fill="#9a9384"/><path d="M110 250 v-26 M290 250 v-26" stroke="#9a9384" stroke-width="10"/><circle cx="110" cy="220" r="8" fill="#9a9384"/><circle cx="290" cy="220" r="8" fill="#9a9384"/>`,
   rock:`${ground}<path d="M110 252 Q100 170 160 130 Q220 104 262 150 Q300 196 286 252Z" fill="#6a6a64"/><path d="M130 252 Q128 190 170 152 Q210 128 240 160" fill="none" stroke="#8a8a82" stroke-width="5" opacity=".7"/><path d="M60 252 Q64 220 92 214 Q118 214 120 252Z" fill="#55554f"/><path d="M290 252 Q296 226 318 222 Q344 224 344 252Z" fill="#55554f"/><path d="M188 180 q12 -10 24 0 q-2 22 -12 30 q-10 -8 -12 -30" fill="${s2}" opacity=".35"/>`,
   hanok:`${ground}<rect x="70" y="200" width="260" height="48" fill="#3b2a1c"/><g fill="#f0e4c6" opacity=".8">${[0,1,2,3,4].map(i=>`<rect x="${86+i*48}" y="208" width="34" height="30"/>`).join('')}</g><g stroke="#3b2a1c" stroke-width="2">${[0,1,2,3,4].map(i=>`<path d="M${103+i*48} 208 v30 M${86+i*48} 223 h34"/>`).join('')}</g><path d="M40 202 Q200 172 360 202 L344 188 Q200 150 56 188Z" fill="#20262b"/><path d="M40 202 q-10 -4 -14 -16 M360 202 q10 -4 14 -16" stroke="#20262b" stroke-width="5" fill="none"/>`,
   town:`${ground}${[0,1,2,3,4,5].map(i=>`<rect x="${10+i*66}" y="${206-(i%3)*10}" width="56" height="${46+(i%3)*10}" fill="#3b2f25"/><path d="M${4+i*66} ${208-(i%3)*10} L${38+i*66} ${186-(i%3)*10} L${72+i*66} ${208-(i%3)*10}Z" fill="#2a2420"/><rect x="${26+i*66}" y="${222-(i%3)*10}" width="20" height="14" fill="${s2}" opacity=".6"/>`).join('')}<g fill="#e2725b">${[60,150,250,340].map(x=>`<ellipse cx="${x}" cy="182" rx="7" ry="9"/>`).join('')}</g>`,
   mountain:`<path d="M0 250 L90 120 L150 190 L220 90 L300 200 L350 150 L400 210 V300 H0Z" fill="#26302a"/><path d="M220 90 L240 120 L228 118 L220 132 L206 116Z" fill="#e8e4d8" opacity=".75"/>${ground}<path d="M200 300 Q180 270 210 254 Q236 240 214 226" stroke="#c9a86a" stroke-width="6" fill="none" opacity=".7" stroke-dasharray="2 8" stroke-linecap="round"/>`
  }[kind]||'';
  const fig=opt.me?`<g transform="translate(${opt.mx||200} ${opt.my||250})"><ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".4"/><path d="M-10 0 Q-12 -30 0 -36 Q12 -30 10 0Z" fill="#2a3446"/><circle cx="0" cy="-44" r="9" fill="#2a3446"/></g>`:'';
  const orbs=opt.orbs?Array.from({length:14},(_,i)=>`<circle cx="${60+(i*53)%290}" cy="${80+(i*41)%150}" r="${3+i%3}" fill="${ELC[el]}" opacity=".85"><animate attributeName="cy" values="${80+(i*41)%150};${60+(i*41)%150};${80+(i*41)%150}" dur="${3+i%4}s" repeatCount="indefinite"/></circle>`).join(''):'';
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset=".75" stop-color="${s1}"/></linearGradient><radialGradient id="${id}r"><stop offset="0" stop-color="${ELC[el]}" stop-opacity=".8"/><stop offset="1" stop-color="${ELC[el]}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#${id}s)"/>${stars}<circle cx="${opt.moonx||330}" cy="52" r="20" fill="#f6ecd0" opacity=".9"/>${hills}${glow}${fg}${fig}${orbs}</svg>`}

/* ---- 장면 조립 도우미 ---- */
const CUT={me:['cut1_morning.jpg','30%'],me_m:['cut1_morning_m.jpg','30%'],me_health:['cut1_health.jpg','35%'],me_love:['cut1_love.jpg','40%'],me_study:['cut1_study.jpg','40%'],me_people:['cut1_people.jpg','35%'],me_money:['cut1_money.jpg','40%'],me_love_dating:['cut1_love_dating.jpg','35%'],me_love_breakup:['cut1_love_breakup.jpg','30%'],me_love_reunion:['cut1_love_reunion.jpg','40%'],me_people_coworker:['cut1_people_coworker.jpg','30%'],me_calm:['cut1_calm.jpg','35%'],
 me_job_jobseek:['cut1_job_jobseek.jpg','45%'],me_job_move:['cut1_job_move.jpg','35%'],me_people_family:['cut1_people_family.jpg','40%'],me_people_friend:['cut1_people_friend.jpg','45%'],
 me_calm_burnout:['cut1_calm_burnout.jpg','60%'],me_calm_lonely:['cut1_calm_lonely.jpg','45%'],me_calm_now:['cut1_calm_now.jpg','35%'],me_calm_future:['cut1_calm_future.jpg','45%'],
 me_study_m:['cut1_study_m.jpg','35%'],me_health_m:['cut1_health_m.jpg','35%'],me_people_m:['cut1_people_m.jpg','35%'],me_money_m:['cut1_money_m.jpg','40%'],me_love_m:['cut1_love_m.jpg','40%'],me_calm_m:['cut1_calm_m.jpg','40%'],
 me_job_jobseek_m:['cut1_job_jobseek_m.jpg','40%'],me_job_move_m:['cut1_job_move_m.jpg','40%'],me_love_dating_m:['cut1_love_dating_m.jpg','40%'],me_love_reunion_m:['cut1_love_reunion_m.jpg','40%'],me_love_breakup_m:['cut1_love_breakup_m.jpg','40%'],
 me_people_family_m:['cut1_people_family_m.jpg','40%'],me_people_friend_m:['cut1_people_friend_m.jpg','40%'],me_people_coworker_m:['cut1_people_coworker_m.jpg','40%'],
 me_calm_burnout_m:['cut1_calm_burnout_m.jpg','40%'],me_calm_lonely_m:['cut1_calm_lonely_m.jpg','40%'],me_calm_now_m:['cut1_calm_now_m.jpg','40%'],me_calm_future_m:['cut1_calm_future_m.jpg','40%'],map:['cut3_map.jpg','40%'],place:['cut4_place.jpg','74%'],yun:['cut2_yun.jpg','22%'],pray:['cut5_pray.jpg','24%'],end:['cut6_end.jpg','50%'],yun_m:['cut2_yun_m.jpg','30%'],pray_m:['cut5_pray_m.jpg','24%'],end_m:['cut6_end_m.jpg','50%']};
// 첫 컷 '고민 많은 나': 고민·성별에 맞는 그림이 있으면 그걸, 없으면 기본 그림(cut1_morning)
// 세부 고민 그림(me_고민_세부) → 고민 그림(me_고민) → 기본 그림 순서로 찾음. 남자는 _m 그림만, 여자는 _m 없는 그림만 씀
// 예: 직장 그림은 세부 고민(취업·이직)에만 있어서 '직장'만 고르면 기본 그림
const ME_W={직장:'job',학업:'study',금전:'money',애정:'love',관계:'people',불안:'calm',건강:'health'};
const ME_S={취업:'jobseek',이직:'move',연애:'dating',재회:'reunion',이별:'breakup',가족:'family',친구:'friend',동료:'coworker',번아웃:'burnout',외로움:'lonely',현재:'now',미래:'future'};
const meCut=(w,sub)=>{const s=ME_W[w];if(!s)return 'me';const m=typeof state!=='undefined'&&state.gender==='남',has=k=>!!CUT[k+(m?'_m':'')];
 return [ME_S[sub]&&'me_'+s+'_'+ME_S[sub],'me_'+s].filter(Boolean).find(has)||'me'};
const photo=(k,cls)=>{if(typeof state!=='undefined'&&state.gender==='남'&&CUT[k+'_m'])k+='_m';return `<div class="pic ${cls||''}"><img class="ph" src="img/${CUT[k][0]}" style="object-position:${CUT[k][1]} 50%" alt="" loading="lazy"></div>`};
const port=(who,face,flip)=>{const f=who==='윤'?'yun':'hong';return `<div class="pic port ${flip?'flip':''}"><img src="img/${f}_${face}.webp" alt="${who}" onerror="this.src='img/${f}_base.webp'"></div>`};
/* 그림 컷: 먼저 만든 웹툰 컷(img/toon/…)을 찾고, 없으면 지금 있는 컷으로 대신 */
/* 61곳 전부 보유 (기본 컷 cut4_place.jpg로 빠지는 곳 없음).
   ※ 17(세종 전의초수)만 일러스트가 아니라 실사 사진이라 그림체가 달라요. */
const PLACE_ILLU=new Set([0,1,2,3,4,6,7,8,9,11,13,14,16,18,20,22,23,24,26,27,29,33,34,35,36,39,41,42,48,43,44,45,46,47,49,50,51,52,53,55,57,58,59,60,5,10,12,
  15,17,19,21,25,28,30,31,32,37,38,40,54,56,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,87,88]);
const PLACE_B=new Set([5,10,12,32,37,62,64,65,66,67,68,69,71,72,73,77,81,82,83,84,85,87,88]);
const pic=(src,fb,pos,cls)=>`<div class="pic ${cls||''}"><img class="ph" src="${src}" style="object-position:${pos||'50% 50%'}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${fb}'"></div>`;
const toonPic=src=>`<div class="pic"><img class="ph" src="${src}" alt="" loading="lazy" onerror="const s=this.closest('.sc');this.closest('.pic').remove();if(s)s.classList.add('txt')"></div>`;
const placePic=(p,cls)=>PLACE_ILLU.has(p.id)?pic(`img/place/${p.id}.jpg`,'img/cut4_place.jpg','50% 50%',cls):'';
const WKEY={직장:'job',학업:'study',금전:'money',애정:'love',관계:'people',불안:'calm',건강:'health'};
const EKEY={木:'wood',火:'fire',土:'earth',金:'metal',水:'water'};
const plain=t=>String(t).replace(/<[^>]+>/g,'');
/* 한 말풍선 = 한 캐릭터. 글이 길면 둥근 사각, 짧으면 동그라미 */
const bb=(who,t,pos,d)=>{if(window.VOICE)t=VOICE.say(who,t);const n=plain(t).length,k=n>58?'xl':n>26?'wide':'';return `<div class="bb ${k} ${/left/.test(pos)?'L':''} ${d||''}" style="${pos}"><span class="nm">${who}</span><span>${t}</span></div>`};
const sc=(inner,glow)=>`<section class="sc">${inner}${glow?`<div class="glow" style="${glow}"></div>`:''}</section>`;
const ln=(inner,cls)=>`<div class="ln ${cls||''}">${inner}</div>`;

/* ---- 고민별 첫 독백 (세부 고민이 있으면 그걸 먼저) ---- */
const MONO={직장:'요즘 일이<br>왜 이렇게 안 풀리지…',취업:'또 떨어졌어…<br>나만 제자리인가.',이직:'여기 계속 있어도<br>괜찮은 걸까…',
 학업:'책상 앞에 앉아도<br>머리에 안 들어와…',금전:'이번 달도<br>통장이 텅 비었네…',사업:'가게 문은 열었는데<br>손님이 없네…',투자:'사기만 하면<br>왜 떨어지지…',빚:'갚아도 갚아도<br>끝이 안 보여…',
 애정:'마음이 자꾸<br>엇갈리기만 해…',연애:'나도 설레는 연애<br>해 보고 싶다…',재회:'그 사람,<br>잘 지내고 있을까…',결혼:'이 사람이랑<br>평생 함께할 수 있을까…',
 관계:'사람 사이가<br>왜 이렇게 어렵지…',가족:'가족인데<br>왜 이렇게 서운하지…',친구:'연락할 친구가<br>점점 줄어드네…',동료:'회사 사람들이랑<br>말 섞기가 힘들어…',
 불안:'별일 없는데도<br>가슴이 두근거려…',번아웃:'아무것도<br>하기 싫어…',외로움:'사람들 틈에 있어도<br>왜 이렇게 외롭지…',건강:'요즘 몸이<br>왜 이렇게 무겁지…'};
const WORRIES=['금전','불안','건강','관계','직장','학업','애정'];
const WLINE={금전:{木:'나무는 조금씩 자라는 기운이라, 돈도 꾸준히 불리는 데 힘을 줘.',火:'불은 드러내는 기운이라, 내 실력을 알려서 수입을 늘리는 데 힘이 돼.',土:'흙은 쌓고 모으는 기운이라, 새는 돈을 막고 모으는 데 딱이야.',金:'쇠는 결단하는 기운이라, 필요 없는 지출을 싹둑 자르게 해 줘.',水:'물은 흐르는 기운이라, 막힌 돈길을 다시 돌게 해 줘.'},
 불안:{木:'나무는 뿌리 내리는 기운이라, 흔들리는 마음을 바로 세워 줘.',火:'불은 따뜻하게 밝히는 기운이라, 무거운 마음을 데워 줘.',土:'흙은 받쳐 주는 기운이라, 붕 뜬 마음을 땅에 내려앉혀 줘.',金:'쇠는 단단하게 맺는 기운이라, 흩어진 생각을 하나로 묶어 줘.',水:'물은 고요히 가라앉히는 기운이라, 들끓는 걱정을 식혀 줘.'},
 건강:{木:'나무는 새로 자라는 기운이라, 지친 몸에 회복하는 힘을 줘.',火:'불은 몸을 데우는 기운이라, 차가운 몸에 활력을 올려 줘.',土:'흙은 중심을 잡는 기운이라, 무너진 생활 리듬을 바로잡아 줘.',金:'쇠는 맑게 거르는 기운이라, 숨을 깊게 쉬고 몸을 가볍게 해 줘.',水:'물은 쉬게 하는 기운이라, 모자란 잠과 휴식을 채워 줘.'},
 관계:{木:'나무는 가지를 뻗어 잇는 기운이라, 먼저 다가가는 용기를 줘.',火:'불은 마음을 드러내는 기운이라, 서운했던 말도 따뜻하게 꺼내게 해 줘.',土:'흙은 품어 주는 기운이라, 사람들 사이에 든든한 자리를 만들어 줘.',金:'쇠는 선을 긋는 기운이라, 지칠 땐 거절도 할 수 있게 해 줘.',水:'물은 스며드는 기운이라, 상대 마음을 부드럽게 알아차리게 해 줘.'},
 직장:{木:'나무는 위로 뻗는 기운이라, 새 일에 도전하는 힘을 줘.',火:'불은 빛나는 기운이라, 내가 한 일을 사람들 앞에 보여 주게 해 줘.',土:'흙은 버티는 기운이라, 흔들리는 자리를 지키는 뚝심을 줘.',金:'쇠는 결단하는 기운이라, 미뤄 둔 선택을 깔끔하게 내리게 해 줘.',水:'물은 길을 찾는 기운이라, 막힌 일 사이로 새 방법을 찾게 해 줘.'},
 학업:{木:'나무는 배우고 자라는 기운이라, 공부가 쑥쑥 들어오게 해 줘.',火:'불은 밝히는 기운이라, 흐릿하던 개념이 확 이해되게 해 줘.',土:'흙은 쌓는 기운이라, 매일 조금씩 쌓는 끈기를 줘.',金:'쇠는 다듬는 기운이라, 실수를 줄이고 답을 정확하게 해 줘.',水:'물은 지혜의 기운이라, 집중력과 기억력을 깊게 해 줘.'},
 애정:{木:'나무는 새싹 같은 기운이라, 새로운 인연이 싹트게 해 줘.',火:'불은 설렘의 기운이라, 식은 마음에 다시 불을 붙여 줘.',土:'흙은 믿음의 기운이라, 오래가는 단단한 사랑을 만들어 줘.',金:'쇠는 약속의 기운이라, 애매한 관계를 분명하게 맺어 줘.',水:'물은 감성의 기운이라, 마음을 솔직하게 주고받게 해 줘.'}};
const WDO={금전:'올해 모으고 싶은 금액 하나만 정하고 와.',불안:'걱정 하나를 마음속으로 여기 내려놓고 와.',건강:'천천히 걸으면서 깊은 숨 열 번 쉬고 와.',관계:'떠오르는 사람한테 안부 문자 하나 보내 봐.',직장:'이번 주에 꼭 끝낼 일 하나만 정하고 와.',학업:'오늘 외울 것 하나를 여기서 소리 내어 읽어 봐.',애정:'고마운 사람 얼굴을 떠올리고 이름을 불러 봐.'};

/* 웹툰을 나가면 지도 맨 위에 '다른 고민으로도 볼래?' (웹툰 안에는 두지 않음) */
const afterCss=document.createElement('style');afterCss.textContent=`#toon-after{margin:0 0 14px;padding:14px 14px 12px;border-radius:16px;border:1px solid rgba(224,178,114,.45);background:rgba(16,22,40,.92);text-align:center}
#toon-after p{margin:0 0 10px;font-family:"Gowun Batang",serif;color:#e9dfc8;font-size:15px;line-height:1.5}#toon-after p b{color:#e0b272}
#toon-after div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
#toon-after button{min-height:38px;padding:4px 14px;border-radius:99px;border:1px solid rgba(224,178,114,.55);background:transparent;color:#e8d9b8;font-size:14px;cursor:pointer}
#toon-after button.on{background:#e0b272;color:#1b1408;font-weight:700}`;document.head.appendChild(afterCss);
const after=document.createElement('div');after.id='toon-after';after.hidden=true;
(document.getElementById('map')||document.body.firstElementChild).insertAdjacentElement('afterend',after);
let curW='';
function showAfter(){if(!state.result)return;const cw=state.result.wishes[0];
  after.innerHTML=`<p>다른 고민도 있어?<br>고르면 그 고민에 맞는 <b>소원길</b>을 새로 찾아 줄게.</p><div>${WORRIES.map(x=>`<button class="${x===cw?'on':''}" onclick="toonRewish('${x}')">${x}</button>`).join('')}</div>`;after.hidden=false}
/* 고민을 바꾸면 사주는 그대로, 그 고민으로 추천 3곳을 새로 뽑고, 프롤로그 뒤처럼 장소 추천 대화(1/3)부터 보여 준다 (긴 사주 풀이 의식은 건너뜀) */
window.toonRewish=function(w){if(!state.result)return;
  state.wishes=new Set([w]);state.subs={};
  const sr=window.startRitual;window.startRitual=function(){};
  try{submitSaju()}finally{window.startRitual=sr}
  try{storyR=StoryEngine.analyze(storyInp());storyS=StoryEngine.script(storyInp(),storyR)}catch(e){}
  try{gi=0}catch(e){}
  try{closeToon()}catch(e){}
  try{startGuide()}catch(e){openToon(state.result.top[0].p.id,null,'list')}};

/* 흐름 다듬기용 문구 */
// 옛이야기 문장을 해설 말투(~했다고 한다/~이다)로
const jong=ch=>{const c=ch.charCodeAt(0)-0xAC00;return c>=0&&c<11172?c%28:-1};
function narr(s){
  const R=[
    [/이래([.!])$/,'이라고 한다$1'],[/([가-힣'')])래([.!])$/,(m,a,b)=>a+(jong(a)>0?'이':'')+'라고 한다'+b],
    [/([가-힣])대([.!])$/,(m,a,b)=>{const j=jong(a);if(j===4)return a+'다고 한다'+b; return a+'다고 한다'+b}],
    [/거지([.!])$/,'것이다$1'],[/이지([.!])$/,'이다$1'],[/기지([.!])$/,'기다$1'],[/하다나([.!])$/,'하다고 한다$1'],
    [/이야([.!])$/,'이다$1'],[/([가-힣'')])야([.!])$/,(m,a,b)=>a+(jong(a)>0?'이':'')+'다'+b],
    [/전해져([.!])$/,'전해진다$1'],[/불려([.!])$/,'불린다$1'],[/덮여([.!])$/,'덮인다$1'],[/반짝여([.!])$/,'반짝인다$1'],
    [/열려([.!])$/,'열린다$1'],[/일어나([.!])$/,'일어난다$1'],[/나와([.!])$/,'나온다$1'],[/있어(?=[.!)(])/g,'있다'],
    [/해([.!])$/,'하다$1'],[/예뻐([.!])$/,'예쁘다$1'],[/같아([.!])$/,'같다$1'],[/떠!$/,'뜬다!'],[/됐잖아([.!])$/,'됐다$1'],
    [/([가-힣])어([.!])$/,(m,a,b)=>jong(a)===20?a+'다'+b:m],
  ];
  for(const [re,to] of R){if(re.global){if(re.test(s)){re.lastIndex=0;return s.replace(re,to)}continue}if(re.test(s))return s.replace(re,to)}return s}
// 사주에 비어 있는 기운 때문에 고민이 어떻게 느껴졌을지
// 윤의 진단: 고민 × 모자란 기운마다 [그 기운이 하는 일 | 모자라서 생긴 일]. 뜻은 WLINE과 맞춤
const NEEDW={학업:{木:'배운 걸 쑥쑥 키우는|공부를 시작해도 금방 시들해졌을',火:'흐릿한 걸 환히 밝히는|봐도 봐도 알쏭달쏭했을',土:'매일 조금씩 쌓는|며칠 하다 자꾸 끊겼을',金:'꼼꼼하게 다듬는|아는 문제도 자꾸 틀렸을',水:'배운 걸 깊이 담아 두는|외워도 금방 잊어버렸을'},
 금전:{木:'조금씩 불려 나가는|돈이 좀처럼 불어나지 않았을',火:'내 실력을 드러내는|애쓴 만큼 벌이가 늘지 않았을',土:'차곡차곡 모아 두는|돈이 들어와도 잘 머물지 않았을',金:'끊을 걸 딱 끊는|안 써도 될 돈이 자꾸 나갔을',水:'막힌 걸 흐르게 하는|돈길이 자꾸 막혔을'},
 불안:{木:'깊이 뿌리내리는|작은 일에도 마음이 흔들렸을',火:'마음을 따뜻하게 데우는|마음이 자꾸 무겁게 가라앉았을',土:'든든하게 받쳐 주는|마음이 붕 떠서 편히 못 쉬었을',金:'흩어진 생각을 묶어 주는|생각이 자꾸 꼬리를 물었을',水:'들끓는 걸 가라앉히는|걱정이 쉽게 식지 않았을'},
 건강:{木:'새로 돋아나는|한번 지치면 회복이 더뎠을',火:'몸을 따뜻하게 데우는|몸이 자꾸 처졌을',土:'중심을 잡아 주는|생활 리듬이 자꾸 흐트러졌을',金:'맑게 걸러 내는|몸이 늘 무겁고 답답했을',水:'푹 쉬게 하는|쉬어도 몸이 잘 안 풀렸을'},
 관계:{木:'먼저 가지를 뻗는|먼저 다가가기가 어려웠을',火:'마음을 드러내는|서운한 말도 속에만 담아 뒀을',土:'사람을 품어 주는|사람들 사이에서 마음 둘 자리가 없었을',金:'선을 그어 주는|거절을 못 해서 혼자 지쳤을',水:'부드럽게 스며드는|서로 마음을 자꾸 잘못 읽었을'},
 직장:{木:'위로 뻗어 나가는|새로 도전하기가 망설여졌을',火:'나를 빛나게 하는|애쓴 걸 남들이 잘 몰라줬을',土:'묵묵히 버티게 하는|마음이 자꾸 흔들렸을',金:'딱 잘라 결정하는|중요한 선택을 자꾸 미뤘을',水:'막히면 돌아갈 길을 찾는|한번 막히면 길이 안 보였을'},
 애정:{木:'인연의 싹을 틔우는|인연이 시작되다 자꾸 멈췄을',火:'설렘에 불을 붙이는|설레던 마음이 금방 식었을',土:'믿음을 쌓는|마음이 오래 머물지 못했을',金:'사이를 분명하게 맺는|애매한 사이로 자꾸 남았을',水:'마음을 주고받는|마음이 자꾸 엇갈렸을'}};
const needLine=(w,e)=>{const s=(NEEDW[w]||{})[e];if(!s)return '';const [a,b]=s.split('|');return `${a} 기운이 <b>${ELNAME[e]}</b>${/[불흙물]$/.test(ELNAME[e])?'이야':'야'}. 그게 모자라서 ${b} 거야.`};
// 장소 기운별 도착 장면: [효과음, 범이 말, 해설]
const ARRIVE={木:['사르르…','나뭇잎 냄새가 나!<br>느껴져?','나뭇잎이 사르르 흔들렸다.'],火:['화르르…','발밑이 따뜻해!<br>느껴져?','발밑이 따뜻하게 달아올랐다.'],土:['우웅…','땅이 단단해!<br>느껴져?','발밑이 묵직하게 받쳐 왔다.'],金:['쨍…','바람이 서늘해!<br>느껴져?','서늘하고 맑은 바람이 스쳤다.'],水:['찰랑…','물소리 들려?','물소리가 가까워졌다.']};
// 범이 풀이에서 옛이야기를 되풀이하는 문장은 뺌 (다섯 글자 이상 겹치고 오행 표시가 없는 문장)
const overlaps=(a,b)=>{a=a.replace(/\s/g,'');b=b.replace(/\s/g,'');for(let i=0;i+5<=a.length;i++)if(b.includes(a.slice(i,i+5)))return true;return false};
/* ---- 한 화 만들기 ---- */
let curP=null;const epNo=()=>(typeof gi!=='undefined'?gi:0)+1;
window.openToon=function(id,wo){after.hidden=true;
  const p=P[id];curP=p;window.__toonP=p;const r=state.result,m=me(),el=p.el,need=m.need,R=RULE[el]||{},kind=kindOf(p);
  // 고민을 안 골랐으면 'undefined' 대신 '이런저런 일', 기타를 고르고 비워 두면 큰 고민 이름으로
  const w0=(r.wishes||[])[0],w=curW=wo||w0,mine=w===w0,sub=mine&&w&&state.subs&&state.subs[w],tag=({현재:'지금의 불안',미래:'앞날의 불안'})[sub]||(sub&&sub!=='기타'?sub:w)||'이런저런 일';
  const hk=mine?((sub&&window.HKTALK&&HKTALK[p.id]&&HKTALK[p.id][sub])||hkFor(p,w)||''):((p.hk&&p.hk[w])||`${(WLINE[w]||{})[p.el]||''} 여기서는 ${WDO[w]||''}`);
  const fills=el===need, short=p.name.replace(/ \(.*\)/,'');
  const pl=short.startsWith(p.region)?short:p.region+' '+short;
  const [cn,cc]=COLOR[need]||['',''];const flow=FLOW[w]||{};
  const empty=(m.cnt&&m.cnt[need]===0)?'하나도 없어':'거의 없어';
  document.getElementById('toon-ep').textContent=short;
  root.style.setProperty('--elc',ELC[el]);
  const say0=sentences(p.say),say=say0.map(narr);
  const pil=['hour','day','month','year'].filter(k=>m.P[k]).map(k=>`<div>${({year:'해',month:'달',day:'날',hour:'시'})[k]}<i class="el-${SEL[m.P[k].stem]} ${k==='day'?'dm':''}" data-t="${m.P[k].stem}">${m.P[k].stem}</i><i class="el-${SEL[m.P[k].branch]}" data-t="${m.P[k].branch}">${m.P[k].branch}</i></div>`).join('');
  const mx=Math.max(1,...Object.values(m.cnt||{}));
  const bars=['木','火','土','金','水'].map(e=>{const n=(m.cnt||{})[e]||0;return `<div class="${n===0||e===need?'empty':''}" data-e="${e}" data-n="${n}" data-mx="${mx}"><span class="ill" style="--k:${(n/mx).toFixed(2)}">${ELSVG[e]}</span><b>${ELNAME[e]}</b><small>${n}</small></div>`}).join('');
  const yeok=m.sal.includes('역마');
  const H=[];
  H.push(ln(`<small>소원길 · ${esc(p.region||'')}</small><div class="br lt">${esc(p.title)}</div>`,'in'));
  /* 0. 1화에만: 고민 많은 나 → 윤 등장 (예전 결과 화면의 웹툰 1화 6컷을 여기로 옮김) */
  if(epNo()===1){
    H.push(sc(`${photo(meCut(w,sub))}${bb('나',MONO[tag]||MONO[w]||'요즘 왜 이렇게<br>마음이 무겁지…','right:6%;top:18%;--w:168px')}`));
    H.push(ln(`<div class="nr">한숨이 길어지던 저녁,<br>누군가 말을 걸어왔다.</div>`));
    H.push(sc(`${photo('yun')}${bb('윤','네 기운,<br>내가 읽어 줄까?','left:6%;top:14%;--w:140px')}`,'--gx:30%;--gy:55%'));
    H.push(ln(`<div class="nr">지관 도령 윤이 책을 펼쳤다.</div>`));
  }
  /* 0-1. 윤의 진단: 여덟 글자 → 비어 있는 기운 → 그래서 고민이 이랬을 거야 */
  H.push(ln(`<small>${esc(subj())} 태어난 해·달·날·시를 적은 여덟 글자</small><div class="pil">${pil}</div><div class="bars5">${bars}</div><div class="nr" style="margin-top:12px;font-size:14px">점선 칸이 비어 있는 <b style="color:#f2c98a">${ELNAME[need]}</b> 기운</div>`));
  H.push(sc(`${toonPic(`img/toon/yun_orb_${EKEY[need]}.jpg`)}${bb('윤',`${m.nature?`너는 <b>${esc(m.nature)}</b> 같은 사람이야. `:''}그런데 <b>${ELNAME[need]}</b> 기운이 ${empty}. ${mine&&needLine(w,need)||'그래서 요즘 힘이 쉽게 빠졌을 거야.'} ${fills?`<b>${ELNAME[need]}</b> 기운이 모인 곳에 가 보자.`:''}`,'left:5%;top:5%')}`,'--gx:50%;--gy:55%'));
  H.push(ln(`<div class="nr">그 말이 끝나자,<br>아기 호랑이 범이가 지도 위로 뛰어올랐다.</div>`));
  /* 1. 범이가 지도에서 찾음 */
  H.push(sc(`${photo('map')}${bb('범이',fills?`찾았다! ${ELNAME[need]} 기운이 모인 곳,<br><b>${esc(short)}</b>!`:`${esc(call())}! 찾았다,<br><b>${esc(short)}</b>!`,'right:6%;top:16%;--w:150px')}`));
  H.push(ln(`<div class="nr">${esc(you())}는 범이를 따라<br>${esc(pl)}에 들어섰다.</div>`));
  /* 2. 도착 */
  H.push(sc(`${placePic(p,'pan')||photo('place')}<div class="sfx" style="left:8%;top:22%">${(ARRIVE[el]||[])[0]||'스윽…'}</div>${bb('범이',(ARRIVE[el]||[])[1]||'공기가 달라.<br>조용하지?','left:7%;bottom:20%;--w:136px','d2')}`,'--gx:72%;--gy:45%'));
  H.push(ln(`<div class="nr">${(ARRIVE[el]||[])[2]||'공기가 조용히 가라앉았다.'}<br>이곳에는 오래된 이야기가 있다.</div>`));
  /* 3. 옛이야기 (밤 배경 그대로 등불빛 + 두루마리 카드) */
  const old=[ln(`<div class="br">${esc(short)}에<br>얽힌 이야기</div>`),
    sc(`${PLACE_B.has(p.id)?pic(`img/place/${p.id}b.jpg`,`img/place/${p.id}.jpg`,'50% 50%','inkimg'):placePic(p,'inkimg')||`<div class="pic ink">${scene(kind,el,{gx:200,gy:170,moonx:250})}</div>`}`)];
  if(say[0])old.push(ln(`<div class="nr dk">${esc(say[0])}</div>`));
  say.slice(1).forEach(s=>old.push(ln(`<div class="nr dk">${esc(s)}</div>`)));
  if(!say.length)old.push(ln(`<div class="nr dk">${esc(p.title)}</div>`));
  // 이야기 문장들은 두루마리 카드 하나에 모음 (제목·그림은 그대로)
  const isLine=h=>/class="nr dk"/.test(h)&&!/<small/.test(h),head=old.filter(h=>!isLine(h)),lines=old.filter(isLine);
  H.push(`<div class="old">${head.join('')}${lines.length?`<div class="scroll">${lines.join('')}</div>`:''}</div>`);
  /* 4. 그래서 너한테 맞는 이유 */
  H.push(ln(`<div class="br lt">${fills?'그래서,<br>너한테 맞는 거야':'그래도,<br>여기 온 이유'}</div>`));
  const why=esc(p.why||R.place||'이 땅');
  const link=fills?`이야기 속 <b>${why}</b>, 그게 바로 <b>${ELNAME[el]}</b> 기운이야. 너한테 비어 있던 그 기운이지.`
    :`이야기 속 <b>${why}</b>에는 <b>${ELNAME[el]}</b> 기운이 담겨 있어. 비어 있는 ${ELNAME[need]}${/[불흙물]$/.test(ELNAME[need]||'')?'은':'는'} 아니지만, 네가 조심할 ${ELNAME[m.avoid]||''} 기운도 아니고 <b>${esc(tag)}</b> 고민에 잘 맞아서 골랐어.`;
  H.push(sc(`${toonPic(`img/toon/yun_point.jpg`)}${bb('윤',link,'right:5%;top:5%')}`,'--gx:50%;--gy:60%'));
  /* 5. 고민 */
  const hs0=sentences(hk),hs=hs0.length>1?hs0.filter((x,i)=>i===hs0.length-1||/[(（][목화토금수][)）]|[木火土金水]/.test(x)||!overlaps(x,p.say+' '+(p.why||'')+' '+(p.title||''))):hs0;
  if(hs.length||yeok){const a=hs.slice(0,Math.ceil(hs.length/2)).join(' '),b=hs.slice(Math.ceil(hs.length/2)).join(' ');
    H.push(sc(`${toonPic(`img/toon/beomi_${WKEY[w]||'study'}.jpg`)}${hs.length?bb('범이',`<b>${esc(tag)}</b> 고민${mine?'이라고 했지?':'이라면?'} ${esc(a)}`,'left:5%;top:4%'):''}${b?bb('범이',esc(b),'right:5%;top:30%','d2'):''}`));
    if(yeok)H.push(ln(`<div class="nr">범이가 꼬리를 흔들었다. "그리고 넌 <b style="color:#f2c98a">역마</b>가 있어서 멀리 나서는 길이 잘 맞아!"</div>`))}
  /* 6. 기운 받기 */
  H.push(ln(`<div class="nr">${fills?`손바닥을 대 봐.<br>${ELNAME[el]} 기운을 주는 곳으로 들어갈 수 있어.`:'손바닥을 대 봐.<br>이 명당 안으로 들어갈 수 있어.'}</div>`));
  H.push(sc(`${photo('pray')}${bb('나','부디 이번엔…','right:6%;top:10%;--w:120px')}<div class="palm" id="toon-palm" onclick="toonPalm()"><svg viewBox="0 0 64 64" fill="none" stroke="#f2c98a" stroke-width="2.5" stroke-linecap="round"><path d="M20 36V16a3 3 0 0 1 6 0v14M26 14V10a3 3 0 0 1 6 0v18M32 12a3 3 0 0 1 6 0v18M38 16a3 3 0 0 1 6 0v22c0 10-6 18-15 18s-14-6-17-12l-4-8a3 3 0 0 1 5-3l5 7"/></svg><div class="orbs">${Array.from({length:10},(_,i)=>`<i style="left:${30+i*7}%;top:60%;--dx:${(i-5)*9}px;animation-delay:${i*.08}s"></i>`).join('')}</div></div>`,'--gx:40%;--gy:70%'));
  H.push(ln(`<div class="nr" id="toon-palm-msg" style="font-size:14px;color:#c9bfa6">손바닥을 누르면 기운을 주는 장소로 들어갈 수 있어요</div>`));
  /* 6-1. 기운 부스터 밥상: 빈 기운에 맞는 음식 + 이 명당 근처 가게 (명당_주변.js) */
  const OF=(window.OH_FOOD||{})[need],AR=(window.AROUND||{})[p.id]||{},BE=window.boostEat?window.boostEat(p,need):null;
  if(OF&&BE&&BE.e){
    const where=BE.dj?'대전 안에서라면':'이 근처라면';
    H.push(ln(`<div class="nr">범이가 배를 문질렀다.<br>"기운 받았으면 밥도 먹어야지!"</div>`));
    H.push(ln(`<div class="boost"><div class="bt">${ELNAME[need]} 기운 부스터 밥상</div><p>${esc(OF.say)}. <b>${esc(OF.taste)}</b>·<b>${esc(OF.color)}</b> 음식이 좋아.</p><p>${where} <b>${esc(BE.e.n)}</b>에서 <b>${esc(BE.e.m)}</b> 어때?${BE.other?`<br><span class="bo">${ELNAME[need]} 기운 음식은 아니어도 ${BE.e.k?'명당 바로 근처에서 사람들이 자주 찾는 집이야':'이 동네 대표 먹거리야'}.</span>`:''}</p></div>`));
  }
  /* 7. 가서 해 볼 것 */
  const steps=(flow.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('');
  H.push(ln(`<div class="br lt">${esc(you())}의 오늘 처방</div>`));
  H.push(`<div class="trx">
   <div class="row2"><b>채울 기운</b><span><span class="sw" style="background:${ELC[el]}"></span>${ELNAME[el]} 기운 · ${esc(R.mean||'')}</span></div>
   <div class="row2"><b>챙길 색</b><span><span class="sw" style="background:${cc}"></span>${esc(cn)} 소품 하나</span></div>
   ${steps?`<div class="row2"><b>가서 해 볼 것</b><ol>${steps}</ol></div>`:''}
   ${p.food?`<div class="row2"><b>근처에서 먹기</b><span>${esc(p.food)}</span></div>`:''}
   ${AR.shop?`<div class="row2"><b>주변 상권</b><span>${esc(AR.shop)}</span></div>`:''}
   ${(AR.spots||[]).length?`<div class="row2"><b>같이 가볼 곳</b><span>${AR.spots.map(s=>esc(typeof s==='string'?s:String(s&&s.n||''))).filter(Boolean).join(' · ')}</span></div>`:''}
   <div class="row2"><b>진짜 이야기</b><span>${esc(p.fs||p.fact||'')}</span></div>
   <div class="row2"><b>관람 주의</b><span style="color:#b9ad95">${esc(p.care||'보호수·종교시설은 관람 예절을 지켜 주세요.')}</span></div></div>`);
  /* 8. 마무리 */
  H.push(sc(`${photo('end','sq')}${bb('범이','오늘 기운,<br>충전 완료!','right:6%;top:12%;--w:130px')}`,'--gx:50%;--gy:55%'));
  H.push(`<div class="tend"><button class="go" onclick="toonNext()">다음 추천 장소 볼래</button><button onclick="toonInfo()">장소 정보 자세히 보기</button><button class="course-cta" onclick="closeToon();openCourse(${p.id})">🖌️ 이 근처 기운 코스 보기</button></div><div class="tshare"><button type="button" onclick="toonSave()">💾 만화 저장</button><button type="button" onclick="toonShare()">📤 공유하기</button></div><p class="tnote">전해지는 이야기와 사주 풀이는 재미와 참고를 위한 거예요.</p>`);
  if(!document.getElementById('boost-css')){const st=document.createElement('style');st.id='boost-css';st.textContent='#toon .boost{margin:0 auto;max-width:440px;padding:18px 20px;border-radius:14px;background:#1f1a14;border:1px solid #6b5636;color:#eadfc8;font-size:15px;line-height:1.7;text-align:left}#toon .boost .bt{font-weight:700;color:#f2c98a;margin-bottom:6px;font-size:16px}#toon .boost p{margin:6px 0}#toon .boost b{color:#f6dcae}#toon .boost .bo{color:#b9ad95;font-size:13px}';document.head.appendChild(st)}
  const strip=document.getElementById('toon-strip');strip.innerHTML=H.join('');
  root.classList.add('on');root.scrollTop=0;document.body.style.overflow='hidden';/* 만화를 연 버튼에 포커스가 남으면 스페이스바가 안 먹어서, 만화 자체로 포커스 옮김 */root.tabIndex=-1;try{root.focus({preventScroll:true})}catch(e){};try{fitBubbles(root)}catch(e){}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{root,threshold:.3});
  strip.querySelectorAll('.sc,.ln:not(.ov)').forEach(c=>io.observe(c));
};
window.toonWorry=function(id,w){openToon(id,w)};
window.toonPalm=function(){const pl=document.getElementById('toon-palm');if(!pl||pl.classList.contains('done'))return;pl.classList.add('done');
  const p=curP,need=state.result.need;try{logVisit(p)}catch(e){}
  const b=document.querySelector(`#toon-bars [data-e="${p.el}"]`);if(b){const n=+b.dataset.n+1,mx=Math.max(+b.dataset.mx,n);b.dataset.n=n;b.classList.add('filled');b.querySelector('.ill').style.setProperty('--k',(n/mx).toFixed(2));b.querySelector('small').textContent=n}
  document.getElementById('toon-palm-msg').innerHTML=p.el===need?`<b style="color:#f2c98a">${ELNAME[p.el]} 기운 +1</b> · 비어 있던 칸이 채워졌어요`:`<b style="color:#f2c98a">${ELNAME[p.el]} 기운 +1</b> · 오늘 기운을 받았어요`;
  if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}
  /* 샤라라: 버튼 둘레로 빛 고리 3겹 + 별빛이 돌며 퍼짐 → 끝나면 게임(면천 은행나무만) 또는 안내 팝업 */
  const sh=document.createElement('div');sh.className='shara';
  sh.innerHTML='<b></b><b></b><b></b>'+Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--r:${80+(i%3)*22}px;--s:${10+(i%4)*4}px;--d:${(i%6)*.07}s"></i>`).join('');
  pl.appendChild(sh);
  setTimeout(()=>window.enterVirtual(p),1600)};
/* 캐릭터로 들어가 보는 게임 맵이 있는 곳 (지금은 면천 은행나무 하나). 로컬 미리보기는 게임이 다른 포트(8765)에서 돎 */
/* 게임 맵이 있는 장소: 장소 id → 게임 주소의 ?map= 이름 (게임_데모/index.html 의 MAPS) */
const GAME_MAP={0:'bomunsan',1:'sikjangsan',2:'gyejoksan',3:'yuseong',4:'goegok',5:'taesil',6:'uam',7:'dongchun',8:'sinseon',9:'geumbyeong',10:'norubeol',11:'ppuri',12:'yongsaem',13:'biamsa',14:'hyangnamu',15:'imnansu',16:'unju',17:'jeonui',18:'boseoksa',19:'gwangdeoksa',20:'baeksong',21:'kkotji',22:'maae',23:'namyeongun',24:'gungnamji',25:'ginkgo',26:'gwanchoksa',27:'sudeoksa',28:'gongutap',29:'ganwolam',30:'okbyeonggye',31:'goemokjeong',32:'yongmun',33:'oseosan',34:'myeongjae',35:'maengssi',36:'onyang',37:'deoksan',38:'gaesamteo',39:'ganggyeong',40:'ssalbawi',41:'yeongguksa',42:'jeongipum',43:'dodam',44:'tangeumdae',45:'uirimji',46:'nongdari',47:'cheoldanggan',48:'bakdaljae',49:'ondal',50:'sainam',51:'hwayang',52:'jungangtap',53:'wollyubong',54:'chojeong',55:'suanbo',56:'waemok',57:'muchangpo',58:'yeonpung',59:'domi',60:'sangsodong',67:'hanbit',77:'isadong',66:'jangtaesan',70:'danjae',73:'hanbat',74:'dunsan',79:'daedong',69:'gyejok',80:'soje',68:'ssangcheong',71:'seongsim',61:'sutonggol',81:'busasaem',82:'miyeok',83:'adeulbau',84:'seokgyo',85:'mokcheok',87:'beongeori',88:'bubunamu'};  // 명당 61곳 모두 걷기 게임 맵 (게임 index.html 의 MAPS 키)
/* 맵이 아직 없는 곳(대전 추가 명당 등)은 가장 가까운 맵으로 들어가요. 그곳 맵이 생기면 GAME_MAP 에 넣으면 그 맵으로 바뀌어요 */
const nearMap=p=>{if(!p)return null;if(GAME_MAP[p.id])return GAME_MAP[p.id];if(p.lat==null||p.lon==null)return null;let b=null,bd=1e9;
  for(const id in GAME_MAP){const q=P[id];if(!q||q.lat==null)continue;const d=(q.lat-p.lat)**2+((q.lon-p.lon)*0.8)**2;if(d<bd){bd=d;b=id}}return b!=null?GAME_MAP[b]:null};
const gameNames=()=>Object.keys(GAME_MAP).map(id=>P[id]&&P[id].name.replace(/ \(.*\)/,'')).filter(Boolean).join('·')+'만';  // 열 때 계산(P는 index.html에서 만듦)
/* 게임 주소: 로컬 미리보기는 다른 포트(8765)에서 돎. 공개 사이트(아티팩트)는 같은 곳의 game/ 폴더.
   game/ 폴더가 없는 곳(예: GitHub 사이트)에서는 '공개 전' 안내 팝업이 뜸 */
const GAME_URL=location.hostname==='localhost'&&location.port==='8766'?'http://localhost:8765/':'game/index.html';
let gameOk=false;
/* 게임 파일이 있는지 확인: 성공했을 때만 기억해요. 실패(배포 중·인터넷 끊김)는 기억하지 않고 한 번 더 시도, 다음에 누를 때도 다시 확인 */
async function gameReady(){
  if(gameOk)return true;
  if(/^http:\/\/localhost/.test(GAME_URL))return gameOk=true;
  for(let k=0;k<2;k++){
    try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),6000);
      const r=await fetch(GAME_URL,{method:'HEAD',cache:'no-store',signal:c.signal});clearTimeout(tm);if(r.ok)return gameOk=true}catch(_){}
    await new Promise(r=>setTimeout(r,700))}
  return false}
/* 들어가는 중 안내: 누르자마자 화면 가운데에 "○○로 들어가는 중…" (게임 화면이 뜰 때까지) */
function gameLoading(on,name){let d=document.getElementById('game-loading');
  if(!on){if(d)d.remove();return}
  if(!d){d=document.createElement('div');d.id='game-loading';d.setAttribute('role','status');document.body.appendChild(d)}
  d.innerHTML=`<div class="gl-box"><i class="gl-spin" aria-hidden="true"></i><b>${esc(ro(name))} 들어가는 중…</b><small>잠깐만 기다려 줘범!</small></div>`;
  requestAnimationFrame(()=>d.classList.add('on'))}
/* 지도 장소 창의 '가상공간으로 입장해 기운 받기'(index.html enter)에서 부름: 맵 있으면 게임, 없으면 안내 팝업 */
window.enterVirtual=async function(p){if(!p)return;const map=nearMap(p),name=p.name.replace(/ \(.*\)/,'');
  if(!map){toonModal('아직 맵이 만들어지지 않았어요.',`지금은 ${gameNames()} 들어가 볼 수 있어요.`);return}
  if(document.getElementById('game-loading'))return;   // 이미 들어가는 중이면 두 번 누른 건 무시
  gameLoading(true,name);
  if(await gameReady()){goGame(p,map);return}
  gameLoading(false);toonModal('연결이 잠깐 불안정해요.','잠시 뒤 다시 눌러 주세요.')};
function goGame(p,map){saveForGame(p);const q=new URLSearchParams({map:map||'ginkgo', name:nm()||'', who:state.gender==='남'?'m':'f', el:p.el||''});
  setTimeout(()=>{location.href=GAME_URL+'?'+q.toString()},350)}
/* 게임에서 Backspace(뒤로)로 돌아오면 어둡게 한 화면을 다시 밝힘.
   브라우저가 페이지를 그대로 기억해 뒀으면(bfcache) 그대로 이어지고, 새로 불러왔으면 아래 restoreFromGame이 만화를 다시 엶 */
addEventListener('pageshow',e=>{document.body.style.opacity='';gameLoading(false);if(e.persisted)try{sessionStorage.removeItem(GAME_KEY)}catch(_){}});
/* 게임 가기 전: 보던 만화(장소·고민·사주 입력·결과)를 이 탭에만 잠깐 저장 */
const GAME_KEY='soweongil_back_from_game';
function saveForGame(p){try{
  const r=state.result,ids=a=>(a||[]).map(t=>({...t,p:t.p.id}));
  const hu=document.getElementById('hourUnknown'),ar=document.getElementById('area');
  sessionStorage.setItem(GAME_KEY,JSON.stringify({t:Date.now(),id:p.id,w:curW||null,gi:typeof gi!=='undefined'?gi:0,
    name:state.name||'',gender:state.gender||'',wishes:[...(state.wishes||[])],subs:state.subs||{},
    birth:birth.value,hour:hour.selectedIndex,hu:!!(hu&&hu.checked),area:ar?ar.value:'',
    result:{...r,top:ids(r.top),ranked:ids(r.ranked)}}))}catch(e){}}
/* 게임에서 뒤로 와서 페이지가 새로 열렸으면: 저장해 둔 걸 되살려 같은 만화의 손바닥 장면으로 */
function restoreFromGame(){let d;try{d=JSON.parse(sessionStorage.getItem(GAME_KEY)||'null');sessionStorage.removeItem(GAME_KEY)}catch(e){return}
  if(!d||Date.now()-d.t>6*3600e3)return;
  const nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{};
  if(nav.type&&nav.type!=='back_forward'&&!/\/game\//.test(document.referrer))return;   // 뒤로 가기·게임의 '나가기'로 온 게 아니면(새로 열기·새로고침) 그대로 처음 화면            // 뒤로 가기로 온 게 아니면(새로 열기·새로고침) 그대로 처음 화면
  try{
    state.name=d.name;state.gender=d.gender;state.wishes=new Set(d.wishes);state.subs=d.subs;
    if(d.birth)birth.value=d.birth;if(d.hour>=0)hour.selectedIndex=d.hour;
    const hu=document.getElementById('hourUnknown');if(hu)hu.checked=d.hu;const ar=document.getElementById('area');if(ar)ar.value=d.area||'';
    const back=a=>(a||[]).map(t=>({...t,p:P[t.p]})).filter(t=>t.p);
    state.result={...d.result,top:back(d.result.top),ranked:back(d.result.ranked)};
    try{storyR=StoryEngine.analyze(storyInp());storyS=StoryEngine.script(storyInp(),storyR)}catch(e){}
    try{gi=d.gi}catch(e){}
    try{renderResult();renderFilters();renderMap()}catch(e){}
    /* 표지·프롤로그는 건너뛰고(하단 메뉴가 다시 보이게), 상단 버튼도 결과가 있을 때 이름으로 */
    try{localStorage.setItem('mdm_seenPrologue','1');const it=document.getElementById('intro');if(it){it.classList.add('off');it.style.display='none'}}catch(e){}
    try{document.getElementById('sajuBtn').textContent='📖 사주 더보기'}catch(e){}
    openToon(d.id,d.w);
    const pl=document.getElementById('toon-palm');
    if(pl){pl.classList.add('done');const msg=document.getElementById('toon-palm-msg');
      if(msg)msg.innerHTML=`<b style="color:#f2c98a">${ELNAME[P[d.id].el]} 기운</b>을 받고 돌아왔어요`;
      setTimeout(()=>pl.scrollIntoView({block:'center'}),350)}
  }catch(e){console.warn('게임에서 돌아온 화면을 되살리지 못했어요',e)}}
if(document.readyState==='complete')setTimeout(restoreFromGame,0);else addEventListener('load',()=>setTimeout(restoreFromGame,0));
function toonModal(msg,sub){const m=document.createElement('div');m.className='tmodal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="box">${msg}${sub?`<small>${sub}</small>`:''}<br><button type="button">확인</button></div>`;
  const close=()=>{m.classList.remove('on');setTimeout(()=>m.remove(),300)};
  m.addEventListener('click',e=>{if(e.target===m||e.target.tagName==='BUTTON')close()});
  document.body.appendChild(m);requestAnimationFrame(()=>m.classList.add('on'));setTimeout(()=>m.querySelector('button').focus(),50)}
window.closeToon=function(back){root.classList.remove('on');showAfter();document.body.style.overflow='';if(back)try{document.getElementById('map').scrollIntoView({block:'start'})}catch(e){}};
window.skipToon=function(){const p=curP;closeToon();fromGuide=true;openPlace(p.id)};
window.toonInfo=window.skipToon;
window.toonNext=function(){closeToon();gi++;startGuideAt()};
/* 만화: 마우스 스크롤 말고도 방향키 ↓·↑ (PageDown·PageUp·스페이스)로 한 화면씩 내려 보고 올려 보기 */
addEventListener('keydown',e=>{if(!root.classList.contains('on')||e.metaKey||e.ctrlKey||e.altKey)return;
 const t=e.target||{},tag=t.tagName||'';if(/INPUT|SELECT|TEXTAREA/.test(tag)||t.isContentEditable)return;
 const d={ArrowDown:1,PageDown:1,' ':1,ArrowUp:-1,PageUp:-1}[e.key];if(!d)return;
 /* 스페이스: 만화 안에서 보이는 버튼에 포커스가 있을 때만 버튼 누르기로 두고, 그 밖(만화를 연 버튼 등)은 스크롤 */if(e.key===' '&&/BUTTON|A/.test(tag)&&root.contains(t)&&t.offsetParent)return;
 e.preventDefault();e.stopImmediatePropagation();
 root.scrollBy({top:d*Math.round(root.clientHeight*.7),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},true);
})();

/* 멘토링 피드백(12/15): 웹툰 저장·공유
   - 저장: 지금 만화의 장면 사진을 한 장의 세로 이미지(PNG)로 이어 붙여 내려받기 (말풍선 글자는 빠짐)
   - 공유: 휴대폰은 공유 창, 컴퓨터는 링크 복사 */
(function(){
  const toast=t=>{if(window.nbToast)nbToast(t);else alert(t)};
  const load=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
  window.toonSave=async function(){
    const p=window.__toonP;if(!p)return;const pics=[...document.querySelectorAll('#toon-strip .sc .pic')].slice(0,8);
    if(!pics.length){toast('저장할 장면이 없어요');return}
    toast('만화를 이미지로 만드는 중…');
    const W=900,pad=24,head=120,foot=70;const items=[];
    for(const pic of pics){const img=pic.querySelector('img.ph');if(!img)continue;const im=await load(img.currentSrc||img.src);if(!im)continue;
      const r=pic.getBoundingClientRect();const ar=r.width>0&&r.height>0?r.height/r.width:im.height/im.width;items.push({im,h:Math.round((W-pad*2)*ar),pos:(img.style.objectPosition||'50% 50%').split(' ')[0]})}
    if(!items.length){toast('저장하지 못했어요');return}
    const H=head+items.reduce((a,x)=>a+x.h+pad,0)+foot;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    g.fillStyle='#05070d';g.fillRect(0,0,W,H);g.fillStyle='#e0b272';g.font='700 40px "Gowun Batang", serif';g.textAlign='center';g.fillText('소원길 · '+p.name.replace(/ \(.*\)/,''),W/2,70);
    g.fillStyle='#b9ad95';g.font='22px sans-serif';g.fillText(`${p.region} · ${typeof ELNAME!=='undefined'&&ELNAME[p.el]?ELNAME[p.el]+' 기운':''}`,W/2,104);
    let y=head;for(const it of items){const bw=W-pad*2,bh=it.h,im=it.im;const sc=Math.max(bw/im.width,bh/im.height);const sw=bw/sc,sh=bh/sc;
      const px=parseFloat(it.pos)/100;const sx=Math.max(0,Math.min(im.width-sw,(im.width-sw)*(isNaN(px)?.5:px))),sy=(im.height-sh)/2;
      g.save();g.beginPath();g.roundRect?g.roundRect(pad,y,bw,bh,16):g.rect(pad,y,bw,bh);g.clip();g.drawImage(im,sx,sy,sw,sh,pad,y,bw,bh);g.restore();y+=bh+pad}
    g.fillStyle='#8f8470';g.font='20px sans-serif';g.fillText('내 사주에 맞는 충청 명당 · 소원길',W/2,H-30);
    c.toBlob(b=>{if(!b){toast('저장하지 못했어요');return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`소원길_${p.name.replace(/ \(.*\)/,'').replace(/[^\w가-힣]+/g,'_')}.png`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('만화를 저장했어요')},'image/png')};
  window.toonShare=function(){const p=window.__toonP;if(!p)return;const name=p.name.replace(/ \(.*\)/,'');
    const text=`소원길에서 내 사주에 맞는 명당 '${name}' 이야기를 만화로 봤어요.`;const url=location.href.split('#')[0];
    if(navigator.share){navigator.share({title:'소원길 · '+name,text,url}).catch(()=>{});return}
    try{navigator.clipboard.writeText(text+'\n'+url).then(()=>toast('링크를 복사했어요'),()=>toast('복사하지 못했어요'))}catch(e){toast('복사하지 못했어요')}};
})();
