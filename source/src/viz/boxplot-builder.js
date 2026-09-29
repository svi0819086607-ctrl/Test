/* Box plot builder (topic st-spread). Dot plot + live box plot using the page's quartile rule:
   position r(n + 1)/4, linear interpolation between neighbours (same as the topic text).
   Outliers: below Q1 − 1.5 IQR or above Q3 + 1.5 IQR; whiskers stop at the most extreme non-outliers. */
M6SIM.register('boxplot-builder', function (root, api) {
  var S = api.s, h = api.h, W = 360, H = 236, X0 = 20, X1 = 340, BASE = 104, MI = '−', MAXV = 160;
  var SETS = [
    { label: 'ชั่วโมงเล่นเกม 11 คน', d: [2, 5, 7, 9, 10, 12, 14, 15, 17, 21, 34], u: 'ชั่วโมงต่อสัปดาห์' },
    { label: 'เวลาทำการบ้าน 10 คน', d: [25, 12, 30, 18, 22, 15, 36, 25, 17, 20], u: 'นาที' },
    { label: 'เวลาเดินทาง 15 คน', d: [12, 25, 8, 15, 56, 10, 18, 12, 30, 5, 22, 15, 12, 20, 10], u: 'นาที' }
  ];
  var cur = 0, items = [], nid = 0, sel = -1, drag = null, hi = 40;
  var svg = api.svg(W, H, 'แผนภาพจุดของข้อมูลและแผนภาพกล่องที่คำนวณจากข้อมูลชุดเดียวกัน');
  svg.setAttribute('role', 'group');

  function f(n) {
    var r = Math.round(n * 1000) / 1000, k = 0;
    while (k < 3 && Math.abs(r * Math.pow(10, k) - Math.round(r * Math.pow(10, k))) > 1e-9) k++;
    return (r < 0 ? MI : '') + api.fmt(Math.abs(r), k);
  }
  function at(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  function tw(t, per) { return (t.getComputedTextLength && t.getComputedTextLength()) || t.textContent.length * per; }
  function X(v) { return X0 + v / hi * (X1 - X0); }
  function vals() { return items.map(function (it) { return it.v; }); }
  function q(x, r) {
    var n = x.length, p = r * (n + 1) / 4, i = Math.floor(p), fr = p - i;
    if (i < 1) return { p: p, v: x[0], i: 1, fr: 0 };
    if (i >= n) return { p: p, v: x[n - 1], i: n, fr: 0 };
    return { p: p, v: x[i - 1] + fr * (x[i] - x[i - 1]), i: i, fr: fr };
  }
  function box(v) {
    var x = v.slice().sort(function (a, b) { return a - b; }), Q1 = q(x, 1), Me = q(x, 2), Q3 = q(x, 3);
    var iqr = Q3.v - Q1.v, lf = Q1.v - 1.5 * iqr, uf = Q3.v + 1.5 * iqr, e = 1e-9;
    var inl = x.filter(function (a) { return a >= lf - e && a <= uf + e; });
    return { x: x, n: x.length, Q1: Q1, Me: Me, Q3: Q3, iqr: iqr, lf: lf, uf: uf, wl: inl[0], wh: inl[inl.length - 1],
      lo: x.filter(function (a) { return a < lf - e; }), up: x.filter(function (a) { return a > uf + e; }) };
  }
  function fitAxis() {
    var b = box(vals()), top = Math.max(b.x[b.n - 1], b.uf) * 1.04;
    hi = [20, 30, 40, 50, 60, 80, 100, 120, 160, 200].filter(function (c) { return c >= top; })[0] || 200;
  }

  /* ---- static layers ---- */
  var gAx = svg.appendChild(S('g')), gGuide = svg.appendChild(S('g')), gBox = svg.appendChild(S('g')), gDots = svg.appendChild(S('g')), gLab = svg.appendChild(S('g'));
  var el = {};
  ['q1', 'me', 'q3'].forEach(function (k) { el['g' + k] = S('line', { class: 'dim' }); gGuide.appendChild(el['g' + k]); });
  ['lf', 'uf'].forEach(function (k) {
    el[k] = S('line', { class: 'stroke-bad', style: 'stroke-width:1.4px;stroke-dasharray:5 4' }); gGuide.appendChild(el[k]);
    el[k + 't'] = S('text', { class: 'sm halo', style: 'fill:var(--bad)' }); gLab.appendChild(el[k + 't']);
  });
  el.base = S('line', { x1: X0, x2: X1, y1: BASE + 1, y2: BASE + 1, style: 'stroke:var(--line);stroke-width:1.5px' }); gGuide.appendChild(el.base);
  el.rect = S('rect', { class: 'fill-acc', y: 146, height: 28, style: 'stroke:var(--ink);stroke-width:1.6px' });
  el.med = S('line', { class: 'acc', y1: 146, y2: 174, style: 'stroke-width:3px' });
  el.wl = S('path', { class: 'ink' }); el.wh = S('path', { class: 'ink' });
  [el.rect, el.med, el.wl, el.wh].forEach(function (e) { gBox.appendChild(e); });
  el.gOut = S('g'); gBox.appendChild(el.gOut);
  el.meT = S('text', { class: 'acc-t mid halo', y: 126 }); el.q1T = S('text', { class: 'halo', y: 140 }); el.q3T = S('text', { class: 'halo', y: 140 });
  el.unit = S('text', { class: 'sm end', x: X1, y: H - 3 });
  el.gLow = S('g');
  [el.meT, el.q1T, el.q3T, el.unit, el.gLow].forEach(function (e) { gLab.appendChild(e); });
  function setQ(t, sub, v) {
    while (t.firstChild) t.removeChild(t.firstChild);
    [S('tspan', null, 'Q'), S('tspan', { dy: 3, 'font-size': 9 }, sub), S('tspan', { dy: -3 }, ' = ' + f(v))].forEach(function (n) { t.appendChild(n); });
  }

  function axis() {
    while (gAx.firstChild) gAx.removeChild(gAx.firstChild);
    var step = hi <= 30 ? 5 : hi <= 60 ? 10 : 20, y = 204;
    gAx.appendChild(S('line', { class: 'ink', x1: X0 - 4, x2: X1 + 4, y1: y, y2: y }));
    for (var v = 0; v <= hi + 1e-9; v += step / 5) {
      var maj = Math.abs(v / step - Math.round(v / step)) < 1e-9;
      gAx.appendChild(S('line', { class: 'ink', x1: X(v), x2: X(v), y1: y, y2: y + (maj ? 5 : 3) }));
      if (maj) gAx.appendChild(S('text', { class: 'sm mid', x: X(v), y: y + 17 }, String(v)));
    }
  }

  function load(i) {
    cur = i; nid = 0;
    items = SETS[i].d.map(function (v) { return { id: nid++, v: v }; });
    sel = items.reduce(function (a, it) { return it.v > a.v ? it : a; }).id;     // start with the largest value selected
    fitAxis(); axis();
    el.unit.textContent = SETS[i].u;
    dots();
  }
  function dots() {                                  // (re)create dot elements after the item list changes
    while (gDots.firstChild) gDots.removeChild(gDots.firstChild);
    items.forEach(function (it) {
      it.ring = S('circle', { r: 8.5, class: 'acc' });
      it.dot = S('circle', { r: 5 });
      it.hit = S('circle', { r: 11, fill: 'transparent', class: 'sim-drag', tabindex: 0, role: 'slider', 'aria-label': 'ค่าข้อมูล' });
      it.hit.addEventListener('pointerdown', function (ev) { ev.preventDefault(); it.hit.setPointerCapture(ev.pointerId); drag = near(ev) || it; pick(drag); render(); });
      it.hit.addEventListener('pointermove', function (ev) {
        if (!drag) return;
        var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width;
        set(drag, Math.round((x - X0) / (X1 - X0) * hi));
      });
      it.hit.addEventListener('pointerup', function () { drag = null; });
      it.hit.addEventListener('pointercancel', function () { drag = null; });
      it.hit.addEventListener('keydown', function (ev) {
        var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
        if (d) { ev.preventDefault(); pick(it); set(it, it.v + d); }
      });
      [it.ring, it.dot, it.hit].forEach(function (e) { gDots.appendChild(e); });
    });
    render();
  }
  function near(ev) {                                // hit circles of neighbouring dots overlap: take the dot closest to the pointer
    var r = svg.getBoundingClientRect(), k = W / r.width, px = (ev.clientX - r.left) * k, py = (ev.clientY - r.top) * k, best = null, bd = Infinity;
    items.forEach(function (it) { var d = Math.pow(it.cx - px, 2) + Math.pow(it.cy - py, 2); if (d < bd) { bd = d; best = it; } });
    return best;
  }
  function pick(it) { sel = it.id; pre.clear(); }
  function set(it, v) { it.v = api.clamp(v, 0, hi); render(); }
  function selItem() { return items.filter(function (it) { return it.id === sel; })[0]; }

  function declutter(list) {          // list of {el, x, w}: keep the order, push apart, stay inside the frame
    list.sort(function (a, b) { return a.x - b.x; });
    for (var i = 1; i < list.length; i++) list[i].x = Math.max(list[i].x, list[i - 1].x + (list[i - 1].w + list[i].w) / 2 + 4);
    var over = list.length ? list[list.length - 1].x + list[list.length - 1].w / 2 - (W - 2) : 0;
    for (var j = list.length - 1; j >= 0 && over > 0; j--) { list[j].x -= over; if (j) over = list[j - 1].x + (list[j - 1].w + list[j].w) / 2 + 4 - list[j].x; }
    list.forEach(function (o) { o.el.setAttribute('x', Math.max(o.w / 2 + 2, o.x)); });
  }

  function render() {
    var b = box(vals()), stack = {}, ymid = 160, r = api.clamp(0.5 * (X1 - X0) / hi, 3, 5), mk = 1;
    var ord = items.slice().sort(function (a, c) { return a.v - c.v || a.id - c.id; });
    ord.forEach(function (it) { stack[it.v] = (stack[it.v] || 0) + 1; mk = Math.max(mk, stack[it.v]); });
    var gap = Math.min(2 * r + 1, (BASE - 2 * r - 26) / Math.max(1, mk - 1));   // tall stacks are squeezed to stay in the frame
    stack = {};
    ord.forEach(function (it) {
      var k = stack[it.v] = (stack[it.v] || 0) + 1, cx = X(it.v), cy = BASE - r - (k - 1) * gap;
      var out = it.v < b.lf - 1e-9 || it.v > b.uf + 1e-9;
      it.cx = cx; it.cy = cy;
      at(it.dot, { cx: cx, cy: cy, r: r, class: out ? 'fill-bad' : 'fill-ink' });
      at(it.ring, { cx: cx, cy: cy, r: r + 3.5 }); at(it.hit, { cx: cx, cy: cy, 'aria-valuemin': 0, 'aria-valuemax': hi, 'aria-valuenow': it.v, 'aria-valuetext': it.v + (out ? ' ค่านอกเกณฑ์' : '') });
      it.ring.style.display = it.id === sel ? '' : 'none';
    });
    var x1 = X(b.Q1.v), xm = X(b.Me.v), x3 = X(b.Q3.v);
    at(el.rect, { x: x1, width: Math.max(0.5, x3 - x1) });
    at(el.med, { x1: xm, x2: xm });
    el.wl.setAttribute('d', 'M' + X(b.wl) + ' ' + ymid + 'H' + x1 + 'M' + X(b.wl) + ' ' + (ymid - 8) + 'V' + (ymid + 8));
    el.wh.setAttribute('d', 'M' + x3 + ' ' + ymid + 'H' + X(b.wh) + 'M' + X(b.wh) + ' ' + (ymid - 8) + 'V' + (ymid + 8));
    [['gq1', x1], ['gme', xm], ['gq3', x3]].forEach(function (a) { at(el[a[0]], { x1: a[1], x2: a[1], y1: 22, y2: 146 }); });
    el.meT.textContent = 'Me = ' + f(b.Me.v);
    var wm = tw(el.meT, 7.5); at(el.meT, { x: api.clamp(xm, wm / 2 + 2, W - wm / 2 - 2) });
    setQ(el.q1T, '1', b.Q1.v); setQ(el.q3T, '3', b.Q3.v);
    var w1 = tw(el.q1T, 7.5), w3 = tw(el.q3T, 7.5), a1 = Math.max(2, x1 - 3 - w1), a3 = Math.min(x3 + 3, W - 2 - w3);
    if (a1 + w1 + 6 > a3) { a1 = Math.max(2, a3 - 6 - w1); a3 = Math.max(a3, a1 + w1 + 6); }   // keep Q1 and Q3 labels apart and inside
    at(el.q1T, { x: a1, 'text-anchor': 'start' }); at(el.q3T, { x: a3, 'text-anchor': 'start' });
    var fl = [];
    [['lf', b.lf, 'ขอบล่าง '], ['uf', b.uf, 'ขอบบน ']].forEach(function (a) {
      var inView = a[1] >= 0 && a[1] <= hi, t = el[a[0] + 't'], x = X(api.clamp(a[1], 0, hi));
      el[a[0]].style.display = inView ? '' : 'none';
      at(el[a[0]], { x1: x, x2: x, y1: 20, y2: 178 });
      t.textContent = a[2] + f(a[1]) + (inView ? '' : ' (อยู่นอกภาพ)');
      var w = tw(t, 6);
      at(t, { y: 14, 'text-anchor': 'middle' });
      fl.push({ el: t, x: api.clamp(x, w / 2 + 2, W - w / 2 - 2), w: w });
    });
    declutter(fl);
    while (el.gOut.firstChild) el.gOut.removeChild(el.gOut.firstChild);
    while (el.gLow.firstChild) el.gLow.removeChild(el.gLow.firstChild);
    var low = [];
    function lab(x, txt, bad) {
      var t = S('text', { class: 'sm mid halo', y: 192, style: bad ? 'fill:var(--bad);font-weight:600' : '' }, txt);
      el.gLow.appendChild(t); low.push({ el: t, x: x, w: txt.length * 6.2 + 2 });
    }
    lab(X(b.wl), f(b.wl)); if (b.wh !== b.wl) lab(X(b.wh), f(b.wh));
    b.lo.concat(b.up).forEach(function (v, i, arr) {
      el.gOut.appendChild(S('circle', { class: 'fill-bad', cx: X(v), cy: ymid, r: 4.5 }));
      if (arr.indexOf(v) === i) lab(X(v), f(v), true);
    });
    declutter(low);
    report(b);
  }

  function row() { return h('div', { style: 'margin:.1rem 0' }, Array.prototype.slice.call(arguments)); }
  function Qh(k) { return k === 2 ? 'Me' : h('span', null, 'Q', h('sub', null, String(k))); }
  function report(b) {
    var outs = b.lo.concat(b.up), n = b.n;
    ro.set('five', [b.x[0], b.Q1.v, b.Me.v, b.Q3.v, b.x[n - 1]].map(f).join(', '));
    ro.set('iqr', f(b.Q3.v) + ' ' + MI + ' ' + f(b.Q1.v) + ' = ' + f(b.iqr));
    ro.set('fence', f(b.lf) + ' และ ' + f(b.uf));
    ro.set('out', outs.length ? outs.map(f).join(', ') : 'ไม่มี');
    while (work.firstChild) work.removeChild(work.firstChild);
    work.appendChild(row(h('b', null, 'เรียงแล้ว (n = ' + n + '): '), b.x.map(f).join(', ')));
    [[1, b.Q1], [2, b.Me], [3, b.Q3]].forEach(function (a) {
      var Z = a[1], pos = a[0] === 2 ? '(n + 1)/2 = ' + (n + 1) + '/2' : (a[0] === 1 ? '' : '3') + '(n + 1)/4 = ' + a[0] * (n + 1) + '/4';
      var how = Z.fr ? f(b.x[Z.i - 1]) + ' + ' + f(Z.fr) + '(' + f(b.x[Z.i]) + ' ' + MI + ' ' + f(b.x[Z.i - 1]) + ') = ' + f(Z.v) : 'ตัวที่ ' + Z.i + ' = ' + f(Z.v);
      work.appendChild(row(h('b', null, Qh(a[0]), ': '), 'ตำแหน่ง ' + pos + ' = ' + f(Z.p) + ' → ' + how));
    });
    work.appendChild(row(h('b', null, 'ขอบ: '), Qh(1), ' ' + MI + ' 1.5 IQR = ' + f(b.Q1.v) + ' ' + MI + ' ' + f(1.5 * b.iqr) + ' = ' + f(b.lf) + ' และ ', Qh(3), ' + 1.5 IQR = ' + f(b.Q3.v) + ' + ' + f(1.5 * b.iqr) + ' = ' + f(b.uf)));
    var t;
    if (outs.length) {
      t = (b.up.length ? b.up.map(f).join(', ') + ' มากกว่าขอบบน ' + f(b.uf) + ' หนวดขวาจึงหยุดที่ ' + f(b.wh) : '') +
        (b.lo.length ? (b.up.length ? ' และ ' : '') + b.lo.map(f).join(', ') + ' น้อยกว่าขอบล่าง ' + f(b.lf) + ' หนวดซ้ายจึงหยุดที่ ' + f(b.wl) : '') + (outs.length > 1 ? ' ค่าเหล่านี้' : ' ค่านี้') + 'จึงวาดเป็นจุดแยก';
    } else t = 'ไม่มีค่านอกเกณฑ์ (ทุกค่าอยู่ระหว่าง ' + f(b.lf) + ' ถึง ' + f(b.uf) + ') หนวดจึงยื่นถึงค่าต่ำสุด ' + f(b.x[0]) + ' และค่าสูงสุด ' + f(b.x[n - 1]);
    api.status(t);
    bDel.disabled = items.length <= 5; bAdd.disabled = items.length >= 25 || nextOut(vals()) > MAXV;
  }

  function nextOut(v) {                              // smallest whole value that is still an outlier after it is added
    var M = Math.max.apply(null, v) + 1;
    for (var k = 0; k < 50; k++) { var uf = box(v.concat([M])).uf; if (M >= uf + 2) break; M = Math.ceil(uf + 2); }
    return M;
  }
  function addOutlier() {
    var M = nextOut(vals());
    if (M > MAXV) return;                            // each new outlier widens the box, so stop before values run away
    items.push({ id: nid++, v: M }); sel = nid - 1;
    if (M > hi) { fitAxis(); axis(); }
    pre.clear(); dots();
  }

  api.stage(svg);
  var pre = api.presets(SETS.map(function (s, i) { return { label: s.label, i: i }; }), function (p) { load(p.i); });
  api.add(pre);
  var bDel = api.button('ลบจุดที่เลือก', function () {
    if (items.length <= 5) return;
    var it = selItem(); if (!it) return;
    items = items.filter(function (x) { return x !== it; });
    sel = items[items.length - 1].id; pre.clear(); dots();
  });
  var bAdd = api.button('เพิ่มค่านอกเกณฑ์', addOutlier);
  api.controls([api.row([h('span', { class: 'sim-lab' }, 'จุดที่เลือก'),
    api.button(MI + ' 1', function () { var it = selItem(); if (it) { pre.clear(); set(it, it.v - 1); } }),
    api.button('+ 1', function () { var it = selItem(); if (it) { pre.clear(); set(it, it.v + 1); } }), bDel]),
  api.row([bAdd, api.button('รีเซ็ต', function () { pre.clear(); load(cur); })])]);
  var ro = api.readouts([{ id: 'five', label: 'ห้าค่าสรุป (ต่ำสุด, Q₁, Me, Q₃, สูงสุด)' }, { id: 'iqr', label: 'IQR = Q₃ − Q₁' },
    { id: 'fence', label: 'ขอบล่าง และขอบบน' }, { id: 'out', label: 'ค่านอกเกณฑ์' }]);
  var work = api.add(h('div', { class: 'sim-note m2-work', style: 'order:4;border-top:1px dashed var(--line);font-variant-numeric:tabular-nums' }));
  api.note('วิธีของหนังสือพื้นฐาน ม.6: ตำแหน่ง r(n + 1)/4 ถ้าไม่ลงตัวให้เทียบสัดส่วนระหว่างสองค่าที่ติดกัน เส้นประสีแดงคือขอบ จุดสีแดงคือค่านอกเกณฑ์');
  load(0);
  pre.children[1].setAttribute('aria-pressed', 'true');
});
