#!/usr/bin/env node
/* 한국관광공사 TourAPI로 명당 61곳의 "공식 대표사진 + 정밀 좌표"를 한 번에 가져오는 도구.
   사진 출처가 '#'(확인 중)인 곳과, 좌표가 소수점 2자리(약 1km 오차)인 곳을 같이 해결해요.

   왜 TourAPI인가
   - 공공누리 제1유형: 출처만 표시하면 상업·비상업 이용과 변형까지 가능
   - 사진(firstimage)과 좌표(mapx·mapy)가 한 응답에 같이 옴
   - 공공데이터포털에서 무료 인증키 발급 (카드 등록 없음)

   쓰는 법
     1) https://www.data.go.kr 가입 → "한국관광공사_국문 관광정보 서비스_GW" 활용신청
     2) 발급받은 '일반 인증키(Decoding)'를 아래처럼 넣고 실행
        TOUR_KEY="발급받은키" node 도구/관광사진_좌표_가져오기.js
     3) 먼저 확인만 하고 싶으면 (파일 안 건드림)
        TOUR_KEY="..." node 도구/관광사진_좌표_가져오기.js --dry

   결과
     - img/places/{id}.jpg          대표사진 내려받기
     - js/장소_사진.js               by/lic/src 자동 채움 (한국관광공사 · KOGL Type 1)
     - js/명당_61곳_데이터.js        lat/lon 정밀 좌표로 갱신
     - 도구/가져오기_결과.json       무엇이 바뀌었고 무엇이 실패했는지 기록

   주의
     - 이름이 비슷한 다른 장소가 잡힐 수 있어요. 결과 JSON의 matchedName을 꼭 눈으로 확인하세요.
     - 매칭이 애매하면 건너뛰고 기록만 남깁니다(덮어쓰지 않음).
*/
'use strict';
const fs = require('fs');
const path = require('path');

const KEY = process.env.TOUR_KEY || '';
const DRY = process.argv.includes('--dry');
const ROOT = path.join(__dirname, '..');
const API = 'https://apis.data.go.kr/B551011/KorService2';

if (!KEY) {
  console.error('TOUR_KEY 환경변수가 없어요. 사용법은 이 파일 맨 위 주석을 봐 주세요.');
  process.exit(1);
}

/* ---------- 파일에서 배열/객체만 안전하게 떼어내기 ---------- */
function carve(src, openIdx, open, close) {
  let d = 0;
  for (let k = openIdx; k < src.length; k++) {
    if (src[k] === open) d++;
    else if (src[k] === close) { d--; if (!d) return [openIdx, k]; }
  }
  throw new Error('괄호 짝을 못 찾았어요: ' + open);
}
function readPlaces() {
  const f = path.join(ROOT, 'js/명당_61곳_데이터.js');
  const s = fs.readFileSync(f, 'utf8');
  const [a, b] = carve(s, s.indexOf('['), '[', ']');
  return { f, s, a, b, data: JSON.parse(s.slice(a, b + 1)) };
}
function readPhotos() {
  const f = path.join(ROOT, 'js/장소_사진.js');
  const s = fs.readFileSync(f, 'utf8');
  const [a, b] = carve(s, s.indexOf('{', s.indexOf('PLACE_PHOTOS')), '{', '}');
  return { f, s, a, b, data: JSON.parse(s.slice(a, b + 1)) };
}

/* ---------- TourAPI 호출 ----------
   주의: _type=json을 보내도 XML로 응답하는 경우가 있어서 둘 다 처리해요.
   (2026-12-11 실제 호출에서 XML이 돌아오는 걸 확인했음) */
const TAGS = ['title', 'addr1', 'mapx', 'mapy', 'firstimage', 'contentid'];

