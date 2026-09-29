/* Exchange rate: a stronger or weaker baht, who gains and who loses (topic wd-global).
   Baht amount = dollar amount x rate (baht per US$1). A price fixed in baht costs a foreigner baht / rate dollars. */
M6SIM.register('exchange-rate', function (root, api) {
  var W = 360, H = 324, LO = 24, HI = 56, X0 = 26, X1 = 334, AY = 76, S = api.s;
  var st = { b: 36, a: 33, amt: 10000 }, shown = { b: 36, a: 33 };      // start = the worked example of the topic
  var svg = api.svg(W, H, 'เส้นอัตราแลกเปลี่ยนบาทต่อ 1 ดอลลาร์ ก่อนและหลัง และผลต่อผู้ส่งออก ผู้นำเข้า คนไทยที่เที่ยวต่างประเทศ และธุรกิจท่องเที่ยวไทย');
  function X(v) { return X0 + (v - LO) / (HI - LO) * (X1 - X0); }
  function add(tag, at, txt) { var n = S(tag, at); if (txt != null) n.textContent = txt; svg.appendChild(n); return n; }
  function near(x, y) { return Math.abs(x - y) < 1e-9; }
  function nf(v) { var r = Math.round(v * 100) / 100; return api.fmt(r, near(r, Math.round(r)) ? 0 : (near(r * 10, Math.round(r * 10)) ? 1 : 2)); }

  // headline and the rate line
  var head = add('text', { x: 12, y: 18, class: 'acc-t' });
  var sub = add('text', { x: 12, y: 36, class: 'sm' });
  add('line', { class: 'ink', x1: X0, y1: AY, x2: X1, y2: AY });
  for (var v = LO; v <= HI; v++) {
    var big = v % 4 === 0;
    add('line', { class: 'ink', x1: X(v), x2: X(v), y1: AY - (big ? 5 : 3), y2: AY + (big ? 5 : 3), style: 'stroke-width:' + (big ? 1.4 : 0.8) });
    if (big) add('text', { x: X(v), y: AY + 18, class: 'sm mid' }, String(v));
  }
  add('text', { x: X0, y: AY + 34, class: 'sm' }, '← ตัวเลขลด = บาทแข็งค่า');
  add('text', { x: X1, y: AY + 34, class: 'sm end' }, 'ตัวเลขเพิ่ม = บาทอ่อนค่า →');
  var arr = add('line', { class: 'acc', y1: AY - 11, y2: AY - 11 });
  var tip = add('path', { style: 'fill:var(--c)' });
  var mB = add('circle', { r: 5, cy: AY, class: 'fill-panel' });
  var mA = add('circle', { r: 5.5, cy: AY, style: 'fill:var(--c)' });
  var lB = add('text', { y: AY - 21, class: 'sm mid halo' });
  var lA = add('text', { y: AY - 21, class: 'mid halo acc-t' });

  // four people affected
  var rows = [];
  for (var i = 0; i < 4; i++) {
    var y = AY + 46 + i * 50;
    add('rect', { x: 6, y: y, width: 348, height: 44, rx: 8, style: 'fill:var(--paper);stroke:var(--line)' });
    rows.push({
      box: add('rect', { x: 262, y: y + 5, width: 86, height: 34, rx: 6 }),
      t1: add('text', { x: 16, y: y + 19, style: 'font-weight:600;font-size:12.5px' }),
      t2: add('text', { x: 16, y: y + 36, class: 'sm' }),
      v1: add('text', { x: 305, y: y + 20, class: 'mid' }),
      v2: add('text', { x: 305, y: y + 34, class: 'mid' })
    });
  }
  function actors(b, a, n) {
    var room = 100 * b;                                   // hotel price set in baht = US$100 at the old rate
    return [
      { t: 'ผู้ส่งออกไทย ขายได้ ' + nf(n) + ' ดอลลาร์', p: 'ได้รับ ', x0: n * b, x1: n * a, u: ' บาท', g: 1 },
      { t: 'ผู้นำเข้า/ผู้มีหนี้ จ่าย ' + nf(n) + ' ดอลลาร์', p: 'ต้องจ่าย ', x0: n * b, x1: n * a, u: ' บาท', g: -1 },
      { t: 'เที่ยวต่างประเทศ ทริป 2,000 ดอลลาร์', p: 'ครอบครัวไทยต้องใช้ ', x0: 2000 * b, x1: 2000 * a, u: ' บาท', g: -1 },
      { t: 'ธุรกิจท่องเที่ยวไทย ห้องคืนละ ' + nf(room) + ' บาท', p: 'ต่างชาติต้องจ่าย ', x0: 100, x1: room / a, u: ' ดอลลาร์', g: -1 }
    ];
  }
  function paintRows() {
    actors(st.b, st.a, st.amt).forEach(function (o, i) {
      var r = rows[i], d = Math.round((o.x1 - o.x0) * 100) / 100, k = Math.sign(d) * o.g;   // k > 0: this person gains
      var c = k > 0 ? 'var(--ok)' : (k < 0 ? 'var(--bad)' : 'var(--ink-2)');
      r.t1.textContent = o.t;
      r.t2.textContent = o.p + nf(o.x0) + ' → ' + nf(o.x1) + o.u;
      r.box.setAttribute('style', 'fill:' + (k > 0 ? 'var(--ok-bg)' : (k < 0 ? 'var(--bad-bg)' : 'var(--line-2)')));
      r.v1.textContent = d === 0 ? '–' : (d > 0 ? '↑ ' : '↓ ') + nf(Math.abs(d));
      r.v2.textContent = k > 0 ? 'ได้ประโยชน์' : (k < 0 ? 'เสียเปรียบ' : 'เท่าเดิม');
      r.v1.setAttribute('style', 'font-weight:700;font-size:12.5px;fill:' + c);
      r.v2.setAttribute('style', 'font-weight:600;font-size:11px;fill:' + c);
    });
  }
  function paintHead() {
    var b = st.b, a = st.a, d = Math.round((b - a) * 10) / 10, pair = nf(b) + ' → ' + nf(a) + ' บาทแลก 1 ดอลลาร์';
    if (d > 0) { head.textContent = 'บาทแข็งค่า (appreciation)'; sub.textContent = 'ใช้ ' + pair + ' (น้อยลง ' + nf(d) + ' บาท)'; }
    else if (d < 0) { head.textContent = 'บาทอ่อนค่า (depreciation)'; sub.textContent = 'ใช้ ' + pair + ' (มากขึ้น ' + nf(-d) + ' บาท)'; }
    else { head.textContent = 'ค่าเงินบาทเท่าเดิม'; sub.textContent = 'ใช้ ' + nf(b) + ' บาทแลก 1 ดอลลาร์เท่าเดิม'; }
  }
  function paintStatus() {
    var b = st.b, a = st.a, dx = nf(Math.abs(st.amt * (a - b))), rate = 'จาก ' + nf(b) + ' เป็น ' + nf(a) + ' บาทต่อดอลลาร์: ';
    if (a < b) api.status('บาทแข็งค่า' + rate + 'ผู้ส่งออกได้เงินบาทน้อยลง ' + dx + ' บาท ผู้นำเข้าจ่ายน้อยลง ' + dx + ' บาทเท่ากัน คนไทยเที่ยวต่างประเทศถูกลง แต่ต่างชาติมองว่าที่พักในไทยแพงขึ้น');
    else if (a > b) api.status('บาทอ่อนค่า' + rate + 'ผู้ส่งออกได้เงินบาทมากขึ้น ' + dx + ' บาท ผู้นำเข้าหรือผู้มีหนี้ดอลลาร์จ่ายมากขึ้น ' + dx + ' บาท' + (a / b >= 1.8 ? ' (หนี้คิดเป็นบาทเพิ่มเป็น ' + nf(a / b) + ' เท่า)' : '') + ' เที่ยวต่างประเทศแพงขึ้น แต่ที่พักและสินค้าไทยถูกลงในสายตาต่างชาติ');
    else api.status('อัตราแลกเปลี่ยนเท่าเดิม ทุกคนรับและจ่ายเงินบาทเท่าเดิม');
  }
  function drawMarks() {
    var xb = X(shown.b), xa = X(shown.a), dir = xa > xb + 0.01 ? 1 : (xa < xb - 0.01 ? -1 : 0);
    mB.setAttribute('cx', xb); mA.setAttribute('cx', xa);
    var show = Math.abs(xa - xb) > 9;
    arr.style.display = tip.style.display = show ? '' : 'none';
    if (show) {
      arr.setAttribute('x1', xb); arr.setAttribute('x2', xa - dir * 6);
      tip.setAttribute('d', 'M' + xa + ' ' + (AY - 11) + ' l' + (-dir * 9) + ' -5 v10 z');
    }
    var lo = api.clamp(Math.min(xa, xb), 34, 326), hi = api.clamp(Math.max(xa, xb), 34, 326);   // labels inside the frame and apart
    if (hi - lo < 66) { var m = api.clamp((lo + hi) / 2, 67, 293); lo = m - 33; hi = m + 33; }
    lB.setAttribute('x', dir >= 0 ? lo : hi); lA.setAttribute('x', dir >= 0 ? hi : lo);
    lB.textContent = 'ก่อน ' + nf(st.b); lA.textContent = 'หลัง ' + nf(st.a);
  }
  var tw = null;
  function upd(anim) {
    if (tw) { tw.cancel(); tw = null; }
    var fb = shown.b, fa = shown.a;
    if (anim && (fb !== st.b || fa !== st.a)) {
      tw = api.tween(0, 1, 450, function (k) { shown.b = fb + (st.b - fb) * k; shown.a = fa + (st.a - fa) * k; drawMarks(); },
        function () { shown.b = st.b; shown.a = st.a; drawMarks(); });
    } else { shown.b = st.b; shown.a = st.a; }
    drawMarks(); paintHead(); paintRows(); paintStatus();
  }

  svg.style.maxWidth = '540px';                        // keep text a sensible size on wide screens
  api.stage(svg);
  var pre = api.presets([
    { label: 'ตัวอย่าง 36 → 33 (10,000 ดอลลาร์)', b: 36, a: 33, amt: 10000 },
    { label: 'บาทแข็ง 36 → 32', b: 36, a: 32, amt: 1000 },
    { label: 'บาทอ่อน 32 → 36', b: 32, a: 36, amt: 1000 },
    { label: 'วิกฤต 2540: 25 → 56', b: 25, a: 56, amt: 1000 }
  ], function (p) { st.b = p.b; st.a = p.a; st.amt = p.amt; sB.set(p.b, true); sA.set(p.a, true); cA.set(p.amt, true); upd(true); });
  api.add(pre);
  var sB = api.slider({ label: 'อัตราเดิม (ก่อน)', min: LO, max: HI, step: 0.5, value: st.b, unit: 'บาท/ดอลลาร์', format: nf, onInput: function (v) { st.b = v; pre.clear(); upd(false); } });
  var sA = api.slider({ label: 'อัตราใหม่ (หลัง)', min: LO, max: HI, step: 0.5, value: st.a, unit: 'บาท/ดอลลาร์', format: nf, hint: 'เลื่อนไปทางซ้าย ตัวเลขลด = บาทแข็งค่า', onInput: function (v) { st.a = v; pre.clear(); upd(false); } });
  var cA = api.choices({ label: 'ยอดที่ผู้ส่งออกขาย และผู้นำเข้าจ่าย', value: st.amt, items: [{ value: 1000, label: '1,000 ดอลลาร์' }, { value: 10000, label: '10,000 ดอลลาร์' }], onChange: function (v) { st.amt = v; pre.clear(); upd(false); } });
  api.controls([sB.el, sA.el, cA.el]);
  api.note('สูตรในบทเรียน: รายรับเป็นบาท = ราคาเป็นดอลลาร์ × อัตราแลกเปลี่ยน (บาทต่อดอลลาร์) ส่วนห้องพักตั้งราคาเป็นบาทไว้เท่ากับ 100 ดอลลาร์ตามอัตราเดิม ราคาที่ต่างชาติจ่ายเป็นดอลลาร์ = ราคาเป็นบาท ÷ อัตราใหม่ ปุ่มวิกฤต 2540 ใช้ 25 บาท (ค่าเงินที่เกือบคงที่ก่อนลอยตัว 2 ก.ค. 2540) และ 56 บาท (อ่อนค่าที่สุด ม.ค. 2541)');
  var first = pre.querySelector('.sim-chip');
  if (first) first.setAttribute('aria-pressed', 'true');
  upd(false);
});
