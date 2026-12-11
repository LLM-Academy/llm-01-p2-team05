# AI 사주 풀이 붙이기 (무료)

구조: 화면(생년월일·시·성별 입력) → manse.js가 여덟 글자·오행 개수 계산 → Cloudflare Worker → Gemini API → 범이 말투 풀이

- 계산은 지금처럼 코드가 하고, AI는 문장만 써요. AI가 만세력을 직접 계산하면 틀리기 쉬워서예요.
- API 키는 화면 코드에 넣으면 누구나 훔쳐 쓸 수 있어서, Worker 비밀값으로만 둬요.
- 보내는 값: 성별, 여덟 글자, 오행 개수, 부족한 기운, 고민, 추천 명당 3곳. 이름·생년월일은 안 보내요.

## 무료 옵션 (2026-12 기준)
| 서비스 | 무료 한도 | 비고 |
|-|-|-|
| Gemini API (Google AI Studio) | 무료 등급, 한도는 AI Studio에서 확인 | 카드 불필요. 무료 등급 입력은 구글 제품 개선에 쓰일 수 있음 |
| Groq | 모델당 하루 1,000회, 분당 30회 | 기본적으로 입력 보관 안 함 |
| Cloudflare Workers AI | 하루 10,000 Neurons | Worker 안에서 바로 호출 가능 |

## 순서
1. https://aistudio.google.com 에서 API 키 발급
2. Cloudflare 가입 → `npm create cloudflare@latest sowongil-saju` → worker.js 내용 붙여넣기
3. `npx wrangler secret put GEMINI_KEY` 로 키 저장 → `npx wrangler deploy`
4. saju_ai.js 의 SAJU_AI_URL 을 배포 주소로 바꾸고, 결과 화면에서 askSajuAI(...) 호출. null이면 기존 풀이를 보여주기
