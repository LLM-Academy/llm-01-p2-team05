/* 범이 답장 (Vercel 함수) — netlify/functions/reply.mjs 와 같은 일을 해요.
   - look-back.html(돌아보기)이 POST api/reply 로 보낸 답을 Claude 에 보내 범이 답장을 받아 와요.
   - Claude 는 _claude.js 로 불러요(ANTHROPIC_API_KEY). 오류·한도면 503/429 → 화면이 '예시 답장'을 보여 줘요.
   - 한 사람 하루 5번, 전체 하루 60번까지만. */
import { json, overLimit, callClaude } from './_claude.js';
const MODEL = 'claude-sonnet-5-5';

const SYSTEM = `너는 '소원길' 앱의 안내 캐릭터 범이야. 아기 호랑이고, 반말로 따뜻하고 짧게 말해.
상황: 사용자가 몇 주 전에 고민을 고르고 명당을 추천받았고, 오늘 다시 앱에 들어왔어.
너는 사용자가 지난 고민에 대해 적은 답을 읽고 한 번만 답장해.

규칙
- 답장은 2~3문장. 먼저 사용자가 적은 고민 이야기에 반응해(공감·응원 한두 문장), 그다음 명당 이야기를 해.
- 못 간 이유나 다녀온 이야기만 하고 고민 이야기를 빼면 안 돼. 고민이 먼저, 명당은 그다음이야.
- action 은 지금 고민에 맞는 작은 행동 하나.
- 사주는 직접 계산하지 마. 아래 '사용자 정보'에 있는 값만 써.
- 다음 명당은 반드시 '고를 수 있는 명당' 목록에 있는 id 중 하나로 골라.
- 고민이 바뀌었다면(바뀐 고민이 있으면) 바뀐 걸 먼저 알아주고, 새 고민에 맞춰 답해.
- 안 다녀온 이유가 있으면 그 이유를 알아줘. 시간이 없었으면 지난 명당을 짧게라도 다시 권하고, 멀었으면 가까운 곳이라고 말해 주고, 끌리지 않았으면 새로운 곳을 권해.
- 지난 명당을 다녀왔다면 다녀온 걸 먼저 칭찬하고, 목록의 다른 명당을 권해. 아직 안 다녀왔다면 지난 명당을 다시 권해도 돼.
- 사주가 결과를 보장한다고 말하지 마(재미와 응원의 말투).
- 사용자가 위험하거나 많이 힘든 상황을 말하면, 명당 추천보다 가까운 사람이나 전문 상담(예: 정신건강 위기상담 109)을 먼저 권해.
출력: 다른 말 없이 JSON 한 개만. {"reply": "범이의 답장 2~3문장", "place_id": 고를 수 있는 명당 id(정수), "action": "오늘 해 볼 작은 행동 한 줄"}`;

const s = (v, n = 200) => String(v ?? '').slice(0, n);
function buildPrompt(d) {
  const cands = d.candidates.map(p => `- id ${p.id}: ${s(p.name, 60)} (${s(p.el, 4)}) — ${s(p.title, 120)}`).join('\n');
  const lines = ['사용자 정보', `- 지금 고민: ${s(d.wish, 40)}` + (d.sub ? ` > ${s(d.sub, 60)}` : '')];
  if (d.changed_from) lines.push(`- 바뀌기 전 고민: ${s(d.changed_from, 100)}`);
  lines.push(`- 채울 기운: ${s(d.need, 20)}`, `- 지난 추천 명당: ${s(d.last_place, 60)} (${d.visited ? '다녀옴' : '아직 안 다녀옴'})`);
  if (d.not_visited_reason) lines.push(`- 안 다녀온 이유: ${s(d.not_visited_reason, 100)}`);
  lines.push(`- 지난 방문 뒤 지난 날: ${s(d.days, 6)}일`, '', '고를 수 있는 명당', cands, '', '사용자가 적은 답', `"""${s(d.answer, 300)}"""`);
  return lines.join('\n');
}

export async function POST(request) {
  let d;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return json(413, { error: 'too large' });
    d = JSON.parse(raw || '{}');
  } catch { return json(400, { error: 'bad json' }); }
  if (!Array.isArray(d.candidates) || !d.candidates.length || !String(d.answer ?? '').trim()) return json(400, { error: 'missing fields' });
  d.candidates = d.candidates.slice(0, 10).map(p => ({ ...p, id: Number(p.id) })).filter(p => Number.isInteger(p.id));
  if (!d.candidates.length) return json(400, { error: 'missing fields' });
  if (overLimit(request, 'reply', 5, 60)) return json(429, { error: 'daily limit' });
  try {
    const resp = await callClaude(request, { model: MODEL, max_tokens: 800, system: SYSTEM, messages: [{ role: 'user', content: buildPrompt(d) }] });
    if (resp.stop_reason === 'refusal') return json(503, { error: 'refused' });
    const text = (resp.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return json(503, { error: 'no json' });
    const out = JSON.parse(m[0]);
    if (typeof out.reply !== 'string' || !out.reply.trim()) return json(503, { error: 'no reply' });
    out.place_id = Number(out.place_id);
    if (!d.candidates.some(p => p.id === out.place_id)) out.place_id = d.candidates[0].id;   // 목록 밖 장소는 쓰지 않기
    out.action = String(out.action || '');
    out.mode = 'claude';
    return json(200, out);
  } catch (e) {
    return json(e.status === 429 ? 429 : 503, { error: 'Claude API unavailable' });
  }
}
