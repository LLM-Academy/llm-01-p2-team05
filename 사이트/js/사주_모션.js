/* 사주 이야기 모션그래픽: 설명하는 대목은 그림 대신 '움직이는 도표'로 보여 준다. 모두 그 사람의 사주 값으로 그린다.
   ① [화면: …] 줄 → 원국표·나무·십성·신살 뱃지·관계 선·대운 띠·이름 카드·기 빠지는 곳
   ② 말 속 낱말 → 사신사·배산임수·음양·신강/신약 저울·조후 온도계·십이운성 고리 (그 줄에 무대가 비어 있을 때만)
   필요한 전역: storyR, stageFor, showRitual, rSteps, ri, ELK, birth */
(function(){
const ELC={木:'#4f9a5a',火:'#c8553f',土:'#b8923f',金:'#9aa3a9',水:'#2f5d8a'};
const KO={hour:'시',day:'날',month:'달',year:'해'},ORD=['hour','day','month','year'];
const css=`
.mg{position:relative;width:min(94vw,600px);padding:14px 10px;border-radius:18px;background:radial-gradient(ellipse at center,rgba(8,10,20,.72),rgba(8,10,20,.35) 70%,transparent);color:#f3e7c9;font-family:"Gowun Batang",serif;text-align:center}
.mg .cap2{font-size:15px;color:#e0b272;letter-spacing:.12em;margin-bottom:10px;opacity:0;animation:mg_in .6s .1s forwards}
@keyframes mg_in{to{opacity:1;transform:none}}
.mg-p{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:420px;margin:0 auto}
.mg-p .col{opacity:0;transform:translateY(-30px);animation:mg_in .6s cubic-bezier(.2,1.4,.5,1) forwards}
.mg-p .col small{display:block;font-size:12px;color:#c9bfa6;margin-bottom:4px}
.mg-t{display:block;font-family:"Nanum Myeongjo",serif;font-weight:800;font-size:34px;line-height:1.6;border-radius:10px;margin:4px 0;color:#fff;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.mg-p .mgme{position:relative;box-shadow:0 0 0 2px #f2c98a,0 0 22px #f2c98a;animation:mg_me 1.6s 1.4s infinite alternate}
@keyframes mg_me{to{box-shadow:0 0 0 3px #ffe3a3,0 0 34px #ffd27a}}
.mg-p .tag{display:block;margin-top:4px;font-size:12px;color:#f2c98a;opacity:0;animation:mg_in .5s 1.6s forwards}
.mg svg{display:block;margin:0 auto;width:min(88vw,440px);height:auto;max-height:44vh;overflow:visible}
.mg .draw{stroke-dasharray:var(--l,600);stroke-dashoffset:var(--l,600);animation:mg_draw 1.2s ease forwards}
@keyframes mg_draw{to{stroke-dashoffset:0}}
.mg .pop{opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.4);animation:mg_pop .5s cubic-bezier(.2,1.6,.5,1) forwards}
@keyframes mg_pop{to{opacity:1;transform:scale(1)}}
.mg .fade{opacity:0;animation:mg_in .6s forwards}
.mg-o{position:relative;width:min(80vw,380px);aspect-ratio:1;margin:0 auto}
.mg-o .c{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Nanum Myeongjo",serif;font-size:30px;font-weight:800;color:#fff;box-shadow:0 0 0 3px #f2c98a,0 0 30px #f2c98a}
.mg-o .c small{font-family:"Gowun Batang";font-size:11px;font-weight:400}
.mg-o .s{position:absolute;left:50%;top:50%;width:62px;margin:-31px;text-align:center;opacity:0;animation:mg_orb .9s cubic-bezier(.2,1.2,.4,1) forwards}
.mg-o .s b{display:block;width:46px;height:46px;margin:0 auto;border-radius:50%;font-family:"Nanum Myeongjo",serif;font-size:22px;line-height:46px;color:#fff}
.mg-o .s i{display:block;font-style:normal;font-size:11.5px;margin-top:3px;color:#f3e7c9;white-space:nowrap}
@keyframes mg_orb{from{opacity:0;transform:rotate(-120deg) translate(0) rotate(120deg)}to{opacity:1;transform:rotate(var(--a)) translate(var(--r)) rotate(calc(-1*var(--a)))}}
.mg-o .ring{position:absolute;inset:8%;border-radius:50%;border:1px dashed rgba(242,201,138,.4);animation:mg_spin 30s linear infinite}
@keyframes mg_spin{to{transform:rotate(360deg)}}
.mg-g{display:flex;justify-content:center;gap:6px;margin-top:10px;flex-wrap:wrap}
.mg-g span{font-size:12px;padding:3px 9px;border-radius:99px;border:1px solid rgba(242,201,138,.4);opacity:0;animation:mg_in .4s forwards}
.mg-g span.z{opacity:.45;text-decoration:line-through}
.mg-b{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;max-width:420px;margin:0 auto;perspective:800px}
.mg-b div{padding:12px 8px;border-radius:12px;background:linear-gradient(160deg,#2a2240,#151027);border:1px solid #e0b272;transform:rotateY(90deg);animation:mg_flip .7s cubic-bezier(.2,1.3,.5,1) forwards}
.mg-b b{display:block;font-size:17px;color:#ffe3a3}.mg-b small{font-size:11.5px;color:#c9bfa6}
.mg-b em{display:block;font-style:normal;font-size:12px;color:#f2c98a;margin-top:4px}
@keyframes mg_flip{to{transform:none}}
.mg-d{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.mg-d .rail{display:flex;gap:10px;width:max-content;padding:16px 50%;animation:mg_slide 2.2s .3s cubic-bezier(.3,.8,.3,1) forwards;transform:translateX(0)}
@keyframes mg_slide{to{transform:translateX(var(--to))}}
.mg-d .ch{width:66px;flex:none;text-align:center;opacity:.55}
.mg-d .ch.now{opacity:1;transform:scale(1.18)}
.mg-d .ch .mg-t{font-size:20px;line-height:1.6;margin:2px 0}
.mg-d .ch small{font-size:11.5px;color:#c9bfa6}.mg-d .ch.now small{color:#ffe3a3}
.mg-d .ch.now::after{content:"지금";display:block;font-size:11px;color:#1b1408;background:#f2c98a;border-radius:99px;margin:4px auto 0;width:40px}
.mg-n{display:inline-block;padding:18px 28px;border-radius:12px;background:#efe4c8;color:#3b2412;font-family:"Nanum Brush Script",cursive;font-size:40px;box-shadow:0 10px 30px rgba(0,0,0,.5);transform:scale(2.2) rotate(-6deg);opacity:0;animation:mg_stamp .6s .2s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes mg_stamp{to{transform:rotate(-2deg);opacity:1}}
.mg-x{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.mg-x span{position:relative;padding:10px 16px;border-radius:12px;background:rgba(200,85,63,.18);border:1px solid #c8553f;font-size:15px;animation:mg_drain 2.4s .4s forwards}
.mg-x span::after{content:"";position:absolute;left:8%;right:8%;top:50%;height:2px;background:#ff8a6b;transform:scaleX(0);transform-origin:left;animation:mg_cross .5s 1s forwards}
@keyframes mg_cross{to{transform:scaleX(1)}}@keyframes mg_drain{to{opacity:.45;filter:grayscale(.8)}}
.mg .lbl{font-size:13px;fill:#f3e7c9;font-family:"Gowun Batang",serif}
.mg .lblg{font-size:13px;fill:#ffe3a3;font-family:"Gowun Batang",serif}
@media (prefers-reduced-motion:reduce){.mg *{animation-duration:.01s!important;animation-delay:0s!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const R=()=>storyR;
const tile=(c,el,cls)=>`<b class="mg-t ${cls||''}" style="background:${ELC[el]||'#555'}">${c}</b>`;
const pillars=(withTag)=>{const P=R().P;return `<div class="mg"><div class="cap2">태어난 해·달·날·시 → 여덟 글자</div><div class="mg-p">${ORD.filter(k=>P[k]).map((k,i)=>`<div class="col" style="animation-delay:${i*.18}s"><small>${KO[k]}</small>${tile(P[k].stem,P[k].els[0],k==='day'?'mgme':'')}${tile(P[k].branch,P[k].els[1])}${k==='day'?'<span class="tag">이게 나</span>':''}</div>`).join('')}</div></div>`};
const tree=()=>{const P=R().P,lab=k=>P[k]?`${KO[k]} ${P[k].stem}${P[k].branch}`:'';
 return `<div class="mg"><div class="cap2">기둥 넷을 나무 한 그루로 보면</div><svg viewBox="0 0 320 250" width="320">
 <path class="draw" style="--l:300" d="M160 200 C150 220 120 232 90 240 M160 200 C170 222 200 232 232 240 M160 200 L160 236" stroke="#8a6a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path class="draw" style="--l:200;animation-delay:.5s" d="M160 200 C156 160 164 130 160 96" stroke="#9b7a46" stroke-width="10" fill="none" stroke-linecap="round"/>
 <g class="pop" style="animation-delay:1.1s"><circle cx="160" cy="70" r="40" fill="#4f9a5a" opacity=".85"/><circle cx="130" cy="84" r="26" fill="#5fae69" opacity=".85"/><circle cx="192" cy="84" r="26" fill="#5fae69" opacity=".85"/></g>
 <g class="pop" style="animation-delay:1.6s"><circle cx="150" cy="56" r="9" fill="#f29bb0"/><circle cx="174" cy="64" r="7" fill="#f2b3c2"/></g>
 <g class="pop" style="animation-delay:2.1s"><circle cx="136" cy="96" r="8" fill="#e8913a"/><circle cx="186" cy="100" r="8" fill="#e8913a"/></g>
 <text class="lbl fade" style="animation-delay:.3s" x="250" y="238">뿌리 · ${lab('year')}</text>
 <text class="lbl fade" style="animation-delay:.8s" x="178" y="160">줄기 · ${lab('month')}</text>
 <text class="lblg fade" style="animation-delay:1.7s" x="200" y="44">꽃 · ${lab('day')} (나)</text>
 <text class="lbl fade" style="animation-delay:2.2s" x="10" y="110">${lab('hour')} · 열매</text></svg></div>`};
const GRP={비견:'비겁',겁재:'비겁',식신:'식상',상관:'식상',편재:'재성',정재:'재성',편관:'관성',정관:'관성',편인:'인성',정인:'인성'};
const GC={비겁:'#c8553f',식상:'#b8923f',재성:'#9aa3a9',관성:'#2f5d8a',인성:'#4f9a5a'};
const GK={비겁:'나·친구',식상:'만드는 것',재성:'돈·성과',관성:'규칙·일터',인성:'공부·어른'};
const orbit=()=>{const r=R(),T=r.tg||[],n=T.length||1;
 return `<div class="mg"><div class="cap2">나(${r.dm})를 둘러싼 글자들</div><div class="mg-o"><div class="ring"></div><div class="c" style="background:${ELC[r.dmEl]}">${r.dm}<small>나</small></div>
 ${T.map((t,i)=>{const g=GRP[t.g]||'비겁';return `<div class="s" style="--a:${(360/n)*i-90}deg;--r:min(34vw,150px);animation-delay:${.3+i*.15}s"><b style="background:${GC[g]}">${t.c}</b><i>${t.g}</i></div>`}).join('')}</div>
 <div class="mg-g">${Object.keys(GK).map((g,i)=>`<span class="${(r.tgc||{})[g]?'':'z'}" style="border-color:${GC[g]};animation-delay:${1.6+i*.12}s">${g} ${GK[g]} ${(r.tgc||{})[g]||0}</span>`).join('')}</div></div>`};
const badges=()=>{const r=R(),F=r.SAL_FREQ||{};return `<div class="mg"><div class="cap2">타고난 특수 능력</div><div class="mg-b">${(r.sal||[]).slice(0,4).map((s,i)=>`<div style="animation-delay:${.2+i*.35}s"><b>${s.n}</b><small>${s.at.join('·')} 기둥</small>${F[s.n]?`<em>상위 ${Math.max(1,Math.round(F[s.n]))}%</em>`:''}</div>`).join('')}</div></div>`};
const rel=()=>{const r=R(),P=r.P,ks=ORD.filter(k=>P[k]),X=k=>40+ks.indexOf(k)*80,ix={시:'hour',날:'day',달:'month',해:'year'};
 const col={천간합:'#f2c98a',합:'#f2c98a',육합:'#f2c98a',반합:'#f2c98a',삼합:'#f2c98a',방합:'#f2c98a',충:'#ff6b5b',형:'#b98ae0',해:'#9aa3a9',파:'#9aa3a9'};
 let arcs='',chips='';(r.rel||[]).forEach((o,i)=>{const w=(o.w||'').split('·').map(x=>ix[x]).filter(Boolean);const c=col[o.t]||'#f2c98a',d=(.6+i*.35)+'s';
  if(w.length===2&&ks.includes(w[0])&&ks.includes(w[1])){const top=o.t==='천간합',x1=X(w[0]),x2=X(w[1]),y=top?44:170,h=top?-30-i*6:30+i*6;
   arcs+=`<path class="draw" style="--l:400;animation-delay:${d}" d="M${x1} ${y} Q${(x1+x2)/2} ${y+h*2} ${x2} ${y}" stroke="${c}" stroke-width="2.5" fill="none" ${/형|해|파/.test(o.t)?'stroke-dasharray="6 5"':''}/>`}
  chips+=`<span style="border-color:${c};animation-delay:${d}">${o.txt}</span>`});
 return `<div class="mg"><div class="cap2">글자끼리 손잡고, 부딪히고</div><svg viewBox="0 0 320 214" width="320">${arcs}
 ${ks.map(k=>`<g><rect x="${X(k)-24}" y="52" width="48" height="48" rx="8" fill="${ELC[P[k].els[0]]}"/><text x="${X(k)}" y="85" text-anchor="middle" fill="#fff" font-size="24" font-family="Nanum Myeongjo" font-weight="800">${P[k].stem}</text>
 <rect x="${X(k)-24}" y="110" width="48" height="48" rx="8" fill="${ELC[P[k].els[1]]}"/><text x="${X(k)}" y="143" text-anchor="middle" fill="#fff" font-size="24" font-family="Nanum Myeongjo" font-weight="800">${P[k].branch}</text>
 <text class="lbl" x="${X(k)}" y="206" text-anchor="middle">${KO[k]}</text></g>`).join('')}</svg><div class="mg-g">${chips}</div></div>`};
const age=()=>{try{const y=+birth.value.slice(0,4);return (+R().thisY||new Date().getFullYear())-y}catch(e){return 30}};
const daewoon=()=>{const D=R().DU||{list:[]},a=age();let now=0;D.list.forEach((x,i)=>{if(x.age<=a)now=i});
 return `<div class="mg"><div class="cap2">10년마다 바뀌는 계절, 대운</div><div class="mg-d"><div class="rail" style="--to:${-(now*76+33)}px">${D.list.map((x,i)=>`<div class="ch ${i===now?'now':''}">${tile(x.p.stem,x.p.els[0])}${tile(x.p.branch,x.p.els[1])}<small>${x.age}세</small></div>`).join('')}</div></div>
 <div class="mg-g">${(R().SW||[]).map((p,i)=>`<span style="animation-delay:${2.2+i*.2}s">${(+R().thisY||2026)+i}년 ${p.stem}${p.branch}</span>`).join('')}</div></div>`};
const nameCard=b=>`<div class="mg"><div class="mg-n">${b}</div></div>`;
const avoidX=b=>`<div class="mg"><div class="cap2">지금 너한테 기가 빠지는 곳</div><div class="mg-x">${b.split(' · ').map(s=>`<span>${s}</span>`).join('')}</div></div>`;
/* 말 속 낱말로 띄우는 도표 */
const DIR={木:'청룡',火:'주작',金:'백호',水:'현무',土:'명당'};
const sasin=()=>{const need=R().pick.need,hi=n=>DIR[need]===n;const P=(n,x,y,c,d)=>`<g class="pop" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="${hi(n)?34:28}" fill="${c}" ${hi(n)?'stroke="#ffe3a3" stroke-width="3"':''}/><text x="${x}" y="${y+5}" text-anchor="middle" fill="#fff" font-size="14" font-family="Gowun Batang">${n}</text></g>`;
 return `<div class="mg"><div class="cap2">명당을 감싸는 네 산, 사신사</div><svg viewBox="0 -16 300 286" width="300"><circle cx="150" cy="125" r="70" fill="none" stroke="rgba(242,201,138,.35)" stroke-dasharray="4 6"/>
 <g class="pop" style="animation-delay:.2s"><circle cx="150" cy="125" r="16" fill="#e0b272"/><text class="lbl" x="150" y="160" text-anchor="middle">혈(穴)</text></g>
 ${P('현무',150,40,'#2b3a55',.5)}${P('주작',150,210,'#c8553f',.8)}${P('청룡',52,125,'#4f9a5a',1.1)}${P('백호',248,125,'#9aa3a9',1.4)}
 <text class="lbl fade" style="animation-delay:1.6s" x="150" y="-4" text-anchor="middle">뒤 · 북</text><text class="lbl fade" style="animation-delay:1.6s" x="150" y="264" text-anchor="middle">앞 · 남</text></svg></div>`};
const baesan=()=>`<div class="mg"><div class="cap2">배산임수: 산을 등지고 물을 바라보고</div><svg viewBox="0 0 320 200" width="320">
 <path class="draw" style="--l:500" d="M0 120 L70 50 L120 95 L170 30 L230 100 L270 70 L320 120" stroke="#6b8f6e" stroke-width="3" fill="none"/>
 <path class="fade" style="animation-delay:.8s" d="M0 120 L70 50 L120 95 L170 30 L230 100 L270 70 L320 120 Z" fill="rgba(79,154,90,.25)"/>
 <g class="pop" style="animation-delay:1.2s"><rect x="146" y="120" width="28" height="20" fill="#e0b272"/><path d="M140 122 L160 106 L180 122 Z" fill="#8a5a2b"/></g>
 <path class="draw" style="--l:400;animation-delay:1.5s" d="M0 168 C60 156 100 180 160 168 S260 156 320 170" stroke="#5aa0d8" stroke-width="5" fill="none"/>
 <text class="lbl fade" style="animation-delay:.6s" x="8" y="30">등 뒤 산 = 바람 막기</text><text class="lbl fade" style="animation-delay:1.8s" x="190" y="194">앞 물 = 기운 모으기</text></svg></div>`;
const yinyang=()=>{const y=+R().yangN||4,n=+R().nCell||8;return `<div class="mg"><div class="cap2">밖으로 뻗는 양 ${y} · 안으로 모으는 음 ${n-y}</div><svg viewBox="0 0 320 120" width="320">${Array.from({length:n},(_,i)=>`<circle class="pop" style="animation-delay:${.2+i*.15}s" cx="${30+i*37}" cy="50" r="15" fill="${i<y?'#f2c98a':'#2f3f60'}" stroke="#f2c98a"/>`).join('')}
 <text class="lbl fade" style="animation-delay:1.6s" x="160" y="104" text-anchor="middle">${y===n-y?'반반: 움직일 때와 쉴 때를 고르게':y>n-y?'양이 많아: 먼저 움직이는 편':'음이 많아: 안으로 모으는 편'}</text></svg></div>`};
const scale=()=>{const Y=R().Y||{},rt=Y.ratio||.5,ang=Math.max(-18,Math.min(18,(rt-.5)*50));return `<div class="mg"><div class="cap2">나를 돕는 힘 vs 나를 빼는 힘</div><svg viewBox="0 0 320 190" width="320">
 <path d="M160 170 L160 60" stroke="#e0b272" stroke-width="4"/><path d="M130 176 L190 176" stroke="#e0b272" stroke-width="4"/>
 <g style="transform-origin:160px 60px;transform:rotate(0);animation:mg_tilt 1.4s .4s cubic-bezier(.3,1.4,.5,1) forwards;--ang:${ang}deg"><path d="M60 60 L260 60" stroke="#f2c98a" stroke-width="4"/>
 <path d="M60 60 L40 110 L80 110 Z" fill="none" stroke="#f2c98a"/><path d="M260 60 L240 110 L280 110 Z" fill="none" stroke="#f2c98a"/>
 <text class="lblg" x="60" y="130" text-anchor="middle">돕는 힘</text><text class="lbl" x="260" y="130" text-anchor="middle">빼는 힘</text></g>
 <text class="lblg fade" style="animation-delay:1.6s" x="160" y="30" text-anchor="middle" font-size="16">${Y.label||''}</text></svg></div><style>@keyframes mg_tilt{to{transform:rotate(calc(-1*var(--ang)))}}</style>`};
const thermo=()=>{const s=R().season||'',hot=s==='여름',cold=s==='겨울';const need=R().pick.need;return `<div class="mg"><div class="cap2">조후: ${s}에 태어난 사주의 온도 맞추기</div><svg viewBox="0 0 320 200" width="320">
 <rect x="140" y="20" width="40" height="150" rx="20" fill="none" stroke="#e0b272" stroke-width="3"/><circle cx="160" cy="172" r="22" fill="${hot?'#c8553f':cold?'#2f5d8a':'#b8923f'}"/>
 <rect x="150" y="${hot?40:cold?140:90}" width="20" height="${hot?130:cold?30:80}" rx="10" fill="${hot?'#c8553f':cold?'#2f5d8a':'#b8923f'}" class="fade"/>
 <text class="lbl" x="200" y="50">${hot?'더워요':cold?'추워요':'알맞아요'}</text>
 <g class="pop" style="animation-delay:1.2s"><circle cx="70" cy="90" r="30" fill="${ELC[need]}"/><text x="70" y="96" text-anchor="middle" fill="#fff" font-size="16" font-family="Gowun Batang">${ELK[need]}</text></g>
 <path class="draw" style="--l:80;animation-delay:1.5s" d="M100 90 L135 90" stroke="#ffe3a3" stroke-width="3"/><text class="lblg fade" style="animation-delay:1.8s" x="70" y="140" text-anchor="middle">${hot?'식혀 줄 기운':cold?'데워 줄 기운':'채울 기운'}</text></svg></div>`};
const U12=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
const unseong=()=>{const u=R().us;return `<div class="mg"><div class="cap2">한평생 열두 단계, 십이운성</div><svg viewBox="0 0 300 300" width="280">${U12.map((n,i)=>{const a=(i/12)*Math.PI*2-Math.PI/2,x=150+Math.cos(a)*112,y=150+Math.sin(a)*112,on=n===u;
 return `<g class="pop" style="animation-delay:${i*.08}s"><circle cx="${x}" cy="${y}" r="${on?26:19}" fill="${on?'#f2c98a':'rgba(255,255,255,.08)'}" stroke="#e0b272"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="${on?14:12}" fill="${on?'#1b1408':'#f3e7c9'}" font-family="Gowun Batang">${n}</text></g>`}).join('')}
 <text class="lblg fade" style="animation-delay:1.3s" x="150" y="146" text-anchor="middle" font-size="16">${R().dm} 일간은</text><text class="lblg fade" style="animation-delay:1.5s" x="150" y="170" text-anchor="middle" font-size="18">${u}</text></svg></div>`};

/* ① [화면: …] 줄 */
const _sf=window.stageFor;
window.stageFor=function(t){try{const b=t.replace(/^\[[^\]]*\]\s*/,'');
  if(/원국표/.test(t))return {html:pillars()};
  if(/나무 그림/.test(t))return {html:tree()};
  if(/십성 표/.test(t))return {html:orbit()};
  if(/신살 뱃지/.test(t))return {html:badges()};
  if(/관계 선/.test(t))return {html:rel()};
  if(/대운 띠/.test(t))return {html:daewoon()};
  if(/이름 카드/.test(t))return {html:nameCard(b)};
  if(/기 빠지는 곳/.test(t))return {html:avoidX(b)};
 }catch(e){}return _sf.apply(this,arguments)};
/* ② 말 속 낱말 (무대가 비어 있을 때만) */
const TRIG=[[/사신사|청룡|현무/,sasin],[/배산임수/,baesan],[/음양\(陰陽\)|음양\./,yinyang],[/극신강|극신약|신강|신약/,scale],[/조후/,thermo],[/십이운성|장생 자리|운성/,unseong]];
const _show=window.showRitual;
window.showRitual=function(){const r=_show.apply(this,arguments);try{const s=rSteps[ri],stage=document.getElementById('rstage');
  if(s&&stage&&!stage.innerHTML.trim()){const t=(s.talk||[]).map(x=>x[1]).join(' ')+' '+(s.nar||'');const m=TRIG.find(([re])=>re.test(t));if(m)stage.innerHTML=m[1]()}}catch(e){}return r};
})();
