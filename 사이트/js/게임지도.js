/* 명당맵 게임풍 지도: SVG 섬 지도 + 확대/이동 + 명당 핀
   필요: window.MAPDATA (js/map_data.js), 전역 P(명당 목록), openPlace(id), state, filter */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const PROV_FILL = { 충남: '#3f6f5c', 충북: '#4d7d64', 세종: '#5f8f6c', 대전: '#86b673' };
  const EL_COLOR = { 木: '#4f9a55', 火: '#c8513a', 土: '#c99a3a', 金: '#b9c2c9', 水: '#3d7fc0' };
  const MIN_Z = 1, MAX_Z = 12;
  let svg, world, pinLayer, labelLayer, vb, base, z = 1, built = false;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function build(host) {
    const M = window.MAPDATA;
    const pad = 60;
    base = { x: -pad, y: -pad, w: M.w + pad * 2, h: M.h + pad * 2 + 20 };
    vb = { ...base };
    host.innerHTML = '';
    svg = el('svg', { class: 'gmap', preserveAspectRatio: 'xMidYMid meet' }, host);
    const defs = el('defs', {}, svg);
    // 빛바랜 수채 고지도: 옅은 청회색 바다, 시군마다 다른 물감 색, 밝은 경계선, 갈색 잉크 글씨
    defs.innerHTML = `
      <pattern id="gm-sea" patternUnits="userSpaceOnUse" width="420" height="420"><image href="img/map_sea.jpg" width="420" height="420" preserveAspectRatio="none"/></pattern>
      <pattern id="gm-wash" patternUnits="userSpaceOnUse" width="260" height="260"><image href="img/map_wash.webp" width="260" height="260" preserveAspectRatio="none"/></pattern>
      <radialGradient id="gm-vig" cx="50%" cy="50%" r="70%"><stop offset=".55" stop-color="#efe4c8" stop-opacity="0"/><stop offset="1" stop-color="#e6d6b0" stop-opacity=".85"/></radialGradient>
      <filter id="gm-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter>
      <filter id="gm-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="gm-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <symbol id="gm-rose" viewBox="-50 -50 100 100"><g fill="none" stroke="#6b5434" stroke-width=".8"><circle r="36"/><circle r="31" stroke-dasharray="1.5 2"/><circle r="12"/></g><path d="M0,-48 L5,-5 L0,0 L-5,-5Z M0,48 L5,5 L0,0 L-5,5Z M-48,0 L-5,-5 L0,0 L-5,5Z M48,0 L5,-5 L0,0 L5,5Z" fill="#efe4c8" stroke="#5a4428" stroke-width=".8"/><path d="M0,-48 L5,-5 L0,0Z M0,48 L-5,5 L0,0Z M-48,0 L-5,5 L0,0Z M48,0 L5,-5 L0,0Z" fill="#5a4428"/><path d="M-26,-26 L3,-3 L0,0Z M26,26 L-3,3 L0,0Z M26,-26 L3,3 L0,0Z M-26,26 L-3,-3 L0,0Z" fill="#8a7350"/><text y="-52" text-anchor="middle" font-size="11" font-family="Nanum Myeongjo,serif" font-weight="800" fill="#4a3620">N</text></symbol>
      <symbol id="gm-mt" viewBox="0 0 120 50"><g fill="none" stroke="#6b5434" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".75"><path d="M2,48 L22,18 L30,26 L44,6 L60,30 L68,22 L84,44"/><path d="M44,6 L40,20 M44,6 L48,22 M22,18 L19,30 M68,22 L66,32 M44,12 l-3,9 m6,-6 l2,8"/><path d="M60,48 L80,24 L92,34 L104,20 L118,48"/><path d="M104,20 l-2,10 m-24,-4 l-2,10"/></g></symbol>`;
    // 바다 (수채 무늬 타일) + 가장자리 바랜 종이색
    el('rect', { x: -1500, y: -1500, width: 4000, height: 3700, fill: 'url(#gm-sea)' }, svg);
    el('rect', { x: base.x, y: base.y, width: base.w, height: base.h, fill: 'url(#gm-vig)', 'pointer-events': 'none' }, svg);
    const grid = el('g', { stroke: '#7a6444', 'stroke-opacity': '.13', 'stroke-width': '.8', 'vector-effect': 'non-scaling-stroke' }, svg);
    for (let x = -400; x <= M.w + 400; x += 100) el('line', { x1: x, y1: -400, x2: x, y2: M.h + 400, 'vector-effect': 'non-scaling-stroke' }, grid);
    for (let y = -400; y <= M.h + 400; y += 100) el('line', { x1: -400, y1: y, x2: M.w + 400, y2: y, 'vector-effect': 'non-scaling-stroke' }, grid);
    const RC = [M.w * .08, M.h * .2];
    const rays = el('g', { stroke: '#6b5434', 'stroke-opacity': '.14', 'vector-effect': 'non-scaling-stroke' }, svg);
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; el('line', { x1: RC[0], y1: RC[1], x2: RC[0] + Math.cos(a) * 2000, y2: RC[1] + Math.sin(a) * 2000, 'vector-effect': 'non-scaling-stroke' }, rays); }
    el('use', { href: '#gm-rose', x: RC[0] - 55, y: RC[1] - 55, width: 110, height: 110, opacity: '.9' }, svg);
    // 바다 이름 (고지도식 띄어 쓴 글씨)
    const sea = el('text', { x: 12, y: M.h * .86, class: 'gm-sea' }, svg); sea.textContent = '서 해';
    const sea2 = el('text', { x: 12, y: M.h * .86 + 20, class: 'gm-sea small' }, svg); sea2.textContent = 'YELLOW SEA';

    world = el('g', {}, svg);
    const allD = M.regions.map(r => r.d).join('');
    // 해안 둘레의 밝은 띠 (참고 지도처럼 땅 가장자리가 하얗게 번짐)
    el('path', { d: allD, fill: 'none', stroke: '#f6eedb', 'stroke-opacity': '.85', 'stroke-width': 16, 'stroke-linejoin': 'round', filter: 'url(#gm-blur)' }, world);
    el('path', { d: allD, fill: 'none', stroke: '#fbf5e6', 'stroke-opacity': '.9', 'stroke-width': 6, 'stroke-linejoin': 'round', filter: 'url(#gm-soft)' }, world);
    // 시군마다 이웃과 다른 물감 색 (꼭짓점을 같이 쓰는 곳을 이웃으로 보고 차례로 칠함)
    const PAL = ['#d9a556', '#cf8a4a', '#a9ac74', '#e0bf7e', '#8e9861', '#c47a55', '#c2ad6c', '#b7925a'];
    const pts = M.regions.map(r => new Set((r.d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g) || []).map(q => q.split(',').map(v => Math.round(+v)).join(','))));
    const nb = M.regions.map((_, i) => M.regions.map((_, j) => j).filter(j => j !== i && [...pts[i]].some(q => pts[j].has(q))));
    const col = [];
    M.regions.map((r, i) => i).sort((i, j) => nb[j].length - nb[i].length).forEach(i => {
      const used = new Set(nb[i].map(j => col[j]));
      let k = (i * 3) % PAL.length; for (let t = 0; t < PAL.length && used.has(PAL[k]); t++) k = (k + 1) % PAL.length;
      col[i] = PAL[k];
    });
    const land = el('g', { filter: 'url(#gm-rough)' }, world);
    M.regions.forEach((r, i) => {
      const p = el('path', { d: r.d, fill: col[i], class: 'gm-reg' }, land);
      const t = el('title', {}, p); t.textContent = `${r.p} ${r.n}`;
    });
    // 물감이 가장자리에 고인 느낌: 같은 색을 진하게, 흐리게 테두리
    M.regions.forEach((r, i) => el('path', { d: r.d, fill: 'none', stroke: col[i], 'stroke-width': 3, 'stroke-opacity': '.6', filter: 'url(#gm-soft)', style: 'mix-blend-mode:multiply', 'pointer-events': 'none' }, land));
    // 수채 얼룩
    el('path', { d: allD, fill: 'url(#gm-wash)', opacity: '.5', 'pointer-events': 'none' }, land);
    // 시군 경계: 참고 지도처럼 밝은 크림색 선
    el('path', { d: allD, fill: 'none', stroke: '#f7efdc', 'stroke-width': 1.4, 'stroke-opacity': '.95', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }, land);
    // 도 경계(옅은 잉크 점선) + 해안선
    ['충남', '충북', '세종', '대전'].forEach(pv => {
      el('path', { d: M.regions.filter(r => r.p === pv).map(r => r.d).join(''), fill: 'none', stroke: '#6b4f2c', 'stroke-width': pv === '대전' || pv === '세종' ? 1.4 : 1.1, 'stroke-opacity': '.55', 'stroke-dasharray': '5 3', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none', filter: 'url(#gm-rough)' }, world);
    });
    el('path', { d: allD, fill: 'none', stroke: '#5a4126', 'stroke-width': 1.2, 'stroke-opacity': '.8', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none', filter: 'url(#gm-rough)' }, world);
    // 라벨
    labelLayer = el('g', { 'pointer-events': 'none' }, world);
    const provC = {};
    M.regions.forEach(r => { (provC[r.p] = provC[r.p] || []).push(r.c); });
    const PN = { 충남: '충 청 남 도', 충북: '충 청 북 도', 세종: '세 종', 대전: '대 전' };
    for (const pv in provC) {
      const cs = provC[pv]; const cx = cs.reduce((a, c) => a + c[0], 0) / cs.length, cy = cs.reduce((a, c) => a + c[1], 0) / cs.length;
      const off = pv === '대전' ? [0, 38] : pv === '세종' ? [0, -18] : [0, 0];
      const t = el('text', { x: cx + off[0], y: cy + off[1], class: 'gm-prov' + (pv === '대전' || pv === '세종' ? ' dj' : '') }, labelLayer); t.textContent = PN[pv] || pv;
    }
    M.regions.forEach(r => { const t = el('text', { x: r.c[0], y: r.c[1], class: 'gm-dist' }, labelLayer); t.textContent = r.n; });

    pinLayer = el('g', {}, world);
    bindZoom();
    built = true;
  }

  function apply() {
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    z = base.w / vb.w;
    const s = 1 / Math.pow(z, .8);
    pinLayer.querySelectorAll('.gm-pin').forEach(g => g.setAttribute('transform', `translate(${g.dataset.x},${g.dataset.y}) scale(${s})`));
    labelLayer.classList.toggle('zoomed', z >= 2.2);
    labelLayer.style.setProperty('--ls', s);
    labelLayer.querySelectorAll('text').forEach(t => t.style.fontSize = (t.classList.contains('gm-prov') ? (t.classList.contains('dj') ? 22 : 30) : 13) * s + 'px');
    const zl = document.getElementById('gm-zl'); if (zl) zl.textContent = '×' + z.toFixed(1);
  }

  function clamp() {
    vb.w = Math.min(base.w, Math.max(base.w / MAX_Z, vb.w)); vb.h = vb.w * base.h / base.w;
    vb.x = Math.min(base.x + base.w - vb.w * .3, Math.max(base.x - vb.w * .7 + vb.w * .0, vb.x));
    vb.y = Math.min(base.y + base.h - vb.h * .3, Math.max(base.y - vb.h * .7, vb.y));
  }

  function toSvg(cx, cy) {
    const r = svg.getBoundingClientRect();
    // preserveAspectRatio meet 보정
    const sc = Math.min(r.width / vb.w, r.height / vb.h);
    const ox = (r.width - vb.w * sc) / 2, oy = (r.height - vb.h * sc) / 2;
    return { x: vb.x + (cx - r.left - ox) / sc, y: vb.y + (cy - r.top - oy) / sc, sc };
  }

  function zoomAt(cx, cy, f) {
    const p = toSvg(cx, cy);
    const nw = Math.min(base.w, Math.max(base.w / MAX_Z, vb.w / f));
    const k = nw / vb.w;
    vb.x = p.x - (p.x - vb.x) * k; vb.y = p.y - (p.y - vb.y) * k; vb.w = nw; vb.h = nw * base.h / base.w;
    clamp(); apply();
  }
  function zoomCenter(f) { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); }
  function reset() { vb = { ...base }; apply(); }

  function bindZoom() {
    const ptrs = new Map(); let last = null, moved = 0, pinch = null;
    svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.25 : 0.8); }, { passive: false });
    svg.addEventListener('dblclick', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, 2); });
    svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; last = { x: e.clientX, y: e.clientY }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; } svg.classList.add('grab'); });
    svg.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2 && pinch) {
        const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d); pinch.d = d; moved += 10; return;
      }
      const sc = toSvg(0, 0).sc, dx = e.clientX - last.x, dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      vb.x -= dx / sc; vb.y -= dy / sc; last = { x: e.clientX, y: e.clientY }; clamp(); apply();
    });
    const up = e => {
      const wasTap = moved < 6 && ptrs.size === 1;
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) svg.classList.remove('grab');
      if (ptrs.size === 1) last = [...ptrs.values()][0];
      if (wasTap) { const pin = document.elementFromPoint(e.clientX, e.clientY)?.closest('.gm-pin'); if (pin) openPlace(+pin.dataset.id); }
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }

  function renderPins() {
    const M = window.MAPDATA;
    const rec = (typeof state !== 'undefined' && state.result) ? state.result.top.map(t => t.p.id) : [];
    pinLayer.innerHTML = '';
    // 추천 핀이 맨 위에 오도록 마지막에 그림
    const order = P.map(p => p.id).sort((a, b) => rec.includes(a) - rec.includes(b));
    order.forEach(id => {
      const p = P[id], c = M.places[id]; if (!c) return;
      if (rec.length && typeof showAll !== 'undefined' && !showAll && !rec.includes(id)) return;
      const dim = (typeof matchF === 'function') ? !matchF(p) : false;
      const isRec = rec.includes(id), rank = rec.indexOf(id) + 1;
      const g = el('g', { class: 'gm-pin' + (dim ? ' dim' : '') + (isRec ? ' rec' : ''), 'data-id': id, 'data-x': c.x, 'data-y': c.y }, pinLayer);
      const col = EL_COLOR[p.el];
      if (isRec) {
        [0, 1].forEach(k => { const r = el('circle', { cx: 0, cy: 0, r: 10, fill: 'none', stroke: col, 'stroke-width': 3 }, g);
          r.innerHTML = `<animate attributeName="r" values="10;46" dur="2s" begin="${k}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" begin="${k}s" repeatCount="indefinite"/>`; });
      } else {
        el('ellipse', { cx: 0, cy: 0, rx: 10, ry: 4, fill: '#3a2a14', opacity: '.3' }, g);
      }
      const R = isRec ? 20 : 15, H = isRec ? 30 : 22;
      el('path', { d: `M0,0 C${-R * .5},${-H * .45} ${-R},${-H * .75} ${-R},${-H - R * .2} A${R},${R} 0 1 1 ${R},${-H - R * .2} C${R},${-H * .75} ${R * .5},${-H * .45} 0,0Z`, fill: '#fbf3df', stroke: '#5a4126', 'stroke-width': 1.6 }, g);
      el('circle', { cx: 0, cy: -H - R * .2, r: R * .72, fill: col, stroke: c.acc === '정확' ? 'none' : '#6b4a14', 'stroke-dasharray': c.acc === '정확' ? '' : '3 2', 'stroke-width': 1.5 }, g);
      const t = el('text', { x: 0, y: -H - R * .2 + R * .26, class: 'gm-pt', 'font-size': R * .78 }, g); t.textContent = p.el;
      if (isRec) { const b = el('g', { transform: `translate(${R * .8},${-H - R * 1.1})` }, g); el('circle', { r: 9, fill: '#e9c77b', stroke: '#3a2a10', 'stroke-width': 1.5 }, b); const n = el('text', { y: 4, class: 'gm-rank' }, b); n.textContent = rank; }
      if (window.VISITED && VISITED.has(id)) { const v = el('g', { transform: `translate(${-R * .85},${-H - R * 1.1})` }, g); el('circle', { r: 8, fill: '#3fae6a', stroke: '#fff4d2', 'stroke-width': 1.5 }, v); const ck = el('text', { y: 4, class: 'gm-rank', fill: '#fff' }, v); ck.textContent = '✓'; }
      const tt = el('title', {}, g); tt.textContent = p.name + (c.acc === '정확' ? '' : ' (위치는 대략이에요)');
    });
    apply();
  }

  window.GameMap = {
    render(host) { if (!built || !host.contains(svg)) build(host); renderPins(); },
    fit(ids) { const M = window.MAPDATA; const cs = (ids || []).map(i => M.places[i]).filter(Boolean); if (!cs.length) return reset();
      const xs = cs.map(c => c.x), ys = cs.map(c => c.y); const pad = 90;
      let w = Math.max(Math.max(...xs) - Math.min(...xs) + pad * 2, base.w / 6), h = Math.max(Math.max(...ys) - Math.min(...ys) + pad * 2, w * base.h / base.w);
      w = Math.max(w, h * base.w / base.h); w = Math.min(w, base.w);
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2 - 20;
      vb = { x: cx - w / 2, y: cy - w * base.h / base.w / 2, w, h: w * base.h / base.w }; apply(); },
    zoomIn() { zoomCenter(1.6); }, zoomOut() { zoomCenter(1 / 1.6); }, reset,
    pan(fx, fy) { if (!built) return; vb.x += vb.w * fx; vb.y += vb.h * fy; clamp(); apply(); },
    focus(id) { const c = window.MAPDATA.places[id]; if (!c) return; const w = base.w / 4; vb = { x: c.x - w / 2, y: c.y - w * base.h / base.w / 2 - 20, w, h: w * base.h / base.w }; apply(); }
  };
})();
