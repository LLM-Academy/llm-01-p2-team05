/* 윤 도령 코스 채팅 (Vercel 함수) — 코스 화면의 '윤 도령과 코스 짜기'가 부르는 곳.
   - Vercel AI Gateway 로 Claude 를 불러요. API 키는 코드·저장소에 없고, Vercel 이 배포마다 주는 OIDC 토큰으로 인증해요.
   - 요금은 Vercel 팀의 AI Gateway 크레딧(무료 크레딧 포함)에서 빠져요. 크레딧이 없거나 오류면 503 → 화면은 '질문에 답해서 코스 짜기'로 이어져요.
   - 공개 주소라 모델·답 길이·도구(set_course 하나)를 여기서 고정해요. */
const MODEL = 'anthropic/claude-haiku-5.5';
const GATEWAY = 'https://ai-gateway.vercel.sh/v1/messages';

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

// 화면에서 온 대화를 Claude 형식으로 정리(글·도구 호출·도구 결과만, 길이 제한)
function cleanMsg(m) {
  const role = m && m.role === 'assistant' ? 'assistant' : 'user';
  if (typeof m.content === 'string') return { role, content: m.content.slice(0, 40000) };
  if (!Array.isArray(m.content)) return null;
  const content = m.content.slice(0, 8).map(b => {
    if (b.type === 'text') return { type: 'text', text: String(b.text || '').slice(0, 8000) };
    if (b.type === 'tool_use' && b.name === 'set_course') return { type: 'tool_use', id: String(b.id).slice(0, 100), name: 'set_course', input: b.input || {} };
    if (b.type === 'tool_result') return { type: 'tool_result', tool_use_id: String(b.tool_use_id).slice(0, 100), content: String(b.content || '').slice(0, 500), ...(b.is_error ? { is_error: true } : {}) };
    return null;
  }).filter(Boolean);
  return content.length ? { role, content } : null;
}

export async function POST(request) {
  let d;
  try {
    const raw = await request.text();
    if (raw.length > 120000) return json(413, { error: 'too large' });
    d = JSON.parse(raw || '{}');
  } catch { return json(400, { error: 'bad json' }); }
  const messages = (Array.isArray(d.messages) ? d.messages : []).slice(-24).map(cleanMsg).filter(Boolean);
  if (!messages.length || messages[0].role !== 'user') return json(400, { error: 'missing messages' });
  const tool = (Array.isArray(d.tools) ? d.tools : []).find(t => t && t.name === 'set_course');

  const token = request.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return json(503, { error: 'no gateway auth' });

  try {
    const r = await fetch(GATEWAY, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODEL, max_tokens: 1200, messages,
        ...(tool ? { tools: [{ name: 'set_course', description: String(tool.description || '').slice(0, 300), input_schema: tool.inputSchema || tool.input_schema }] } : {}),
      }),
      signal: AbortSignal.timeout(40000),
    });
    if (!r.ok) {
      console.error('AI Gateway 오류', r.status, (await r.text()).slice(0, 300));
      return json(r.status === 429 ? 429 : 503, { error: 'gateway ' + r.status });
    }
    const out = await r.json();
    return json(200, { content: out.content || [], stop_reason: out.stop_reason });
  } catch (e) {
    console.error('윤 도령 채팅 함수 오류', e && e.name, e && e.message);
    return json(503, { error: 'unavailable' });
  }
}
