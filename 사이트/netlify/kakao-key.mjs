// 넷리파이 배포 때만 실행돼요 (netlify.toml 의 build command).
// 넷리파이 환경변수에 넣은 카카오 JavaScript 키를 js/kakao_key.js 로 만들어요.
// 키는 깃허브 코드에 남지 않고, 배포된 사이트에만 들어가요.
// ※ JavaScript 키는 지도를 띄울 때 방문자 브라우저에 보이는 키라, 카카오 디벨로퍼스 → 플랫폼 → Web 에
//   넷리파이 주소를 등록해서 '우리 사이트에서만' 쓰이게 막아요.
import { writeFileSync } from 'node:fs';

const NAMES = ['KAKAO_JS_KEY', 'KAKAO_JAVASCRIPT_KEY', 'KAKAO_MAP_KEY', 'KAKAO_MAPS_KEY', 'KAKAO_KEY', 'KAKAO_API_KEY', 'KAKAO_APP_KEY'];
const name = NAMES.find(n => /^[0-9a-f]{32}$/i.test(String(process.env[n] || '').trim()));
const key = name ? process.env[name].trim() : '';

writeFileSync('js/kakao_key.js', key ? `window.KAKAO_JS_KEY = ${JSON.stringify(key)};\n` : '/* 카카오 지도 키 없음 */\n');
console.log(key
  ? `카카오 지도 키를 환경변수 ${name} 에서 읽어 js/kakao_key.js 를 만들었어요.`
  : `카카오 지도 키 환경변수를 못 찾았어요 (찾아본 이름: ${NAMES.join(', ')}). 코스 지도는 기존 그림 지도로 보여요.`);
