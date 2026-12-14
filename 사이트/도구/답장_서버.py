"""소원길 '한 달 뒤 돌아보기' 답장 서버

- 사이트 폴더를 http://localhost:8790 에서 보여 주고,
- 편지(돌아보기.html)에서 보낸 답을 POST /api/reply 로 받아 Claude API 에 보내 범이 답장을 받아 와요.
- API 키는 이 서버에만 있어요(사이트·브라우저에는 없음).
- 이 서버 없이 index.html 을 그냥 열면 편지는 화면 안의 '예시 답장'으로 동작해요.

실행 (사이트 폴더에서):
  pip install anthropic
  ant auth login        # 또는 환경 변수 ANTHROPIC_API_KEY 설정
  python 도구/답장_서버.py   # http://localhost:8790  (다른 포트: python 도구/답장_서버.py 8791)
"""
import json
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent  # 사이트 폴더
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8790"))
MODEL = "claude-opus-5-5"

try:
    import anthropic
    client = anthropic.Anthropic()
except Exception:  # SDK 미설치 등
    anthropic = None
    client = None

SYSTEM = """너는 '소원길' 앱의 안내 캐릭터 범이야. 아기 호랑이고, 반말로 따뜻하고 짧게 말해.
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
- 사용자가 위험하거나 많이 힘든 상황을 말하면, 명당 추천보다 가까운 사람이나 전문 상담(예: 정신건강 위기상담 109)을 먼저 권해."""

SCHEMA = {
    "type": "object",
    "properties": {
        "reply": {"type": "string", "description": "범이의 답장 2~3문장"},
        "place_id": {"type": "integer", "description": "고를 수 있는 명당 중 하나의 id"},
        "action": {"type": "string", "description": "오늘 해 볼 작은 행동 한 줄"},
    },
    "required": ["reply", "place_id", "action"],
    "additionalProperties": False,
}


def ask_claude(data):
    cands = "\n".join(f"- id {p['id']}: {p['name']} ({p['el']}) — {p['title']}" for p in data["candidates"])
    lines = ["사용자 정보",
             f"- 지금 고민: {data['wish']}" + (f" > {data['sub']}" if data.get("sub") else "")]
    if data.get("changed_from"):
        lines.append(f"- 바뀌기 전 고민: {data['changed_from']}")
    lines += [f"- 채울 기운: {data['need']}",
              f"- 지난 추천 명당: {data['last_place']} ({'다녀옴' if data.get('visited') else '아직 안 다녀옴'})"]
    if data.get("not_visited_reason"):
        lines.append(f"- 안 다녀온 이유: {data['not_visited_reason']}")
    lines += [f"- 지난 방문 뒤 지난 날: {data['days']}일", "",
              "고를 수 있는 명당", cands, "",
              "사용자가 적은 답", f"\"\"\"{data['answer']}\"\"\""]
    user = "\n".join(lines)
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=2000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",  # 안전 분류기가 거절하면 서버에서 다른 모델로 다시 시도
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": SCHEMA}},
        system=SYSTEM,
        messages=[{"role": "user", "content": user}],
    )
    if resp.stop_reason == "refusal":
        return None
    text = next(b.text for b in resp.content if b.type == "text")
    out = json.loads(text)
    ids = {p["id"] for p in data["candidates"]}
    if out.get("place_id") not in ids:  # 목록 밖 장소는 쓰지 않기
        out["place_id"] = data["candidates"][0]["id"]
    out["mode"] = "claude"
    return out


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(HERE), **k)

    def do_POST(self):
        if self.path != "/api/reply":
            self.send_error(404)
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            data = json.loads(self.rfile.read(min(n, 20000)) or b"{}")
            data["answer"] = str(data.get("answer", ""))[:300]  # 너무 긴 입력은 자르기
            out = None
            if client is not None:
                try:
                    out = ask_claude(data)
                except Exception as e:  # 인증 없음, 네트워크 오류 등 → 예시 답장
                    print("Claude API 사용 못 함:", type(e).__name__, e, file=sys.stderr)
            if out is None:  # 키 없음·오류 → 화면이 예시 답장을 씀
                self.send_error(503, "Claude API unavailable")
                return
            body = json.dumps(out, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except Exception as e:
            self.send_error(400, str(e))


if __name__ == "__main__":
    print(f"http://localhost:{PORT}  (Claude SDK: {'있음' if client else '없음 → 예시 답장'})")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
