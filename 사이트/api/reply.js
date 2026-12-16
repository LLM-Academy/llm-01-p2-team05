/* Vercel 입구: POST /api/reply → 범이 답장.
   하는 일은 netlify/functions/reply.mjs 를 그대로 써요(프롬프트·모델·안전장치 같음).
   ANTHROPIC_API_KEY 가 있으면 그 키로, 없으면 Vercel AI Gateway 로 Claude 를 불러요(키 필요 없음). */
import handler from "../netlify/functions/reply.mjs";
import { clientIp, makeLimiter, gatewayFor } from "./_limit.js";

export const maxDuration = 60;
const overLimit = makeLimiter("reply", 5, 20); // 한 사람 하루 5번, 서버 하나당 하루 20번

export function POST(request) {
  return handler(request, { ip: clientIp(request), overLimit, gateway: gatewayFor(request, "anthropic/claude-opus-5.5") });
}
