/* 윤 도령 코스 채팅 (Vercel 함수) — 코스 화면의 '윤 도령과 코스 짜기'가 부르는 곳.
   - Claude 는 _claude.js 로 불러요 (ANTHROPIC_API_KEY 환경변수 → 없으면 AI Gateway). 키는 코드·저장소에 없어요.
   - 오류·한도면 503/429 → 화면은 '질문에 답해서 코스 짜기'로 이어져요.
   - 공개 주소라 모델·답 길이·도구(set_course 하나)를 여기서 고정하고, 한 사람 하루 30번·전체 하루 300번까지만. */
import { json, overLimit, callClaude } from './_claude.js';
const MODEL = 'claude-sonnet-5-5';

function cleanMsg(m) {
  const role = m && m.role === 'assistant' ? 'assistant' : 'user';
  if (typeof m.content === 'string') return { role, content: m.content.slice(0, 40000) };
  if (!Array.isArray(m.content)) return null;
  const content = m.content.slice(0, 12).map(b => {
    if (b.type === 'text') return { type: 'text', text: String(b.text || '').slice(0, 8000) };
    // 도구를 쓴 차례를 이어 갈 때는 Claude 가 앞에서 낸 생각 블록을 그대로 돌려줘야 해요(서명으로 확인됨)
    if (role === 'assistant' && b.type === 'thinking') return { type: 'thinking', thinking: String(b.thinking || ''), signature: String(b.signature || '') };
    if (role === 'assistant' && b.type === 'redacted_thinking') return { type: 'redacted_thinking', data: String(b.data || '') };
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
  // 도구 결과를 돌려주는 두 번째 호출은 세지 않아요(한 번 말 걸기 = 1번)
  const last = messages[messages.length - 1];
  const isToolReturn = Array.isArray(last.content) && last.content.some(b => b.type === 'tool_result');
  if (!isToolReturn && overLimit(request, 'chat', 30, 300)) return json(429, { error: 'daily limit' });
  try {
    const out = await callClaude(request, {
      model: MODEL, max_tokens: 1500, messages,
      ...(tool ? { tools: [{ name: 'set_course', description: String(tool.description || '').slice(0, 300), input_schema: tool.inputSchema || tool.input_schema }] } : {}),
    });
    return json(200, { content: out.content || [], stop_reason: out.stop_reason });
  } catch (e) {
    return json(e.status === 429 ? 429 : 503, { error: 'unavailable' });
  }
}
