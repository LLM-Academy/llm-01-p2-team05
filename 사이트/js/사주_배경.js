/* 사주 이야기 배경 그림: '사주 이야기 더 듣기'(그리고 그 메뉴의 이야기들)에서 대화 뒤에 그림을 깔고,
   주제가 바뀌면 빨려 들어가듯 넘어가고(pull), 중요한 말에서는 한 번 확 다가가고(push), 평소엔 천천히 확대·이동(켄 번스).
   그림은 img/bg/<이름>.webp 를 먼저 찾고, 없으면 지금 있는 컷 그림으로 대신한다. → 새 그림은 그 이름으로 넣기만 하면 바뀐다.
   필요한 전역: storyR, rSteps, ri, showRitual, sajuStory, playMore, endRitual, ELK */
(function(){
/* 배경 그림 목록: 이름 → 없을 때 대신 쓸 그림. 목록과 프롬프트는 team5/그림체_가이드/사주이야기_배경그림_목록.md */
const BG={study:'night_bg.jpg',manse:'night_bg.jpg',sky:'cover_bg.jpg',road:'cut4_place.jpg',star:'cover_bg.jpg',place:'cut4_place.jpg',pray:'cut5_pray.jpg',
  bibo:'cut4_place.jpg',jigwan:'night_bg.jpg',sansin:'cut4_place.jpg',avoid:'night_bg.jpg'};
const EL2={木:'wood',火:'fire',土:'earth',金:'metal',水:'water'};
const TINT={wood:'#4f9a5a',fire:'#d0603f',earth:'#c29a45',metal:'#b9c2c8',water:'#3f6fa8'};
const DMK={甲:'gap',乙:'eul',丙:'byeong',丁:'jeong',戊:'mu',己:'gi',庚:'gyeong',辛:'sin',壬:'im',癸:'gye'};
Object.values(DMK).forEach(k=>BG['dm_'+k]='cover_bg.jpg');                       // 일간 자연 10장
['wood','fire','earth','metal','water'].forEach(k=>BG['pot_'+k]='cut4_place.jpg'); // 모자란 기운 화분 5장
const SEA={봄:'spring',여름:'summer',가을:'autumn',겨울:'winter'};Object.values(SEA).forEach(k=>BG['season_'+k]='cut4_place.jpg'); // 계절 4장
const WK={직장:'job',학업:'study',금전:'money',애정:'love',관계:'people',불안:'calm',건강:'health'};Object.values(WK).forEach(k=>BG['wish_'+k]='cut1_morning.jpg'); // 고민 7장
const SALK={천을귀인:'cheoneul',문창귀인:'munchang',학당귀인:'hakdang',천주귀인:'cheonju',암록:'amrok',금여록:'geumyeo',천의성:'cheonui',천문성:'cheonmun',
  역마:'yeokma',도화:'dohwa',화개:'hwagae',홍염살:'hongyeom',백호살:'baekho',양인살:'yangin',괴강살:'goegang',현침살:'hyeonchim',효신살:'hyosin',탕화살:'tanghwa',귀문관살:'gwimun',장성살:'jangseong'};
Object.values(SALK).forEach(k=>BG['sal_'+k]='cover_bg.jpg');                      // 신살 20장
/* 있는 그림 목록(img/bg/*.webp). 예전엔 페이지 열자마자 56장(15MB)을 다 받아 보며 있는지 확인해서 화면이 끊겼다.
   → 목록으로 확인하고, 그림은 이야기를 시작할 때 내 사주에 쓰일 것만 미리 받는다. 새 그림을 넣으면 이 목록에 이름 추가. */
const HAS_BG='avoid,bibo,dm_byeong,dm_eul,dm_gap,dm_gi,dm_gye,dm_gyeong,dm_im,dm_jeong,dm_mu,dm_sin,jigwan,manse,place,pot_earth,pot_fire,pot_metal,pot_water,pot_wood,pray,road,sal_amrok,sal_baekho,sal_cheoneul,sal_cheonju,sal_cheonmun,sal_cheonui,sal_dohwa,sal_geumyeo,sal_goegang,sal_gwimun,sal_hakdang,sal_hongyeom,sal_hwagae,sal_hyeonchim,sal_hyosin,sal_jangseong,sal_munchang,sal_tanghwa,sal_yangin,sal_yeokma,sansin,season_autumn,season_spring,season_summer,season_winter,star,study,wish_calm,wish_health,wish_job,wish_love,wish_money,wish_people,wish_study'.split(',');
const ok={};HAS_BG.forEach(k=>ok[k]=true);const src=k=>ok[k]===true?`img/bg/${k}.webp`:`img/${BG[k]}`;
const warmBg=ks=>ks.forEach(k=>{if(ok[k]===true&&!warmBg[k]){warmBg[k]=1;const i=new Image();i.decoding='async';i.src=src(k)}});

const css=`
#rbg{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;display:none}
#ritual.more #rbg{display:block}
#ritual.more{background:#05070d}
#ritual .rstage,#ritual .cap{position:relative;z-index:2}
#ritual .rstage{position:absolute}
#rbg .ly{position:absolute;inset:-4%;background-size:cover;background-position:center;opacity:0;will-change:transform,opacity,filter}
#rbg .ly.kb1{animation:rb_kb1 16s ease-in-out infinite alternate}
#rbg .ly.kb2{animation:rb_kb2 16s ease-in-out infinite alternate}
@keyframes rb_kb1{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-2%,-1.5%)}}
@keyframes rb_kb2{from{transform:scale(1.1) translate(1.5%,1%)}to{transform:scale(1) translate(-1%,0)}}
#rbg .ly.in{opacity:1;transition:opacity 1.1s ease}
#rbg .ly.pull{animation:rb_pull 1.4s cubic-bezier(.2,.7,.2,1) both}
@keyframes rb_pull{from{opacity:0;transform:scale(1.55);filter:blur(10px) brightness(1.6)}60%{opacity:1}to{opacity:1;transform:scale(1);filter:blur(0) brightness(1)}}
#rbg .ly.out{animation:rb_out 1.2s ease-in both}
@keyframes rb_out{to{opacity:0;transform:scale(.82);filter:blur(6px)}}
#rbg .tint{position:absolute;inset:0;mix-blend-mode:soft-light;opacity:0;transition:opacity 1.2s,background 1.2s}
#rbg .tint.on{opacity:.55}
#ritual.mgon #rbg .ly{filter:brightness(.55) blur(1.5px);transition:filter .8s}
#rbg .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,13,.35) 0%,rgba(5,7,13,.15) 35%,rgba(5,7,13,.55) 62%,rgba(5,7,13,.92) 100%)}
#rbg .tunnel{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,transparent 0 18%,rgba(5,7,13,.85) 70%);opacity:0}
#rbg.pulling .tunnel{animation:rb_tun 1.4s ease both}
@keyframes rb_tun{0%{opacity:0;transform:scale(1.6)}35%{opacity:1}100%{opacity:0;transform:scale(1)}}
#rbg.push .ly.cur{animation:rb_push .9s cubic-bezier(.2,.8,.2,1)}
@keyframes rb_push{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1.08)}}
#rbg .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(255,230,170,.45),transparent 60%);opacity:0}
#rbg.push .flash{animation:rb_flash .9s ease}
@keyframes rb_flash{30%{opacity:1}100%{opacity:0}}
#rbg.shake{animation:rb_shake .45s}
@keyframes rb_shake{20%{transform:translate(-6px,2px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-4px,1px)}80%{transform:translate(3px,0)}}
#rbg .dust i{position:absolute;bottom:-10px;width:4px;height:4px;border-radius:50%;background:#ffe3a3;box-shadow:0 0 8px #ffd27a;opacity:0;animation:rb_dust linear infinite}
@keyframes rb_dust{10%{opacity:.9}90%{opacity:.6}100%{transform:translate(var(--dx),-105vh);opacity:0}}
@media (prefers-reduced-motion:reduce){#rbg .ly,#rbg .ly.pull,#rbg .ly.out,#rbg .tunnel,#rbg .dust i{animation:none!important}#rbg .ly.pull{opacity:1}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const R=document.getElementById('ritual');if(!R)return;
const box=document.createElement('div');box.id='rbg';
box.innerHTML='<div class="tint"></div><div class="tunnel"></div><div class="shade"></div><div class="flash"></div><div class="dust">'+Array.from({length:18},(_,i)=>`<i style="left:${(i*53)%100}%;--dx:${((i*37)%60)-30}px;animation-duration:${9+(i%5)*2}s;animation-delay:${-(i*1.3)}s"></i>`).join('')+'</div>';
R.insertBefore(box,R.firstChild);

let cur=null,flip=0,more=false,sid=null,lastAt=-9;
function setBg(k,motion){
  if(!BG[k]||k===cur)return false;cur=k;
  const old=box.querySelectorAll('.ly');old.forEach(o=>{o.classList.remove('cur','in','pull');o.classList.add('out');setTimeout(()=>o.remove(),1300)});
  const ly=document.createElement('div');ly.className='ly cur';ly.style.backgroundImage=`url("${src(k)}")`;
  box.insertBefore(ly,box.querySelector('.tint'));
  if(motion==='pull'){try{window.SWG&&SWG.sfx('sfx_wind_chime',.35)}catch(e){}ly.classList.add('pull');box.classList.remove('pulling');void box.offsetWidth;box.classList.add('pulling');
    setTimeout(()=>{ly.classList.remove('pull');ly.classList.add('in',(flip++%2)?'kb2':'kb1')},1400)}
  else{requestAnimationFrame(()=>ly.classList.add('in',(flip++%2)?'kb2':'kb1'))}
  const tk=k.replace(/^pot_/,'');const t=box.querySelector('.tint');if(TINT[tk]){t.style.background=TINT[tk];t.classList.add('on')}else t.classList.remove('on');
  return true}
function fx(c){box.classList.remove(c);void box.offsetWidth;box.classList.add(c);setTimeout(()=>box.classList.remove(c),1000)}

/* 이 줄은 어떤 그림 앞에서 하는 이야기인가 */
const SID0={sMs:'manse',s6:'dm',s7:'study',s6b:'dm',s7b:'wish',s8r:'place',s9:'pray',s9a:'pray',d1:'dm',d2:'dm',d3:'star',d4:'pot',d5:'star',d6:'road',d7:'bibo'};
const me=()=>{const r=(typeof storyR!=='undefined'&&storyR)||{},w=(typeof state!=='undefined'&&[...(state.wishes||[])][0])||'';return{dm:DMK[r.dm],need:EL2[(r.pick||{}).need],season:SEA[r.season],wish:WK[w]}};
const res=k=>{const m=me();return k==='dm'?(m.dm&&'dm_'+m.dm):k==='pot'?(m.need&&'pot_'+m.need):k==='season'?(m.season&&'season_'+m.season):k==='wish'?(m.wish&&'wish_'+m.wish):k};
function pick(step){
  const t=[step.nar||'',...(step.talk||[]).map(x=>x[1])].join(' ').replace(/<[^>]+>/g,'');
  if(step.html&&/class="mg|hanji|compass|scard/.test(step.html||''))return null; // 도표가 나오는 장면은 배경 유지
  if(/만세력|萬歲曆|붓에 먹/.test(t))return 'manse';
  const sn=Object.keys(SALK).find(n=>t.startsWith(n)||t.indexOf(n+'(')===0||new RegExp('^'+n).test(t.trim()));if(sn)return 'sal_'+SALK[sn];
  if(/화분/.test(t))return res('pot');
  if(/자연으로 치면|태양 캐릭터|너 자신이고|일간이라고/.test(t))return res('dm');
  if(/태어난 계절|에 태어난/.test(t))return res('season');
  if(/비보/.test(t))return 'bibo';
  if(/지관|음양과/.test(t))return 'jigwan';
  if(/산신령/.test(t))return 'sansin';
  if(/대운|세운|계절표|올해|내년/.test(t))return 'road';
  if(/신살|귀인\(|스킬/.test(t))return 'star';
  if(/고민/.test(t))return res('wish');
  if(/피해야 할 곳|기가 빠질/.test(t))return 'avoid';
  if(/명당|다녀와|가서 해 볼/.test(t))return 'place';
  if(/별명|어떤 사람|성격|잘하는|잘해/.test(t))return res('dm');
  return null}
/* 이 사람 그림 묶음: 일간 · 태어난 계절 · 모자란 기운 화분 · 고민 · 가진 신살 · 서재 · 만세력 (실제 그림이 있는 것만) */
function mine(){const m=me(),r=(typeof storyR!=='undefined'&&storyR)||{};
  const sal=(r.sal||[]).concat(r.salFull||[]).map(o=>SALK[o.n]&&'sal_'+SALK[o.n]).filter(Boolean);
  const L=[m.dm&&'dm_'+m.dm,m.season&&'season_'+m.season,m.need&&'pot_'+m.need,m.wish&&'wish_'+m.wish,...sal,'study','manse'];
  return [...new Set(L)].filter(k=>k&&ok[k]===true)}
const IMPACT=/모자라|비어|하나도 없|딱 맞|바로 그|핵심|조심|꼭 /;

const _show=window.showRitual;
window.showRitual=function(){const r=_show.apply(this,arguments);
  try{if(!more)return r;const s=rSteps[ri];if(!s)return r;
    /* 그림 고르기: ① 그 줄에 맞는 그림(있는 것만) ② 없으면 이 사람 그림 묶음을 3장면마다 돌려 가며 → 같은 그림만 계속 나오지 않게 */
    const has=k=>k&&ok[k]===true;let k=pick(s);if(k&&!has(k))k=null;
    const pool=mine();
    if(!cur){k=k||[res(SID0[sid]||'study')].find(has)||pool[0]||'study'}
    else if(k&&k!==cur&&ri-lastAt<2&&!/manse/.test(k))k=null;
    if(!k&&cur&&ri-lastAt>=3&&pool.length>1){const i=pool.indexOf(cur);k=pool[(i+1)%pool.length]}
    const changed=k?setBg(k,'pull'):false;if(changed)lastAt=ri;
    const t=[s.nar||'',...(s.talk||[]).map(x=>x[1])].join(' ');
    if(!changed&&(IMPACT.test(t)||s.spin))fx('push');
    R.classList.toggle('mgon',!!document.querySelector('#rstage .mg,#rstage .hanji,#rstage .compass,#rstage .scard'));
    if((s.talk||[]).some(x=>/놀람|깜짝/.test(x[2]||'')))fx('shake');
  }catch(e){}return r};
function startMore(id){try{warmBg(mine())}catch(e){}more=true;sid=id;cur=null;lastAt=-9;box.querySelectorAll('.ly').forEach(o=>o.remove());R.classList.add('more')}
const _ss=window.sajuStory;window.sajuStory=function(){startMore('s6b');return _ss.apply(this,arguments)};
const _pm=window.playMore;window.playMore=function(id){const s=(window.storyS||[]).find(x=>x.id===id);
  const was=more;startMore(id);if(was){const k=res(SID0[id]||'study');const p=mine();setBg(ok[k]===true?k:(p[(p.indexOf(cur)+1)%p.length]||'study'),'pull');lastAt=0}
  return _pm.apply(this,arguments)};
const _end=window.endRitual;window.endRitual=function(){more=false;R.classList.remove('more');return _end.apply(this,arguments)};
})();
