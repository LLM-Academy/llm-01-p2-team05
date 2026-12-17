/* 대전 추가 명당(61~80) 코스 재료 — 관광공사 실시간 정보(api/tour-near)로 채워요.
   - 먹거리: 근처 음식점(type 39)을 가게 이름으로 기운을 나눠 씀 (이름으로 알 수 없으면 기운 표시 없이 '식당')
   - 둘러볼 곳: 근처 관광지(type 12) 중 이미 명당인 곳은 빼고 가까운 순 4곳
   - 페이지가 열리고 조금 뒤 한 번만 불러와 window.AROUND 에 넣어 둬요 (CDN 캐시라 호출 한도 부담 적음)
   - Vercel 사이트에서만 동작해요 (api 함수가 있는 곳) */
(function(){
  if(!/\.vercel\.app$/.test(location.hostname))return;
  var R=[[/카페|커피|베이커리|빵|제과|케이크|디저트|티룸|찻집|다방/,'카페','土'],
    [/쌈|나물|보리밥|산채|채식|비빔|콩나물/,'쌈·나물','木'],
    [/숯불|숯골|구이|갈비|삼겹|불고기|짬뽕|닭갈비|돈까스|마라|방콕|치앙마이|오리/,'구이·빨간 양념','火'],
    [/칼국수|수제비|두부|냉면|면옥|밀면|국밥|설렁탕|순대|콩국수|만두|소바|우동/,'칼국수·면·국밥','金'],
    [/장어|코다리|추어|어죽|활어|회타운|게장|전복|해물|생선|아구|매운탕|민물/,'물에서 온 음식','水'],
    [/돌솥밥|한정식|정식|밥상|떡|시골/,'밥상·한정식','土']];
  function near(p,type){return fetch('api/tour-near?lat='+p.lat+'&lon='+p.lon+'&type='+type).then(function(r){return r.ok?r.json():{}}).then(function(d){return d.items||[]}).catch(function(){return []})}
  function fill(p){
    var A=window.AROUND||(window.AROUND={});if(A[p.id]&&A[p.id].live)return Promise.resolve();
    var names={};(window.PLACES||[]).forEach(function(q){names[q.name]=1});
    return Promise.all([near(p,39),near(p,12)]).then(function(res){
      var eats=res[0].slice(0,8).map(function(x){var r=R.find(function(r){return r[0].test(x.name)});
        return {n:x.name,m:r?r[1]:'식당',el:r?r[2]:'',lat:x.lat,lon:x.lon,tel:x.tel||''}});
      var spots=res[1].filter(function(x){return !names[x.name]}).slice(0,4).map(function(x){
        return {n:x.name,k:'관광지',s:'관광공사 관광지 정보에 올라 있는 곳이야 ('+p.name.replace(/\s*\(.*?\)/g,'')+'에서 약 '+x.km+'km)',lat:x.lat,lon:x.lon,tel:x.tel||'',q:'대전 '+x.name.replace(/\(.*?\)/g,'')}});
      if(eats.length||spots.length)A[p.id]={eats:eats,shop:'',spots:spots,live:1};
    })}
  window.djAroundFill=fill;
  /* 한꺼번에 묻지 않고 한 곳씩 차례로 (관광공사가 몰리면 빈 대답을 줄 때가 있어요) */
  setTimeout(function(){var q=(window.PLACES||[]).filter(function(p){return p&&p.id>=61});
    (function next(){var p=q.shift();if(!p)return;fill(p).then(function(){setTimeout(next,150)},function(){setTimeout(next,150)})})()},1500);
})();
