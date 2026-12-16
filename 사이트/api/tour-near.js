/* 관광공사 실시간 주변 정보 (Vercel 함수) — 윤 도령 코스 채팅이 부르는 곳.
   - 공공데이터포털 '한국관광공사_국문 관광정보 서비스(KorService2)'의 위치기반 관광정보(locationBasedList2)를 써요.
   - 인증키는 Vercel 환경변수 TOUR_API_KEY 에만 있어요(사이트·GitHub 에는 없음). 없으면 503 → 채팅은 원래 자료만 씀.
   - GET api/tour-near?lat=36.3&lon=127.4&type=12  (12 관광지 · 14 문화시설 · 15 축제 · 39 음식점), 반경 5km 이내 가까운 순 10곳.
   - 같은 질문은 하루 동안 저장해 둬서(CDN 캐시) 공공데이터 하루 호출 한도를 아껴요. */
const BASE = 'https://apis.data.go.kr/B551011/KorService2/locationBasedList2';
const TYPES = new Set(['12', '14', '15', '39']);

const json = (status, obj, cache) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cache ? 'public, s-maxage=86400, max-age=3600' : 'no-store' } });

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const lat = Number(q.get('lat')), lon = Number(q.get('lon')), type = String(q.get('type') || '12');
  // 충청권(대전·세종·충남·충북) 근처만 받아요
  if (!(lat > 35.5 && lat < 37.6 && lon > 125.8 && lon < 128.7) || !TYPES.has(type)) return json(400, { error: 'bad params' });
  let key = String(process.env.TOUR_API_KEY || process.env.DATA_GO_KR_KEY || '').trim();
  if (!key) return json(503, { error: 'no key' });
  if (key.includes('%')) { try { key = decodeURIComponent(key); } catch {} }   // '인코딩' 키를 넣어도 되게
  const u = new URLSearchParams({ serviceKey: key, MobileOS: 'ETC', MobileApp: 'sowongil', _type: 'json',
    mapX: lon.toFixed(5), mapY: lat.toFixed(5), radius: '5000', contentTypeId: type, arrange: 'E', numOfRows: '10', pageNo: '1' });
  try {
    const r = await fetch(`${BASE}?${u}`, { signal: AbortSignal.timeout(8000) });
    const t = await r.text();
    let d; try { d = JSON.parse(t); } catch { console.error('관광 API 응답이 JSON 이 아님', r.status, t.slice(0, 200)); return json(503, { error: 'bad response' }); }
    // 관광공사가 오류(한도·과부하 등)를 주면 저장하지 않고 503 → 다음에 다시 물어봄
    const code = String(d?.response?.header?.resultCode ?? d?.resultCode ?? '');
    if (code && code !== '0000' && code !== '00') { console.error('관광 API 결과 코드', code, String(d?.response?.header?.resultMsg || d?.resultMsg || '').slice(0, 120)); return json(503, { error: 'upstream ' + code }); }
    const items = d?.response?.body?.items?.item;
    const list = (Array.isArray(items) ? items : items ? [items] : []).map(x => ({
      name: String(x.title || '').slice(0, 60), addr: String(x.addr1 || '').slice(0, 80),
      km: Math.round(Number(x.dist || 0) / 100) / 10, lat: Number(x.mapy) || null, lon: Number(x.mapx) || null,
      tel: String(x.tel || '').slice(0, 30), type,
    })).filter(x => x.name);
    // 빈 목록은 하루 동안 저장하지 않아요 (잠깐 실패한 빈 대답이 하루 내내 남지 않게)
    return json(200, { items: list }, list.length > 0);
  } catch (e) {
    console.error('관광 API 오류', e && e.name, e && e.message);
    return json(503, { error: 'unavailable' });
  }
}
