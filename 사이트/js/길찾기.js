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

  // 지도는 같은 탭에서 열기 → 지도 화면에서 브라우저 '뒤로 가기'로 소원길(보던 화면)로 돌아올 수 있어요.
  // 소원길이 다른 페이지 안(iframe, 예: 아티팩트)에 들어가 있으면 같은 탭으로 열 때 지도가 깨지므로 그때만 새 탭.
  const inFrame = (() => { try { return window.self !== window.top; } catch(e) { return true; } })();
  const TGT = () => inFrame ? 'target="_blank" ' : '';

  const esc = t => String(t==null?'':t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* 명당 상세 시트용 (버튼 두 개) */
  function goBox(p){
    if(!p || p.lat==null || p.lon==null) return '';
    const label = fine(p) ? '길찾기' : '지도에서 보기';
    return `<div class="ps-go">
      <a class="go-btn kakao" data-pid="${esc(p.id)}" href="${esc(kakaoURL(p))}" ${TGT()}rel="noopener noreferrer">
        <span aria-hidden="true">📍</span> 카카오맵 ${label}</a>
      <a class="go-btn naver" data-pid="${esc(p.id)}" href="${esc(naverURL(p))}" ${TGT()}rel="noopener noreferrer">
        <span aria-hidden="true">🗺️</span> 네이버 지도</a>
    </div>`;
  }

  /* 추천 카드용 (작은 링크 하나) */
  function goLink(p){
    if(!p || p.lat==null || p.lon==null) return '';
    return `<a class="go-mini" data-pid="${esc(p.id)}" href="${esc(kakaoURL(p))}" ${TGT()}rel="noopener noreferrer"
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

  /* ===== 지도에서 '뒤로 가기'로 돌아오면 지도 누르기 전 화면으로 바로 =====
     카카오맵·네이버 지도 안에는 버튼을 넣을 수 없어서(다른 사이트), 소원길이 다시 열릴 때 스스로 그 화면을 열어요.
     - 지도 버튼을 누르는 순간: 그때 화면(명당 상세·스크롤 위치 / 리포트 위치)과 입력값을 이 창에만 기억(sessionStorage, 30분)
     - 지도가 같은 창으로 열렸다가 '뒤로 가기'로 돌아와 소원길이 처음부터 다시 열리면:
       표지를 건너뛰고, 입력했던 사주·성별·고민으로 결과를 다시 만든 뒤 그 화면을 바로 엶 (이야기 장면은 건너뜀)
     - 지도가 새 창으로 열렸다면 원래 창은 그대로라 따로 할 일 없음 */
  const KEY = 'sowon_map_back', FRESH = 30 * 60 * 1000;
  // index.html 의 전역(const state) 읽기 — 스크립트끼리 같은 전역 범위를 써서 이름으로 바로 읽을 수 있어요
  const getState = () => (typeof state !== 'undefined' ? state : null);
  const $ = id => document.getElementById(id);

  function take(pid){
    const st = getState() || {}, sheet = $('sheet');
    const snap = {
      pid: +pid, t: Date.now(), hash: location.hash || '#home', y: window.scrollY,
      sheet: !!(sheet && sheet.classList.contains('on')), sheetY: sheet ? sheet.scrollTop : 0,
      birth: $('birth') && $('birth').value, hu: !!($('hourUnknown') && $('hourUnknown').checked),
      hi: $('hour') ? $('hour').selectedIndex : 6, gender: st.gender, name: st.name,
      wishes: st.wishes ? [...st.wishes] : [], subs: st.subs || {}
    };
    try { sessionStorage.setItem(KEY, JSON.stringify(snap)); } catch(e) {}
  }

  // 입력했던 사주·고민으로 결과를 다시 만들기 (이야기·추천 대화는 바로 닫음)
  function rebuild(s){
    const st = getState(); if(!st || st.result || !s.birth || !s.wishes.length) return;
    $('birth').value = s.birth; $('hourUnknown').checked = s.hu; $('hour').disabled = s.hu; if(!s.hu) $('hour').selectedIndex = s.hi;
    st.gender = s.gender; st.name = s.name; st.wishes = new Set(s.wishes); st.subs = s.subs || {};
    try { const sn = $('sajuName'); if (sn) sn.value = s.name || ''; } catch(e) {}
    submitSaju();
    try { endRitual(); } catch(e) {}
    try { closeGuide(); } catch(e) {}
  }

  function restore(s){
    // 표지가 잠깐이라도 보이지 않게 바로 걷기
    const it = $('intro'); if(it){ it.classList.add('off'); it.style.display = 'none'; }
    try { localStorage.setItem('mdm_seenPrologue', '1'); } catch(e) {}
    try { rebuild(s); } catch(e) {}
    try { closeToon(); } catch(e) {}
    const goTo = () => {
      if(s.sheet){ openPlace(s.pid); const sh = $('sheet'); if(sh) sh.scrollTop = s.sheetY || 0; }
      else window.scrollTo(0, s.y || 0);
    };
    if((location.hash || '#home') !== s.hash){ location.hash = s.hash; setTimeout(goTo, 60); } else setTimeout(goTo, 0);
  }

  // 지도 버튼을 누르는 순간 기억
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.go-btn[data-pid], a.go-mini[data-pid]');
    if(a) take(a.dataset.pid);
  }, true);

  // 소원길이 처음부터 다시 열렸을 때, 방금(30분 안) 지도로 나갔던 기록이 있으면 그 화면으로
  function onReturn(){
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch(e) {}
    const st = getState();
    // index.html <head> 가 미리 숨겨 둔 표지는, 돌아가기를 마친 뒤(또는 할 일이 없을 때) 숨김 표시를 풂
    const done = () => document.documentElement.classList.remove('map-return');
    if(!s || Date.now() - s.t > FRESH || (st && st.result)){ done(); return; } // 기록이 없거나 오래됐거나, 화면이 그대로 살아 있으면 할 일 없음
    try { restore(s); } finally { done(); }
  }
  // 그림을 다 받을 때까지 기다리지 않고, 화면 구조가 준비되자마자(모든 스크립트 실행 뒤) 돌아가기
  if(document.readyState !== 'loading') onReturn(); else document.addEventListener('DOMContentLoaded', onReturn);
  // '뒤로 가기'로 페이지가 그대로 돌아온 경우(화면이 살아 있음)엔 기록만 지우기
  addEventListener('pageshow', e => { if(e.persisted){ try { sessionStorage.removeItem(KEY); } catch(_) {} } });
})();
