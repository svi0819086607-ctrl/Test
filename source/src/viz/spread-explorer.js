/* Spread explorer (topic st-spread). Each deviation x − x̄ is an arrow; each squared deviation is a
   square of side |x − x̄|. Variance = total area ÷ N (population) or ÷ (n − 1) (sample), SD = its side.
   Sliders scale the data about the mean (SD × k) or shift it (SD unchanged). Data match the topic text. */
M6SIM.register('spread-explorer', function (root, api) {
  var S = api.s, W = 360, H = 254, X0 = 24, X1 = 338, MI = '−';
  var SETS = {
    A: { d: [4, 7, 8, 10, 11], lo: 0, hi: 20, st: 1, sh: 1, tk: 2 },
    B: { d: [6, 7, 8, 9, 10], lo: 0, hi: 20, st: 1, sh: 1, tk: 2 },
    P: { d: [16500, 18500, 19500, 21000, 24500], lo: 0, hi: 40000, st: 500, sh: 1000, tk: 10000, u: ' บาท' },
    E: { d: [290, 430, 500, 610, 670], lo: 0, hi: 1000, st: 10, sh: 100, tk: 250 }
  };
  var MODES = {
    one: [[['A', 'ข้อมูล']], ''],
    two: [[['A', 'ชุด A'], ['B', 'ชุด B']], ' (A | B)'],
    cv: [[['P', 'ราคาโทรศัพท์ (บาท, สมมติ)'], ['E', 'ราคาหูฟัง (บาท, สมมติ)']], ' (โทรศัพท์ | หูฟัง)']
  };
  var st = { mode: 'one', div: 'pop', k: 1, b: 0, sel: [0, 0], rows: [] }, drag = null, Q = null;
  var svg = api.svg(W, H, 'เส้นจำนวนแสดงข้อมูล ค่าเฉลี่ย ลูกศรส่วนเบี่ยงเบน และสี่เหลี่ยมกำลังสอง');
  svg.setAttribute('role', 'group');

  function f(n, d) {
    if (d == null) d = Math.abs(n) >= 1000 ? 0 : Math.abs(n) >= 100 ? 1 : 2;
    var p = Math.pow(10, d), r = Math.round(Math.abs(n) * p) / p, k = 0;   // round half away from zero, as in class
    while (k < d && Math.abs(r * Math.pow(10, k) - Math.round(r * Math.pow(10, k))) > 1e-9) k++;
    return (n < 0 && r > 0 ? MI : '') + api.fmt(r, k);
  }
  function sg(n) { return (n > 0 ? '+' : '') + f(n); }
  function eq(n, d) {                                  // ' = ' only when f(n, d) shows the exact value
    if (d == null) d = Math.abs(n) >= 1000 ? 0 : Math.abs(n) >= 100 ? 1 : 2;
    var p = Math.pow(10, d); return Math.abs(n * p - Math.round(n * p)) < 1e-6 ? ' = ' : ' ≈ ';
  }
  function at(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  function sym() { return st.div === 'pop' ? 'σ' : 's'; }
  function mu() { return st.div === 'pop' ? 'μ' : 'x̄'; }   // topic: σ, μ, N for a population; s, x̄, n − 1 for a sample
  function add(e) { return svg.appendChild(e); }
  function stat(v) {
    var n = v.length, sum = 0, ss = 0, lo = Infinity, hi = -Infinity;
    v.forEach(function (x) { sum += x; lo = Math.min(lo, x); hi = Math.max(hi, x); });
    var m = sum / n;
    v.forEach(function (x) { ss += (x - m) * (x - m); });
    var dv = st.div === 'pop' ? n : n - 1, vr = ss / dv, sd = Math.sqrt(vr);
    return { n: n, m: m, ss: ss, lo: lo, hi: hi, dv: dv, vr: vr, sd: sd, cv: m > 0 && lo >= 0 ? sd / m * 100 : null };
  }
  function vals(r) {                                   // row 0 carries the scale/shift sliders
    var R = st.rows[r], b = R.base;
    if (r || (st.k === 1 && st.b === 0)) return b.slice();
    var m = b.reduce(function (a, x) { return a + x; }, 0) / b.length;
    return b.map(function (x) { return m + st.k * (x - m) + st.b * R.set.sh; });
  }
  function X(R, v) { return X0 + (v - R.lo) / (R.hi - R.lo) * (X1 - X0); }

  function axis(R) {
    var g = R.gAx, s = R.set, y = R.ax, mt = s.tk / 2;
    while (g.firstChild) g.removeChild(g.firstChild);
    g.appendChild(S('line', { class: 'ink', x1: X0 - 6, y1: y, x2: X1 + 6, y2: y }));
    for (var v = Math.ceil(R.lo / mt) * mt; v <= R.hi + 1e-9; v += mt) {
      var maj = Math.abs(v / s.tk - Math.round(v / s.tk)) < 1e-9, x = X(R, v);
      g.appendChild(S('line', { class: 'ink', x1: x, y1: y, x2: x, y2: y + (maj ? 5 : 3) }));
      if (maj) g.appendChild(S('text', { class: 'sm mid', x: x, y: y + 16 }, f(v)));
    }
  }

  function build() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var one = st.mode === 'one', okT = { class: 'sm', style: 'fill:var(--ok);font-weight:600' };
    st.rows = MODES[st.mode][0].map(function (def, r) {
      var set = SETS[def[0]], top = r * 126, lane = one ? 13 : 12;
      var R = { set: set, nm: def[1], base: set.d.slice(), top: top, lane: lane, ax: top + 34 + lane * (set.d.length - 1) + (one ? 24 : 22), lo: null, hi: null };
      R.gAx = add(S('g'));
      R.band = add(S('line', { style: 'stroke:var(--ok);stroke-width:7px;stroke-opacity:.45' }));
      R.mean = add(S('line', { class: 'acc' }));
      R.meanT = add(S('text', { class: 'sm mid acc-t' }));
      R.title = add(S('text', { class: 'sm', x: 6, y: top + 13 }));
      R.right = add(S('text', { class: 'sm end', x: W - 6, y: top + 13 }));
      R.bandT = add(S('text', { class: 'sm halo', style: 'fill:var(--ok)' }));
      R.pts = set.d.map(function (_, i) {
        var P = { drop: add(S('line', { class: 'dim' })), arrow: add(S('path', { class: 'acc', 'stroke-linecap': 'round' })),
          ring: add(S('circle', { r: 9, class: 'acc' })), dot: add(S('circle', { r: 5.5, class: 'fill-ink' })), lab: add(S('text', { class: 'sm halo' })),
          hit: add(S('circle', { r: 14, fill: 'transparent', class: 'sim-drag', tabindex: 0, role: 'slider', 'aria-valuemin': set.lo, 'aria-valuemax': set.hi, 'data-r': r, 'data-i': i, 'aria-label': def[1] + ' ค่าที่ ' + (i + 1) })) };
        [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key]].forEach(function (e) { P.hit.addEventListener(e[0], e[1]); });
        return P;
      });
      return R;
    });
    Q = !one ? null : { t: add(S('text', { class: 'sm', x: 6, y: 140 })),
      avg: add(S('rect', { style: 'fill:color-mix(in srgb,var(--ok) 22%,transparent);stroke:var(--ok);stroke-width:1.6px;stroke-dasharray:4 3' })),
      a1: add(S('text', okT)), a2: add(S('text', okT)), e1: add(S('text', { class: 'sm', x: 6, y: 233 })), e2: add(S('text', { class: 'sm', x: 6, y: 248, style: 'fill:var(--ink)' })),
      rc: SETS.A.d.map(function () { return add(S('rect', { class: 'fill-acc', style: 'stroke:var(--c);stroke-width:1.4px' })); }),
      lb: SETS.A.d.map(function () { return add(S('text', { class: 'sm mid' })); }) };
  }

  function drawRow(R, r) {
    var v = vals(r), s = stat(v), set = R.set, mode = st.mode, sy = sym(), mb = mu();
    var lo = Math.min(set.lo, Math.floor(s.lo / set.tk) * set.tk), hi = Math.max(set.hi, Math.ceil(s.hi / set.tk) * set.tk);
    if (lo !== R.lo || hi !== R.hi) { R.lo = lo; R.hi = hi; axis(R); }
    var xm = X(R, s.m), yA = R.ax, b0 = X(R, s.m - s.sd), b1 = X(R, s.m + s.sd), fitL = b0 - 40 > 0;
    at(R.mean, { x1: xm, x2: xm, y1: R.top + 28, y2: yA });
    at(R.meanT, { x: xm, y: R.top + 25 }); R.meanT.textContent = mb + eq(s.m) + f(s.m);
    at(R.band, { x1: b0, x2: b1, y1: yA, y2: yA });
    at(R.bandT, { x: fitL ? b0 - 4 : b1 + 4, y: yA - 6, 'text-anchor': fitL ? 'end' : 'start' });
    R.bandT.textContent = mb + ' ± ' + sy;
    R.title.textContent = R.nm + (mode === 'cv' ? '' : ': ' + v.map(function (x) { return f(x); }).join(', '));
    R.right.textContent = mode === 'one' ? (st.div === 'pop' ? 'N = ' : 'n = ') + s.n : mode === 'two' ? mb + eq(s.m) + f(s.m) + ' · ' + sy + eq(s.sd) + f(s.sd)
      : sy + eq(s.sd) + f(s.sd) + ' · CV' + (s.cv == null ? ' ใช้ไม่ได้' : eq(s.cv, 1) + f(s.cv, 1) + '%');
    R.pts.forEach(function (P, i) {
      var x = X(R, v[i]), y = R.top + 34 + i * R.lane, d = v[i] - s.m, sgn = d > 0 ? 1 : -1, tip = x - sgn * 7, hx = tip - sgn * 4.5;
      at(P.drop, { x1: x, x2: x, y1: y, y2: yA });
      P.arrow.setAttribute('d', Math.abs(x - xm) < 9 ? 'M0 0' : 'M' + xm + ' ' + y + 'H' + tip + 'M' + hx + ' ' + (y - 4) + 'L' + tip + ' ' + y + 'L' + hx + ' ' + (y + 4));
      at(P.dot, { cx: x, cy: y }); at(P.ring, { cx: x, cy: y }); at(P.hit, { cx: x, cy: y, 'aria-valuenow': v[i], 'aria-valuetext': f(v[i]) + ', ส่วนเบี่ยงเบน ' + sg(d) });
      P.ring.style.display = (st.sel[0] === r && st.sel[1] === i) ? '' : 'none';
      P.lab.textContent = Math.abs(d) < 1e-9 ? '0' : sg(d);
      var lw = P.lab.getComputedTextLength() || 30, rt = d >= 0 ? x + 9 + lw < W - 2 : x - 9 - lw < 2;   // label outside the arrow unless it would be cut off
      at(P.lab, { x: rt ? x + 9 : x - 9, y: y + 4, 'text-anchor': rt ? 'start' : 'end' });
    });
    return { v: v, s: s, R: R };
  }

  function drawSquares(o) {
    var s = o.s, d = o.v.map(function (x) { return x - s.m; }), mx = 0, base = 218, ax = (X1 - X0) / (o.R.hi - o.R.lo), sy = sym();
    var ev = eq(s.vr), es = eq(s.sd);
    Q.a1.textContent = sy + '²' + ev + f(s.vr);
    Q.a2.textContent = sy + es + f(s.sd);
    var aw = Math.max(Q.a1.getComputedTextLength(), Q.a2.getComputedTextLength()) + 11;
    var ws = d.map(function (e, i) { mx = Math.max(mx, Math.abs(e)); Q.lb[i].textContent = f(e * e); return Q.lb[i].getComputedTextLength() + 4; });
    function slot(a, w) { return Math.max(a, a >= Math.max(w, 16) ? 0 : w, 10); }   // label goes inside only if it fits
    var sq = Math.min(ax, mx ? 66 / mx : ax), x = X0;
    for (var k = 0; k < 20; k++) {                     // same scale as the number line unless the row would not fit
      var tot = X0 + 6 + s.sd * sq + aw;
      d.forEach(function (e, i) { tot += slot(Math.abs(e) * sq, ws[i]) + 8; });
      if (tot <= W - 4) break;
      sq *= 0.9;
    }
    Q.t.textContent = 'ยกกำลังสอง: ส่วนเบี่ยงเบน d เป็นสี่เหลี่ยมพื้นที่ d²' + (sq < ax * 0.98 ? ' (ย่อสเกล)' : '');
    d.forEach(function (e, i) {
      var a = Math.abs(e) * sq, sl = slot(a, ws[i]);
      at(Q.rc[i], { x: x + (sl - a) / 2, y: base - a, width: a, height: a });
      at(Q.lb[i], { x: x + sl / 2, y: a >= Math.max(ws[i], 16) ? base - a / 2 + 4 : base - a - 4 });
      x += sl + 8;
    });
    var A = s.sd * sq, ly = base - Math.max(A, 28) / 2;
    at(Q.avg, { x: x + 6, y: base - A, width: A, height: A });
    at(Q.a1, { x: x + A + 11, y: ly - 3 }); at(Q.a2, { x: x + A + 11, y: ly + 11 });
    var sx = 'Σ(x − ' + mu() + ')²', e1 = [sx + ' = ' + d.map(function (e) { return f(e * e); }).join(' + ') + eq(s.ss) + f(s.ss), '   (ส่วนเบี่ยงเบนรวม = 0)'];
    Q.e1.textContent = e1[0] + e1[1];                  // drop the note, then the terms, if the line would overflow
    if (Q.e1.getComputedTextLength() > W - 10) Q.e1.textContent = e1[0];
    if (Q.e1.getComputedTextLength() > W - 10) Q.e1.textContent = sx + eq(s.ss) + f(s.ss);
    Q.e2.textContent = sy + '² = ' + f(s.ss) + ' ÷ ' + s.dv + ev + f(s.vr) + ' และ ' + sy + (ev === ' = ' ? ' = √' + f(s.vr) : '') + es + f(s.sd);
  }

  function render() {
    var out = st.rows.map(drawRow);
    if (Q) drawSquares(out[0]);
    report(out[0].s, out[1] && out[1].s);
  }

  function report(a, b) {
    var sy = sym(), mb = mu(), tag = MODES[st.mode][1], R0 = st.rows[0], t;
    ['ค่าเฉลี่ย', 'พิสัย', 'Σ(x − ' + mb + ')²', 'ความแปรปรวน ' + sy + '²', 'SD (' + sy + ')', 'CV = ' + sy + '/' + mb].forEach(function (x, i) { labs[i].textContent = x + tag; });
    [function (s) { return f(s.m); }, function (s) { return f(s.hi - s.lo); }, function (s) { return f(s.ss); }, function (s) { return f(s.vr); },
      function (s) { return f(s.sd); }, function (s) { return s.cv == null ? 'ใช้ไม่ได้' : f(s.cv, 1) + '%'; }]
      .forEach(function (fn, i) { ro.set(i, b ? fn(a) + ' | ' + fn(b) : fn(a)); });
    if (st.mode === 'one') {
      var sd0 = stat(R0.base).sd;
      if (st.k === 1 && st.b === 0) t = 'ส่วนเบี่ยงเบนรวมกันได้ 0 จึงยกกำลังสองก่อน ผลรวมพื้นที่ ' + f(a.ss) + ' หาร ' + a.dv + ' ได้ ' + sy + '²' + eq(a.vr) + f(a.vr) + ' และ ' + sy + eq(a.sd) + f(a.sd);
      else if (st.k === 0) t = 'k = 0 ทำให้ทุกค่าเท่ากับค่าเฉลี่ย ไม่มีการกระจายเลย ' + sy + ' = 0';
      else {
        t = st.k === 1 ? '' : (st.k > 1 ? 'ขยาย ' : 'ย่อเหลือ ') + f(st.k) + ' เท่ารอบค่าเฉลี่ย: ' + sy + ' จาก ' + f(sd0) + ' เป็น ' + f(a.sd) + ' (× ' + f(st.k) + ') และความแปรปรวน × ' + f(st.k * st.k);
        if (st.b) t += (t ? ' ส่วนการ' : 'การ') + 'เลื่อนทุกค่า ' + sg(st.b * R0.set.sh) + ' ทำให้ค่าเฉลี่ยเป็น ' + f(a.m) + (st.k === 1 ? ' แต่ ' + sy + ' ยังเท่ากับ ' + f(a.sd) + ' เท่าเดิม' : ' โดยไม่เปลี่ยน ' + sy);
      }
    } else if (st.mode === 'two') {
      t = (Math.abs(a.m - b.m) < 1e-9 ? 'ค่าเฉลี่ยเท่ากัน (' + f(a.m) + ') ' : 'ค่าเฉลี่ย ' + f(a.m) + ' กับ ' + f(b.m) + ' ') + (Math.abs(a.sd - b.sd) < 5e-3 ? 'และ ' + sy + ' เท่ากัน จึงกระจายพอ ๆ กัน'
        : 'แต่ชุด ' + (a.sd > b.sd ? 'A' : 'B') + ' มี ' + sy + ' มากกว่า (' + f(Math.max(a.sd, b.sd)) + ' กับ ' + f(Math.min(a.sd, b.sd)) + ') จึงกระจายมากกว่า');
    } else if (a.cv != null && b.cv != null) {
      var ca = Math.round(a.cv * 10), cb = Math.round(b.cv * 10), sdP = a.sd > b.sd, big = ca > cb ? 'โทรศัพท์' : 'หูฟัง';
      t = ca === cb ? 'CV เท่ากัน (' + f(a.cv, 1) + '%) ราคาทั้งสองชุดจึงกระจายสัมพัทธ์พอ ๆ กัน'
        : (sdP !== ca > cb ? 'แม้ ' + sy + ' ของ' + (sdP ? 'โทรศัพท์' : 'หูฟัง') + 'มากกว่า แต่ ' : '') + 'CV ของ' + big + ' ' + f(Math.max(a.cv, b.cv), 1) + '% มากกว่า ' + f(Math.min(a.cv, b.cv), 1) + '% ราคา' + big + 'จึงกระจายสัมพัทธ์มากกว่า';
      if (st.rows.every(function (R, i) { return R.lo === 0 && Math.abs(R.hi - 2 * (i ? b.m : a.m)) < 1e-6 * R.hi; }))   // only true while each mean sits mid-axis
        t += ' (แต่ละแถววาดบนสเกล 0 ถึง 2 เท่าของค่าเฉลี่ยของตัวเอง แถบ ' + mb + ' ± ' + sy + ' จึงกว้างตาม CV)';
    } else t = 'ข้อมูลมีค่าติดลบ CV จึงใช้เทียบไม่ได้';
    api.status(t);
  }

  /* ---- editing points: bake the slider transform into the data first ---- */
  function bake() {
    if (st.k === 1 && st.b === 0) return;
    st.rows[0].base = vals(0); st.k = 1; st.b = 0; sK.set(1, true); sB.set(0, true);
  }
  function setVal(r, i, v) {
    var s = st.rows[r].set;
    st.rows[r].base[i] = api.clamp(Math.round(v / s.st) * s.st, s.lo, s.hi);
    render();
  }
  function pick(r, i) { if (r === 0) bake(); st.sel = [r, i]; pre.clear(); }
  function ri(el) { return [+el.getAttribute('data-r'), +el.getAttribute('data-i')]; }
  function near(ev, p) {                               // hit circles of neighbouring lanes overlap: take the dot closest to the pointer
    var q = svg.getBoundingClientRect(), k = W / q.width, px = (ev.clientX - q.left) * k, py = (ev.clientY - q.top) * k, bd = Infinity;
    st.rows.forEach(function (R, r) { R.pts.forEach(function (P, i) {
      var d = Math.pow(P.hit.getAttribute('cx') - px, 2) + Math.pow(P.hit.getAttribute('cy') - py, 2); if (d < bd) { bd = d; p = [r, i]; } }); });
    return p;
  }
  function down(ev) { var el = ev.currentTarget; ev.preventDefault(); el.setPointerCapture(ev.pointerId); drag = near(ev, ri(el)); pick(drag[0], drag[1]); render(); }
  function move(ev) {
    if (!drag) return;
    var R = st.rows[drag[0]], q = svg.getBoundingClientRect(), x = (ev.clientX - q.left) * W / q.width;
    setVal(drag[0], drag[1], R.lo + (x - X0) / (X1 - X0) * (R.hi - R.lo));
  }
  function up() { drag = null; }
  function nudge(r, i, dir) { pick(r, i); var R = st.rows[r]; setVal(r, i, R.base[i] + dir * R.set.st); }
  function key(ev) {
    var dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key], p = ri(ev.currentTarget);
    if (dir) { ev.preventDefault(); nudge(p[0], p[1], dir); }
  }
  function load(mode, div) {
    st.mode = mode; st.div = div; st.k = 1; st.b = 0; st.sel = [0, 0];
    sK.set(1, true); sB.set(0, true); divC.set(div, true);
    build(); render();
  }

  api.stage(svg);
  var pre = api.presets([
    { label: '4, 7, 8, 10, 11 หาร N', m: 'one', d: 'pop' },
    { label: 'ชุดเดิม หาร n − 1', m: 'one', d: 'samp' },
    { label: 'ค่าเฉลี่ยเท่ากัน กระจายต่างกัน', m: 'two', d: 'pop' },
    { label: 'CV: ราคาโทรศัพท์กับหูฟัง', m: 'cv', d: 'samp' }
  ], function (p) { load(p.m, p.d); });
  api.add(pre);
  var divC = api.choices({ label: 'หารผลรวมกำลังสองด้วย', value: 'pop', items: [{ value: 'pop', label: 'N (ประชากร σ)' }, { value: 'samp', label: 'n − 1 (ตัวอย่าง s)' }],
    onChange: function (v) { st.div = v; pre.clear(); render(); } });
  var sK = api.slider({ label: 'ขยายการกระจาย', min: 0, max: 2, step: 0.1, value: 1, format: function (v) { return '× ' + f(v, 1); },
    hint: 'คูณระยะห่างจากค่าเฉลี่ยทุกตัวด้วย k (แถวบน)', onInput: function (v) { st.k = v; pre.clear(); render(); } });
  var sB = api.slider({ label: 'เลื่อนค่าเฉลี่ย', min: -4, max: 6, step: 1, value: 0,
    format: function (v) { var R = st.rows[0]; return v === 0 ? '0' : sg(v * (R ? R.set.sh : 1)) + ((R && R.set.u) || ''); },
    hint: 'บวกค่าคงที่เท่ากันทุกตัว (แถวบน)', onInput: function (v) { st.b = v; pre.clear(); render(); } });
  function nb(dir) { return api.button(dir < 0 ? MI + ' ลดค่า' : '+ เพิ่มค่า', function () { nudge(st.sel[0], st.sel[1], dir); }); }
  api.controls([divC.el, sK.el, sB.el, api.row([api.h('span', { class: 'sim-lab' }, 'จุดที่เลือก'), nb(-1), nb(1),
    api.button('รีเซ็ต', function () { pre.clear(); load(st.mode, st.div); })])]);
  var ro = api.readouts([0, 1, 2, 3, 4, 5].map(function () { return { label: '' }; }));
  var labs = ro.el.querySelectorAll('.sim-rl');
  load('one', 'pop');
  pre.children[1].setAttribute('aria-pressed', 'true');
});
