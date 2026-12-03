/* YJ Research Terminal — 첫 화면 아래 시그니처 섹션.
   모든 숫자는 원본 보고서 값 그대로 (신한알파리츠 기말보고서 표 2·4·8·9·12·13·15, 물류센터 팀 보고서 그림 14).
   차트는 라이브러리 없이 SVG로 직접 그림. */
(function () {
  const root = document.getElementById('terminal'); if (!root) return;
  const NS = 'http://www.w3.org/2000/svg';
  const C = { grid: '#1e2a4a', txt: '#dfe6f3', mut: '#8b97b3', gold: '#c9a24b', cyan: '#4cc3ff', red: '#ff5d5d', blue: '#5b8cff', panel: '#11182e' };
  const el = (tag, at, parent, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; if (parent) parent.appendChild(e); return e; };
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sgn = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmt(Math.abs(v), d);
  const kpis = (box, list) => { box.textContent = ''; list.forEach(([v, t, cls]) => { const d = document.createElement('div'); d.className = 'kpi'; const b = document.createElement('b'); b.textContent = v; if (cls) b.className = cls; const s = document.createElement('span'); s.textContent = t; d.append(b, s); box.append(d); }); };

  // ── 탭 ──
  const tabs = [...root.querySelectorAll('.term-tab')], panes = [...root.querySelectorAll('.term-pane')];
  const strip = root.querySelector('.term-tabs');
  function openTab(name) {
    tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    panes.forEach(p => { p.hidden = p.dataset.pane !== name; });
    // 폰에서 탭 줄이 가로로 넘칠 때, 고른 탭이 잘리지 않게 탭 줄만 옆으로 밀어 줌
    const t = tabs.find(x => x.dataset.tab === name);
    if (t && strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: strip.scrollLeft + t.getBoundingClientRect().left - strip.getBoundingClientRect().left - 16, behavior: 'smooth' });
  }
  tabs.forEach(t => t.addEventListener('click', () => openTab(t.dataset.tab)));
  document.querySelectorAll('[data-term]').forEach(a => a.addEventListener('click', () => openTab(a.dataset.term)));

  // ═════ 01 REIT 가치평가: Cap Rate × NOI 스트레스 히트맵 (보고서 표 4) ═════
  (function () {
    const svg = $('t-val-svg'); const BASE = 21600;
    const caps = [0, 50, 100, 150], nois = [0, -5, -10, -15];
    const M = [[0, -5.0, -10.0, -15.0], [-9.1, -13.6, -18.2, -22.7], [-16.7, -20.8, -25.0, -29.2], [-23.1, -26.9, -30.8, -34.6]];
    const x0 = 128, y0 = 52, cw = 104, ch = 68;
    el('text', { x: x0 + cw * 2, y: 22, class: 'ax', 'text-anchor': 'middle' }, svg, 'NOI(순영업이익) 변화 →');
    el('text', { x: 18, y: y0 + ch * 2, class: 'ax', transform: `rotate(-90 18 ${y0 + ch * 2})`, 'text-anchor': 'middle' }, svg, 'Cap Rate 상승 →');
    nois.forEach((n, j) => el('text', { x: x0 + cw * (j + 0.5), y: y0 - 10, class: 'lb', 'text-anchor': 'middle' }, svg, n ? n + '%' : '기준'));
    // 행 이름은 두 줄(+50bp / 5.5%): 폰에서 글씨를 키워도 왼쪽 세로 제목과 안 겹치게
    caps.forEach((c, i) => {
      const t = el('text', { x: x0 - 12, y: y0 + ch * (i + 0.5) - 2, class: 'lb', 'text-anchor': 'end' }, svg);
      el('tspan', { x: x0 - 12 }, t, c ? `+${c}bp` : '기준');
      el('tspan', { x: x0 - 12, dy: '1.3em', class: 'sub' }, t, (5 + c / 100).toFixed(1) + '%');
    });
    const mix = t => { const a = [22, 33, 61], b = [224, 72, 63]; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`; };
    const cells = [];
    M.forEach((row, i) => row.forEach((v, j) => {
      const g = el('g', { class: 'cell', tabindex: 0, role: 'button', 'aria-label': `Cap +${caps[i]}bp, NOI ${nois[j]}%: ${v}%` }, svg);
      el('rect', { x: x0 + cw * j + 2, y: y0 + ch * i + 2, width: cw - 4, height: ch - 4, rx: 3, fill: mix(Math.abs(v) / 35) }, g);
      el('text', { x: x0 + cw * (j + 0.5), y: y0 + ch * (i + 0.5) + 6, class: 'cv', 'text-anchor': 'middle' }, g, v ? sgn(v) + '%' : '0.0%');
      const pick = () => select(i, j); g.addEventListener('click', pick); g.addEventListener('mouseenter', pick); g.addEventListener('focus', pick);
      cells.push([i, j, g]);
    }));
    el('text', { x: x0 + cw * 4, y: y0 + ch * 4 + 26, class: 'ft', 'text-anchor': 'end' }, svg, '자산가치 = NOI ÷ Cap Rate · 기준 NOI 1,080억 원, Cap Rate 5.0% → 21,600억 원');
    function select(i, j) {
      const v = M[i][j], val = 1080 * (1 + nois[j] / 100) / (0.05 + caps[i] / 10000);  // 표의 변화율과 같은 계산
      cells.forEach(([a, b, g]) => g.classList.toggle('sel', a === i && b === j));
      $('t-val-scn').textContent = `선택한 시나리오 · Cap Rate +${caps[i]}bp · NOI ${nois[j] ? nois[j] + '%' : '그대로'}`;
      kpis($('t-val-kpi'), [[fmt(Math.round(val)) + '억', '시나리오 자산가치', ''], [v ? sgn(v) + '%' : '0.0%', '기준가치 대비', v < 0 ? 'dn' : ''], ['28,010억', '10년 DCF (Exit Cap 5.0%)', ''], ['4.37%', 'WACC (Blume β 0.354)', '']]);
    }
    select(2, 0);
  })();

  // ═════ 02 금리 1%p 충격: VECM 충격반응 (보고서 표 8·9) ═════
  (function () {
    const svg = $('t-shock-svg');
    const H = [1, 6, 12, 24];
    const R = { rate: [0.88, 0.94, 0.93, 0.82], m2: [-0.37, -1.79, -3.48, -6.85], hpi: [-0.22, -1.00, -2.07, -3.95], vol: [-29.56, -15.38, -14.15, -8.74] };
    const FEVD = [3.0, 9.8, 10.7, 11.0];
    // 두 칸: 왼쪽 주택가격·통화량, 오른쪽 거래량
    // 선 이름 위치: 끝점 기준 위(−)/아래(+) 거리. 주택가격은 선과 안 겹치게 금색·파란 선 사이(아래)에
    const P = [{ x: 46, w: 238, min: -8, max: 0, lines: [['hpi', C.gold, '주택가격', 22], ['m2', C.cyan, '통화량(M2)', 20]], title: '주택가격 · 통화량 반응 (%)' },
               { x: 330, w: 210, min: -32, max: 0, lines: [['vol', C.red, '거래량', -12]], title: '거래량 반응 (%)' }];
    const yT = 52, yB = 300, xs = (p, h) => p.x + p.w * h / 24;
    const marks = [];
    P.forEach(p => {
      el('text', { x: p.x, y: 26, class: 'pt' }, svg, p.title);
      const ys = v => yT + (yB - yT) * (p.max - v) / (p.max - p.min);
      for (let k = 0; k <= 4; k++) { const v = p.max - (p.max - p.min) * k / 4, y = ys(v); el('line', { x1: p.x, x2: p.x + p.w, y1: y, y2: y, class: 'gl' }, svg); el('text', { x: p.x - 6, y: y + 4, class: 'lb', 'text-anchor': 'end' }, svg, fmt(v)); }
      [0, 6, 12, 18, 24].forEach(h => el('text', { x: xs(p, h), y: yB + 18, class: 'lb', 'text-anchor': 'middle' }, svg, h + (h === 24 && p === P[0] ? '개월' : '')));
      const vl = el('line', { x1: 0, x2: 0, y1: yT - 6, y2: yB, class: 'vl' }, svg); marks.push([p, vl]);
      p.lines.forEach(([k, col, name, off]) => {
        const pts = [[xs(p, 0), ys(0)]].concat(H.map((h, i) => [xs(p, h), ys(R[k][i])]));
        el('polyline', { points: pts.map(q => q.join(',')).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.4 }, svg);
        H.forEach((h, i) => el('circle', { cx: xs(p, h), cy: ys(R[k][i]), r: 4, fill: '#0b1020', stroke: col, 'stroke-width': 2, class: 'pt-' + i }, svg));
        el('text', { x: p.x + p.w - 10, y: ys(R[k][3]) + off, class: 'nt', style: `fill:${col}`, 'text-anchor': 'end' }, svg, name);
      });
    });
    const btns = [...root.querySelectorAll('#t-shock-h button')];
    function pick(i) {
      btns.forEach((b, k) => b.classList.toggle('on', k === i));
      marks.forEach(([p, vl]) => { const x = xs(p, H[i]); vl.setAttribute('x1', x); vl.setAttribute('x2', x); });
      svg.querySelectorAll('circle').forEach(c => c.classList.toggle('hl', c.classList.contains('pt-' + i)));
      kpis($('t-shock-kpi'), [[sgn(R.vol[i], 2) + '%', `거래량 (${H[i]}개월 뒤)`, 'dn'], [sgn(R.hpi[i], 2) + '%', '주택가격', 'dn'], [sgn(R.m2[i], 2) + '%', '통화량(M2)', 'dn'], [fmt(FEVD[i], 1) + '%', '집값 변동 중 금리 몫(분산분해)', '']]);
    }
    btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    pick(0);
  })();

  // ═════ 03 리츠 주가 vs 금리: ESR켄달스퀘어리츠 월말 종가 (팀 보고서 그림 14) ═════
  (function () {
    const svg = $('t-esr-svg');
    const RAW = '2021-01:5256 2021-02:5598 2021-03:5902 2021-04:6322 2021-05:6469 2021-06:7379 2021-07:6675 2021-08:6812 2021-09:6244 2021-10:6665 2021-11:6640 2021-12:6330 2022-01:5820 2022-02:6200 2022-03:6980 2022-04:7330 2022-05:6770 2022-06:5630 2022-07:5190 2022-08:5530 2022-09:5050 2022-10:3565 2022-11:4025 2022-12:3990 2023-01:4100 2023-02:4000 2023-03:3890 2023-04:3760 2023-05:4165 2023-06:4010 2023-07:3965 2023-08:3925 2023-09:3785 2023-10:3200 2023-11:3465 2023-12:3650 2024-01:3760 2024-02:3985 2024-03:4360 2024-04:4600 2024-05:4825 2024-06:4615 2024-07:4935 2024-08:5140 2024-09:4990 2024-10:4990 2024-11:4800 2024-12:4255 2025-01:4630 2025-02:4845 2025-03:4705 2025-04:4875 2025-05:4385 2025-06:4200 2025-07:4250 2025-08:4385 2025-09:4530 2025-10:4360 2025-11:4395 2025-12:4265 2026-01:4420 2026-02:4325 2026-03:4325 2026-04:4525 2026-05:3945 2026-06:3320 2026-07:3290 2026-08:3125 2026-09:3100 2026-10:2990 2026-11:2720';
    const D = RAW.split(' ').map(t => { const [ym, v] = t.split(':'); return { ym, y: +ym.slice(0, 4), m: +ym.slice(5), p: +v }; });
    // 한국은행 기준금리 변경 (그 달 말 기준 적용)
    const RATE = [['2020-05', 0.50], ['2021-08', 0.75], ['2021-11', 1.00], ['2022-01', 1.25], ['2022-04', 1.50], ['2022-05', 1.75], ['2022-07', 2.25], ['2022-08', 2.50], ['2022-10', 3.00], ['2022-11', 3.25], ['2023-01', 3.50], ['2024-10', 3.25], ['2024-11', 3.00], ['2025-02', 2.75], ['2025-05', 2.50], ['2026-07', 2.75], ['2026-08', 3.00]];
    D.forEach(d => { d.r = RATE.filter(([ym]) => ym <= d.ym).pop()[1]; });
    const xL = 54, xR = 506, yT = 30, yB = 300, n = D.length;
    const X = i => xL + (xR - xL) * i / (n - 1), YP = p => yB - (yB - yT) * (p - 2000) / 6000, YR = r => yB - (yB - yT) * r / 4;
    for (let p = 2000; p <= 8000; p += 2000) { el('line', { x1: xL, x2: xR, y1: YP(p), y2: YP(p), class: 'gl' }, svg); el('text', { x: xL - 6, y: YP(p) + 4, class: 'lb', 'text-anchor': 'end' }, svg, fmt(p)); }
    [0, 1, 2, 3, 4].forEach(r => el('text', { x: xR + 6, y: YR(r) + 4, class: 'lb', style: `fill:${C.cyan}` }, svg, r + '%'));
    D.forEach((d, i) => { if (d.m === 1) el('text', { x: X(i), y: yB + 18, class: 'lb', 'text-anchor': 'middle' }, svg, d.y); });
    const pricePts = D.map((d, i) => [X(i), YP(d.p)]);
    el('defs', {}, svg).innerHTML = '<linearGradient id="esrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a24b" stop-opacity=".35"/><stop offset="1" stop-color="#c9a24b" stop-opacity="0"/></linearGradient>';
    el('path', { d: 'M' + pricePts.map(q => q.join(',')).join('L') + `L${X(n - 1)},${yB}L${xL},${yB}Z`, fill: 'url(#esrg)' }, svg);
    // 금리: 계단선
    let rp = ''; D.forEach((d, i) => { rp += (i ? `L${X(i)},${YR(D[i - 1].r)}L${X(i)},${YR(d.r)}` : `M${X(i)},${YR(d.r)}`); });
    el('path', { d: rp, fill: 'none', stroke: C.cyan, 'stroke-width': 1.8, 'stroke-dasharray': '5 3', opacity: .9 }, svg);
    el('polyline', { points: pricePts.map(q => q.join(',')).join(' '), fill: 'none', stroke: C.gold, 'stroke-width': 2.4 }, svg);
    const NOTE = { '2021-06': ['고점 7,379원', -1], '2022-10': ['금리 급등기 3,565원', 1], '2024-08': ['공실 최악(23%)인데 5,140원 반등', -1], '2026-11': ['2,720원 (11.11)', 1] };
    D.forEach((d, i) => { const t = NOTE[d.ym]; if (!t) return; el('circle', { cx: X(i), cy: YP(d.p), r: 4.5, fill: C.gold, stroke: '#0b1020', 'stroke-width': 2 }, svg); el('text', { x: X(i) + (i > n - 8 ? -6 : i < 4 ? 6 : 0), y: YP(d.p) + (t[1] < 0 ? -12 : 22), class: 'nt', 'text-anchor': i > n - 8 ? 'end' : i < 4 ? 'start' : 'middle' }, svg, t[0]); });
    el('text', { x: xL, y: 18, class: 'pt' }, svg, '— 주가(원, 왼쪽)');
    el('text', { x: xL + 130, y: 18, class: 'pt', style: `fill:${C.cyan}` }, svg, '--- 기준금리(%, 오른쪽)');
    // 마우스·손가락으로 훑으면 그 달 값 (CSS .vl 의 opacity 가 속성보다 우선이라 style 로 숨김)
    const cross = el('line', { y1: yT, y2: yB, class: 'vl', style: 'opacity:0' }, svg), dot = el('circle', { r: 5, fill: '#fff', style: 'opacity:0' }, svg);
    const show = on => { cross.style.opacity = on ? '' : 0; dot.style.opacity = on ? '' : 0; };
    const tip = $('t-esr-tip');
    function at(evt) {
      const pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.round((q.x - xL) / (xR - xL) * (n - 1)))), d = D[i];
      cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i));
      dot.setAttribute('cx', X(i)); dot.setAttribute('cy', YP(d.p)); show(true);
      tip.textContent = `${d.y}.${String(d.m).padStart(2, '0')}  주가 ${fmt(d.p)}원 · 기준금리 ${d.r.toFixed(2)}% · 고점 대비 ${sgn((d.p / 7379 - 1) * 100)}%`;
    }
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
    svg.addEventListener('pointerleave', () => { show(false); tip.textContent = '그래프 위를 훑으면 그 달의 주가와 금리가 나옵니다'; });
    kpis($('t-esr-kpi'), [['−63%', '고점(2021.6) 대비 주가', 'dn'], ['134 → 139원', '1주당 배당(DPS), 거의 그대로', ''], ['10.2%', '배당수익률 (2026.11.11)', ''], ['2,720원', '최근 주가 (2026.11.11)', 'dn']]);
  })();

  // ═════ 04 위험-수익 지도 + VaR (보고서 표 12·13·15) ═════
  (function () {
    const svg = $('t-risk-svg');
    const xL = 62, xR = 520, yT = 24, yB = 300;  // xL: 폰에서 커진 눈금 글씨가 세로 제목과 안 겹치게 여유
    const X = v => xL + (xR - xL) * v / 40, Y = r => yB - (yB - yT) * (r + 10) / 45;
    for (let r = -10; r <= 35; r += 5) { el('line', { x1: xL, x2: xR, y1: Y(r), y2: Y(r), class: r === 0 ? 'gl0' : 'gl' }, svg); el('text', { x: xL - 6, y: Y(r) + 4, class: 'lb', 'text-anchor': 'end' }, svg, r + '%'); }
    for (let v = 0; v <= 40; v += 10) el('text', { x: X(v), y: yB + 18, class: 'lb', 'text-anchor': 'middle' }, svg, v + '%');
    el('text', { x: (xL + xR) / 2, y: yB + 36, class: 'ax', 'text-anchor': 'middle' }, svg, '연환산 변동성(위험) →');
    el('text', { x: 14, y: (yT + yB) / 2, class: 'ax', transform: `rotate(-90 14 ${(yT + yB) / 2})`, 'text-anchor': 'middle' }, svg, '연환산 수익률 →');
    // 자본시장선: 무위험수익률 2.953%에서 접점(KODEX200, 샤프 0.80)을 지나는 선
    el('line', { x1: X(0), y1: Y(2.953), x2: X(38), y2: Y(2.953 + 0.80 * 38), stroke: C.mut, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, svg);
    // 선 이름은 선 기울기를 따라 눕혀서 왼쪽 아래에 (폰에서 '최종 채택' 이름과 안 겹치게)
    const ang = Math.atan2(Y(2.953 + 0.8 * 38) - Y(2.953), X(38) - X(0)) * 180 / Math.PI, cx0 = X(2.5), cy0 = Y(2.953 + 0.8 * 2.5);
    el('text', { x: cx0, y: cy0, dy: -6, transform: `rotate(${ang.toFixed(2)} ${cx0} ${cy0})`, class: 'nt', style: `fill:${C.mut}` }, svg, '자본시장선(CML)');
    const PTS = [['신한알파리츠', 17.07, -7.16, C.red, 'c'], ['KODEX200', 34.29, 30.38, C.blue, 'c'], ['KOSEF 국고채10년', 7.50, 0.02, C.cyan, 'c'], ['TIGER 미국리츠(H)', 20.04, 4.76, '#a98bff', 'c'],
                 ['최소분산(MVP)', 7.45, -2.06, C.mut, 'd'], ['최종 채택 (상한 40%)', 17.29, 13.11, C.gold, 's']];
    const tip = $('t-risk-tip');
    PTS.forEach(([name, v, r, col, sh]) => {
      const x = X(v), y = Y(r); let m;
      if (sh === 'd') m = el('rect', { x: x - 5, y: y - 5, width: 10, height: 10, transform: `rotate(45 ${x} ${y})`, fill: col }, svg);
      else if (sh === 's') m = el('path', { d: `M${x},${y - 9}L${x + 2.6},${y - 2.8}L${x + 9},${y - 2.8}L${x + 3.8},${y + 1.4}L${x + 5.8},${y + 8}L${x},${y + 4}L${x - 5.8},${y + 8}L${x - 3.8},${y + 1.4}L${x - 9},${y - 2.8}L${x - 2.6},${y - 2.8}Z`, fill: col }, svg);
      else m = el('circle', { cx: x, cy: y, r: 6.5, fill: col, stroke: '#0b1020', 'stroke-width': 2 }, svg);
      const right = v > 28;  // KODEX200: 자본시장선 위에 있어서 이름을 점의 왼쪽 위로 올림
      el('text', { x: x + (right ? 4 : 12), y: y + (right ? -12 : sh === 'd' ? 16 : sh === 'c' && v < 10 ? -4 : 4), class: 'nt', 'text-anchor': right ? 'end' : 'start' }, svg, name);
      const show = () => { tip.textContent = `${name} · 변동성 ${v.toFixed(2)}% · 수익률 ${sgn(r, 2)}%`; };
      m.style.cursor = 'pointer'; m.addEventListener('mouseenter', show); m.addEventListener('click', show);
    });
    // 오른쪽: 1일 VaR 95% 방법별 막대
    const box = $('t-var'); box.textContent = '';
    [['정규분포', 1.79], ['과거 250일', 1.79], ['과거 500일', 1.85], ['코니시-피셔', 1.82], ['몬테카를로', 2.77], ['기대손실(ES)', 2.69]].forEach(([n, v]) => {
      const r = document.createElement('div'); r.className = 'vrow';
      r.innerHTML = `<span>${n}</span><i style="width:${v / 3 * 100}%"></i><b>−${v.toFixed(2)}%</b>`; box.append(r);
    });
    kpis($('t-risk-kpi'), [['0.973', 'GARCH α+β (변동성 지속성)', ''], ['25거래일', '충격이 절반으로 줄어드는 기간', ''], ['40·40·20', 'KODEX200 · 국고채 · 미국리츠 (%)', ''], ['0.59', '최종 포트폴리오 샤프지수', '']]);
  })();

  openTab('val');
})();
