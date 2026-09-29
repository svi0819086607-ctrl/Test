/* Supply and demand market simulator (topic wd-price).
   Linear model: Qd = a - b P, Qs = c + d P. Sliders shift the curves, a price control can be added. */
M6SIM.register('supply-demand', function (root, api) {
  var W = 360, H = 250, L = 46, R = 14, T = 26, B = 38;         // plot margins inside the viewBox
  var PMAX = 60, QMAX = 200;                                     // axis ranges (baht/kg, tonnes)
  var svg = api.svg(W, H, 'กราฟอุปสงค์และอุปทานของตลาดข้าวโพดหวาน');
  var st = { a: 120, b: 2, c: -30, d: 3, ctrl: 'none', price: 20 };   // starting values match the worked example
  var shown = { a: st.a, c: st.c };                                  // animated values

  function X(q) { return L + (q / QMAX) * (W - L - R); }
  function Y(p) { return H - B - (p / PMAX) * (H - B - T); }

  // static parts
  var g = api.s('g');
  svg.appendChild(g);
  var axes = api.s('g', { class: 'axes' });
  axes.appendChild(api.s('line', { class: 'ink', x1: L, y1: H - B, x2: W - R, y2: H - B }));
  axes.appendChild(api.s('line', { class: 'ink', x1: L, y1: T, x2: L, y2: H - B }));
  [0, 20, 40, 60].forEach(function (p) {
    axes.appendChild(api.s('text', { class: 'sm end', x: L - 6, y: Y(p) + 4 }, String(p)));
  });
  [0, 50, 100, 150, 200].forEach(function (q) {
    axes.appendChild(api.s('text', { class: 'sm mid', x: X(q), y: H - B + 15 }, String(q)));
  });
  axes.appendChild(api.s('text', { class: 'sm', x: L - 4, y: 14 }, 'ราคา P (บาท/กก.)'));
  axes.appendChild(api.s('text', { class: 'sm end', x: W - R, y: H - 6 }, 'ปริมาณ Q (ตัน)'));
  svg.insertBefore(axes, g);

  var dLine = api.s('line', { class: 'acc' });
  var sLine = api.s('line', { class: 'ink', 'stroke-width': 2.2 });
  var dLab = api.s('text', { class: 'acc-t halo' }, 'D');
  var sLab = api.s('text', { class: 'halo' }, 'S');
  var eDot = api.s('circle', { r: 5, class: 'fill-ink' });
  var eLab = api.s('text', { class: 'sm halo' }, 'E');
  var eV = api.s('line', { class: 'dim' });
  var eH = api.s('line', { class: 'dim' });
  var ctrlLine = api.s('line', { class: 'stroke-bad', 'stroke-dasharray': '6 4' });
  var gap = api.s('line', { class: 'stroke-bad thick' });
  var gapLab = api.s('text', { class: 'sm halo' });
  var ctrlLab = api.s('text', { class: 'sm halo' });
  [eV, eH, dLine, sLine, ctrlLine, gap, dLab, sLab, eDot, eLab, gapLab, ctrlLab].forEach(function (n) { g.appendChild(n); });

  function eq(a, c) {                                             // a - bP = c + dP
    var p = (a - c) / (st.b + st.d);
    return { p: p, q: a - st.b * p };
  }
  function control() {                                            // state of the government price control
    var a = st.a, c = st.c, e = eq(a, c);
    if (st.ctrl === 'none') return { on: false, bites: false, p: e.p, qd: e.q, qs: e.q, traded: e.q };
    var p = st.price, qd = Math.max(0, a - st.b * p), qs = Math.max(0, c + st.d * p);
    var bites = (st.ctrl === 'ceiling') ? p < e.p : p > e.p;
    return { on: true, bites: bites, p: p, qd: qd, qs: qs, traded: bites ? Math.min(qd, qs) : e.q };
  }

  function draw() {
    var a = shown.a, c = shown.c, e = eq(a, c);
    // demand: Q = a - b P, from P=0 to P where Q=0 (clipped to axes)
    var pd0 = Math.min(PMAX, a / st.b);
    dLine.setAttribute('x1', X(a)); dLine.setAttribute('y1', Y(0));
    dLine.setAttribute('x2', X(a - st.b * pd0)); dLine.setAttribute('y2', Y(pd0));
    // supply: Q = c + d P, from P where Q=0 (or P=0) up to PMAX
    var ps0 = Math.max(0, -c / st.d), ps1 = Math.min(PMAX, (QMAX - c) / st.d);
    sLine.setAttribute('x1', X(c + st.d * ps0)); sLine.setAttribute('y1', Y(ps0));
    sLine.setAttribute('x2', X(c + st.d * ps1)); sLine.setAttribute('y2', Y(ps1));
    dLab.setAttribute('x', X(a - st.b * Math.min(PMAX - 3, pd0)) + 6); dLab.setAttribute('y', Y(Math.min(PMAX - 3, pd0)) + 4);
    sLab.setAttribute('x', X(c + st.d * (ps1 - 3)) + 6); sLab.setAttribute('y', Y(ps1 - 3) + 4);
    eDot.setAttribute('cx', X(e.q)); eDot.setAttribute('cy', Y(e.p));
    eLab.setAttribute('x', X(e.q) + 8); eLab.setAttribute('y', Y(e.p) - 8);
    eV.setAttribute('x1', X(e.q)); eV.setAttribute('x2', X(e.q)); eV.setAttribute('y1', Y(e.p)); eV.setAttribute('y2', Y(0));
    eH.setAttribute('x1', X(0)); eH.setAttribute('x2', X(e.q)); eH.setAttribute('y1', Y(e.p)); eH.setAttribute('y2', Y(e.p));
    var k = control(), showCtrl = k.on;
    ctrlLine.style.display = ctrlLab.style.display = showCtrl ? '' : 'none';
    gap.style.display = gapLab.style.display = (showCtrl && k.bites) ? '' : 'none';
    if (showCtrl) {
      // the line is drawn from the shown (animated) curves so it stays consistent while they move
      var p = st.price, qd = Math.max(0, a - st.b * p), qs = Math.max(0, c + st.d * p);
      ctrlLine.setAttribute('x1', X(0)); ctrlLine.setAttribute('x2', W - R); ctrlLine.setAttribute('y1', Y(p)); ctrlLine.setAttribute('y2', Y(p));
      gap.setAttribute('x1', X(Math.min(qd, qs))); gap.setAttribute('x2', X(Math.max(qd, qs)));
      gap.setAttribute('y1', Y(p)); gap.setAttribute('y2', Y(p));
      ctrlLab.setAttribute('x', W - R - 4); ctrlLab.setAttribute('y', Y(p) - 5); ctrlLab.setAttribute('text-anchor', 'end');
      ctrlLab.textContent = (st.ctrl === 'ceiling' ? 'เพดานราคา ' : 'ราคาขั้นต่ำ ') + st.price + ' บาท';
      gapLab.setAttribute('x', X((qd + qs) / 2)); gapLab.setAttribute('y', Y(p) - 7); gapLab.setAttribute('text-anchor', 'middle');
      gapLab.textContent = qd > qs ? 'ขาดแคลน' : (qd < qs ? 'ล้นตลาด' : '');
    }
  }

  function report() {
    var e = eq(st.a, st.c), k = control(), gapTxt, txt;
    if (!k.on) { gapTxt = 'ไม่มี (ตลาดปรับตัวเอง)'; txt = 'ไม่มีการควบคุมราคา ราคาปรับเข้าหาดุลยภาพเอง'; }
    else if (!k.bites) {
      gapTxt = 'ไม่มี';
      txt = (st.ctrl === 'ceiling' ? 'เพดานราคาสูงกว่าดุลยภาพ จึงไม่มีผล' : 'ราคาขั้นต่ำต่ำกว่าดุลยภาพ จึงไม่มีผล') + ' ตลาดซื้อขายที่ดุลยภาพ';
    } else if (k.qd > k.qs) {
      gapTxt = 'ขาดแคลน ' + api.fmt(k.qd - k.qs, 1) + ' ตัน';
      txt = 'ราคาถูกตรึงต่ำกว่าดุลยภาพ ผู้ซื้ออยากซื้อ ' + api.fmt(k.qd, 1) + ' ตัน แต่มีของขายแค่ ' + api.fmt(k.qs, 1) + ' ตัน';
    } else {
      gapTxt = 'ล้นตลาด ' + api.fmt(k.qs - k.qd, 1) + ' ตัน';
      txt = 'ราคาถูกตรึงสูงกว่าดุลยภาพ ผู้ขายอยากขาย ' + api.fmt(k.qs, 1) + ' ตัน แต่ผู้ซื้ออยากซื้อแค่ ' + api.fmt(k.qd, 1) + ' ตัน';
    }
    ro.set('eq', api.fmt(e.p, 1) + ' บาท, ' + api.fmt(e.q, 1) + ' ตัน');
    ro.set('qd', api.fmt(k.qd, 1) + ' ตัน'); ro.set('qs', api.fmt(k.qs, 1) + ' ตัน');
    ro.set('gap', gapTxt); ro.set('traded', api.fmt(k.traded, 1) + ' ตัน');
    api.status(txt);
  }

  var animTween = null;
  function update(animate) {
    if (animTween) animTween.cancel();
    var fa = shown.a, fc = shown.c, ta = st.a, tc = st.c;
    if (!animate || (fa === ta && fc === tc)) { shown.a = ta; shown.c = tc; draw(); }
    else animTween = api.tween(0, 1, 450, function (k) { shown.a = fa + (ta - fa) * k; shown.c = fc + (tc - fc) * k; draw(); });
    report();
  }

  api.stage(svg);
  var sA = api.slider({ label: 'อุปสงค์ (รายได้ รสนิยม ผู้ซื้อ)', min: 60, max: 200, step: 5, value: st.a, format: function (v) { return v > 120 ? 'เพิ่ม ' + (v - 120) : (v < 120 ? 'ลด ' + (120 - v) : 'ค่าตั้งต้น'); }, hint: 'ย้ายเส้น D ไปขวา (เพิ่ม) หรือซ้าย (ลด)', onInput: function (v) { st.a = v; presetsEl.clear(); update(true); } });
  var sC = api.slider({ label: 'อุปทาน (ต้นทุน เทคโนโลยี ผู้ขาย)', min: -80, max: 20, step: 5, value: st.c, format: function (v) { return v > -30 ? 'เพิ่ม ' + (v + 30) : (v < -30 ? 'ลด ' + (-30 - v) : 'ค่าตั้งต้น'); }, hint: 'ย้ายเส้น S ไปขวา (เพิ่ม) หรือซ้าย (ลด)', onInput: function (v) { st.c = v; presetsEl.clear(); update(true); } });
  var kind = api.choices({ label: 'รัฐควบคุมราคา', value: 'none', items: [{ value: 'none', label: 'ไม่ควบคุม' }, { value: 'ceiling', label: 'ราคาขั้นสูง' }, { value: 'floor', label: 'ราคาขั้นต่ำ' }], onChange: function (v) { st.ctrl = v; sP.input.disabled = v === 'none'; presetsEl.clear(); update(false); } });
  var sP = api.slider({ label: 'ราคาที่รัฐกำหนด', min: 10, max: 55, step: 1, value: st.price, unit: 'บาท', onInput: function (v) { st.price = v; presetsEl.clear(); update(false); } });
  sP.input.disabled = true;

  var presetsEl = api.presets([
    { label: 'ดุลยภาพเริ่มต้น', a: 120, c: -30, ctrl: 'none', price: 20 },
    { label: 'เพดาน 20 บาท → ขาดแคลน', a: 120, c: -30, ctrl: 'ceiling', price: 20 },
    { label: 'รายได้เพิ่ม → D ย้ายขวา', a: 170, c: -30, ctrl: 'none', price: 20 },
    { label: 'ราคาขั้นต่ำ 40 บาท → ล้นตลาด', a: 120, c: -30, ctrl: 'floor', price: 40 }
  ], function (p) {
    st.a = p.a; st.c = p.c; st.ctrl = p.ctrl; st.price = p.price;
    sA.set(p.a, true); sC.set(p.c, true); sP.set(p.price, true); kind.set(p.ctrl, true); sP.input.disabled = p.ctrl === 'none';
    update(true);
  });
  api.add(presetsEl);
  api.controls([sA.el, sC.el, kind.el, sP.el]);
  var ro = api.readouts([{ id: 'eq', label: 'ดุลยภาพ (ราคา, ปริมาณ)' }, { id: 'qd', label: 'ปริมาณเสนอซื้อ Qd' }, { id: 'qs', label: 'ปริมาณเสนอขาย Qs' }, { id: 'gap', label: 'ผลที่ตามมา' }, { id: 'traded', label: 'ปริมาณที่ซื้อขายจริง' }]);
  api.note('ตลาดข้าวโพดหวานตัวอย่างเดียวกับในบล็อก “ตัวอย่าง”: Qd = a − 2P และ Qs = c + 3P (P บาท/กก., Q ตัน) ปรับ a กับ c คือการย้ายเส้น ส่วนราคาที่รัฐกำหนดจะเห็นช่องว่างสีแดงเมื่อเพดานต่ำกว่าดุลยภาพหรือราคาขั้นต่ำสูงกว่าดุลยภาพ');
  update(false);
});
