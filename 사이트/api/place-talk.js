/* Vercel 입구: POST /api/place-talk → 걷기 게임의 범이 장소 이야기.
   하는 일은 netlify/functions/place_talk.mjs 를 그대로 써요(프롬프트·모델·웹 검색·안전장치 같음).
   API 키는 Vercel 프로젝트 설정의 환경 변수 ANTHROPIC_API_KEY 에만 넣어요. */
import handler from "../netlify/functions/place_talk.mjs";
import { clientIp, makeLimiter } from "./_limit.js";

export const maxDuration = 60;
const overLimit = makeLimiter("place-talk", 9, 20); // 한 사람 하루 9번, 서버 하나당 하루 20번

export function POST(request) {
  return handler(request, { ip: clientIp(request), overLimit });
}
