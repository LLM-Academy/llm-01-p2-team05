/* 만세력: 생년월일시 → 사주 여덟 글자 + 오행 분포
   - 연주: 입춘(태양황경 315°) 기준으로 해가 바뀜
   - 월주: 절기(태양황경 315°부터 30°마다) 기준, 월간은 연간에서 계산
   - 일주: 율리우스 적일(JDN)로 60갑자 계산 (2000-01-01 = 戊午)
   - 시주: 시진(자~해) + 일간으로 시간 계산
   - 시각은 한국 표준시(KST) 기준. 야자시(23시) 날짜 넘김 구분은 하지 않음. */
const Manse=(()=>{
  const STEM="甲乙丙丁戊己庚辛壬癸", BRANCH="子丑寅卯辰巳午未申酉戌亥";
  const STEM_KO="갑을병정무기경신임계", BRANCH_KO="자축인묘진사오미신유술해";
  const STEM_EL="木木火火土土金金水水", BRANCH_EL="水土木木土火火土金金土水";
  const jdn=(y,m,d)=>{const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045};
  // 태양 황경 (저정밀 공식, 오차 약 0.01°)
  function sunLon(jd){const n=jd-2451545.0,r=Math.PI/180;const g=(357.529+0.98560028*n)*r,q=280.459+0.98564736*n;
    return ((q+1.915*Math.sin(g)+0.020*Math.sin(2*g))%360+360)%360}
  const pillar=(s,b)=>({stem:STEM[s],branch:BRANCH[b],ko:STEM_KO[s]+BRANCH_KO[b],els:[STEM_EL[s],BRANCH_EL[b]]});
  // y,m,d: 양력 / hourIdx: 0(자)~11(해), null이면 시간 모름
  function calc(y,m,d,hourIdx){
    const hourMid=hourIdx==null?12:(hourIdx===0?0:hourIdx*2); // 시진 중간 시각 (KST)
    const jd=jdn(y,m,d)-0.5+(hourMid-9)/24;                  // KST → UT
    const lon=sunLon(jd);
    // 연주: 입춘 전이면 전년도
    let sy=y; if(m<=2 && (lon<315 && lon>=270)) sy=y-1; // 1~2월 중 입춘(315°) 전
    const ys=((sy-4)%10+10)%10, yb=((sy-4)%12+12)%12;
    // 월주: 寅월 = 황경 315~345
    const mIdx=Math.floor(((lon-315+360)%360)/30);          // 0=寅 … 11=丑
    const mb=(2+mIdx)%12, ms=((ys%5)*2+2+mIdx)%10;
    // 일주
    const di=(jdn(y,m,d)+49)%60, ds=di%10, db=di%12;
    const P={year:pillar(ys,yb),month:pillar(ms,mb),day:pillar(ds,db)};
    if(hourIdx!=null) P.hour=pillar(((ds%5)*2+hourIdx)%10,hourIdx);
    const count={木:0,火:0,土:0,金:0,水:0};
    Object.values(P).forEach(p=>p.els.forEach(e=>count[e]++));
    const order=["木","火","土","金","水"];
    const min=Math.min(...order.map(e=>count[e])), max=Math.max(...order.map(e=>count[e]));
    return {pillars:P,count,
      need:order.find(e=>count[e]===min),   // 채울 기운: 가장 적은 오행
      avoid:order.find(e=>count[e]===max),  // 피할 기운: 가장 많은 오행
      dayMaster:STEM[ds],dayMasterEl:STEM_EL[ds]};
  }
  function today(date=new Date()){const k=new Date(date.getTime()+(9*60+date.getTimezoneOffset())*60000);
    const di=(jdn(k.getFullYear(),k.getMonth()+1,k.getDate())+49)%60;return pillar(di%10,di%12)}
  return {calc,today};
})();
if(typeof module!=='undefined')module.exports=Manse;
