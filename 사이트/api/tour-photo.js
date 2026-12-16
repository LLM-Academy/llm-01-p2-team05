/* 관광공사 실시간 대표 사진 (Vercel 함수) — 사진이 없는 대전 추가 명당에 한국관광공사 대표 사진을 찾아 보여 줘요.
   GET api/tour-photo?q=쌍청당&lat=36.36&lon=127.43
   - 이름으로 찾고(searchKeyword2), 없으면 좌표 1km 안(locationBasedList2)에서 이름이 겹치는 곳만 써요.
   - 이름이 안 맞는 남의 사진은 쓰지 않아요. 못 찾으면 404 → 화면은 기운 색 카드 그대로.
   - 인증키는 Vercel 환경변수 TOUR_API_KEY 에만 있어요. 하루 동안 저장(CDN 캐시)해서 호출 한도를 아껴요. */
const B = 'https://apis.data.go.kr/B551011/KorService2/';
const json = (s, o, c) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': c ? 'public, s-maxage=86400, max-age=3600' : 'no-store' } });
const core = n => String(n).replace(/\(.*?\)|'.*?'/g, ' ').replace(/대전|본점|일원|마을|공원|선생/g, ' ').split(/[\s·]+/).filter(w => w.length >= 2);
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const name = String(q.get('q') || '').slice(0, 40), lat = Number(q.get('lat')), lon = Number(q.get('lon'));
  const words = core(name);
  if (!words.length) return json(400, { error: 'q' });
  let key = String(process.env.TOUR_API_KEY || '').trim();
  if (!key) return json(503, { error: 'no key' });
  if (key.includes('%')) { try { key = decodeURIComponent(key); } catch {} }
  const base = { serviceKey: key, MobileOS: 'ETC', MobileApp: 'sowongil', _type: 'json', numOfRows: '30', pageNo: '1' };
  const get = async (op, p) => { try { const r = await fetch(B + op + '?' + new URLSearchParams({ ...base, ...p }), { signal: AbortSignal.timeout(8000) }); const d = JSON.parse(await r.text()); const x = d?.response?.body?.items?.item; return Array.isArray(x) ? x : x ? [x] : []; } catch { return []; } };
  // 이름이 통째로 겹칠 때만 같은 곳으로 봐요 (예: '산디마을오토캠핑장'은 '장동 산디마을 돌탑'이 아님)
  const norm = t => String(t).replace(/\(.*?\)/g, '').replace(/[\s'·]/g, '');
  const full = norm(name);
  const ok = x => { const t = norm(x.title); return x.firstimage && String(x.addr1 || '').startsWith('대전') && t.length >= 3 && (t.includes(full) || full.includes(t)); };
  let hit = null;
  for (const w of words) { hit = (await get('searchKeyword2', { keyword: w })).find(ok); if (hit) break; }
  if (!hit && lat > 35.5 && lat < 37.6 && lon > 126 && lon < 128.7)
    hit = (await get('locationBasedList2', { mapX: lon.toFixed(5), mapY: lat.toFixed(5), radius: '1000', arrange: 'E' })).find(ok);
  if (!hit) return json(404, { error: 'none' }, true);
  return json(200, { f: hit.firstimage, title: hit.title, lic: hit.cpyrhtDivCd === 'Type3' ? '공공누리 제3유형' : '공공누리 제1유형', by: '한국관광공사' }, true);
}
