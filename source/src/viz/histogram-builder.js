/* Histogram builder (topic st-present). Whole-number data grouped into classes of width I from a chosen first lower limit.
   Conventions of the topic: boundaries = limits ± 0.5, midpoint = (lower + upper limit)/2, relative frequency = f/N,
   polygon through the midpoints closed at f = 0 one class beyond each end, ogive plotted at the upper boundaries. */
M6SIM.register('histogram-builder', function (root, api) {
  var S = api.s, H = api.h, W = 360, L = 40, R = 350, T1 = 26, B1 = 150, OY = 192, T2 = OY + 26, B2 = OY + 128;
  var SETS = [
    { label: 'คะแนนสอบ 20 คน', axis: 'คะแนน', data: [63, 75, 41, 68, 52, 88, 60, 71, 59, 66, 47, 78, 65, 55, 84, 62, 73, 69, 58, 76], w: 10, s: 40 },
    { label: 'เวลาเดินทาง 15 คน', axis: 'นาที', data: [12, 25, 8, 15, 56, 10, 18, 12, 30, 5, 22, 15, 12, 20, 10], w: 10, s: 5 },
    { label: 'ชั่วโมงเล่นเกม 11 คน', axis: 'ชั่วโมงต่อสัปดาห์', data: [2, 5, 7, 9, 10, 12, 14, 15, 17, 21, 34], w: 5, s: 2 }
  ];
  var st = { d: 0, w: 10, s: 40, poly: false, og: true, sel: -1 };   // starts with the ogive: the static figure above already shows histogram + polygon
  var svg = api.svg(W, OY, 'ฮิสโทแกรมของข้อมูลที่เลือก แกนนอนเป็นขอบเขตชั้น'), g = S('g');
  svg.appendChild(g);
  svg.style.maxWidth = '600px';
  function el(tag, a, t) { var e = S(tag, a, t); g.appendChild(e); return e; }
  function num(x) { var r = Math.round(x * 100) / 100; return (r < 0 ? '−' : '') + Math.abs(r); }
  function one(x) { return String(Math.round(x * 10) / 10); }
  function data() { return SETS[st.d].data; }
  function minmax() { var d = data(); return [Math.min.apply(null, d), Math.max.apply(null, d)]; }
  function rows() {
    var d = data(), k = Math.ceil((minmax()[1] - st.s + 1) / st.w), out = [], cum = 0;
    for (var i = 0; i < k; i++) {
      var lo = st.s + i * st.w, hi = lo + st.w - 1, f = 0;
      for (var j = 0; j < d.length; j++) if (d[j] >= lo && d[j] <= hi) f++;
      cum += f;
      out.push({ lo: lo, hi: hi, lb: lo - 0.5, ub: hi + 0.5, mid: (lo + hi) / 2, f: f, cum: cum });
    }
    return out;
  }
  function ogiveMedian(rs, n) {                                   // N/2 read off the ogive = L + I (N/2 - cum before)/f
    var h = n / 2, prev = 0;
    for (var i = 0; i < rs.length; i++) { if (rs[i].cum >= h) return rs[i].lb + st.w * (h - prev) / rs[i].f; prev = rs[i].cum; }
  }
  function axes(Y, top, sp, T, B, title, ty) {
    el('text', { class: 'sm', x: 4, y: ty }, title);
    el('line', { class: 'ink', x1: L, y1: T - 6, x2: L, y2: B });
    el('line', { class: 'ink', x1: L, y1: B, x2: R, y2: B });
    for (var t = 0; t <= top; t += sp) {
      el('line', { class: 'ink', x1: L - 4, x2: L, y1: Y(t), y2: Y(t) });
      el('text', { class: 'sm end', x: L - 7, y: Y(t) + 4 }, String(t));
    }
  }
  function xlabels(X, rs, B, axis) {
    var bs = [rs[0].lb].concat(rs.map(function (r) { return r.ub; })), m = Math.ceil(30 / (X(rs[0].ub) - X(rs[0].lb)));
    bs.forEach(function (b, i) {
      el('line', { class: 'ink', x1: X(b), x2: X(b), y1: B, y2: B + 4 });
      if (i % m === 0) el('text', { class: 'sm mid', x: X(b), y: B + 15 }, num(b));
    });
    el('text', { class: 'sm mid', x: (L + R) / 2, y: B + 31 }, axis + ' (ขอบเขตชั้น)');
  }
  function poly(pts, X, Y) {
    el('polyline', { class: 'acc', points: pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') });
    pts.forEach(function (p) { el('circle', { class: 'fill-ink', cx: X(p[0]), cy: Y(p[1]), r: 2.8 }); });
  }

  function draw() {
    var set = SETS[st.d], rs = rows(), n = set.data.length, k = rs.length, w = st.w, mf = 0;
    var x0 = rs[0].lb - w, x1 = rs[k - 1].ub + w;
    var X = function (v) { return L + (v - x0) / (x1 - x0) * (R - L); };
    rs.forEach(function (r) { mf = Math.max(mf, r.f); });
    var sp = mf <= 6 ? 1 : (mf <= 12 ? 2 : 5), top = Math.ceil((mf + 0.5) / sp) * sp;
    var Y = function (f) { return B1 - f / top * (B1 - T1); };
    while (g.firstChild) g.removeChild(g.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (st.og ? B2 + 38 : OY));
    axes(Y, top, sp, T1, B1, 'ความถี่ (f)', 14);
    rs.forEach(function (r, i) {
      if (!r.f) return;
      var x = X(r.lb), bw = X(r.ub) - x;
      var b = el('rect', { class: 'fill-acc', x: x, y: Y(r.f), width: bw, height: B1 - Y(r.f) });
      if (i === st.sel) b.style.fill = 'color-mix(in srgb, var(--c) 60%, transparent)';
      el('rect', { class: 'ink', x: x, y: Y(r.f), width: bw, height: B1 - Y(r.f), style: 'stroke-width:1.2' });
    });
    if (st.poly) poly([[rs[0].mid - w, 0]].concat(rs.map(function (r) { return [r.mid, r.f]; }), [[rs[k - 1].mid + w, 0]]), X, Y);
    xlabels(X, rs, B1, set.axis);
    if (st.sel >= 0) el('text', { class: 'mid halo', x: X(rs[st.sel].mid), y: Y(rs[st.sel].f) - 7 }, 'f = ' + rs[st.sel].f);
    rs.forEach(function (r, i) {                                   // tap targets: the whole column, not just the bar
      var hr = el('rect', { x: X(r.lb), y: T1 - 8, width: X(r.ub) - X(r.lb), height: B1 - T1 + 8, fill: 'transparent', style: 'cursor:pointer' });
      hr.addEventListener('click', function () { pick(i); });
    });
    if (st.og) {
      var cs = n <= 12 ? 2 : (n <= 30 ? 5 : 10), ctop = Math.ceil(n / cs) * cs, h = n / 2, xm = ogiveMedian(rs, n);
      var Y2 = function (c) { return B2 - c / ctop * (B2 - T2); };
      axes(Y2, ctop, cs, T2, B2, 'ความถี่สะสม', OY + 14);
      el('line', { class: 'dim', x1: L, y1: Y2(h), x2: X(xm), y2: Y2(h) });
      el('line', { class: 'dim', x1: X(xm), y1: Y2(h), x2: X(xm), y2: B2 });
      poly([[rs[0].lb, 0]].concat(rs.map(function (r) { return [r.ub, r.cum]; })), X, Y2);
      el('text', { class: 'sm halo', x: L + 4, y: Y2(h) - 5 }, 'N/2 = ' + num(h));
      var right = X(xm) + 84 < R;
      el('text', { class: 'acc-t halo', x: X(xm) + (right ? 5 : -5), y: B2 - 7, 'text-anchor': right ? 'start' : 'end' }, 'Me ≈ ' + one(xm));
      xlabels(X, rs, B2, set.axis);
    }
    table(rs, n);
    report(rs, n);
  }

  /* ---------- frequency table ---------- */
  var tb = H('tbody'), tw = H('div', { class: 'tw' }), CS = 'padding:.35rem .2rem;white-space:nowrap';
  function th() { return H('th', { style: CS }, Array.prototype.slice.call(arguments)); }
  function td(t) { return H('td', { style: CS }, t); }
  var tbl = H('table', null, H('thead', null, H('tr', null, th('ชั้น'), th('ขอบเขต', H('br'), 'ชั้น'), th('จุด', H('br'), 'กึ่งกลาง'),
    th('f'), th('ความถี่', H('br'), 'สัมพัทธ์'), th('สะสม'))), tb);
  tbl.style.fontSize = '.78rem';
  tw.style.cssText = 'margin:.5rem 0 0;max-height:17rem;overflow:auto';
  tw.appendChild(tbl);
  function table(rs, n) {
    while (tb.firstChild) tb.removeChild(tb.firstChild);
    rs.forEach(function (r, i) {
      var b = H('button', { type: 'button', 'aria-pressed': String(i === st.sel), 'aria-label': 'ชั้น ' + r.lo + ' ถึง ' + r.hi + ' ความถี่ ' + r.f, style: 'font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline dotted' }, r.lo + '–' + r.hi);
      b.addEventListener('click', function (e) { e.stopPropagation(); pick(i); });
      var tr = H('tr', null, td(b), td(num(r.lb) + '–' + num(r.ub)), td(num(r.mid)), td(String(r.f)), td((r.f / n).toFixed(2)), td(String(r.cum)));
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', function () { pick(i); });
      if (i === st.sel) { tr.style.background = 'color-mix(in srgb, var(--c) 18%, var(--panel))'; tr.style.fontWeight = '600'; }
      tb.appendChild(tr);
    });
    tb.appendChild(H('tr', null, th('รวม'), td(''), td(''), th(String(n)), th('1.00'), td('')));
  }
  function pick(i) { st.sel = st.sel === i ? -1 : i; draw(); }

  function report(rs, n) {
    var k = rs.length, mm = minmax(), empty = 0, mf = 0, avg = one(n / k);
    rs.forEach(function (r) { if (!r.f) empty++; mf = Math.max(mf, r.f); });
    var top = rs.filter(function (r) { return r.f === mf; }).map(function (r) { return r.lo + '–' + r.hi; }).join(', ');
    ro.set('k', k + ' ชั้น (I = ' + st.w + ')');
    ro.set('range', mm[1] + ' − ' + mm[0] + ' = ' + (mm[1] - mm[0]));
    ro.set('sturges', '≈ ' + (1 + 3.322 * Math.log10(n)).toFixed(1) + ' ชั้น');
    ro.set('mode', top + ' (f = ' + mf + ')');
    var t, head = k + ' ชั้น กว้าง ' + st.w + ': ';
    if (st.sel >= 0) {
      var r = rs[st.sel];
      t = 'ชั้น ' + r.lo + '–' + r.hi + ' (ขอบเขต ' + num(r.lb) + '–' + num(r.ub) + ' จุดกึ่งกลาง ' + num(r.mid) + ') มี f = ' + r.f + ' คิดเป็น ' + r.f + '/' + n + ' = ' + (r.f / n).toFixed(2) + ' หรือร้อยละ ' + one(100 * r.f / n) + ' และความถี่สะสม ' + r.cum + ' คือมี ' + r.cum + ' ตัวที่ไม่เกิน ' + r.hi;
    } else if (k < 5) t = head + 'น้อยกว่า 5 ชั้น ข้อมูลถูกรวบเป็นก้อนใหญ่ เห็นแค่ ' + (k - empty) + ' แท่ง' + (empty ? ' (มีชั้นว่าง ' + empty + ' ชั้น)' : '') + ' รายละเอียดของรูปร่างหายไป';
    else if (k > 15) t = head + 'มากกว่า 15 ชั้น เฉลี่ยชั้นละ ' + avg + ' ตัว' + (empty ? ' มีชั้นว่าง ' + empty + ' ชั้น' : '') + ' แท่งจึงขึ้นลงจนอ่านรูปร่างยาก';
    else t = head + 'อยู่ในช่วง 5–15 ชั้นที่นิยมใช้' + (n / k < 2 ? ' แต่ข้อมูลมีแค่ ' + n + ' ตัว เฉลี่ยชั้นละ ' + avg + ' ตัว แท่งจึงเริ่มขรุขระ' : ' เห็นยอดที่ชั้น ' + top) + (empty ? ' (มีชั้นว่าง ' + empty + ' ชั้น)' : '');
    api.status(t);
  }

  /* ---------- controls ---------- */
  api.stage(svg).appendChild(tw);
  var presetsEl = api.presets([
    { label: 'ตัวอย่างในหัวข้อ: 5 ชั้น กว้าง 10', w: 10, s: 40, poly: true, og: false },
    { label: 'ชั้นกว้างเกินไป', w: 20, s: 40, poly: false, og: false },
    { label: 'ชั้นแคบเกินไป', w: 3, s: 40, poly: false, og: false },
    { label: 'อ่านมัธยฐานจาก ogive', w: 10, s: 40, poly: false, og: true }
  ], function (p) {
    st.poly = p.poly; st.og = p.og; tP.set(p.poly, true); tO.set(p.og, true); dsel.set(0, true);
    load(0, p.w, p.s);
  });
  api.add(presetsEl);
  var dsel = api.choices({ label: 'ชุดข้อมูล', value: 0, items: SETS.map(function (s, i) { return { value: i, label: s.label }; }), onChange: function (v) { presetsEl.clear(); load(v, SETS[v].w, SETS[v].s); } });
  var wS = api.slider({ label: 'ความกว้างอันตรภาคชั้น (I)', min: 2, max: 20, step: 1, value: st.w, onInput: function (v) { presetsEl.clear(); st.w = v; st.sel = -1; fixStart(); draw(); } });
  var sS = api.slider({ label: 'ขีดจำกัดล่างของชั้นแรก', min: 31, max: 41, step: 1, value: st.s, hint: 'ต้องไม่เกินค่าต่ำสุด เพื่อให้ชั้นแรกมีค่าต่ำสุดอยู่ด้วย', onInput: function (v) { presetsEl.clear(); st.s = v; st.sel = -1; draw(); } });
  var tP = api.toggle({ label: 'รูปหลายเหลี่ยมของความถี่', value: false, onChange: function (v) { presetsEl.clear(); st.poly = v; draw(); } });
  var tO = api.toggle({ label: 'เส้นโค้งความถี่สะสม (ogive)', value: st.og, onChange: function (v) { presetsEl.clear(); st.og = v; draw(); } });
  function fixStart() {
    var mn = minmax()[0], lo = Math.max(0, mn - st.w + 1);
    sS.input.min = lo; sS.input.max = mn;
    st.s = api.clamp(st.s, lo, mn); sS.set(st.s, true);
  }
  function load(d, w, s) { st.d = d; st.w = w; st.s = s; st.sel = -1; wS.set(w, true); fixStart(); draw(); }
  api.controls([dsel.el, wS.el, sS.el, tP.el, tO.el]);
  var ro = api.readouts([{ id: 'k', label: 'จำนวนชั้น' }, { id: 'range', label: 'พิสัย' }, { id: 'sturges', label: 'กฎของ Sturges แนะนำ' }, { id: 'mode', label: 'ชั้นที่มีความถี่สูงสุด' }]);
  api.note('ชุดเวลาเดินทางและชั่วโมงเล่นเกมเป็นข้อมูลเดียวกับตัวอย่างในหัวข้อรูปร่างการแจกแจงและการวัดการกระจาย');
  load(0, 10, 40);
});
