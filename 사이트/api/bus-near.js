/* 명당 근처 버스 정류장과 지나는 버스 번호 (Vercel 함수) — 국토교통부 TAGO 버스정류소정보
   GET api/bus-near?lat=36.37&lon=127.38
   - 좌표 근처 정류장(getCrdntPrxmtSttnList) 가까운 3곳 → 정류장마다 지나는 노선(getSttnThrghRouteList)
   - 인증키는 Vercel 환경변수 TAGO_API_KEY (없으면 같은 공공데이터포털 계정 키인 TOUR_API_KEY)에만 있어요.
   - 하루 동안 CDN 에 저장해서 호출 한도를 아껴요. */
const B = 'https://apis.data.go.kr/1613000/BusSttnInfoInqireService/';
const json = (s, o, c) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': c ? 'public, s-maxage=86400, max-age=3600' : 'no-store' } });
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const lat = Number(q.get('lat')), lon = Number(q.get('lon'));
  if (!(lat > 35.5 && lat < 37.6 && lon > 126 && lon < 128.7)) return json(400, { error: 'lat/lon' });
  let key = String(process.env.TAGO_API_KEY || process.env.TOUR_API_KEY || '').trim();
  if (!key) return json(503, { error: 'no key' });
  if (key.includes('%')) { try { key = decodeURIComponent(key); } catch {} }
  const base = { serviceKey: key, _type: 'json', numOfRows: '30', pageNo: '1' };
  let fail = '', raw = '';
  const get = async (op, p) => { try { const r = await fetch(B + op + '?' + new URLSearchParams({ ...base, ...p }), { signal: AbortSignal.timeout(8000) }); const t = await r.text(); if (!raw) raw = r.status + ' ' + t.slice(0, 300); let d; try { d = JSON.parse(t); } catch { fail = r.status + ' ' + t.slice(0, 120).replace(/<[^>]+>/g, ' ').trim(); return []; } const h = d?.response?.header; if (h && h.resultCode && h.resultCode !== '00') fail = h.resultCode + ' ' + (h.resultMsg || ''); const x = d?.response?.body?.items?.item; return Array.isArray(x) ? x : x ? [x] : []; } catch (e) { fail = 'fetch ' + (e?.name || ''); return []; } };
  const stops = await get('getCrdntPrxmtSttnList', { gpsLati: lat.toFixed(6), gpsLong: lon.toFixed(6) });
  if (!stops.length) return json(fail ? 502 : 404, { error: fail ? 'api' : 'none', detail: fail, ...(q.get('debug') ? { raw: raw.replace(/serviceKey=[^&"\s]+/g, '') } : {}) }, !fail && !q.get('debug'));
  const d2 = s => (Number(s.gpslati) - lat) ** 2 + ((Number(s.gpslong) - lon) * 0.8) ** 2;
  const near = stops.slice().sort((a, b) => d2(a) - d2(b)).slice(0, 3);
  const out = [];
  for (const s of near) {
    const routes = await get('getSttnThrghRouteList', { cityCode: String(s.citycode), nodeid: String(s.nodeid) });
    const km = Math.sqrt(d2(s)) * 111;
    out.push({ name: s.nodenm, no: s.nodeno || '', km: Math.round(km * 10) / 10, lat: Number(s.gpslati), lon: Number(s.gpslong),
      routes: [...new Set(routes.map(r => String(r.routeno)))].slice(0, 12) });
  }
  return json(200, { stops: out, src: '국토교통부 TAGO' }, true);
}
