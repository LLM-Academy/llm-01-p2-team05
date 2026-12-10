/* 명당 만화: '들어가 볼래' 뒤에 나오는 세로 스크롤 웹툰 한 화.
   내 사주(일간 별명·여덟 글자·빈 기운)와 고른 고민에 맞춰 대사가 바뀐다.
   그림은 장소 종류별 SVG 풍경 + 윤·홍아 누끼 초상, 글자는 전부 HTML로 얹는다 (청월당 방식).
   필요한 전역: P, state, storyS, storyR, RULE, FLOW, COLOR, ELNAME, hkFor, logVisit, openPlace, go, startGuideAt, gi */
(function(){
const css=`
@import url('https://fonts.googleapis.com/css2?family=Nanum+Brush+Script&family=Nanum+Pen+Script&display=swap');
#toon{position:fixed;inset:0;z-index:200;display:none;background:#0b1020;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#toon.on{display:block}
#toon .tbar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;background:linear-gradient(#0b1020 70%,rgba(11,16,32,0))}
#toon .tbar button{min-height:40px;padding:6px 14px;border-radius:99px;border:1px solid rgba(224,178,114,.55);background:rgba(10,14,24,.85);color:#e8d9b8;font-size:14px;cursor:pointer}
#toon .tbar .ep{font-family:"Gowun Batang",serif;color:#e0b272;font-size:14px;text-align:center;flex:1}
#toon .strip{width:min(448px,100%);margin:0 auto;padding:0 0 40px}
.tc{position:relative;margin:0 12px 22px;border:3px solid #1d140c;border-radius:4px;overflow:hidden;background:#f4ead2;box-shadow:0 8px 22px rgba(0,0,0,.45);opacity:0;transform:translateY(24px);transition:opacity .6s ease,transform .6s ease}
.tc.in{opacity:1;transform:none}
.tc .bg{position:relative;width:100%;aspect-ratio:4/3;overflow:hidden}
.tc .bg.tall{aspect-ratio:3/4}.tc .bg.wide{aspect-ratio:16/9}
.tc .bg svg,.tc .bg img.ph{position:absolute;inset:0;width:100%;height:100%;display:block}
.tc .bg img.ph{object-fit:cover}
.tc .credit{position:absolute;right:6px;bottom:5px;z-index:6;max-width:80%;font-size:10px;line-height:1.3;color:#f4ead2;background:rgba(0,0,0,.55);padding:2px 6px;border-radius:4px;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tc.in .bg.kb svg,.tc.in .bg.kb img.ph{animation:t_kb 14s ease-out forwards}
@keyframes t_kb{from{transform:scale(1.02)}to{transform:scale(1.14) translate(-2%,-2%)}}
.tc .sepia svg,.tc .sepia img.ph{filter:sepia(.75) saturate(.8) brightness(.95)}
.tc .who{position:absolute;bottom:0;height:78%;max-height:300px;z-index:2;filter:drop-shadow(0 4px 10px rgba(0,0,0,.45))}
.tc .who.L{left:-4%}.tc .who.R{right:-4%;transform:scaleX(-1)}
.tc .who.hong{height:58%}
.tc.in .who{animation:t_breathe 3.2s ease-in-out infinite}
.tc.in .who.R{animation:t_breatheR 3.2s ease-in-out infinite}
@keyframes t_breathe{50%{transform:translateY(-3px) scale(1.01)}}
@keyframes t_breatheR{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateY(-3px) scale(1.01)}}
.bub{position:absolute;z-index:3;max-width:64%;background:#fffdf6;color:#2b2015;border:2.5px solid #1d140c;border-radius:22px;padding:10px 14px;font-family:"Gowun Batang",serif;font-weight:700;font-size:15px;line-height:1.55;box-shadow:2px 3px 0 #1d140c;opacity:0;transform:scale(.85);transform-origin:bottom left;transition:.35s cubic-bezier(.3,1.5,.6,1)}
.tc.in .bub{opacity:1;transform:none}
.tc.in .bub.d2{transition-delay:.7s}.tc.in .bub.d3{transition-delay:1.4s}
.bub b{color:#8a3d12}
.bubs{position:absolute;top:12px;z-index:3;width:62%;display:flex;flex-direction:column;gap:18px}
.bubs .bub{position:relative;max-width:100%}
.wbar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:12px;align-items:center}
.wbar span{width:100%;text-align:center;font-size:12px;color:#c9bfa6;letter-spacing:.08em}
.wbar button{min-height:34px;padding:4px 12px;border-radius:99px;border:1px solid rgba(224,178,114,.5);background:rgba(10,14,24,.55);color:#e8d9b8;font-size:13.5px;cursor:pointer}
.wbar button.on{background:#e0b272;color:#1d140c;border-color:#e0b272;font-weight:700}
.tend .wbar{margin:0 0 16px}
.bub .nm{display:block;font-size:11.5px;color:#8a6a3a;margin-bottom:2px;letter-spacing:.1em}
.bub::after{content:"";position:absolute;bottom:-13px;width:18px;height:14px;background:#fffdf6;border-right:2.5px solid #1d140c;border-bottom:2.5px solid #1d140c;transform:skewX(-35deg) rotate(8deg)}
.bub.tl::after{left:26px}.bub.tr::after{right:26px;transform:skewX(35deg) rotate(-8deg);border-right:0;border-left:2.5px solid #1d140c}
.bub.think{border-style:dashed;border-radius:40px}
.tcap{position:absolute;z-index:3;left:10px;right:10px;background:rgba(18,14,10,.86);color:#f3e7c9;border-left:4px solid #e0b272;padding:9px 12px;font-family:"Gowun Batang",serif;font-size:14.5px;line-height:1.6;opacity:0;transition:opacity .8s .2s}
.tc.in .tcap{opacity:1}
.tcap.top{top:10px}.tcap.bot{bottom:10px}
.sfx{position:absolute;z-index:4;font-family:"Nanum Brush Script",cursive;font-size:44px;line-height:1;color:#fff4d6;-webkit-text-stroke:2px #1d140c;paint-order:stroke fill;transform:rotate(-8deg) scale(.4);opacity:0;transition:.4s cubic-bezier(.3,1.8,.6,1) .3s}
.tc.in .sfx{opacity:1;transform:rotate(-8deg)}
.ttl{padding:26px 18px 22px;text-align:center;background:radial-gradient(ellipse at 50% 0%,#2a2f52,#121830);color:#f3e7c9}
.ttl small{display:block;color:#e0b272;letter-spacing:.3em;font-size:12px;margin-bottom:6px}
.ttl h2{margin:0;font-family:"Nanum Myeongjo",serif;font-size:26px;line-height:1.3}
.ttl p{margin:8px 0 0;color:#c9bfa6;font-size:14px}
.card8{padding:16px 14px 14px;background:#f4ead2;font-family:"Gowun Batang",serif;color:#2b2015}
.card8 .lab{font-size:12px;color:#8a6a3a;letter-spacing:.15em;margin-bottom:8px;text-align:center}
.pil{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:300px;margin:0 auto}
.pil div{text-align:center;font-size:11px;color:#8a6a3a}
.pil i{display:block;font-style:normal;font-family:"Nanum Myeongjo",serif;font-size:24px;font-weight:800;line-height:1.35;border-radius:6px;margin:2px 0;color:#fff}
.el-木{background:#4f9a5a}.el-火{background:#c8553f}.el-土{background:#b8923f}.el-金{background:#8d969c}.el-水{background:#24364f}
.pil i.dm{box-shadow:0 0 0 3px #e0b272,0 0 14px #e0b272}
.bars5{display:flex;justify-content:center;gap:10px;margin-top:14px;align-items:flex-end;height:86px}
.bars5 div{width:40px;text-align:center;font-size:12px}
.bars5 span{display:block;margin:0 auto 4px;width:24px;border-radius:4px 4px 0 0;transition:height 1.2s ease}
.bars5 .empty span{height:6px!important;background:repeating-linear-gradient(45deg,#c9b98f 0 4px,transparent 4px 8px)!important;outline:2px dashed #b07a2a;animation:t_blink 1s infinite alternate}
.bars5 .filled span{animation:none;outline:0}
@keyframes t_blink{to{opacity:.35}}
.touch{padding:18px 16px 20px;text-align:center;background:radial-gradient(ellipse at 50% 60%,#2b2a1c,#101420);color:#f3e7c9}
.touch p{margin:0 0 12px;font-family:"Gowun Batang",serif;font-size:16px}
.palm{width:132px;height:132px;border-radius:50%;margin:0 auto;border:2px dashed #e0b272;background:radial-gradient(circle,rgba(224,178,114,.25),transparent 70%);display:flex;align-items:center;justify-content:center;cursor:pointer;color:#e0b272;font-size:15px;font-family:"Gowun Batang",serif;position:relative;animation:t_pulse 1.6s infinite}
.palm svg{width:64px;height:64px}
@keyframes t_pulse{50%{box-shadow:0 0 0 12px rgba(224,178,114,.12)}}
.palm.done{animation:none;border-style:solid;background:radial-gradient(circle,var(--elc) 0%,transparent 72%)}
.orbs{position:absolute;inset:0;pointer-events:none}
.orbs i{position:absolute;width:10px;height:10px;border-radius:50%;background:var(--elc);box-shadow:0 0 12px var(--elc);opacity:0}
.palm.done .orbs i{animation:t_rise 1.6s ease-out forwards}
@keyframes t_rise{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),-120px)}}
.trx{padding:16px;background:#f4ead2;font-family:"Gowun Batang",serif;color:#2b2015}
.trx h3{margin:0 0 10px;font-family:"Nanum Myeongjo",serif;font-size:19px}
.trx .row2{display:flex;gap:10px;align-items:center;margin:8px 0;font-size:14.5px;line-height:1.55}
.trx .row2 b{flex:none;width:72px;color:#8a6a3a;font-size:12.5px}
.trx ol{margin:4px 0 0;padding-left:20px;font-size:14.5px;line-height:1.7}
.trx .sw{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-3px;margin-right:6px;border:1px solid #0003}
.tend{display:grid;gap:8px;margin:6px 12px 0}
.tend button{min-height:48px;border-radius:99px;font-weight:700;font-size:15px;cursor:pointer;border:1px solid #e0b272;background:transparent;color:#e0b272}
.tend button.go{background:#e0b272;color:#1b1408}
.tnote{margin:14px 16px 0;color:#8f8a7c;font-size:12px;text-align:center}
@media (prefers-reduced-motion:reduce){.tc,.bub,.sfx,.tcap{transition:none!important}.tc.in .who,.tc.in .bg.kb svg,.palm{animation:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('div');root.id='toon';root.innerHTML='<div class="tbar"><button onclick="closeToon(true)">← 지도로</button><div class="ep" id="toon-ep"></div><button onclick="skipToon()">이야기 건너뛰기</button></div><div class="strip" id="toon-strip"></div>';
document.body.appendChild(root);

/* ---- 이름·조사 ---- */
const bat=n=>{const c=n.charCodeAt(n.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0};
const first=n=>n.length>=3?n.slice(-2):n;
const nm=()=>first((state.name||'').trim());
const call=()=>nm()?nm()+(bat(nm())?'아':'야'):'친구야';           // 지수야 / 길동아
const subj=()=>nm()?nm()+(bat(nm())?'이가':'가'):'네가';
const you=()=>nm()?nm()+(bat(nm())?'이':''):'너';                    // 길동이 / 지수
const eul=w=>w+(bat(w)?'을':'를'),eun=w=>w+(bat(w)?'은':'는'),i_=w=>w+(bat(w)?'이':'가'),ro=w=>{const c=w.charCodeAt(w.length-1);const b=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0;return w+(b===0||b===8?'로':'으로')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sentences=t=>String(t).split(/(?<=[.!?])\s+/).filter(Boolean);

/* ---- 사주에서 쓸 값 ---- */
const SEL={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水','寅':'木','卯':'木','巳':'火','午':'火','辰':'土','戌':'土','丑':'土','未':'土','申':'金','酉':'金','亥':'水','子':'水'};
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
  if(opt.photo)return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${id}r"><stop offset="0" stop-color="${ELC[el]}" stop-opacity=".55"/><stop offset="1" stop-color="${ELC[el]}" stop-opacity="0"/></radialGradient></defs>${opt.me||opt.orbs?glow:''}${fig}${orbs}</svg>`;
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset=".75" stop-color="${s1}"/></linearGradient><radialGradient id="${id}r"><stop offset="0" stop-color="${ELC[el]}" stop-opacity=".8"/><stop offset="1" stop-color="${ELC[el]}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#${id}s)"/>${stars}<circle cx="${opt.moonx||330}" cy="52" r="20" fill="#f6ecd0" opacity=".9"/>${hills}${glow}${fg}${fig}${orbs}</svg>`}

/* ---- 장소 사진 (js/장소_사진.js 의 PLACE_PHOTOS). 없으면 그린 풍경 ---- */
const photo=p=>(window.PLACE_PHOTOS||{})[p.id];
const bgArt=(p,kind,el,opt)=>{const ph=photo(p);return ph?`<img class="ph" src="${esc(ph.f)}" alt="${esc(p.name)} 사진" loading="lazy">${scene(kind,el,{...opt,photo:1})}`:scene(kind,el,opt)};
const credit=p=>{const ph=photo(p);return ph?`<a class="credit" href="${esc(ph.src)}" target="_blank" rel="noopener">원본 사진 ${esc(ph.by)} · ${esc(ph.lic)} · 그림 효과</a>`:''};
/* ---- 컷 조립 도우미 ---- */
const FACES={yun:['smile','think','firm','wow','worry','base'],hong:['excited','wink','proud','wow','smile','base','curious','cry']};
const img=(who,face,side)=>`<img class="who ${who==='윤'?'yun':'hong'} ${side}" src="img/${who==='윤'?'yun':'hong'}_${face}.png" alt="${who}" onerror="this.src='img/${who==='윤'?'yun':'hong'}_base.png'">`;
const bub=(who,t,pos,d)=>`<div class="bub ${pos.tail||'tl'} ${d||''}" style="${pos.css}"><span class="nm">${who}</span>${t}</div>`;
const cut=(inner,cls)=>`<section class="tc ${cls||''}">${inner}</section>`;

/* ---- 말풍선이 길면 나눈다: 한 풍선 46자 안팎, 한 컷에 풍선 2개까지, 넘치면 컷을 늘림 ---- */
const vlen=t=>t.replace(/<[^>]+>/g,'').length;
function chunkHTML(h,max){max=max||46;const out=[];let cur='';
  const parts=[];h.split(/(?<=[.!?~…](?:<\/b>)?)\s+/).forEach(x=>{if(vlen(x)>max*1.25){const i=x.indexOf(', ',Math.floor(x.length/2)-8);if(i>0){parts.push(x.slice(0,i+1));parts.push(x.slice(i+2));return}}parts.push(x)});
  for(const x of parts){if(cur&&vlen(cur+' '+x)>max){out.push(cur);cur=x}else cur=cur?cur+' '+x:x}
  if(cur)out.push(cur);return out}
function talk(bgHTML,lines,side,extra){
  const fl=[];lines.forEach(l=>chunkHTML(l.t).forEach(t=>fl.push({...l,t})));
  const out=[],L=side==='L',x=L?'right:10px':'left:10px',tail=L?'tl':'tr';
  for(let i=0;i<fl.length;i+=2){const a=fl[i],b=fl[i+1];
    let bg=i?bgHTML.replace(' kb',''):bgHTML;if(b)bg=bg.replace('bg wide','bg');
    out.push(cut(`${bg}${i?'':(extra||'')}${img(a.who,a.face,side)}<div class="bubs" style="${x}">${bub(a.who,a.t,{css:'',tail})}${b?bub(b.who,b.t,{css:'',tail},'d3'):''}</div>`))}
  return out}
const WORRIES=['금전','불안','건강','관계','직장','학업','애정'];
const WLINE={금전:{木:'나무는 조금씩 자라는 기운이라, 돈도 한 번에 말고 꾸준히 불리는 데 힘을 줘.',火:'불은 드러내는 기운이라, 내 실력을 알려서 수입을 늘리는 데 힘이 돼.',土:'흙은 쌓고 모으는 기운이라, 새는 돈을 막고 모으는 데 딱이야.',金:'쇠는 정리하고 결단하는 기운이라, 필요 없는 지출을 싹둑 자르게 해 줘.',水:'물은 흐르는 기운이라, 막힌 돈길을 다시 돌게 해 준다고 봐.'},
 불안:{木:'나무는 뿌리 내리고 곧게 뻗는 기운이라, 흔들리는 마음을 바로 세워 줘.',火:'불은 따뜻하게 밝히는 기운이라, 무거운 마음을 데워 줘.',土:'흙은 받쳐 주는 기운이라, 붕 뜬 마음을 땅에 내려앉혀 줘.',金:'쇠는 단단하게 맺는 기운이라, 흩어진 생각을 하나로 묶어 줘.',水:'물은 고요히 가라앉히는 기운이라, 들끓는 걱정을 차분하게 식혀 줘.'},
 건강:{木:'나무는 새로 자라는 기운이라, 지친 몸에 회복하는 힘을 줘.',火:'불은 몸을 데우는 기운이라, 차가운 몸에 활력을 올려 줘.',土:'흙은 중심을 잡는 기운이라, 무너진 생활 리듬을 바로잡아 줘.',金:'쇠는 맑게 거르는 기운이라, 숨을 깊게 쉬고 몸을 가볍게 해 줘.',水:'물은 쉬게 하는 기운이라, 모자란 잠과 휴식을 채워 줘.'},
 관계:{木:'나무는 가지를 뻗어 잇는 기운이라, 먼저 다가가는 용기를 줘.',火:'불은 마음을 드러내는 기운이라, 서운했던 말도 따뜻하게 꺼내게 해 줘.',土:'흙은 품어 주는 기운이라, 사람들 사이에 든든한 자리를 만들어 줘.',金:'쇠는 선을 긋는 기운이라, 지칠 땐 거절도 할 수 있게 해 줘.',水:'물은 스며드는 기운이라, 상대 마음을 부드럽게 알아차리게 해 줘.'},
 직장:{木:'나무는 위로 뻗는 기운이라, 새 일에 도전하고 자라는 힘을 줘.',火:'불은 빛나는 기운이라, 내가 한 일을 사람들 앞에 보여 주게 해 줘.',土:'흙은 버티는 기운이라, 흔들리는 자리를 지키는 뚝심을 줘.',金:'쇠는 결단하는 기운이라, 미뤄 둔 선택을 깔끔하게 내리게 해 줘.',水:'물은 길을 찾는 기운이라, 막힌 일 사이로 새 방법을 찾게 해 줘.'},
 학업:{木:'나무는 배우고 자라는 기운이라, 공부가 쑥쑥 들어오게 해 줘.',火:'불은 밝히는 기운이라, 흐릿하던 개념이 확 이해되게 해 줘.',土:'흙은 쌓는 기운이라, 매일 조금씩 쌓는 끈기를 줘.',金:'쇠는 다듬는 기운이라, 실수를 줄이고 답을 정확하게 해 줘.',水:'물은 지혜의 기운이라, 집중력과 기억력을 깊게 해 줘.'},
 애정:{木:'나무는 새싹 같은 기운이라, 새로운 인연이 싹트게 해 줘.',火:'불은 설렘의 기운이라, 식은 마음에 다시 불을 붙여 줘.',土:'흙은 믿음의 기운이라, 오래가는 단단한 사랑을 만들어 줘.',金:'쇠는 약속의 기운이라, 애매한 관계를 분명하게 맺어 줘.',水:'물은 감성의 기운이라, 마음을 솔직하게 주고받게 해 줘.'}};
const WDO={금전:'올해 모으고 싶은 금액 하나만 정하고 와.',불안:'걱정 하나를 마음속으로 여기 내려놓고 와.',건강:'천천히 걸으면서 깊은 숨 열 번 쉬고 와.',관계:'떠오르는 사람한테 안부 문자 하나 보내 봐.',직장:'이번 주에 꼭 끝낼 일 하나만 정하고 와.',학업:'오늘 외울 것 하나를 여기서 소리 내어 읽어 봐.',애정:'고마운 사람 얼굴을 떠올리고 이름을 불러 봐.'};
function worryTalk(p,w,useSub){const sub=useSub&&state.subs&&state.subs[w];
  const own=(sub&&window.HKTALK&&HKTALK[p.id]&&HKTALK[p.id][sub])||(useSub?hkFor(p,w):(p.hk&&p.hk[w]))||'';
  return own||`${(WLINE[w]||{})[p.el]||''} 여기서는 ${WDO[w]||''}`}
const worryBar=(w,id)=>`<div class="wbar"><span>고민 바꿔 보기</span>${WORRIES.map(x=>`<button class="${x===w?'on':''}" onclick="toonWorry(${id},'${x}')">${x}</button>`).join('')}</div>`;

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
/* 고민을 바꾸면 사주는 그대로, 그 고민으로 추천 3곳을 새로 뽑고 1순위 만화부터 연다 (긴 사주 풀이 의식은 건너뜀) */
window.toonRewish=function(w){if(!state.result)return;
  state.wishes=new Set([w]);state.subs={};
  const sr=window.startRitual;window.startRitual=function(){};
  try{submitSaju()}finally{window.startRitual=sr}
  try{storyR=StoryEngine.analyze(storyInp());storyS=StoryEngine.script(storyInp(),storyR)}catch(e){}
  try{gi=0}catch(e){}
  openToon(state.result.top[0].p.id,null,'list')};

/* ---- 한 화 만들기 ---- */
let curP=null,curSrc='guide',plainPlace=false;
const topIds=()=>((state.result&&state.result.top)||[]).map(t=>t.p.id);
const epNo=()=>{const k=curP?topIds().indexOf(curP.id):-1;return k>=0?k+1:(typeof gi!=='undefined'?gi:0)+1};
window.openToon=function(id,wo,src){if(!wo)curSrc=src||'guide';after.hidden=true;
  const p=P[id];curP=p;const r=state.result,m=me(),el=p.el,need=m.need,R=RULE[el]||{},kind=kindOf(p);
  const w0=r.wishes[0],w=curW=wo||w0,useSub=w===w0,sub=useSub&&state.subs&&state.subs[w],tag=sub||w,hk=worryTalk(p,w,useSub);
  const fills=el===need, short=p.name.replace(/ \(.*\)/,'');
  const pl=short.startsWith(p.region)?short:p.region+' '+short;
  const [cn,cc]=COLOR[need]||['',''];const flow=FLOW[w]||{};
  const empty=(m.cnt&&m.cnt[need]===0)?'텅 비어':'거의 비어';
  document.getElementById('toon-ep').textContent=`${epNo()}화 · ${short}`;
  root.style.setProperty('--elc',ELC[el]);
  const sayC=chunkHTML(esc(p.say),70);
  const pil=['hour','day','month','year'].filter(k=>m.P[k]).map(k=>`<div>${({year:'해',month:'달',day:'날',hour:'시'})[k]}<i class="el-${SEL[m.P[k].stem]} ${k==='day'?'dm':''}">${m.P[k].stem}</i><i class="el-${SEL[m.P[k].branch]}">${m.P[k].branch}</i></div>`).join('');
  const mx=Math.max(1,...Object.values(m.cnt||{}));
  const bars=['木','火','土','金','水'].map(e=>`<div class="${e===need?'empty':''}" data-e="${e}"><span style="height:${8+((m.cnt||{})[e]||0)/mx*60}px;background:${ELC[e]}"></span>${ELNAME[e]} <small>${(m.cnt||{})[e]||0}</small></div>`).join('');
  const yeok=m.sal.includes('역마');
  const H=[];
  // 0. 표지
  H.push(cut(`<div class="ttl"><small>소원길 · ${epNo()}화</small><h2>${esc(p.title)}</h2><p>${esc(you())}의 ${ELNAME[need]} 기운을 찾아, ${esc(pl)}</p></div><div class="bg wide kb">${bgArt(p,kind,el,{gy:210})}${credit(p)}</div>`,'in'));
  // 1. 도착
  H.push(cut(`<div class="bg kb">${bgArt(p,kind,el,{me:1,mx:96,my:262,gx:240})}</div><div class="tcap top">${esc(you())}는 홍아를 따라 ${esc(pl)}에 들어섰다. 발밑이 ${fills?'따뜻하게 울렸다':'조용히 가라앉았다'}.</div><div class="sfx" style="right:16px;top:64px">${fills?'우웅…':'스윽…'}</div>${img('홍아','excited','R')}${bub('홍아',`${esc(call())}! 도착했어! 여기가 <b>${esc(short)}</b>${bat(short)?'이야':'야'}.`,{css:'left:12px;bottom:18%',tail:'tr'},'d2')}`));
  // 2. 전해지는 이야기 (옛날 컷, 세피아)
  H.push(cut(`<div class="bg tall sepia">${bgArt(p,kind,el,{gx:200,gy:170,moonx:70})}</div><div class="tcap top">이곳에 얽힌 이야기</div><div class="tcap bot">${sayC[0]||esc(p.title)}</div>`));
  if(sayC.length>1)H.push(...talk(`<div class="bg wide">${scene(kind,el,{orbs:1})}</div>`,sayC.slice(1).map(t=>({who:'윤',face:'think',t})),'L'));
  // 3. 내 사주 데이터 카드
  H.push(cut(`<div class="card8"><div class="lab">${esc(subj())} 태어난 순간의 하늘</div><div class="pil">${pil}</div><div style="margin-top:14px">${ohengChart(m.cnt,need,'toon-bars')}</div></div>`));
  H.push(...talk(`<div class="bg wide">${scene(kind,el,{gx:120})}</div>`,[{who:'윤',face:'firm',t:`${m.nature?`${esc(call())}, 너는 <b>${esc(m.nature)}</b>야. `:''}그런데 <b>${ELNAME[need]}</b> 기운이 ${empty} 있었지. 그래서 기운이 새고 있던 거야.`}],'L'));
  // 4. 이 땅과 내 사주를 잇기
  const link=fills?`이 땅은 <b>${esc(p.why||R.place||'')}</b>, ${ELNAME[el]} 기운이 모인 자리야. 네가 비어 있던 바로 그 기운이지.`
    :`이 땅은 <b>${ELNAME[el]}</b> 기운 터라, 네게 비어 있는 ${ELNAME[need]} 기운은 아니야. 그래도 네가 조심할 ${ELNAME[m.avoid]||''} 기운이 아니고, ${esc(tag)} 고민에 잘 맞아서 골랐어.`;
  H.push(...talk(`<div class="bg kb">${bgArt(p,kind,el,{me:1,mx:200,my:258,gx:200,gy:230,orbs:1})}</div>`,[{who:'윤',face:'smile',t:link}],'R',`<div class="sfx" style="right:14px;top:50%">${fills?'번쩍!':'두근'}</div>`));
  // 5. 고민 컷
  H.push(`<div id="toon-worry"></div>`);
  if(hk){const hs=chunkHTML(esc(hk));
    H.push(...talk(`<div class="bg wide">${scene(kind,el,{moonx:60})}</div>`,[{who:'홍아',face:'proud',t:`<b>${esc(tag)}</b> 고민${useSub?'이라고 했지?':'이라면?'} ${hs[0]}`},...hs.slice(1).map(t=>({who:'윤',face:'smile',t}))],'L'))}
  if(yeok)H.push(cut(`<div class="bg wide">${scene('mountain',el,{})}</div>${img('홍아','wink','R')}${bub('홍아',`그리고 ${esc(you())}한테는 <b>역마</b>가 있어서, 이렇게 멀리 나서는 길이 잘 맞아!`,{css:'left:10px;top:14px',tail:'tr'})}`));
  // 6. 손바닥 터치 (기운 받기)
  H.push(cut(`<div class="touch"><p>${fills?`땅에 손바닥을 대 봐. ${ELNAME[el]} 기운이 올라올 거야.`:`땅에 손바닥을 대고 숨을 고르자.`}</p><div class="palm" id="toon-palm" onclick="toonPalm()"><svg viewBox="0 0 64 64" fill="none" stroke="#e0b272" stroke-width="2.5" stroke-linecap="round"><path d="M20 36V16a3 3 0 0 1 6 0v14M26 14V10a3 3 0 0 1 6 0v18M32 12a3 3 0 0 1 6 0v18M38 16a3 3 0 0 1 6 0v22c0 10-6 18-15 18s-14-6-17-12l-4-8a3 3 0 0 1 5-3l5 7"/></svg><div class="orbs">${Array.from({length:10},(_,i)=>`<i style="left:${30+i*7}%;top:60%;--dx:${(i-5)*9}px;animation-delay:${i*.08}s"></i>`).join('')}</div></div><p id="toon-palm-msg" style="margin:12px 0 0;font-size:14px;color:#c9bfa6">누르면 기운을 받아요</p></div>`));
  // 7. 처방
  const steps=(flow.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('');
  H.push(cut(`<div class="trx"><h3>${esc(you())}의 오늘 처방 · ${esc(short)}</h3>
   <div class="row2"><b>채운 기운</b><span><span class="sw" style="background:${ELC[el]}"></span>${ELNAME[el]} 기운 · ${esc(R.mean||'')}</span></div>
   <div class="row2"><b>챙길 색</b><span><span class="sw" style="background:${cc}"></span>${esc(cn)} 소품 하나</span></div>
   ${steps?`<div class="row2" style="align-items:flex-start"><b>가서 해 볼 것</b><ol>${steps}</ol></div>`:''}
   ${p.food?`<div class="row2"><b>근처에서 먹기</b><span>${esc(p.food)}</span></div>`:''}
   <div class="row2" style="align-items:flex-start"><b>진짜 이야기</b><span>${esc(p.fs||p.fact||'')}</span></div>
   <div class="row2"><b>관람 주의</b><span style="color:#6b5a45">${esc(p.care||'보호수·종교시설은 관람 예절을 지켜 주세요.')}</span></div>
   ${photo(p)?`<div class="row2"><b>사진 출처</b><span style="font-size:12.5px;color:#6b5a45"><a href="${esc(photo(p).src)}" target="_blank" rel="noopener" style="color:inherit">${esc(photo(p).by)}</a> · ${esc(photo(p).lic)} · 위키미디어 공용 (그림 효과를 입혀 변형)</span></div>`:''}</div>`));
  H.push(`<div class="tend"><button class="go" onclick="toonNext()">다음 소원길 볼래</button><button onclick="toonInfo()">장소 정보 자세히 보기</button></div><p class="tnote">전해지는 이야기와 사주 풀이는 재미와 참고를 위한 거예요.</p>`);
  const strip=document.getElementById('toon-strip');strip.innerHTML=H.join('');
  root.classList.add('on');root.scrollTop=0;document.body.style.overflow='hidden';
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{root,threshold:.25});
  strip.querySelectorAll('.tc').forEach(c=>io.observe(c));
};
window.toonWorry=function(id,w){openToon(id,w);const t=document.getElementById('toon-worry');if(t)setTimeout(()=>{root.scrollTop=t.offsetTop-60;t.nextElementSibling&&t.nextElementSibling.classList.add('in')},30)};
window.toonPalm=function(){const pl=document.getElementById('toon-palm');if(!pl||pl.classList.contains('done'))return;pl.classList.add('done');
  const p=curP,need=state.result.need;try{logVisit(p)}catch(e){}
  ohengAdd('toon-bars',p.el);
  document.getElementById('toon-palm-msg').innerHTML=p.el===need?`<b style="color:#e0b272">${ELNAME[p.el]} 기운 +1</b> · 비어 있던 칸이 채워졌어요`:`<b style="color:#e0b272">${ELNAME[p.el]} 기운 +1</b> · 오늘 기운을 받았어요`;
  if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}};
window.closeToon=function(back){root.classList.remove('on');showAfter();document.body.style.overflow='';if(back)try{document.getElementById('map').scrollIntoView({block:'start'})}catch(e){}};
window.skipToon=function(){const p=curP;closeToon();fromGuide=curSrc==='guide';plainPlace=true;openPlace(p.id)};
window.toonInfo=window.skipToon;
window.toonNext=function(){if(curSrc==='list'){const t=topIds(),k=t.indexOf(curP.id);openToon(t[(k+1)%t.length],null,'list');return}closeToon();gi++;startGuideAt()};
/* 추천 3곳은 지도 목록·핀·결과 카드의 '자세히'에서도 글 대신 만화로 연다. 만화의 '장소 정보 자세히 보기'만 글 시트로 */
const _openPlace=window.openPlace;
window.openPlace=function(id,why){if(!plainPlace&&topIds().includes(+id)){openToon(+id,null,'list');return}plainPlace=false;return _openPlace(id,why)};
window.toonCard=function(){const p=curP;closeToon();try{cur=p;const b=`${p.el} · ${p.wish[0]} 버프`;document.getElementById('c-el').className='el '+p.el;document.getElementById('c-el').textContent=p.el;document.getElementById('c-place').textContent=p.name;document.getElementById('c-buff').textContent=b;document.getElementById('c-date').textContent=new Date().toLocaleDateString('ko-KR')}catch(e){}go('card')};
})();
