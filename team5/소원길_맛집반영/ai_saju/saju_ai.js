/* 소원길 화면용: 만세력 계산(manse.js)은 그대로 쓰고, 풀이 문장만 AI에게 맡긴다.
   생년월일·이름은 보내지 않고 여덟 글자·오행 개수만 보낸다(개인정보 최소화). */
window.SAJU_AI_URL='https://<내-워커>.workers.dev';
window.askSajuAI=async function({gender,pillars,counts,need,worry,places}){
 try{const r=await fetch(SAJU_AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gender,pillars,counts,need,worry,places})});
  if(!r.ok)throw 0;return (await r.json()).text;}catch(e){return null}}; // null이면 기존 규칙 풀이로 대체
