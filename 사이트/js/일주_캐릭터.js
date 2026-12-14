/* 일주 캐릭터: 날 기둥(일주)의 띠 동물 12마리 × 천간 색 5가지 = 60가지.
   그림은 동물마다 한 장(img/zodiac/<동물>.webp)에 木·火·土·金·水 다섯 색이 가로로 들어 있음.
   사주를 넣으면 그 캐릭터가 마우스 커서가 되고, 이 기기에는 일주 두 글자만 기억해 둠. */
(function(){
const EN={子:'rat',丑:'ox',寅:'tiger',卯:'rabbit',辰:'dragon',巳:'snake',午:'horse',未:'sheep',申:'monkey',酉:'rooster',戌:'dog',亥:'pig'};
const AR={sheep:.939,dragon:1.136,monkey:.967,ox:1.061,dog:.994,tiger:.827,horse:.788,rooster:.755,rat:.764,rabbit:.633,snake:.758,pig:.988};
const IDX={甲:0,乙:0,丙:1,丁:1,戊:2,己:2,庚:3,辛:3,壬:4,癸:4};
const KEY='mdm_ilju';
const ok=v=>typeof v==='string'&&v.length===2&&IDX[v[0]]!=null&&EN[v[1]];
function cur(){let v=null;
  try{const d=window.state&&state.result&&state.result.saju&&state.result.saju.pillars&&state.result.saju.pillars.day;if(d)v=d.stem+d.branch}catch(e){}
  if(ok(v)){try{localStorage.setItem(KEY,v)}catch(e){}return v}
  try{v=localStorage.getItem(KEY)}catch(e){}return ok(v)?v:null}
const src=v=>'img/zodiac/'+EN[v[1]]+'.webp';
const st=document.createElement('style');
st.textContent='.ilju-pic{display:block;margin:10px auto 2px;background-repeat:no-repeat;background-size:500% 100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18))}';
document.head.appendChild(st);
window.ILJU={
  get:cur,
  /* 말풍선 등에 넣는 캐릭터 그림 */
  pic(v,h){v=v||cur();if(!ok(v))return '';h=h||120;const a=AR[EN[v[1]]]||1;
    return `<span class="ilju-pic" role="img" aria-label="내 일주 캐릭터" style="width:${Math.round(h*a)}px;height:${h}px;background-image:url('${src(v)}');background-position:${IDX[v[0]]*25}% 50%"></span>`},
  /* 마우스 커서를 내 캐릭터로 */
  apply(){const v=cur();if(!v)return;const img=new Image();
    img.onload=()=>{const fw=img.width/5,fh=img.height;
      const make=(S,ring)=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
        if(ring){x.fillStyle='rgba(255,236,170,.55)';x.beginPath();x.arc(S/2,S/2,S/2-1,0,Math.PI*2);x.fill()}
        const sc=Math.min((S-4)/fw,(S-4)/fh),w=fw*sc,h=fh*sc;x.drawImage(img,IDX[v[0]]*fw,0,fw,fh,(S-w)/2,(S-h)/2,w,h);return c.toDataURL('image/png')};
      const u=make(44,false),u2=make(48,true);
      let s=document.getElementById('ilju-cursor');if(!s){s=document.createElement('style');s.id='ilju-cursor';document.head.appendChild(s)}
      s.textContent=`*{cursor:url(${u}) 8 6,auto}input,textarea,[contenteditable=true]{cursor:text}`+
        `a,button,[onclick],[role=button],select,summary,label{cursor:url(${u2}) 10 8,pointer!important}`};
    img.src=src(v)}
};
try{if(matchMedia('(pointer:fine)').matches)ILJU.apply()}catch(e){}
})();
