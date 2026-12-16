/* Vercel용 하루 횟수 제한 (api/ 안의 _ 로 시작하는 파일은 주소가 되지 않아요).
   Netlify 는 Netlify Blobs 에 횟수를 적지만 Vercel 에는 그 저장소가 없어서, 서버 메모리에 세요.
   - 접속 주소는 그대로 두지 않고 날짜와 섞은 해시로만 세요.
   - 서버가 새로 켜지면 숫자가 0부터 다시 시작해요. 그래서 전체 한도를 Netlify 보다 낮게 잡아요.
   - 요금이 걱정되면 Claude Console 에서 월 사용 한도(Spend limit)도 함께 걸어 두세요. */
import { createHash } from "node:crypto";

const counts = new Map();

export function clientIp(request) {
  const f = request.headers.get("x-forwarded-for") || "";
  return f.split(",")[0].trim() || request.headers.get("x-real-ip") || "";
}

export function makeLimiter(name, perPerson, total) {
  return async (ip) => {
    const day = new Date().toISOString().slice(0, 10);
    for (const k of counts.keys()) if (!k.startsWith(day)) counts.delete(k);
    const who = createHash("sha256").update(day + (ip || "?")).digest("hex").slice(0, 16);
    const pk = `${day}/${name}/p/${who}`, tk = `${day}/${name}/total`;
    const m = counts.get(pk) || 0, a = counts.get(tk) || 0;
    if (m >= perPerson || a >= total) return true;
    counts.set(pk, m + 1); counts.set(tk, a + 1);
    return false;
  };
}

/* Vercel 에서 ANTHROPIC_API_KEY 가 없으면, Vercel 이 배포마다 주는 OIDC 토큰으로 AI Gateway 를 써요.
   요금은 그 Vercel 팀의 AI Gateway 크레딧(무료 크레딧 포함)에서 빠져요. */
export function gatewayFor(request, model) {
  if (process.env.ANTHROPIC_API_KEY) return undefined;
  const token = request.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  return token ? { token, model, baseURL: "https://ai-gateway.vercel.sh" } : undefined;
}
