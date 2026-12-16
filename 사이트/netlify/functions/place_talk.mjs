/* 범이의 장소 이야기 함수 (Netlify) — 걷기 게임에서 윤·범이에게 "이 장소에 대해 더 알고 싶은가?" → "응"을 고르면 불려요.
   - 게임(game/index.html)이 POST api/place-talk 로 { id, asked: [앞에서 들은 이야기] } 를 보내요.
   - 장소 자료는 이 폴더의 place_facts.json(사이트 장소 자료에서 뽑은 것)만 써요. 게임이 보낸 글은 '겹치지 말 것' 참고로만 씀.
   - Claude 가 웹 검색으로 그 장소를 한 가지 주제로 조사해서, 범이 말투 1~2문장으로 답해요.
   - API 키는 Netlify 환경 변수 ANTHROPIC_API_KEY 에만 있어요(사이트·GitHub 에는 없음).
   - 키가 없거나 오류가 나면 503 → 게임이 준비해 둔 예비 이야기(장소_이야기.js)를 보여 줘요.
   - 공개 사이트라 요금이 새지 않게: 한 사람(접속 주소)당 하루 9번(맵 3곳 × 3번), 사이트 전체 하루 100번까지만. */
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import FACTS from "./place_facts.json" with { type: "json" };

const MODEL = "claude-opus-5-5";
const PER_PERSON_PER_DAY = 9;
const TOTAL_PER_DAY = 30; // 범이 답장처럼 Netlify 크레딧 아끼려고 하루 30번까지만
const BANNED = /반드시|무조건|100%|보장|과학적|진단|큰일|망한|불행|저주/;
// 같은 장소를 여러 번 물어도 다른 이야기가 나오게, 주제를 하나 골라서 조사시켜요
const TOPICS = ["이름의 유래", "얽힌 전설이나 옛이야기", "역사 속 사건이나 인물", "건축·생김새의 특징",
  "자연(나무·물·바위·지형)", "계절마다 볼 만한 풍경", "잘 모르는 숨은 볼거리", "문화재 지정이나 기록"];

const SYSTEM = `너는 '소원길' 걷기 게임의 안내 캐릭터 범이야. 들뜨고 다정한 아기 호랑이(ENFP)고, 반말로 말해.
말버릇: 마지막 문장 끝을 '~범!'으로 끝내(예: "돌만 쌓아서 장마도 버틴대범!").
사용자가 지금 서 있는 명당에 대해 "더 알고 싶어"라고 했어. 주어진 주제로 그 장소를 웹 검색으로 조사해서 재미있는 이야기 하나를 들려줘.

규칙
- 답은 한국어 1~2문장, 모두 합쳐 90자 안쪽. 인사·서론 없이 이야기만.
- '장소 자료'의 '관광공사 공식 소개'가 있으면 그걸 가장 먼저 믿고 근거로 써. 검색에서 확인한 사실이나 '장소 자료'에 있는 내용만 말해. 확인 못 한 숫자·연도·이름은 지어내지 마.
- 주제에 맞는 내용을 못 찾으면 '장소 자료' 안에서 아직 안 한 이야기를 골라.
- '이미 들려준 이야기'와 겹치지 않게 해.
- 전설은 "~래", "~다나" 처럼 전해지는 이야기라는 게 드러나게 말해.
- 운이나 결과를 장담하는 말, 겁주는 말은 쓰지 마.
- 출처 표시, 링크, 따옴표 머리말 없이 범이의 대사만 써.
- 검색이 안 되거나 실패해도 그 이야기는 하지 말고, 영어 없이 한국어 대사만 써.`;

const s = (v, n = 200) => String(v ?? "").slice(0, n);

/* 한국관광공사 공식 소개글(근거 자료) — Vercel 환경변수 TOUR_API_KEY 가 있을 때만 써요. 없거나 실패하면 그냥 건너뛰어요.
   이름이 통째로 겹치는 같은 지역 관광지만 써요(남의 소개글을 섞지 않게). */
