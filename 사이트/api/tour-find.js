/* (임시) 관광공사 키워드 검색·상세 — 대전 명소 자료 모으기용. 자료를 다 모으면 지워요.
   GET api/tour-find?q=국립중앙과학관   → 대전 주소인 곳만 5곳
   GET api/tour-find?id=콘텐츠ID        → 공식 개요(overview)·대표 사진·저작권 유형 */
const B = 'https://apis.data.go.kr/B551011/KorService2/';
const json = (s, o) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, s-maxage=86400' } });
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  let key = String(process.env.TOUR_API_KEY || '').trim();
  if (!key) return json(503, { error: 'no key' });
  if (key.includes('%')) { try { key = decodeURIComponent(key); } catch {} }
  const base = { serviceKey: key, MobileOS: 'ETC', MobileApp: 'sowongil', _type: 'json' };
  const get = async (op, p) => { const r = await fetch(B + op + '?' + new URLSearchParams({ ...base, ...p }), { signal: AbortSignal.timeout(8000) }); const t = await r.text(); try { return JSON.parse(t); } catch { return { raw: t.slice(0, 200) }; } };
  const items = d => { const x = d?.response?.body?.items?.item; return Array.isArray(x) ? x : x ? [x] : []; };
  if (q.get('id')) {
    const d = await get('detailCommon2', { contentId: String(q.get('id')).slice(0, 12) });
    const x = items(d)[0];
    if (!x) return json(404, { error: 'none', raw: d.raw || d?.response?.header });
    return json(200, { title: x.title, addr: x.addr1, overview: x.overview, img: x.firstimage, cpyrht: x.cpyrhtDivCd, lat: +x.mapy, lon: +x.mapx, tel: x.tel, homepage: x.homepage });
  }
  const kw = String(q.get('q') || '').slice(0, 40);
  if (!kw) return json(400, { error: 'q' });
  const d = await get('searchKeyword2', { keyword: kw, numOfRows: '20', pageNo: '1', arrange: 'A' });
  const list = items(d).filter(x => String(x.addr1 || '').startsWith('대전')).slice(0, 5)
    .map(x => ({ id: x.contentid, type: x.contenttypeid, title: x.title, addr: x.addr1, lat: +x.mapy, lon: +x.mapx, img: x.firstimage, cpyrht: x.cpyrhtDivCd }));
  return json(200, { items: list, raw: list.length ? undefined : (d.raw || d?.response?.header) });
}
