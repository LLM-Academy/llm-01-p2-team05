/* 길찾기 링크 — API 키·쿼터 없이 지도 앱으로 바로 보내기.
   window.PLACES의 lat/lon을 그대로 쓰고, 외부 호출이 전혀 없어요(그냥 링크).

   좌표 정밀도에 따라 링크를 다르게 만들어요.
   - 소수점 3자리 이상(약 100m 이내): 좌표로 바로 길찾기
   - 소수점 2자리(약 1km 오차): 좌표 대신 '이름으로 검색' — 카카오가 정확한 위치를 찾아 줘요
   ※ 2자리짜리 좌표를 정밀하게 고치면 자동으로 길찾기 링크로 바뀝니다. */
(function(){
  'use strict';

  // 좌표가 충분히 정밀한가 (소수점 3자리 이상)
  function fine(p){
    if(!p || p.lat==null || p.lon==null) return false;
    const d = n => (String(n).split('.')[1] || '').length;
    return d(p.lat) >= 3 && d(p.lon) >= 3;
  }

  // 지도에서 찾기 쉬운 이름 (괄호 설명은 떼기)
  function placeName(p){
    return String(p.name || '').replace(/\s*\(.*?\)\s*/g, ' ').trim() || String(p.name || '');
  }

  // 카카오맵: 길찾기(정밀 좌표) 또는 장소 검색(대략 좌표)
  function kakaoURL(p){
    const n = encodeURIComponent(placeName(p));
    return fine(p) ? `https://map.kakao.com/link/to/${n},${p.lat},${p.lon}`
                   : `https://map.kakao.com/link/search/${n}`;
  }

  // 네이버 지도: 이름으로 검색 (앱·웹 모두 열려요)
  function naverURL(p){
    return `https://map.naver.com/p/search/${encodeURIComponent(placeName(p))}`;
  }

  const esc = t => String(t==null?'':t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* 명당 상세 시트용 (버튼 두 개) */
  function goBox(p){
    if(!p || p.lat==null || p.lon==null) return '';
    const label = fine(p) ? '길찾기' : '지도에서 보기';
    return `<div class="ps-go">
      <a class="go-btn kakao" href="${esc(kakaoURL(p))}" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">📍</span> 카카오맵 ${label}</a>
      <a class="go-btn naver" href="${esc(naverURL(p))}" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">🗺️</span> 네이버 지도</a>
    </div>`;
  }

  /* 추천 카드용 (작은 링크 하나) */
  function goLink(p){
    if(!p || p.lat==null || p.lon==null) return '';
    return `<a class="go-mini" href="${esc(kakaoURL(p))}" target="_blank" rel="noopener noreferrer"
      onclick="event.stopPropagation()">📍 ${fine(p)?'길찾기':'지도'}</a>`;
  }

  window.mapGo = { kakaoURL, naverURL, goBox, goLink, fine, placeName };

  /* 버튼 모양 */
  const css = document.createElement('style');
  css.textContent = `
  .ps-go{display:flex;gap:8px;margin:12px 0 2px}
  .ps-go .go-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;
    padding:11px 10px;border-radius:12px;font-weight:800;font-size:14px;text-decoration:none;
    border:1px solid rgba(255,255,255,.16);color:#fff;background:rgba(255,255,255,.06);
    transition:transform .12s ease,background .12s ease}
  .ps-go .go-btn:hover{transform:translateY(-1px);background:rgba(255,255,255,.12)}
  .ps-go .go-btn.kakao{background:#FEE500;color:#191600;border-color:#e8d200}
  .ps-go .go-btn.kakao:hover{background:#ffef3d}
  .ps-go .go-btn.naver{background:#03C75A;color:#fff;border-color:#02ad4e}
  .ps-go .go-btn.naver:hover{background:#06dd68}
  .go-mini{display:inline-flex;align-items:center;gap:4px;margin-left:8px;
    padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none;
    color:#191600;background:#FEE500;vertical-align:middle;white-space:nowrap}
  .go-mini:hover{background:#ffef3d}
  @media (max-width:420px){.ps-go{flex-direction:column}}`;
  (document.head || document.documentElement).appendChild(css);
})();
