/* 방문 분석 (Microsoft Clarity)
   - 공개 사이트(netlify.app)에서만 켜져요. 로컬에서 시험할 때는 기록하지 않아요.
   - 생년월일·이름은 보내지 않아요. 고민·채울 기운·장소 같은 선택 값과 '무엇을 눌렀는지'만 보내요.
   - 입력칸 가리기(마스킹)는 Clarity 설정 → Masking → Strict 로 맞춰 두세요.

   Clarity 화면에서 보는 이름
   태그(필터): wish 고민 · sub 세부 고민 · need 채울 기운 · place 본 장소
   이벤트(퍼널): enter 입장 · saju_done 사주 입력 완료 · toon_open 만화 열기 · course_open 기운 코스 열기
                share_card 공유카드 만들기 · game_enter 게임 입장 · map_kakao/map_naver 길찾기 · letter_open 편지 열기 */
(function () {
  var CLARITY_ID = 'ztq3bjku6a';                                   // Clarity 프로젝트 ID (설정 → 개요)
  if (!CLARITY_ID || !/\.(netlify|vercel)\.app$/.test(location.hostname)) return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);

  var ev = function (n) { try { clarity('event', n) } catch (e) {} };
  var tag = function (k, v) { try { if (v !== undefined && v !== null && v !== '') clarity('set', k, String(v)) } catch (e) {} };

  // 기존 함수는 그대로 두고, 불린 뒤에 기록만 덧붙여요
  function after(name, fn) {
    var f = window[name];
    if (typeof f !== 'function' || f._clarity) return;
    var w = function () { var r = f.apply(this, arguments); try { fn.apply(this, arguments) } catch (e) {} return r };
    w._clarity = 1; window[name] = w;
  }

  var P = function (id) { return (window.PLACES || [])[id] };
  var placeName = function (p) { return p && p.name ? p.name.replace(/ \(.*\)/, '') : '' };

  window.addEventListener('load', function () {
    if (/\/game\//.test(location.pathname)) ev('game_enter');
    if (/돌아보기|lookback/.test(decodeURIComponent(location.pathname)) || /[?&]letter=1/.test(location.search)) ev('letter_open');

    after('endPrologue', function () { ev('enter') });
    after('submitSaju', function () {
      if (typeof state === 'undefined' || !state.result) return;
      var r = state.result;
      var w = (r.wishes || [])[0];
      tag('wish', w); tag('sub', state.subs && state.subs[w]); tag('need', r.need);
      ev('saju_done');
    });
    after('openToon', function (id) { tag('place', placeName(P(id))); ev('toon_open') });
    after('openCourse', function (id) { tag('place', placeName(P(id))); ev('course_open') });
    after('shareCourseCard', function () { ev('share_card') });
  });

  // 길찾기 버튼(카카오맵·네이버 지도)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="map.kakao.com"],a[href*="map.naver.com"]');
    if (a) ev(/kakao/.test(a.href) ? 'map_kakao' : 'map_naver');
  }, true);
})();
