/* 범이의 장소 이야기 (Vercel 함수) — netlify/functions/place_talk.mjs 와 같은 일을 해요.
   - 걷기 게임(game/index.html)이 POST api/place-talk 로 { id, asked } 를 보내요.
   - 장소 자료는 netlify/functions/place_facts.json 만 쓰고, Claude 가 웹 검색으로 한 가지 주제를 조사해 범이 말투 1~2문장으로 답해요.
   - Claude 는 _claude.js 로 불러요(ANTHROPIC_API_KEY). 오류·한도면 503 → 게임이 준비해 둔 이야기를 보여 줘요.
   - 한 사람 하루 9번, 전체 하루 100번까지만. */
import { json, overLimit, callClaude } from './_claude.js';
import FACTS from '../netlify/functions/place_facts.json' with { type: 'json' };
const MODEL = 'claude-sonnet-5-5';
const BANNED = /반드시|무조건|100%|보장|과학적|진단|큰일|망한|불행|저주/;
const TOPICS = ['이름의 유래', '얽힌 전설이나 옛이야기', '역사 속 사건이나 인물', '건축·생김새의 특징',
  '자연(나무·물·바위·지형)', '계절마다 볼 만한 풍경', '잘 모르는 숨은 볼거리', '문화재 지정이나 기록'];

const SYSTEM = `너는 '소원길' 걷기 게임의 안내 캐릭터 범이야. 들뜨고 다정한 아기 호랑이(ENFP)고, 반말로 말해.
말버릇: 마지막 문장 끝을 '~범!'으로 끝내(예: "돌만 쌓아서 장마도 버틴대범!").
사용자가 지금 서 있는 명당에 대해 "더 알고 싶어"라고 했어. 주어진 주제로 그 장소를 웹 검색으로 조사해서 재미있는 이야기 하나를 들려줘.

규칙
- 답은 한국어 1~2문장, 모두 합쳐 90자 안쪽. 인사·서론 없이 이야기만.
- 검색에서 확인한 사실이나 아래 '장소 자료'에 있는 내용만 말해. 확인 못 한 숫자·연도·이름은 지어내지 마.
- 주제에 맞는 내용을 못 찾으면 '장소 자료' 안에서 아직 안 한 이야기를 골라.
- '이미 들려준 이야기'와 겹치지 않게 해.
- 전설은 "~래", "~다나" 처럼 전해지는 이야기라는 게 드러나게 말해.
- 운이나 결과를 장담하는 말, 겁주는 말은 쓰지 마.
- 출처 표시, 링크, 따옴표 머리말 없이 범이의 대사만 써.`;

const s = (v, n = 200) => String(v ?? '').slice(0, n);
function buildPrompt(place, topic, asked) {
  const facts = Object.entries(place).map(([k, v]) => `- ${k}: ${s(v, 400)}`).join('\n');
  const prev = asked.length ? asked.map(a => `- ${a}`).join('\n') : '- (없음)';
  return `장소 자료\n${facts}\n\n이번 주제: ${topic}\n\n이미 들려준 이야기\n${prev}\n\n` +
    `'${place['지역'] || ''} ${place['이름']}'에 대해 이번 주제로 조사해서 범이 대사 1~2문장만 써 줘.`;
}
function lineOf(resp) {
  const blocks = resp.content || [];
  let start = 0;
  blocks.forEach((b, i) => { if (b.type === 'web_search_tool_result' || b.type === 'server_tool_use') start = i + 1; });
  let text = blocks.slice(start).filter(b => b.type === 'text').map(b => b.text).join('').trim();
  return text.replace(/\s+/g, ' ').replace(/^["'“”]+|["'“”]+$/g, '').trim();
}

export async function POST(request) {
  let d;
  try {
    const raw = await request.text();
    if (raw.length > 5000) return json(413, { error: 'too large' });
    d = JSON.parse(raw || '{}');
  } catch { return json(400, { error: 'bad json' }); }
  const place = FACTS[String(Number(d.id))];
  if (!place) return json(400, { error: 'unknown place' });
  const asked = (Array.isArray(d.asked) ? d.asked : []).slice(0, 3).map(a => s(a, 160));
  if (overLimit(request, 'talk', 9, 100)) return json(429, { error: 'daily limit' });
  const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  const base = { model: MODEL, max_tokens: 2000, system: SYSTEM, messages: [{ role: 'user', content: buildPrompt(place, topic, asked) }] };
  try {
    let resp;
    try {
      resp = await callClaude(request, { ...base, tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 2, user_location: { type: 'approximate', country: 'KR' } }] });
      if (resp.stop_reason === 'pause_turn') resp = await callClaude(request, { ...base, tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 2 }], messages: [...base.messages, { role: 'assistant', content: resp.content }] });
    } catch (e) {
      if (e.status !== 400) throw e;
      resp = await callClaude(request, base);   // 웹 검색 도구를 못 쓰면 장소 자료만으로
    }
    if (resp.stop_reason === 'refusal') return json(503, { error: 'refused' });
    const text = lineOf(resp);
    if (!text || text.length > 160 || BANNED.test(text)) return json(503, { error: 'no usable answer' });
    return json(200, { line: text, topic, mode: 'claude' });
  } catch (e) {
    return json(e.status === 429 ? 429 : 503, { error: 'Claude API unavailable' });
  }
}
