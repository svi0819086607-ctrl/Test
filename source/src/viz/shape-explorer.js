/* Shape explorer (topic st-shape). Model: standardized gamma curve, skewness 1.6|t| (mirrored for t < 0,
   normal at t = 0), SD 16, mean 50 − 22t; Mo and Me are computed from the drawn curve. Preset 4 = the
   topic's travel-time data. Supplementary: normal curve, 1-2-3 SD bands, draggable x with its z. */
M6SIM.register('shape-explorer', function (root, api) {
  var S = api.s, W = 360, H = 252, X0 = 20, X1 = 340, AX = 190, MI = '−';
  var G0 = 1.6, SD0 = 16, MU0 = 50, SH = 22, VS = 136 / 0.0365, N = 1201, DX = 0.25, i;
  var XS = new Float64Array(N), F = new Float64Array(N), C = new Float64Array(N);
  for (i = 0; i < N; i++) XS[i] = -100 + i * DX;        // wide, fine grid: long tails are not cut off
  var st = { t: 0, data: false, nrm: false, zx: 66 }, lo = null, hi = null, tw = null, drag = false, memo = {};
  var svg = api.svg(W, H, 'เส้นโค้งการแจกแจงพร้อมตำแหน่งฐานนิยม มัธยฐาน และค่าเฉลี่ย');
  svg.setAttribute('role', 'group');

  function f(n, d) {
    d = d == null ? 1 : d;
    var p = Math.pow(10, d), r = Math.round(Math.abs(n) * p) / p;   // round half away from zero, as in class
    return (n < 0 && r > 0 ? MI : '') + api.fmt(r, Math.abs(r - Math.round(r)) < 1e-9 ? 0 : d);
  }
  function at(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  function X(v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); }
  function yv(d) { return AX - d * VS; }
  function npdf(x, m, s) { var z = (x - m) / s; return Math.exp(-z * z / 2) / (s * 2.5066282746310002); }

  /* model density on the grid, then Mo and Me from the drawn shape */
  function model(t) {
    if (memo.t === t) return memo.s;                    // F and C still hold this curve
    var mu = MU0 - SH * t, k = t ? 4 / (G0 * G0 * t * t) : 0, sk = Math.sqrt(k), mx = -Infinity, dx = DX, j, top = 0, jm = 0;
    for (j = 0; j < N; j++) {
      var y = (XS[j] - mu) / SD0, yy = t < 0 ? -y : y;
      F[j] = !t ? -y * y / 2 : (yy > -sk ? (k - 1) * Math.log1p(yy / sk) - sk * yy : -Infinity);
      if (F[j] > mx) mx = F[j];
    }
    for (j = 0; j < N; j++) { F[j] = F[j] === -Infinity ? 0 : Math.exp(F[j] - mx); C[j] = j ? C[j - 1] + (F[j] + F[j - 1]) / 2 * dx : 0; }
    var A = C[N - 1];
    for (j = 0; j < N; j++) { F[j] /= A; C[j] /= A; if (F[j] > top) { top = F[j]; jm = j; } }
    var y0 = F[jm - 1], y2 = F[jm + 1], den = y0 - 2 * top + y2;   // mean and SD are exact (mu, SD0); numeric sums drift near the steep edge
    memo = { t: t, s: { m: mu, sd: SD0, me: cdfInv(0.5), mo: XS[jm] + (den ? 0.5 * dx * (y0 - y2) / den : 0), pk: top } };
    return memo.s;
  }
  function cdfInv(p) { for (var j = 1; j < N; j++) if (C[j] >= p) return XS[j - 1] + (p - C[j - 1]) / (C[j] - C[j - 1]) * DX; return XS[N - 1]; }
  function cdf(x) { var u = (x - XS[0]) / DX, j = Math.floor(u); return j < 0 ? 0 : j >= N - 1 ? 1 : C[j] + (u - j) * (C[j + 1] - C[j]); }
  function dens(x) { var u = (x - XS[0]) / DX, j = Math.max(0, Math.min(N - 2, Math.floor(u))); return F[j] + (u - j) * (F[j + 1] - F[j]); }
  var D = (function () {                               // travel-time data (a sample: s divides by n − 1)
    var x = [12, 25, 8, 15, 56, 10, 18, 12, 30, 5, 22, 15, 12, 20, 10].sort(function (a, b) { return a - b; }), n = x.length, sum = 0, ss = 0, cnt = {}, mo = x[0];
    x.forEach(function (v) { sum += v; cnt[v] = (cnt[v] || 0) + 1; if (cnt[v] > cnt[mo]) mo = v; });
    var m = sum / n; x.forEach(function (v) { ss += (v - m) * (v - m); });
    return { x: x, cnt: cnt, m: m, me: x[(n - 1) / 2], mo: mo, sd: Math.sqrt(ss / (n - 1)) };
  })();

  /* ---- layers ---- */
  var g = {};
  ['ax', 'fill', 'band', 'curve', 'dots', 'mark', 'z', 'lab'].forEach(function (k) { g[k] = svg.appendChild(S('g')); });
  function add(k, tag, o, txt) { return g[k].appendChild(S(tag, o, txt)); }
  var bands = [0, 1, 2].map(function () { return add('band', 'path', { style: 'fill:var(--ok);fill-opacity:.15' }); });
  var bLines = [0, 1, 2, 3, 4, 5].map(function () { return add('band', 'line', { style: 'stroke:var(--ok);stroke-width:1px' }); });
  var fillL = add('fill', 'path', { class: 'fill-acc' }), fillR = add('fill', 'path', { class: 'fill-acc', style: 'fill-opacity:.45' });
  var curve = add('curve', 'path', { class: 'acc' }), ncurve = add('band', 'path', { class: 'ink', style: 'stroke-dasharray:6 4' });
  var moL = add('mark', 'line', { class: 'dim' }), meL = add('mark', 'line', { class: 'acc', style: 'stroke-width:2.4px' });
  var mnL = add('mark', 'line', { class: 'ink', style: 'stroke-dasharray:2 3' }), moD = add('mark', 'circle', { r: 4, class: 'fill-ink' }), ful = add('mark', 'path', { class: 'fill-ink' });
  var moT = add('lab', 'text', { class: 'halo' }), meT = add('lab', 'text', { class: 'acc-t halo' }, 'Me'), mnT = add('lab', 'text', { class: 'mid f' }, 'x̄');
  var pL = add('lab', 'text', { class: 'sm mid halo' }, '50%'), pR = add('lab', 'text', { class: 'sm mid halo' }, '50%');
  var ttl = add('lab', 'text', { class: 'sm', x: 4, y: 12 }), leg = add('lab', 'text', { class: 'sm', x: 4, y: 26, style: 'fill:var(--ok);font-weight:600' });
  var unit = add('lab', 'text', { class: 'sm end', x: X1 + 4, y: H - 4 });
  var zL = add('z', 'line', { class: 'ink', style: 'stroke-width:2px' }), zT = add('z', 'text', { class: 'sm halo', style: 'fill:var(--ink);font-weight:600' });
  var zH = add('z', 'circle', { r: 7, class: 'fill-panel sim-drag', tabindex: 0, role: 'slider', 'aria-label': 'ค่า x สำหรับหาค่ามาตรฐาน z' });
  var zHit = add('z', 'circle', { r: 22, fill: 'transparent', class: 'sim-drag' });

  function axis() {
    var nl = st.data && st.nrm ? -10 : 0, nh = st.data ? 60 : 100, step = st.data ? 10 : 20;
    if (nl === lo && nh === hi) return;
    lo = nl; hi = nh;
    while (g.ax.firstChild) g.ax.removeChild(g.ax.firstChild);
    g.ax.appendChild(S('line', { class: 'ink', x1: X0 - 4, x2: X1 + 4, y1: AX, y2: AX }));
    for (var v = lo; v <= hi + 1e-9; v += step / 2) {
      var maj = Math.abs(v / step - Math.round(v / step)) < 1e-9;
      g.ax.appendChild(S('line', { class: 'ink', x1: X(v), x2: X(v), y1: AX, y2: AX + (maj ? 5 : 3) }));
      if (maj) g.ax.appendChild(S('text', { class: 'sm mid', x: X(v), y: AX + 17, 'data-v': v }, f(v)));
    }
    unit.textContent = st.data ? 'เวลาเดินทาง (นาที)' : 'ค่าของข้อมูล (แบบจำลอง)';
    if (st.data) drawDots();
  }
  function drawModel(s) {
    var pts = [], left = 'M' + X(lo) + ' ' + AX, right = '', meY = yv(dens(s.me));
    for (var v = lo; v <= hi + 1e-9; v += 1) {
      var P = X(v) + ' ' + yv(dens(v)).toFixed(1);
      pts.push(P);
      if (v < s.me) left += 'L' + P;
      else { if (!right) right = 'M' + X(s.me) + ' ' + AX + 'L' + X(s.me) + ' ' + meY; right += 'L' + P; }
    }
    curve.setAttribute('d', 'M' + pts.join('L'));
    fillL.setAttribute('d', left + 'L' + X(s.me) + ' ' + meY + 'L' + X(s.me) + ' ' + AX + 'Z');
    fillR.setAttribute('d', right + 'L' + X(hi) + ' ' + AX + 'Z');
  }
  function drawDots() {
    while (g.dots.firstChild) g.dots.removeChild(g.dots.firstChild);
    var seen = {};
    D.x.forEach(function (v) {
      var k = seen[v] = (seen[v] || 0) + 1;
      g.dots.appendChild(S('circle', { cx: X(v), cy: AX - 6 - (k - 1) * 11, r: 4.8, class: v === 56 ? 'fill-bad' : 'fill-ink' }));
    });
  }

  function render() {
    axis();
    var s = st.data ? D : model(st.t);
    g.fill.style.display = st.data || st.nrm ? 'none' : '';
    g.curve.style.display = st.data ? 'none' : '';
    g.dots.style.display = st.data ? '' : 'none';
    if (!st.data) drawModel(s);
    var xm = X(s.m), xe = X(s.me), xo = X(s.mo), rt = s.m > s.mo + 1e-6, sym = Math.abs(s.m - s.mo) < 0.05;
    var pkY = st.data ? AX - 11 - (D.cnt[D.mo] - 1) * 11 : yv(s.pk), meY = st.data ? AX - 60 : yv(dens(s.me));
    at(moL, { x1: xo, x2: xo, y1: pkY, y2: AX }); at(moD, { cx: xo, cy: pkY });
    moD.style.display = st.data ? 'none' : '';
    at(meL, { x1: xe, x2: xe, y1: meY, y2: AX });
    at(mnL, { x1: xm, x2: xm, y1: st.data ? AX - 60 : yv(dens(s.m)), y2: AX });
    ful.setAttribute('d', 'M' + xm + ' ' + (AX + 1) + 'l7 11h-14z');
    at(mnT, { x: xm, y: AX + 36 });
    moT.textContent = sym ? 'x̄ = Me = Mo' : 'Mo';
    at(moT, { x: sym ? xo : rt ? xo - 4 : xo + 4, y: pkY - 9, 'text-anchor': sym ? 'middle' : rt ? 'end' : 'start' });
    meT.style.display = sym ? 'none' : '';
    at(meT, { x: rt ? xe + 4 : xe - 4, y: meY - 6, 'text-anchor': rt ? 'start' : 'end' });
    [].forEach.call(g.ax.querySelectorAll('text'), function (t) { t.style.display = Math.abs(X(+t.getAttribute('data-v')) - xm) < 14 ? 'none' : ''; });
    if (!st.data) {
      var a = X(Math.max(lo, cdfInv(0.005))), b = X(Math.min(hi, cdfInv(0.995))), pl = (a + xe) / 2, pr = (xe + b) / 2;
      if (!sym) { if (rt) pr = xe + 0.35 * (b - xe); else pl = xe - 0.35 * (xe - a); }   // label the long tail near Me
      at(pL, { x: pl, y: AX - 6 }); at(pR, { x: pr, y: AX - 6 });
    }
    pL.style.display = pR.style.display = st.data || st.nrm ? 'none' : '';
    ttl.textContent = st.data ? 'เวลาเดินทางมาโรงเรียนของนักเรียน 15 คน (จุดแดง = 56 นาที)' : sym ? 'สมมาตร' : rt ? 'เบ้ขวา: หางยาวไปทางค่ามาก' : 'เบ้ซ้าย: หางยาวไปทางค่าน้อย';
    drawNormal(s);
    report(s, rt, sym);
  }

  function drawNormal(s) {
    var sy = st.data ? ['x̄', 's'] : ['μ', 'σ'];
    g.band.style.display = g.z.style.display = st.nrm ? '' : 'none';
    leg.textContent = st.nrm ? 'โค้งปกติ (เสริม): ' + sy[0] + ' ± ' + sy[1] + ' ≈ 68%, ± 2' + sy[1] + ' ≈ 95%, ± 3' + sy[1] + ' ≈ 99.7%' : '';
    if (!st.nrm) return;
    var sc = st.data ? 70 / npdf(s.m, s.m, s.sd) : VS, pts = [];
    function ny(x) { return (AX - npdf(x, s.m, s.sd) * sc).toFixed(1); }
    for (var v = lo; v <= hi + 1e-9; v += (hi - lo) / 100) pts.push(X(v) + ' ' + ny(v));
    ncurve.setAttribute('d', 'M' + pts.join('L'));
    [3, 2, 1].forEach(function (k, j) {
      var a = Math.max(lo, s.m - k * s.sd), b = Math.min(hi, s.m + k * s.sd), d = 'M' + X(a) + ' ' + AX;
      for (var q = 0; q <= 40; q++) { var x = a + (b - a) * q / 40; d += 'L' + X(x) + ' ' + ny(x); }
      bands[j].setAttribute('d', b > a ? d + 'L' + X(b) + ' ' + AX + 'Z' : 'M0 0');
    });
    [-3, -2, -1, 1, 2, 3].forEach(function (k, j) {
      var x = s.m + k * s.sd, inV = x >= lo && x <= hi;
      bLines[j].style.display = inV ? '' : 'none';
      if (inV) at(bLines[j], { x1: X(x), x2: X(x), y1: AX, y2: ny(x) });
    });
    st.zx = api.clamp(st.zx, lo, hi);
    var zx = X(st.zx), rt = zx < W - 120;
    at(zL, { x1: zx, x2: zx, y1: 40, y2: AX }); at(zH, { cx: zx, cy: 40, 'aria-valuenow': st.zx, 'aria-valuemin': lo, 'aria-valuemax': hi }); at(zHit, { cx: zx, cy: 40 });
    at(zT, { x: rt ? zx + 11 : zx - 11, y: 44, 'text-anchor': rt ? 'start' : 'end' });
    zT.textContent = 'x = ' + f(st.zx) + ', z = ' + f((st.zx - s.m) / s.sd, 2);
  }

  function report(s, rt, sym) {
    var d = st.data ? 0 : 1, t, w;
    ro.set('mo', f(s.mo, d)); ro.set('me', f(s.me, d)); ro.set('mn', f(s.m, d)); ro.set('sd', f(s.sd, d + 1));
    ro.set('ord', sym ? 'x̄ = Me = Mo' : rt ? 'Mo < Me < x̄' : 'x̄ < Me < Mo');
    t = st.data ? 'เวลาเดินทาง: Mo = ' + D.mo + ' < Me = ' + D.me + ' < x̄ = ' + f(D.m) + ' และหางยาวไปทางขวา จึงเบ้ขวา ค่า 56 ในหางดึงค่าเฉลี่ยไปทางขวา'
      : sym ? 'สมมาตร: x̄ = Me = Mo = ' + f(s.m, 0) + ' ทั้งสามค่าอยู่ตรงกลาง'
      : (rt ? 'เบ้ขวา: Mo ≈ ' + f(s.mo) + ' < Me ≈ ' + f(s.me) + ' < x̄ ≈ ' + f(s.m) : 'เบ้ซ้าย: x̄ ≈ ' + f(s.m) + ' < Me ≈ ' + f(s.me) + ' < Mo ≈ ' + f(s.mo)) + ' หางดึงค่าเฉลี่ยไปไกลที่สุด ฐานนิยมอยู่ที่ยอด';
    if (st.nrm) {
      if (st.data) {
        w = D.x.filter(function (v) { return Math.abs(v - s.m) <= s.sd; }).length;
        ro.set('in1', w + ' จาก 15 ค่า (' + f(w / 15 * 100, 0) + '%)');
        t += ' และ x̄ − 2s ≈ ' + f(s.m - 2 * s.sd, 0) + ' นาทีซึ่งเป็นไปไม่ได้ กฎ 68–95–99.7 จึงใช้กับข้อมูลนี้ไม่ได้';
      } else {
        w = (cdf(s.m + s.sd) - cdf(s.m - s.sd)) * 100;
        ro.set('in1', f(w, 1) + '% (กฎ ≈ 68%)');
        t += Math.abs(w - 68.3) < 1 ? ' และช่วง μ ± σ มีประมาณ 68% ตามกฎ' : ' ส่วนช่วง μ ± σ มี ' + f(w, 0) + '% ไม่ใช่ 68% เพราะกฎใช้กับโค้งปกติเท่านั้น';
      }
      ro.set('z', '(' + f(st.zx) + ' ' + MI + ' ' + f(s.m, d) + ')/' + f(s.sd, d + 1) + ' = ' + f((st.zx - s.m) / s.sd, 2));
    } else { ro.set('z', 'เปิดโค้งปกติก่อน'); ro.set('in1', 'เปิดโค้งปกติก่อน'); }
    api.status(t);
  }

  /* ---- z handle (pointer + arrow keys) ---- */
  function zfrom(ev) { var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width; st.zx = Math.round(lo + (x - X0) / (X1 - X0) * (hi - lo)); render(); }
  [zH, zHit].forEach(function (el) {
    el.addEventListener('pointerdown', function (ev) { ev.preventDefault(); el.setPointerCapture(ev.pointerId); drag = true; zfrom(ev); });
    el.addEventListener('pointermove', function (ev) { if (drag) zfrom(ev); });
    el.addEventListener('pointerup', function () { drag = false; });
    el.addEventListener('pointercancel', function () { drag = false; });
  });
  zH.addEventListener('keydown', function (ev) {
    var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
    if (d) { ev.preventDefault(); st.zx += d; render(); }
  });
  function zHome() { var s = st.data ? D : model(st.t); st.zx = Math.round(s.m + s.sd); }

  api.stage(svg);
  var pre = api.presets([
    { label: 'สมมาตร', t: 0 }, { label: 'เบ้ขวา (รายได้)', t: 1 }, { label: 'เบ้ซ้าย (คะแนนสอบง่าย)', t: -0.8 }, { label: 'เวลาเดินทาง 15 คน', data: true }
  ], function (p) {
    if (tw) tw.cancel();
    if (p.data || st.data) { st.data = !!p.data; if (!p.data) { st.t = p.t; sT.set(p.t, true); } if (st.nrm) zHome(); render(); return; }
    var from = st.t; sT.set(p.t, true);
    tw = api.tween(0, 1, 500, function (k) { st.t = from + (p.t - from) * k; render(); }, function () { st.t = p.t; if (st.nrm) zHome(); render(); });
  });
  api.add(pre);
  var sT = api.slider({ label: 'ความเบ้ของแบบจำลอง', min: -1, max: 1, step: 0.05, value: 0,
    format: function (v) { return Math.abs(v) < 1e-9 ? 'สมมาตร' : (v > 0 ? 'เบ้ขวา ' : 'เบ้ซ้าย ') + f(Math.abs(v), 2); },
    hint: 'ตัวเลขนี้เป็นระดับของแบบจำลอง ไม่ใช่สูตรในบทเรียน',
    onInput: function (v) { if (tw) tw.cancel(); pre.clear(); st.data = false; st.t = v; render(); } });
  var tg = api.toggle({ label: 'เส้นโค้งปกติและกฎ 68–95–99.7 (เนื้อหาเสริม)', value: false,
    onChange: function (v) { st.nrm = v; if (v) zHome(); render(); } });
  api.controls([sT.el, tg.el]);
  var ro = api.readouts([{ id: 'mo', label: 'ฐานนิยม Mo (ยอด)' }, { id: 'me', label: 'มัธยฐาน Me (แบ่งพื้นที่ครึ่ง)' },
    { id: 'mn', label: 'ค่าเฉลี่ย x̄ (จุดสมดุล)' }, { id: 'sd', label: 'SD' }, { id: 'ord', label: 'ลำดับ' },
    { id: 'in1', label: 'สัดส่วนในช่วงค่าเฉลี่ย ± SD' }, { id: 'z', label: 'ค่ามาตรฐาน z ของ x (เสริม)' }]);
  render();
  pre.children[1].setAttribute('aria-pressed', 'true');
});
