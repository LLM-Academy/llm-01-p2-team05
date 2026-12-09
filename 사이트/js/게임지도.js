/* 명당맵 게임풍 지도: SVG 섬 지도 + 확대/이동 + 명당 핀
   필요: window.MAPDATA (js/map_data.js), 전역 P(명당 목록), openPlace(id), state, filter */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const PROV_FILL = { 충남: '#3f6f5c', 충북: '#4d7d64', 세종: '#5f8f6c', 대전: '#86b673' };
  const EL_COLOR = { 木: '#6fbf73', 火: '#e2725b', 土: '#d9b45a', 金: '#e6ebef', 水: '#5aa6e0' };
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
    defs.innerHTML = `
      <radialGradient id="gm-sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2a2f6b"/><stop offset=".6" stop-color="#171a45"/><stop offset="1" stop-color="#0b0d26"/></radialGradient>
      <linearGradient id="gm-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
      <filter id="gm-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
    // 바다 + 별
    el('rect', { x: -3000, y: -3000, width: 7000, height: 7000, fill: 'url(#gm-sea)' }, svg);
    const stars = el('g', { opacity: '.55' }, svg);
    for (let i = 0; i < 70; i++) el('circle', { cx: Math.random() * (M.w + 400) - 200, cy: Math.random() * (M.h + 400) - 200, r: Math.random() * 1.6 + .3, fill: '#fff' }, stars);

    world = el('g', {}, svg);
    const allD = M.regions.map(r => r.d).join('');
    // 섬 두께(입체감): 아래로 겹겹이
    el('path', { d: allD, fill: '#000', opacity: '.35', transform: 'translate(0,26)', filter: 'url(#gm-glow)' }, world);
    el('path', { d: allD, fill: '#1b3a3a', transform: 'translate(0,14)' }, world);
    el('path', { d: allD, fill: '#24504a', transform: 'translate(0,7)' }, world);
    // 구역 면
    const land = el('g', {}, world);
    M.regions.forEach(r => {
      const p = el('path', { d: r.d, fill: PROV_FILL[r.p], stroke: '#cfe6c9', 'stroke-opacity': '.35', 'stroke-width': '.8', 'vector-effect': 'non-scaling-stroke', class: 'gm-reg' }, land);
      const t = el('title', {}, p); t.textContent = `${r.p} ${r.n}`;
    });
    el('path', { d: allD, fill: 'url(#gm-land)', 'pointer-events': 'none' }, world);
    // 도 경계 금빛 테두리
    ['충남', '충북', '세종', '대전'].forEach(pv => {
      el('path', { d: M.regions.filter(r => r.p === pv).map(r => r.d).join(''), fill: 'none', stroke: '#e9c77b', 'stroke-width': pv === '대전' ? 2.4 : 1.4, 'stroke-opacity': '.9', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }, world);
    });
    // 라벨
    labelLayer = el('g', { 'pointer-events': 'none' }, world);
    const provC = {};
    M.regions.forEach(r => { (provC[r.p] = provC[r.p] || []).push(r.c); });
    for (const pv in provC) {
      const cs = provC[pv]; const cx = cs.reduce((a, c) => a + c[0], 0) / cs.length, cy = cs.reduce((a, c) => a + c[1], 0) / cs.length;
      const off = pv === '대전' ? [0, 38] : pv === '세종' ? [0, -18] : [0, 0];
      const t = el('text', { x: cx + off[0], y: cy + off[1], class: 'gm-prov' + (pv === '대전' ? ' dj' : '') }, labelLayer); t.textContent = pv;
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
    labelLayer.querySelectorAll('text').forEach(t => t.style.fontSize = (t.classList.contains('gm-prov') ? 34 : 13) * s + 'px');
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
      const dim = (typeof filter !== 'undefined' && filter !== '전체' && p.el !== filter);
      const isRec = rec.includes(id), rank = rec.indexOf(id) + 1;
      const g = el('g', { class: 'gm-pin' + (dim ? ' dim' : '') + (isRec ? ' rec' : ''), 'data-id': id, 'data-x': c.x, 'data-y': c.y }, pinLayer);
      const col = EL_COLOR[p.el];
      if (isRec) {
        [0, 1].forEach(k => { const r = el('circle', { cx: 0, cy: 0, r: 10, fill: 'none', stroke: col, 'stroke-width': 3 }, g);
          r.innerHTML = `<animate attributeName="r" values="10;46" dur="2s" begin="${k}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" begin="${k}s" repeatCount="indefinite"/>`; });
      } else {
        el('ellipse', { cx: 0, cy: 0, rx: 10, ry: 4, fill: '#000', opacity: '.35' }, g);
      }
      const R = isRec ? 20 : 15, H = isRec ? 30 : 22;
      el('path', { d: `M0,0 C${-R * .5},${-H * .45} ${-R},${-H * .75} ${-R},${-H - R * .2} A${R},${R} 0 1 1 ${R},${-H - R * .2} C${R},${-H * .75} ${R * .5},${-H * .45} 0,0Z`, fill: '#fff4d2', stroke: '#b98a3a', 'stroke-width': 2 }, g);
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
    focus(id) { const c = window.MAPDATA.places[id]; if (!c) return; const w = base.w / 4; vb = { x: c.x - w / 2, y: c.y - w * base.h / base.w / 2 - 20, w, h: w * base.h / base.w }; apply(); }
  };
})();