function parseXmlItems(xml) {
  const out = [];
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  for (const b of blocks) {
    const o = {};
    for (const t of TAGS) {
      const m = b.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`));
      // CDATA로 감싸져 오는 경우도 있음
      o[t] = m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : '';
    }
    out.push(o);
  }
  return out;
}

async function search(keyword) {
  const q = new URLSearchParams({
    serviceKey: KEY, MobileOS: 'ETC', MobileApp: 'sowongil',
    _type: 'json', numOfRows: '10', pageNo: '1',
    arrange: 'O',            // 대표이미지가 반드시 있는 것부터
    keyword
  });
  const r = await fetch(`${API}/searchKeyword2?${q}`);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const text = await r.text();

  if (text.trim().startsWith('{')) {          // JSON으로 온 경우
    const j = JSON.parse(text);
    const code = j?.response?.header?.resultCode;
    if (code && code !== '0000') throw new Error(`API ${code}: ${j.response.header.resultMsg}`);
    const items = j?.response?.body?.items?.item;
    if (!items) return [];
    return Array.isArray(items) ? items : [items];
  }
  // XML로 온 경우
  const code = (text.match(/<resultCode>([\s\S]*?)<\/resultCode>/) || [])[1];
  if (code && code.replace(/<!\[CDATA\[|\]\]>/g, '').trim() !== '0000') {
    const msg = (text.match(/<resultMsg>([\s\S]*?)<\/resultMsg>/) || [])[1] || '';
    throw new Error(`API ${code}: ${msg}`);
  }
  return parseXmlItems(text);
}

/* 검색어 후보: 전체 이름 → 지역 접두어를 뗀 이름.
   '예산 덕산온천'보다 '덕산온천'이 더 잘 잡혀요. */
function keywords(place) {
  const base = String(place.name).replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const list = [base];
  const parts = base.split(/\s+/);
  if (parts.length > 1) list.push(parts.slice(1).join(' '));   // 앞 지역명 제거
  if (parts.length > 2) list.push(parts.slice(-1)[0]);         // 마지막 낱말만
  return [...new Set(list)];
}

/* 기존 좌표에서 너무 멀면 다른 장소일 가능성이 커요 */
function km(aLat, aLon, bLat, bLon) {
  const rad = x => x * Math.PI / 180;
  const dx = rad(bLon - aLon) * Math.cos(rad(aLat)), dy = rad(bLat - aLat);
  return 6371 * Math.hypot(dx, dy);
}

// 지역이 맞고 이름이 가장 비슷한 후보 고르기
const clean = t => String(t || '').replace(/[\s()·]/g, '');
const REGION_HINT = { 대전: '대전', 세종: '세종', 충남: '충청남도', 충북: '충청북도' };

function pickBest(items, place) {
  const want = clean(place.name);
  const hint = REGION_HINT[place.region] || '';
  const scored = items.map(it => {
    const nm = clean(it.title);
    let s = 0;
    if (nm === want) s += 100;
    else if (nm.includes(want) || want.includes(nm)) s += 60;
    else {
      // 핵심 낱말(2글자 이상)이 몇 개나 겹치는지
      const w = String(place.name).split(/[\s()·]+/).filter(x => x.length >= 2);
      s += w.filter(x => nm.includes(x)).length * 15;
    }
    if (hint && String(it.addr1 || '').includes(hint)) s += 25;
    if (it.firstimage) s += 10;
    return { it, s };
  }).sort((x, y) => y.s - x.s);
  const top = scored[0];
  // 너무 약한 매칭은 버린다 (엉뚱한 장소 덮어쓰기 방지)
  return top && top.s >= 40 ? top : null;
}

async function download(url, dest) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('이미지 HTTP ' + r.status);
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return fs.statSync(dest).size;
}

const decimals = n => (String(n).split('.')[1] || '').length;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 메인 ---------- */
(async () => {
  const P = readPlaces(), PH = readPhotos();
  const report = { 실행시각: new Date().toISOString(), dry: DRY, 사진갱신: [], 좌표갱신: [], 실패: [], 건너뜀: [] };

  for (const p of P.data) {
    const ph = PH.data[String(p.id)] || {};
    const needPhoto = !ph.src || ph.src === '#';            // 출처 미확인
    const needCoord = decimals(p.lat) < 3 || decimals(p.lon) < 3; // 대략 좌표
    if (!needPhoto && !needCoord) { report.건너뜀.push({ id: p.id, name: p.name, 이유: '사진·좌표 모두 확인됨' }); continue; }

    try {
      // 검색어를 바꿔 가며 시도
      let best = null;
      for (const kw of keywords(p)) {
        best = pickBest(await search(kw), p);
        if (best) break;
        await sleep(250);
      }
      if (!best) { report.실패.push({ id: p.id, name: p.name, 이유: 'TourAPI에 없거나 이름이 맞는 후보 없음' }); await sleep(250); continue; }
      const it = best.it;

      // 기존 좌표에서 15km 넘게 떨어지면 다른 장소로 보고 건너뜀
      if (it.mapy && it.mapx && p.lat && p.lon) {
        const d = km(p.lat, p.lon, +it.mapy, +it.mapx);
        if (d > 15) {
          report.실패.push({ id: p.id, name: p.name, matchedName: it.title,
            이유: `기존 좌표에서 ${d.toFixed(1)}km 떨어져 있어 다른 장소로 판단` });
          await sleep(250); continue;
        }
      }

      if (needCoord && it.mapy && it.mapx) {
        const lat = +(+it.mapy).toFixed(6), lon = +(+it.mapx).toFixed(6);
        report.좌표갱신.push({ id: p.id, name: p.name, matchedName: it.title, 전: [p.lat, p.lon], 후: [lat, lon] });
        p.lat = lat; p.lon = lon;
      }
      if (needPhoto && it.firstimage) {
        const dest = path.join(ROOT, 'img/places', p.id + '.jpg');
        const kb = DRY ? 0 : Math.round(await download(it.firstimage, dest) / 1024);
        PH.data[String(p.id)] = {
          f: `img/places/${p.id}.jpg`,
          by: '한국관광공사',
          lic: 'KOGL Type 1',
          src: `https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=${it.contentid}`
        };
        report.사진갱신.push({ id: p.id, name: p.name, matchedName: it.title, kb, url: it.firstimage });
      } else if (needPhoto) {
        report.실패.push({ id: p.id, name: p.name, matchedName: it.title, 이유: '대표사진 없음' });
      }
      await sleep(250); // 예의상 간격
    } catch (e) {
      report.실패.push({ id: p.id, name: p.name, 이유: String(e.message || e) });
      await sleep(400);
    }
  }

  if (!DRY) {
    fs.writeFileSync(P.f, P.s.slice(0, P.a) + JSON.stringify(P.data) + P.s.slice(P.b + 1));
    fs.writeFileSync(PH.f, PH.s.slice(0, PH.a) + JSON.stringify(PH.data, null, 1) + PH.s.slice(PH.b + 1));
  }
  fs.writeFileSync(path.join(__dirname, '가져오기_결과.json'), JSON.stringify(report, null, 2));

  console.log(DRY ? '[확인만 함 — 파일은 그대로]' : '[반영 완료]');
  console.log(`사진 갱신 ${report.사진갱신.length}곳 / 좌표 갱신 ${report.좌표갱신.length}곳 / 실패 ${report.실패.length}곳 / 건너뜀 ${report.건너뜀.length}곳`);
  if (report.실패.length) console.log('실패:', report.실패.map(x => `${x.id} ${x.name}(${x.이유})`).join(', '));
  console.log('자세한 내용 → 도구/가져오기_결과.json (matchedName을 꼭 확인하세요)');
})();
