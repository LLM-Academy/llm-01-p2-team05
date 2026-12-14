/* 음력 → 양력 변환 (한국 음력, 1900~2100)
   - 천문 계산으로 만든다: 합삭(새 달)은 Meeus 방법, 절기는 태양 황경. 기준 시각은 한국 표준시(UTC+9)
   - 동지가 든 달을 11월로 놓고, 동지~다음 동지 사이에 달이 13개면 중기(태양 황경 30°마다)가 없는 첫 달을 윤달로 한다
   - 생년월일 입력칸(#birth, #sBirth, #qBirth)에 '양력/음력·윤달' 선택을 붙이고, 음력이면 읽을 때 양력 날짜를 돌려준다 */
const Lunar=(()=>{
  const R=Math.PI/180,KST=9/24;
  const sin=x=>Math.sin(x*R);
  // 합삭 (k: 2000년 1월 6일 합삭에서 센 번호). 결과는 JD(UT)
  function newMoon(k){
    const T=k/1236.85,T2=T*T,T3=T2*T,E=1-0.002516*T-0.0000074*T2;
    let jde=2451550.09766+29.530588861*k+0.00015437*T2-0.00000015*T3+0.00000000073*T3*T;
    const M=2.5534+29.1053567*k-0.0000014*T2,Mp=201.5643+385.81693528*k+0.0107582*T2,
      F=160.7108+390.67050284*k-0.0016118*T2,Om=124.7746-1.56375588*k+0.0020672*T2;
    jde+=-0.4072*sin(Mp)+0.17241*E*sin(M)+0.01608*sin(2*Mp)+0.01039*sin(2*F)+0.00739*E*sin(Mp-M)
      -0.00514*E*sin(Mp+M)+0.00208*E*E*sin(2*M)-0.00111*sin(Mp-2*F)-0.00057*sin(Mp+2*F)
      +0.00056*E*sin(2*Mp+M)-0.00042*sin(3*Mp)+0.00042*E*sin(M+2*F)+0.00038*E*sin(M-2*F)
      -0.00024*E*sin(2*Mp-M)-0.00017*sin(Om)-0.00007*sin(Mp+2*M)+0.00004*sin(2*Mp-2*F)
      +0.00004*sin(3*M)+0.00003*sin(Mp+M-2*F)+0.00003*sin(2*Mp+2*F)-0.00003*sin(Mp+M+2*F)
      +0.00003*sin(Mp-M+2*F)-0.00002*sin(Mp-M-2*F)-0.00002*sin(3*Mp+M)+0.00002*sin(4*Mp);
    const A=[[299.77,0.107408,-0.009173,0.000325],[251.88,0.016321,0,0.000165],[251.83,26.651886,0,0.000164],
      [349.42,36.412478,0,0.000126],[84.66,18.206239,0,0.00011],[141.74,53.303771,0,0.000062],
      [207.14,2.453732,0,0.00006],[154.84,7.30686,0,0.000056],[34.52,27.261239,0,0.000047],
      [207.19,0.121824,0,0.000042],[291.34,1.844379,0,0.00004],[161.72,24.198154,0,0.000037],
      [239.56,25.513099,0,0.000035],[331.55,3.592518,0,0.000023]];
    for(const [a,b,c,w] of A)jde+=w*sin(a+b*k+c*T2);
    return jde-deltaT(jde)/86400;
  }
  // ΔT(초) 대략값
  function deltaT(jd){const y=2000+(jd-2451545)/365.25,t=y-2000;
    if(y<1900){const u=(y-1820)/100;return -20+32*u*u}
    if(y<1920){const u=y-1900;return -2.79+1.494119*u-0.0598939*u*u+0.0061966*u**3-0.000197*u**4}
    if(y<1941){const u=y-1920;return 21.20+0.84493*u-0.076100*u*u+0.0020936*u**3}
    if(y<1961){const u=y-1950;return 29.07+0.407*u-u*u/233+u**3/2547}
    if(y<1986){const u=y-1975;return 45.45+1.067*u-u*u/260-u**3/718}
    if(y<2005)return 63.86+0.3345*t-0.060374*t*t+0.0017275*t**3+0.000651814*t**4+0.00002373599*t**5;
    return 64.69+0.21*(y-2005)}
  // 태양 겉보기 황경(도)
  function sunLon(jd){const T=(jd+deltaT(jd)/86400-2451545)/36525;
    const L0=280.46646+36000.76983*T+0.0003032*T*T,M=357.52911+35999.05029*T-0.0001537*T*T;
    const C=(1.914602-0.004817*T-0.000014*T*T)*sin(M)+(0.019993-0.000101*T)*sin(2*M)+0.000289*sin(3*M);
    return ((L0+C-0.00569-0.00478*sin(125.04-1934.136*T))%360+360)%360}
  // 황경이 deg가 되는 시각 (jd0 근처, 그 뒤 첫 번째)
  function sunAt(deg,jd0){let a=jd0,b=jd0+400;const f=j=>((sunLon(j)-deg+540)%360)-180;
    // 앞으로 걸어가며 부호가 바뀌는 구간 찾기
    let j=jd0,fv=f(j);for(let s=0;s<400;s+=5){const n=f(j+5);if(fv<0&&n>=0){a=j;b=j+5;break}j+=5;fv=n}
    for(let i=0;i<50;i++){const m=(a+b)/2;if(f(m)<0)a=m;else b=m}return (a+b)/2}
  const dayNo=jd=>Math.floor(jd+0.5+KST);              // 한국 날짜 번호(JDN)
  const jdOf=(y,m,d)=>{const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045};
  const ymd=n=>{let a=n+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(146097*b/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
    return {y:100*b+d-4800+Math.floor(m/10),m:m+3-12*Math.floor(m/10),d:e-Math.floor((153*m+2)/5)+1}};
  // 날짜 번호 n이 든 달의 시작(합삭 날짜 번호)
  const kNear=jd=>Math.floor((jd-2451550.09766)/29.530588861);
  function monthStartOnOrBefore(n){let k=kNear(n-0.5);while(dayNo(newMoon(k+1))<=n)k++;while(dayNo(newMoon(k))>n)k--;return k}
  // 동지(y년 12월)가 든 달부터 다음 해 동지가 든 달까지의 달 목록
  const cache={};
  function span(y){if(cache[y])return cache[y];
    const ws1=dayNo(sunAt(270,jdOf(y,12,1)-0.5)),ws2=dayNo(sunAt(270,jdOf(y+1,12,1)-0.5));
    const k1=monthStartOnOrBefore(ws1),k2=monthStartOnOrBefore(ws2);
    const L=[];for(let k=k1;k<=k2;k++)L.push({k,s:dayNo(newMoon(k)),e:dayNo(newMoon(k+1))});
    const leapYear=(k2-k1)===13;let leapDone=false,num=11;
    // 중기(태양 황경 0,30,...,330)가 달 안에 드는지
    const hasZhongqi=mo=>{const a=sunLon(mo.s-0.5-KST),b=sunLon(mo.e-0.5-KST);const x=Math.floor(a/30),z=Math.floor(((b-1e-9+360)%360)/30);return x!==z};
    const out=[];
    for(let i=0;i<L.length-1;i++){const mo=L[i];let leap=false;
      if(i>0&&leapYear&&!leapDone&&!hasZhongqi(mo)){leap=true;leapDone=true}
      if(i>0&&!leap)num=num%12+1;
      out.push({start:mo.s,days:mo.e-mo.s,m:num,leap,ly:num>=11?y:y+1})}
    return cache[y]=out}
  // 음력 → 양력. 없는 날이면 null
  function toSolar(y,m,d,leap){
    for(const yy of [y-1,y]){for(const mo of span(yy)){if(mo.ly===y&&mo.m===m&&!!mo.leap===!!leap){if(d<1||d>mo.days)return null;return ymd(mo.start+d-1)}}}
    return null}
  // 양력 → 음력 (확인용)
  function fromSolar(y,m,d){const n=jdOf(y,m,d);for(const yy of [y-1,y]){for(const mo of span(yy)){if(n>=mo.start&&n<mo.start+mo.days)return {y:mo.ly,m:mo.m,d:n-mo.start+1,leap:mo.leap,days:mo.days}}}return null}
  return {toSolar,fromSolar};
})();
if(typeof module!=='undefined')module.exports=Lunar;

/* 생년월일 칸에 '양력/음력·윤달' 붙이기 */
(function(){if(typeof document==='undefined')return;
  const proto=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  const css=document.createElement('style');css.textContent=`.lunar-pick{display:flex;align-items:center;justify-content:flex-start;gap:8px;margin:6px 0 10px;max-width:none;font-size:13px;color:inherit;opacity:.9;flex-wrap:wrap}
.lunar-pick button{padding:4px 12px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer;opacity:.6}
.lunar-pick button.on{opacity:1;font-weight:700;background:rgba(242,201,138,.18)}
.lunar-pick label{display:flex;align-items:center;gap:4px;cursor:pointer}
.lunar-pick label[hidden]{display:none}
.lunar-pick input[type=checkbox]{width:16px;height:16px;min-height:0;margin:0;padding:0;flex:none;accent-color:#e3b77a}
.lunar-pick .lnote{flex-basis:100%;text-align:left;font-size:12px;opacity:.8}
.lunar-pick .lnote:empty{display:none}
.sin .lunar-pick{margin:10px auto 4px;justify-content:center}
.sin .lunar-pick .lnote{text-align:center}`;document.head.appendChild(css);
  function attach(el){if(!el||el.dataset.lunar)return;el.dataset.lunar='solar';
    const box=document.createElement('div');box.className='lunar-pick';
    box.innerHTML='<button type="button" data-c="solar" class="on">양력</button><button type="button" data-c="lunar">음력</button><label hidden><input type="checkbox"> 윤달</label><span class="lnote"></span>';
    (el.parentElement&&el.parentElement.classList.contains('qrow')?el.parentElement:el).insertAdjacentElement('afterend',box);box.addEventListener('click',e=>e.stopPropagation());
    const leapBox=box.querySelector('label'),leap=box.querySelector('input'),note=box.querySelector('.lnote');
    const raw=()=>proto.get.call(el);
    function solar(){const v=raw();if(el.dataset.lunar!=='lunar'||!v)return v;
      const [y,m,d]=v.split('-').map(Number),r=Lunar.toSolar(y,m,d,leap.checked);
      return r?`${r.y}-${String(r.m).padStart(2,'0')}-${String(r.d).padStart(2,'0')}`:''}
    function show(){const v=raw();
      if(el.dataset.lunar!=='lunar'||!v){note.textContent='';return}
      const s=solar();note.textContent=s?`양력 ${s.replace(/-/g,'.')}로 계산해요`:(leap.checked?'그해엔 이 윤달이 없어요. 윤달 체크를 확인해 주세요':'음력에 없는 날짜예요 (그달은 29일까지)')}
    Object.defineProperty(el,'value',{configurable:true,get:solar,set(v){proto.set.call(el,v);if(el.dataset.lunar==='lunar'){el.dataset.lunar='solar';box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.c==='solar'));leapBox.hidden=true;leap.checked=false}show()}});
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
      el.dataset.lunar=b.dataset.c;box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));leapBox.hidden=b.dataset.c!=='lunar';if(b.dataset.c!=='lunar')leap.checked=false;show();el.dispatchEvent(new Event('input',{bubbles:true}))});
    leap.addEventListener('change',()=>{show();el.dispatchEvent(new Event('input',{bubbles:true}))});
    el.addEventListener('input',show);el.addEventListener('change',show);
  }
  const ids=['birth','qBirth','sBirth'];
  const scan=()=>ids.forEach(id=>attach(document.getElementById(id)));
  scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
