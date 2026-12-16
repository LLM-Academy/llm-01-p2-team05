/* 범이 답장 함수 (Netlify) — 도구/답장_서버.py 와 같은 일을 해요.
   - 돌아보기.html 이 POST api/reply 로 보낸 답을 Claude API 에 보내 범이 답장을 받아 와요.
   - API 키는 Netlify 환경 변수 ANTHROPIC_API_KEY 에만 있어요(사이트·GitHub 에는 없음).
   - 키가 없거나 오류가 나면 503 → 화면이 '예시 답장'을 보여 줘요.
   - 공개 사이트라 요금이 새지 않게: 한 사람(접속 주소)당 하루 5번, 사이트 전체 하루 30번까지만. */
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";

const MODEL = "claude-opus-5-5";
const PER_PERSON_PER_DAY = 5;
const TOTAL_PER_DAY = 30; // Netlify 크레딧에서 빠지니 하루 30번까지만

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
- 사용자가 위험하거나 많이 힘든 상황을 말하면, 명당 추천보다 가까운 사람이나 전문 상담(예: 정신건강 위기상담 109)을 먼저 권해.`;

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "범이의 답장 2~3문장" },
    place_id: { type: "integer", description: "고를 수 있는 명당 중 하나의 id" },
    action: { type: "string", description: "오늘 해 볼 작은 행동 한 줄" },
  },
  required: ["reply", "place_id", "action"],
  additionalProperties: false,
};

const s = (v, n = 200) => String(v ?? "").slice(0, n);

function buildPrompt(d) {
  const cands = d.candidates
    .map((p) => `- id ${p.id}: ${s(p.name, 60)} (${s(p.el, 4)}) — ${s(p.title, 120)}`)
    .join("\n");
  const lines = ["사용자 정보", `- 지금 고민: ${s(d.wish, 40)}` + (d.sub ? ` > ${s(d.sub, 60)}` : "")];
  if (d.changed_from) lines.push(`- 바뀌기 전 고민: ${s(d.changed_from, 100)}`);
  lines.push(`- 채울 기운: ${s(d.need, 20)}`,
    `- 지난 추천 명당: ${s(d.last_place, 60)} (${d.visited ? "다녀옴" : "아직 안 다녀옴"})`);
  if (d.not_visited_reason) lines.push(`- 안 다녀온 이유: ${s(d.not_visited_reason, 100)}`);
  lines.push(`- 지난 방문 뒤 지난 날: ${s(d.days, 6)}일`, "",
    "고를 수 있는 명당", cands, "",
    "사용자가 적은 답", `"""${s(d.answer, 300)}"""`);
  return lines.join("\n");
}


/* Claude 부르기. 보통은 ANTHROPIC_API_KEY 로, Vercel 에서 키가 없으면 AI Gateway(context.gateway)로 불러요.
   AI Gateway 는 베타 기능(fallbacks)을 빼고 일반 요청으로 보내요. */
function createMessage(params, gw) {
  if (!gw) return new Anthropic().beta.messages.create(params);
  const { betas, fallbacks, ...rest } = params;
  return new Anthropic({ apiKey: null, authToken: gw.token, baseURL: gw.baseURL })
    .messages.create({ ...rest, model: gw.model });
}

async function askClaude(d, gw) {
  const resp = await createMessage({
    model: MODEL,
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // 안전 분류기가 거절하면 서버에서 다른 모델로 다시 시도
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: "user", content: buildPrompt(d) }],
  }, gw);
  if (resp.stop_reason === "refusal") return null;
  const text = resp.content.find((b) => b.type === "text")?.text;
  if (!text) return null;
  const out = JSON.parse(text);
  const ids = new Set(d.candidates.map((p) => p.id));
  if (!ids.has(out.place_id)) out.place_id = d.candidates[0].id; // 목록 밖 장소는 쓰지 않기
  out.mode = "claude";
  return out;
}

/* 하루 횟수 세기. 접속 주소는 그대로 저장하지 않고 해시로만 남겨요. 저장소가 안 되면 막지 않고 넘어가요. */
async function overLimit(ip) {
  try {
    const store = getStore("reply-limit");
    const day = new Date().toISOString().slice(0, 10);
    const who = createHash("sha256").update(day + (ip || "?")).digest("hex").slice(0, 16);
    const [mine, all] = await Promise.all([
      store.get(`${day}/p/${who}`), store.get(`${day}/total`)]);
    const m = Number(mine) || 0, a = Number(all) || 0;
    if (m >= PER_PERSON_PER_DAY || a >= TOTAL_PER_DAY) return true;
    await Promise.all([store.set(`${day}/p/${who}`, String(m + 1)), store.set(`${day}/total`, String(a + 1))]);
    return false;
  } catch {
    return false;
  }
}

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { "Content-Type": "application/json; charset=utf-8" } });

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "POST only" });
  let d;
  try {
    const raw = await req.text();
    if (raw.length > 20000) return json(413, { error: "too large" });
    d = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad json" });
  }
  if (!Array.isArray(d.candidates) || !d.candidates.length || !String(d.answer ?? "").trim())
    return json(400, { error: "missing fields" });
  d.candidates = d.candidates.slice(0, 10)
    .map((p) => ({ ...p, id: Number(p.id) })).filter((p) => Number.isInteger(p.id));
  if (!d.candidates.length) return json(400, { error: "missing fields" });

  if (!process.env.ANTHROPIC_API_KEY && !context?.gateway) return json(503, { error: "no key" });
  if (await (context?.overLimit ?? overLimit)(context?.ip)) return json(429, { error: "daily limit" });

  try {
    const out = await askClaude(d, context?.gateway);
    return out ? json(200, out) : json(503, { error: "refused" });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.error("API 키가 맞지 않아요");
    else if (e instanceof Anthropic.RateLimitError) console.error("Claude API 사용량 한도");
    else if (e instanceof Anthropic.APIError) console.error(`Claude API 오류 ${e.status}`, e.message);
    else console.error("답장 함수 오류", e?.name, e?.message);
    return json(503, { error: "Claude API unavailable", ...(context?.gateway ? { detail: String(e?.message || e?.name || "").slice(0, 200) } : {}) });
  }
};

export const config = { path: "/api/reply" };
