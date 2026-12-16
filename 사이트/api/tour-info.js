/* 관광공사 장소 소개글 (Vercel 함수) — 이름이 같은 대전 관광지의 소개글(overview)을 가져와요.
   GET api/tour-info?q=대청호 명상정원
   - 전해지는 이야기가 공식 소개에 있는지 확인할 때 써요. 못 찾으면 404.
   - 인증키는 Vercel 환경변수 TOUR_API_KEY 에만 있어요. */
const B = 'https://apis.data.go.kr/B551011/KorService2/';
const json = (s, o, c) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': c ? 'public, s-maxage=86400, max-age=3600' : 'no-store' } });
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const kw = String(q.get('q') || '').slice(0, 30).trim();
  if (kw.length < 2) return json(400, { error: 'q' });
  let key = String(process.env.TOUR_API_KEY || '').trim();
  if (!key) return json(503, { error: 'no key' });
  if (key.includes('%')) { try { key = decodeURIComponent(key); } catch {} }
  const base = { serviceKey: key, MobileOS: 'ETC', MobileApp: 'sowongil', _type: 'json', numOfRows: '20', pageNo: '1' };
  const get = async (op, p) => { try { const r = await fetch(B + op + '?' + new URLSearchParams({ ...base, ...p }), { signal: AbortSignal.timeout(8000) }); const d = JSON.parse(await r.text()); const x = d?.response?.body?.items?.item; return Array.isArray(x) ? x : x ? [x] : []; } catch { return []; } };
  const list = (await get('searchKeyword2', { keyword: kw })).filter(x => String(x.addr1 || '').startsWith('대전'));
  if (!list.length) return json(404, { error: 'none' }, true);
  const out = [];
  for (const x of list.slice(0, 3)) {
    const d = (await get('detailCommon2', { contentId: String(x.contentid) }))[0] || {};
    out.push({ title: x.title, addr: x.addr1, overview: String(d.overview || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() });
  }
  return json(200, { items: out }, true);
}
