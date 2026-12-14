/* 캐릭터 말투
   - 윤 도령: INTJ, 점잖고 차분한 사극톤(하게체). 따뜻하지만 조용조용. 상대는 이름으로 부름.
   - 범이: ENFP, 들뜨고 다정한 아기 호랑이. 문장 끝 말버릇 '~범!'
   대사를 화면에 띄우기 직전에 이 함수를 거쳐서, 대본이 어디에 있든 같은 말투로 나오게 함. */
(function(){
const H='[가-힣]';
/* 문장 끝: 마침표·느낌표·물음표·줄임표, 태그 시작, 또는 줄 끝 */
const E='(?=\\s*(?:[.!…~]|<|$))';
const Q='(?=\\s*\\?)';
const rx=(s,f='g')=>new RegExp(s,f);
/* 부를 이름: 사용자가 넣은 이름, 없으면 '손님'. 받침에 따라 조사 맞춤 */
function nm(){try{const n=(typeof state!=='undefined'&&state.name)||(typeof story!=='undefined'&&story.name)||'';return String(n).trim()||'손님'}catch(e){return '손님'}}
function bat(w){const k=w.charCodeAt(w.length-1)-44032;return k>=0&&k<=11171&&k%28>0}
function callName(w){const n=nm(),b=bat(n);
  const J={'너는':b?'은':'는','너한테':'에게','너하고':b?'과':'와','너랑':b?'과':'와','너를':b?'을':'를','너도':'도','너의':'의','너 자신':' 자신','네가':b?'이':'가','네':'의'};
  return n+J[w]}
const YUN=[
  [rx('뭐야'+Q),'무엇인가'],[rx('이야'+Q),'인가'],[rx('(?<=[가-힣])야'+Q),'인가'],[rx('줄래'+Q),'주겠나'],[rx('할래'+Q),'하겠나'],[rx('볼래'+Q),'보겠나'],[rx('갈래'+Q),'가겠나'],
  [rx('해'+Q),'하는가'],[rx('(?<=\\s)가'+Q),'가는가'],[rx('있어'+Q),'있는가'],[rx('없어'+Q),'없는가'],
  [rx('^이야'+E),'일세'],[rx('^야'+E),'일세'],
  /* '너'는 이름으로 부름 (이름이 없으면 '손님') */
  [/(^|[\s(>"'])(너는|너한테|너하고|너랑|너를|너도|너의|너 자신|네가(?=\s)|네(?= [가-힣<]))(?=\s|$|[가-힣<])/g,(m,p,w)=>p+callName(w)],
  [rx('알려 줄게'+E),'알려 주겠네'],[rx('해 줄게'+E),'해 주겠네'],[rx('줄게'+E),'주겠네'],[rx('볼게'+E),'보겠네'],[rx('할게'+E),'하겠네'],[rx('갈게'+E),'가겠네'],
  [rx('아니야'+E),'아닐세'],[rx('거야'+E),'것일세'],[rx('건 아니고'),'건 아니고'],
  [rx('(?<=\\S)이야'+E),'일세'],[rx('넘쳐'+E),'넘치네'],[rx('불러'+E),'부르네'],[rx('몰라'+E),'모르네'],[rx('(?<=[가-힣a-zA-Z0-9)\\]>])야'+E),'일세'],
  [rx('지쳐'+E),'지치네'],[/^좋아,/,'좋네,'],[rx('^맞아'+E),'그렇지'],[rx('(?<=\\s)맞아'+E),'맞네'],
  [rx('있어'+E),'있네'],[rx('없어'+E),'없네'],[rx('같아'+E),'같네'],[rx('좋아'+E),'좋네'],[rx('많아'+E),'많네'],[rx('넉넉해'+E),'넉넉하네'],
  [rx('(?<=\\s)가'+E),'가 보게'],[rx('봐'+E),'보게'],[rx('앉아'+E),'앉게'],[rx('따라와'+E),'따라오게'],[rx('와'+E),'오게'],[rx('줘'+E),'주게'],[rx('지켜'+E),'지키게'],
  [rx('(?<='+H+')자'+E),'세'],[rx('돼'+E),'되네'],[rx('해'+E),'하네'],[rx('워'+E),'우네'],[rx('겨'+E),'기네'],
  [rx('(?<='+H+')어'+E),'네'],[rx('(?<=[가-힣])아'+E),'네']
];
function yun(t){t=String(t);
  /* 태그는 건드리지 않고 글자 부분만 바꿈 */
  return t.split(/(<[^>]+>)/).map((seg,i,a)=>{if(/^</.test(seg))return seg;let s=seg;const last=i===a.length-1;
    for(const [re,to] of YUN)s=s.replace(re,to);
    s=s.replace(new RegExp('([가-힣])게'+E,'g'),(m0,c)=>{const k=c.charCodeAt(0)-44032;return k>=0&&k%28===8?String.fromCharCode(c.charCodeAt(0)-8)+'겠네':m0});return s}).join('')}
/* 범이: 마지막 문장 끝에 '범' 말버릇, 마침표는 느낌표로 */
function hong(t){t=String(t);if(/범[!?~]|범$|범\s*[🐯🐾✨💛]/.test(t.replace(/<[^>]+>/g,'')))return t;
  const m=t.match(/^([\s\S]*?[가-힣])((?:\s*(?:<[^>]+>|[.!?~…]|[\u{1F300}-\u{1FAFF}☀-➿️]))*\s*)$/u);
  if(!m)return t;let tail=m[2];if(/^\s*\.\s*$/.test(tail.replace(/<[^>]+>/g,'')))tail=tail.replace('.','!');
  if(!/[.!?~…]/.test(tail.replace(/<[^>]+>/g,'')))tail='!'+tail;
  return m[1]+'범'+tail}
window.VOICE={yun,hong,say:(who,t)=>/^(윤|y|yun)$/.test(who)?yun(t):/^(범이|b|hong|범)$/.test(who)?hong(t):t};
})();
