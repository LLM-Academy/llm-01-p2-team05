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
      <a class="go-btn kakao" data-pid="${esc(p.id)}" href="${esc(kakaoURL(p))}" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">📍</span> 카카오맵 ${label}</a>
      <a class="go-btn naver" data-pid="${esc(p.id)}" href="${esc(naverURL(p))}" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">🗺️</span> 네이버 지도</a>
    </div>`;
  }

  /* 추천 카드용 (작은 링크 하나) */
  function goLink(p){
    if(!p || p.lat==null || p.lon==null) return '';
    return `<a class="go-mini" data-pid="${esc(p.id)}" href="${esc(kakaoURL(p))}" target="_blank" rel="noopener noreferrer"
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
  @media (max-width:420px){.ps-go{flex-direction:column}}
  #map-back{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:270;
    display:none;align-items:center;gap:8px;max-width:calc(100% - 32px);padding:4px 4px 4px 16px;border-radius:999px;
    background:rgba(8,11,20,.92);border:1.5px solid #e0b272;box-shadow:0 8px 24px rgba(0,0,0,.55);color:#f3e3bf;font-size:14.5px}
  #map-back.on{display:flex}
  #map-back .mb-go{border:0;background:none;color:#f3e3bf;font:inherit;font-weight:800;cursor:pointer;padding:8px 0;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #map-back .mb-go b{color:#e0b272}
  #map-back .mb-x{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#cfc3a6;font-size:18px;cursor:pointer}`;
  (document.head || document.documentElement).appendChild(css);

  /* ===== 지도 앱에 다녀온 뒤 '지도 누르기 전 화면'으로 돌아가기 =====
     카카오맵·네이버 지도 화면 안에는 버튼을 넣을 수 없어서(다른 사이트), 소원길 쪽에 돌아가기 버튼을 띄워요.
     - 지도 버튼을 누를 때 그때 화면(명당 상세 시트 / 전체 리포트 위치)을 기억해 둠
     - 돌아와서 버튼을 누르면 그 화면을 다시 열어 줌
     - 휴대폰에서 같은 창으로 지도가 열려 소원길이 새로 열렸다면, 입력했던 사주·고민으로 결과를 다시 만든 뒤 그 화면을 열어 줌 */
  const KEY = 'sowon_map_back';
  // index.html 의 전역(const state, P) 읽기 — 스크립트끼리 같은 전역 범위를 써서 이름으로 바로 읽을 수 있어요
  const getState = () => (typeof state !== 'undefined' ? state : null);
  const getP = () => (typeof P !== 'undefined' ? P : null);
  let snap = null;

  function take(pid){
    const st = getState() || {}, sheet = document.getElementById('sheet');
    const $ = id => document.getElementById(id);
    snap = {
      pid: +pid, t: Date.now(), hash: location.hash || '#home', y: window.scrollY,
      sheet: !!(sheet && sheet.classList.contains('on')), sheetY: sheet ? sheet.scrollTop : 0,
      birth: $('birth') && $('birth').value, hu: !!($('hourUnknown') && $('hourUnknown').checked),
      hi: $('hour') ? $('hour').selectedIndex : 6, gender: st.gender, name: st.name,
      wishes: st.wishes ? [...st.wishes] : [], subs: st.subs || {}
    };
    try { sessionStorage.setItem(KEY, JSON.stringify(snap)); } catch(e) {}
    show();
  }

  function placeLabel(){
    const PL = getP(), p = PL && snap && PL[snap.pid];
    return p ? (window.mapGo.placeName(p)) : '';
  }

  function show(){
    let el = document.getElementById('map-back');
    if(!el){
      el = document.createElement('div'); el.id = 'map-back'; el.setAttribute('role','region'); el.setAttribute('aria-label','지도 보기 전 화면으로 돌아가기');
      el.innerHTML = '<button type="button" class="mb-go"></button><button type="button" class="mb-x" aria-label="닫기">×</button>';
      el.querySelector('.mb-go').onclick = back;
      el.querySelector('.mb-x').onclick = hide;
      document.body.appendChild(el);
    }
    const nm = placeLabel();
    el.querySelector('.mb-go').innerHTML = `← 지도 보기 전 화면으로${nm ? ` · <b>${esc(nm)}</b>` : ''}`;
    el.classList.add('on');
  }

  function hide(){
    const el = document.getElementById('map-back'); if(el) el.classList.remove('on');
    snap = null; try { sessionStorage.removeItem(KEY); } catch(e) {}
  }

  // 소원길이 새로 열린 경우: 입력했던 사주·고민으로 결과를 다시 만들기
  function rebuild(s){
    const st = getState(); if(!st || st.result || !s.birth || !s.wishes.length) return;
    const $ = id => document.getElementById(id);
    try { if(typeof endPrologue === 'function') endPrologue(); } catch(e) {}
    $('birth').value = s.birth; $('hourUnknown').checked = s.hu; $('hour').disabled = s.hu; if(!s.hu) $('hour').selectedIndex = s.hi;
    st.gender = s.gender; st.name = s.name; st.wishes = new Set(s.wishes); st.subs = s.subs || {};
    submitSaju();
    try { endRitual(); } catch(e) {}
    try { closeGuide(); } catch(e) {}
  }

  function back(){
    const s = snap; if(!s){ hide(); return; }
    try { rebuild(s); } catch(e) {}
    // 표지(intro)가 덮고 있으면 걷기
    const it = document.getElementById('intro');
    if(it && it.style.display !== 'none' && !it.classList.contains('off')) { try { endPrologue(); } catch(e) {} }
    try { closeToon(); } catch(e) {}
    const goTo = () => {
      if(s.sheet){ openPlace(s.pid); const sh = document.getElementById('sheet'); if(sh) sh.scrollTop = s.sheetY || 0; }
      else window.scrollTo(0, s.y || 0);
    };
    if((location.hash || '#home') !== s.hash){ location.hash = s.hash; setTimeout(goTo, 60); } else goTo();
    hide();
  }

  // 지도 버튼을 누르는 순간 기억
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.go-btn[data-pid], a.go-mini[data-pid]');
    if(a) take(a.dataset.pid);
  }, true);

  // 새로 열린 소원길에 기억해 둔 화면이 있으면(3시간 안) 버튼을 다시 띄움
  addEventListener('load', () => {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if(s && Date.now() - s.t < 3 * 3600 * 1000){ snap = s; show(); } else sessionStorage.removeItem(KEY);
    } catch(e) {}
  });
  // 뒤로 가기로 페이지가 그대로 돌아온 경우에도 버튼이 보이게
  addEventListener('pageshow', e => { if(e.persisted && snap) show(); });
})();