const TOUR = "https://apis.data.go.kr/B551011/KorService2/";
const tourCache = new Map();
const AREA = { 대전: "대전", 세종: "세종", 충남: "충청남도", 충북: "충청북도" };
async function tourOverview(place) {
  let key = String(process.env.TOUR_API_KEY || "").trim();
  if (!key) return "";
  if (key.includes("%")) { try { key = decodeURIComponent(key); } catch {} }
  const name = String(place["이름"] || "");
  if (tourCache.has(name)) return tourCache.get(name);
  const base = { serviceKey: key, MobileOS: "ETC", MobileApp: "sowongil", _type: "json", numOfRows: "20", pageNo: "1" };
  const get = async (op, q) => { try { const r = await fetch(TOUR + op + "?" + new URLSearchParams({ ...base, ...q }), { signal: AbortSignal.timeout(6000) }); const d = JSON.parse(await r.text()); const x = d?.response?.body?.items?.item; return Array.isArray(x) ? x : x ? [x] : []; } catch { return []; } };
  const norm = (t) => String(t).replace(/\(.*?\)|'.*?'/g, "").replace(/[\s·']/g, "");
  const full = norm(name), region = String(place["지역"] || "");
  const words = String(name).replace(/\(.*?\)|'.*?'/g, " ").split(/[\s·]+/).filter((w) => w.length >= 2);
  const ok = (x) => { const t = norm(x.title); return t.length >= 2 && (t.includes(full) || full.includes(t)) && (!AREA[region] || String(x.addr1 || "").startsWith(AREA[region])); };
  let hit = null;
  for (const w of [name.replace(/\s*\(.*?\)/g, ""), ...words]) { hit = (await get("searchKeyword2", { keyword: w })).find(ok); if (hit) break; }
  let text = "";
  if (hit) {
    const d = (await get("detailCommon2", { contentId: String(hit.contentid) }))[0] || {};
    text = String(d.overview || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 900);
  }
  tourCache.set(name, text);
  return text;
}

function buildPrompt(place, topic, asked) {
  const facts = Object.entries(place).map(([k, v]) => `- ${k}: ${s(v, 400)}`).join("\n");
  const prev = asked.length ? asked.map((a) => `- ${a}`).join("\n") : "- (없음)";
  return `장소 자료\n${facts}\n\n이번 주제: ${topic}\n\n이미 들려준 이야기\n${prev}\n\n` +
    `'${place["지역"] || ""} ${place["이름"]}'에 대해 이번 주제로 조사해서 범이 대사 1~2문장만 써 줘.`;
}

async function askClaude(place, asked) {
  const client = new Anthropic();
  const official = await tourOverview(place).catch(() => "");
  if (official) place = { ...place, "관광공사 공식 소개": official };
  const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  const params = {
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // 안전 분류기가 거절하면 서버에서 다른 모델로 다시 시도
    output_config: { effort: "low" },
    system: SYSTEM,
    tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 2, user_location: { type: "approximate", country: "KR" } }],
    messages: [{ role: "user", content: buildPrompt(place, topic, asked) }],
  };
  let resp = await client.beta.messages.create(params);
  // 웹 검색이 길어져 잠깐 멈추면(pause_turn) 한 번만 이어서 받기
  if (resp.stop_reason === "pause_turn") {
    params.messages = [...params.messages, { role: "assistant", content: resp.content }];
    resp = await client.beta.messages.create(params);
  }
  if (resp.stop_reason === "refusal") return null;
  // 검색을 거치면 글 조각이 여러 개로 나뉘어 와요. 마지막 검색 뒤의 글만 이어 붙여요
  const blocks = resp.content;
  let start = 0;
  blocks.forEach((b, i) => { if (b.type === "web_search_tool_result" || b.type === "server_tool_use") start = i + 1; });
  let text = blocks.slice(start).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  text = text.replace(/\s+/g, " ").replace(/^["'“”]+|["'“”]+$/g, "").trim();
  // 영어 문장(예: 검색 실패 안내)이 섞이면 한글이 없는 문장은 빼고, 그래도 영어 단어가 남으면 준비해 둔 이야기로
  text = text.split(/(?<=[.!?…])\s+/).filter((x) => /[가-힣]/.test(x)).join(" ").trim();
  if (/[A-Za-z]{3,}/.test(text)) return null;
  if (!text || text.length > 160 || BANNED.test(text)) return null;
  return { line: text, topic, mode: "claude" };
}

/* 하루 횟수 세기. 접속 주소는 그대로 저장하지 않고 해시로만 남겨요. 저장소가 안 되면 막지 않고 넘어가요. */
async function overLimit(ip) {
  try {
    const store = getStore("place-talk-limit");
    const day = new Date().toISOString().slice(0, 10);
    const who = createHash("sha256").update(day + (ip || "?")).digest("hex").slice(0, 16);
    const [mine, all] = await Promise.all([store.get(`${day}/p/${who}`), store.get(`${day}/total`)]);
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
    if (raw.length > 5000) return json(413, { error: "too large" });
    d = JSON.parse(raw || "{}");
  } catch {
    return json(400, { error: "bad json" });
  }
  const place = FACTS[String(Number(d.id))];
  if (!place) return json(400, { error: "unknown place" });
  const asked = (Array.isArray(d.asked) ? d.asked : []).slice(0, 3).map((a) => s(a, 160));

  if (!process.env.ANTHROPIC_API_KEY) return json(503, { error: "no key" });
  if (await (context?.overLimit ?? overLimit)(context?.ip)) return json(429, { error: "daily limit" });

  try {
    const out = await askClaude(place, asked);
    return out ? json(200, out) : json(503, { error: "no usable answer" });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.error("API 키가 맞지 않아요");
    else if (e instanceof Anthropic.RateLimitError) console.error("Claude API 사용량 한도");
    else if (e instanceof Anthropic.APIError) console.error(`Claude API 오류 ${e.status}`, e.message);
    else console.error("장소 이야기 함수 오류", e?.name, e?.message);
    return json(503, { error: "Claude API unavailable" });
  }
};

export const config = { path: "/api/place-talk" };
