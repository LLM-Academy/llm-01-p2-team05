/* 한 달 뒤 돌아보기 — 다시 온 사람에게 범이가 먼저 안부 편지를 보내요.
   - 명당을 추천받으면 이름·고민·채울 기운·1순위 명당·날짜를 이 기기(localStorage)에만 메모해 둬요.
   - 7일 넘게 지나 다시 오면 앱을 열자마자 표지 자리에 편지(돌아보기.html)가 떠요. 하루 한 번만.
   - 닫아도 헤더 편지함(빨간 점)에 남아서 언제든 다시 열 수 있어요. 답장하면 빨간 점이 사라져요.
   - '새로 하기'를 누르면 지난 고민과 편지를 끝내고 새로 시작해요.
   - 확인용: 주소 끝에 ?letter=1 을 붙이면 메모가 없어도 예시 편지가 떠요. */
(function(){
  const KEY = 'sowon_month_memo', SEEN = 'sowon_letter_seen', DAYS = 7;
  const FORCE = /[?&]letter=1\b/.test(location.search);
  const ls = { get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } },
               set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} },
               del(k){ try { localStorage.removeItem(k); } catch (e) {} } };

  // ── 추천을 받으면 메모해 두기 (원래 renderResult 는 그대로 실행) ──
  if (typeof window.renderResult === 'function') {
    const orig = window.renderResult;
    window.renderResult = function(){
      const out = orig.apply(this, arguments);
      try {
        const r = (typeof state !== 'undefined') && state.result, t = r && r.top && r.top[0] && r.top[0].p;
        if (r && t) {
          const w = r.wishes[0] || '';
          ls.set(KEY, JSON.stringify({ name:String(state.name || '').trim().slice(0, 10), wish:w, sub:(state.subs && state.subs[w]) || '', el:r.need,
            last_place:t.name, last_id:t.id, date:new Date().toISOString() }));
        }
      } catch (e) {}
      return out;
    };
  }

  // ── 편지를 보여 줄 사람인지: 메모가 있고 7일 넘게 지났을 때 (확인용 ?letter=1 은 항상) ──
  let memo = null; try { memo = JSON.parse(ls.get(KEY) || 'null'); } catch (e) {}
  const days = memo && memo.date ? Math.floor((Date.now() - new Date(memo.date).getTime()) / 864e5) : 0;
  if (!FORCE && !(memo && memo.wish && days >= DAYS)) return;

  // ── 모양 ──
  const css = document.createElement('style');
  css.textContent = `
.rl-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s}
.rl-ov.on{opacity:1}
.rl-ov.full .rl-box{position:absolute;inset:0}
.rl-ov.panel{background:rgba(3,6,8,.72);backdrop-filter:blur(2px)}
.rl-ov.panel .rl-box{position:relative;width:min(620px,100%);height:min(92vh,1000px);border-radius:18px;overflow:hidden;border:1px solid rgba(227,183,122,.6);box-shadow:0 0 40px rgba(227,183,122,.2),0 20px 60px rgba(0,0,0,.6);transform:translateY(16px);transition:transform .35s}
.rl-ov.panel.on .rl-box{transform:none}
.rl-box iframe{width:100%;height:100%;border:0;display:block;background:#050a0a}
.rl-x{position:absolute;top:12px;right:14px;z-index:2;width:40px;height:40px;border-radius:50%;border:1px solid rgba(227,183,122,.6);background:rgba(5,10,10,.78);color:#e3b77a;font-size:24px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 0 3px}
.rl-x:hover{background:rgba(227,183,122,.15)}
@media (max-width:640px){.rl-ov.panel .rl-box{width:100%;height:100%;border-radius:0;border:0}}
html.rl-lock,html.rl-lock body{overflow:hidden}
.mailbtn{position:relative;width:38px;height:38px;border-radius:50%;border:1px solid rgba(227,183,122,.65);background:rgba(5,10,10,.6);display:flex;align-items:center;justify-content:center;padding:0;color:#e3b77a;flex:none;cursor:pointer}
.mailbtn:hover{background:rgba(227,183,122,.12)}
.mailbtn svg{width:19px;height:19px}
.mailbtn .mdot{position:absolute;top:0;right:0;width:10px;height:10px;border-radius:50%;background:#e8604c;box-shadow:0 0 0 2px #0d1216}`;
  document.head.appendChild(css);

  // ── 편지 창 ──
  let frame = null;
  function openLetter(mode){
    if (document.getElementById('rl-ov')) return;
    const ov = document.createElement('div'); ov.id = 'rl-ov'; ov.className = 'rl-ov ' + mode;
    ov.innerHTML = '<div class="rl-box"><button class="rl-x" aria-label="닫기" title="닫기">×</button>'
      + '<iframe src="돌아보기.html?embed=1' + '" title="범이의 안부 편지"></iframe></div>';
    document.body.appendChild(ov); frame = ov.querySelector('iframe');
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
    ov.querySelector('.rl-x').onclick = closeLetter;
    if (mode === 'panel') ov.addEventListener('click', e => { if (e.target === ov) closeLetter(); });
    document.documentElement.classList.add('rl-lock');
    ls.set(SEEN, new Date().toDateString());
  }
  function closeLetter(){
    const ov = document.getElementById('rl-ov'); if (!ov) return;
    ov.classList.remove('on'); setTimeout(() => ov.remove(), 380); frame = null;
    document.documentElement.classList.remove('rl-lock');
  }
  // '새로 하기': 지난 고민과 편지를 끝내고 새로 시작 (메모·편지함 지우고 사주 입력으로)
  function startFresh(){
    ls.del(KEY); ls.del(SEEN); closeLetter();
    document.getElementById('mailbtn')?.remove();
    setTimeout(() => {
      const intro = document.getElementById('intro'), q = document.getElementById('qName');
      if (intro && getComputedStyle(intro).display !== 'none' && q) { q.scrollIntoView({ block:'center', behavior:'smooth' }); q.focus(); }
      else if (typeof window.openSaju === 'function') window.openSaju();
    }, 420);
  }
  window.addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || !e.data || !e.data.sowon) return;
    const t = e.data.sowon;
    if (t === 'later' || t === 'close') closeLetter();
    else if (t === 'new') startFresh();
    else if (t === 'replied') document.querySelector('#mailbtn .mdot')?.remove();
  });

  // ── 헤더 편지함: 닫아도 여기 남아요 ──
  const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'hbtn mailbtn'; mb.id = 'mailbtn';
  mb.setAttribute('aria-label', '범이의 편지'); mb.title = '범이의 편지';
  mb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7.2 12 13l8.4-5.8"/></svg><i class="mdot"></i>';
  const sb = document.getElementById('sajuBtn'); if (sb) sb.parentNode.insertBefore(mb, sb);
  mb.onclick = () => openLetter('panel');

  // ── 앱을 열면 표지 자리에 편지가 먼저 (하루 한 번만) ──
  if (FORCE || ls.get(SEEN) !== new Date().toDateString()) setTimeout(() => openLetter('full'), 250);
})();
