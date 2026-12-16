/* Claude 부르기 공통 (이름이 _ 로 시작해서 주소로는 안 열려요)
   - Vercel 환경변수 ANTHROPIC_API_KEY 가 있으면 Claude API 를 바로 불러요 (Max 요금제 API 크레딧).
   - 없으면 Vercel AI Gateway(OIDC)로 시도해요.
   - 공개 사이트라 하루 횟수를 서버 인스턴스마다 세서 막아요(접속 주소는 해시로만). 서버가 새로 뜨면 0부터 다시 세요. */
import { createHash } from 'node:crypto';

export const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const COUNT = new Map();
export function overLimit(request, name, perPerson, total) {
  const day = new Date().toISOString().slice(0, 10);
  for (const k of COUNT.keys()) if (!k.startsWith(day)) COUNT.delete(k);
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '?';
  const who = createHash('sha256').update(day + ip).digest('hex').slice(0, 16);
  const kp = `${day}/${name}/${who}`, kt = `${day}/${name}/total`;
  const m = COUNT.get(kp) || 0, a = COUNT.get(kt) || 0;
  if (m >= perPerson || a >= total) return true;
  COUNT.set(kp, m + 1); COUNT.set(kt, a + 1);
  return false;
}

/* model: 'claude-sonnet-5-5' 처럼. 반환: Claude 응답 JSON. 실패하면 Error(status) */
export async function callClaude(request, body) {
  const key = (process.env.ANTHROPIC_API_KEY || '').trim();
  let url, headers, payload = body;
  if (key) {
    url = 'https://api.anthropic.com/v1/messages';
    headers = { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
  } else {
    const token = request.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN;
    if (!token) { const e = new Error('no auth'); e.status = 503; throw e; }
    url = 'https://ai-gateway.vercel.sh/v1/messages';
    headers = { 'Authorization': `Bearer ${token}`, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
    payload = { ...body, model: 'anthropic/' + body.model.replace(/^claude-(\w+)-(\d+)-(\d+)$/, 'claude-$1-$2.$3') };
  }
  const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(50000) });
  if (!r.ok) {
    const t = (await r.text()).slice(0, 300);
    console.error('Claude 호출 오류', r.status, t);
    const e = new Error('claude ' + r.status); e.status = r.status; e.body = t; throw e;
  }
  return r.json();
}
