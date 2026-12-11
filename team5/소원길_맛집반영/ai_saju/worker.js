// Cloudflare Worker: 소원길 AI 사주 풀이 프록시 (무료: Workers Free + Gemini API 무료 등급)
// 키는 코드에 넣지 말고: npx wrangler secret put GEMINI_KEY
// 허용 도메인만 호출되게 ALLOW 수정
const ALLOW=['https://claude.ai','https://gayeonit4usgy.github.io'];
const MODEL='gemini-2.5-flash';
export default{async fetch(req,env){
 const o=req.headers.get('Origin')||'';const cors={'Access-Control-Allow-Origin':ALLOW.some(a=>o.startsWith(a)||o.endsWith('claudeusercontent.com'))?o:ALLOW[0],'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return new Response('POST only',{status:405,headers:cors});
 const b=await req.json().catch(()=>null);if(!b||!b.pillars)return new Response('bad request',{status:400,headers:cors});
 const sys='너는 소원길의 아기 호랑이 안내자 범이야. 반말로 다정하게, 6~8문장. 입력된 사주 여덟 글자와 오행 개수만 근거로 성향, 부족한 기운, 채우는 방법을 말하고, 추천 명당 3곳 중 하나를 골라 이유를 붙여. 건강·돈·사망·결혼 시기 같은 단정 예언 금지. 마지막 줄은 "재미로 보는 풀이야"로 끝내.';
 const user=JSON.stringify({성별:b.gender,사주:b.pillars,오행개수:b.counts,부족한기운:b.need,고민:b.worry,추천명당:b.places});
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent?key='+env.GEMINI_KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts:[{text:user}]}],generationConfig:{temperature:0.8,maxOutputTokens:600}})});
 const j=await r.json();const text=j?.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'지금은 범이가 잠깐 쉬는 중이야. 조금 뒤에 다시 물어봐!';
 return new Response(JSON.stringify({text}),{headers:{...cors,'Content-Type':'application/json'}});}};
