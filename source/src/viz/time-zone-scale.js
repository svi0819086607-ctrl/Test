/* Two geography tools (topic wd-geo). 1) Local time from longitude (15 deg = 1 h, 1 deg = 4 min) vs the standard time
   of the legal zone. 2) Map scale: map cm x denominator = real cm, 100,000 cm = 1 km. */
M6SIM.register('time-zone-scale', function (root, api) {
  var S = api.s, h = api.h, F = api.fmt;
  // id, name, longitude (E+, W-, rounded to 0.1 deg), standard UTC offset (no daylight saving), has daylight saving, short label
  var P = [['p105', 'ลองจิจูด 105°E', 105, 7, 0, '105°E'], ['p60w', 'ลองจิจูด 60°W', -60, -4, 0, '60°W'],
    ['bkk', 'กรุงเทพฯ', 100.5, 7], ['ldn', 'ลอนดอน', -0.1, 0, 1], ['tyo', 'โตเกียว', 139.7, 9], ['pek', 'ปักกิ่ง', 116.4, 8],
    ['del', 'นิวเดลี', 77.2, 5.5], ['cai', 'ไคโร', 31.2, 2, 1], ['syd', 'ซิดนีย์', 151.2, 10, 1], ['nyc', 'นิวยอร์ก', -74, -5, 1]];
  var DAYS = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร'], SC = [25000, 50000, 250000, 1000000], B6 = 'font-weight:600';
  var st = { tool: 'time', a: 'p105', b: 'p60w', t: 600, den: 50000, mode: 'fwd', v: 4 };
  function get(id) { return P.filter(function (p) { return p[0] === id; })[0]; }
  function nf(v) { return (Math.round(v * 10000) / 10000).toLocaleString('en-US', { maximumFractionDigits: 4 }); }   // exact: 0.125 km, 0.0125 cm
  function lonT(l) { return nf(Math.abs(l)) + '°' + (l > 0 ? 'E' : 'W'); }
  function utc(z) { var a = Math.abs(z); return 'UTC' + (z < 0 ? '−' : '+') + Math.floor(a) + (a % 1 ? ':30' : ''); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function clk(t) { var m = (t % 1440 + 1440) % 1440, hm = p2(Math.floor(m / 60)) + '.' + p2(m % 60) + ' น.'; return { m: m, hm: hm, s: hm + ' ' + DAYS[Math.floor(t / 1440) + 1] }; }
  function dur(m) { m = Math.abs(m); var H = Math.floor(m / 60), M = m % 60; return (H ? H + ' ชม.' : '') + (H && M ? ' ' : '') + (M ? M + ' นาที' : '') || '0 ชม.'; }
  function rel(m) { return m < 0 ? 'ช้ากว่า ' + dur(m) : (m > 0 ? 'เร็วกว่า ' + dur(m) : 'เท่ากัน'); }
  function el(sv, tag, at, txt) { var n = S(tag, at); if (txt != null) n.textContent = txt; sv.appendChild(n); return n; }
  function tx(sv, x, y, cls, txt, sty) { return el(sv, 'text', { x: x, y: y, class: cls, style: sty }, txt); }
  function ln(sv, x1, y1, x2, y2, w) { return el(sv, 'line', { class: 'ink', x1: x1, y1: y1, x2: x2, y2: y2, style: 'stroke-width:' + w }); }

  /* ---------- tool 1: longitude and time ---------- */
  var v1 = api.svg(360, 262, 'เส้นลองจิจูดแสดงตำแหน่ง A และ B กับนาฬิกาของทั้งสองที่');
  function XL(l) { return 20 + (l + 180) / 360 * 320; }
  tx(v1, 8, 14, 'sm', 'ลองจิจูด 15° = เวลา 1 ชั่วโมง');
  tx(v1, 352, 14, 'sm end', 'ทางตะวันออกเวลาเร็วกว่า →');
  ln(v1, 20, 62, 340, 62, 1.6);
  for (var l = -180; l <= 180; l += 15) { var bg = l % 90 === 0; ln(v1, XL(l), bg ? 56 : 59, XL(l), bg ? 68 : 65, bg ? 1.4 : 0.8); }
  [[-180, '180°W', 'sm'], [-90, '90°W', 'sm mid'], [0, '0° (กรีนิช)', 'sm mid'], [90, '90°E', 'sm mid'], [180, '180°E', 'sm end']].forEach(function (q) { tx(v1, XL(q[0]), 81, q[2], q[1]); });
  var span = el(v1, 'line', { class: 'acc', y1: 52, y2: 52 }), tip = el(v1, 'path', { style: 'fill:var(--c)' });
  var dA = el(v1, 'circle', { r: 5, cy: 62, style: 'fill:var(--c)' }), dB = el(v1, 'circle', { r: 5, cy: 62, class: 'fill-panel' });
  var tA = tx(v1, 0, 31, 'mid acc-t halo'), tB = tx(v1, 0, 45, 'mid halo', null, B6), calc = tx(v1, 180, 99, 'mid', null, B6 + ';font-size:12px');
  function clock(cx, c) {
    var g = { cx: cx }, k, a, r;
    el(v1, 'circle', { cx: cx, cy: 146, r: 36, class: 'fill-panel' });
    for (k = 0; k < 12; k++) { a = k * Math.PI / 6; r = k % 3 ? 31 : 28; ln(v1, cx + Math.sin(a) * r, 146 - Math.cos(a) * r, cx + Math.sin(a) * 34, 146 - Math.cos(a) * 34, k % 3 ? 1 : 2); }
    g.gh = el(v1, 'line', { class: 'dim', x1: cx, y1: 146, style: 'stroke-width:3' });
    g.gm = el(v1, 'line', { class: 'dim', x1: cx, y1: 146, style: 'stroke-width:2' });
    g.hh = el(v1, 'line', { x1: cx, y1: 146, style: 'stroke-linecap:round;stroke-width:3.5;stroke:' + c });
    g.mm = el(v1, 'line', { x1: cx, y1: 146, style: 'stroke-linecap:round;stroke-width:2;stroke:' + c });
    el(v1, 'circle', { cx: cx, cy: 146, r: 3, class: 'fill-ink' });
    g.n = tx(v1, cx, 200, 'mid', null, B6); g.t = tx(v1, cx, 216, 'mid acc-t'); g.z = tx(v1, cx, 231, 'sm mid');
    return g;
  }
  function hand(n, g, deg, len) { var a = deg * Math.PI / 180; n.setAttribute('x2', (g.cx + Math.sin(a) * len).toFixed(1)); n.setAttribute('y2', (146 - Math.cos(a) * len).toFixed(1)); }
  function hands(g, m, ghost) {
    hand(g.hh, g, m / 2 % 360, 18); hand(g.mm, g, m % 60 * 6, 28);
    g.gh.style.display = g.gm.style.display = ghost == null ? 'none' : '';
    if (ghost != null) { hand(g.gh, g, ghost / 2 % 360, 18); hand(g.gm, g, ghost % 60 * 6, 28); }
  }
  var cA = clock(70, 'var(--c)'), cB = clock(290, 'var(--ink)');
  var mid = [124, 139, 162, 177].map(function (y, i) { return tx(v1, 180, y, i % 2 ? 'mid' : 'sm mid', i % 2 ? null : (i ? 'B ตามเขตเวลา' : 'B ตามลองจิจูด'), i % 2 ? B6 + ';font-size:12px' : null); });
  tx(v1, 180, 254, 'sm mid', 'เข็มทึบ = เวลามาตรฐาน · เข็มประ = เวลาท้องถิ่นตามลองจิจูด');

  function drawTime() {
    // st.t = clock (standard) time at A. Local (sun) time at a place = UTC + 4 min x its longitude, so it can differ from
    // the clock of its own zone (Bangkok 100.5E on UTC+7 = 105E: local time is 18 min behind the clock).
    var A = get(st.a), B = get(st.b), dl = Math.round((B[2] - A[2]) * 10) / 10, ad = Math.abs(dl);
    var lm = Math.round(dl * 4), zm = Math.round((B[3] - A[3]) * 60), la = Math.round(st.t - A[3] * 60 + A[2] * 4);
    var c0 = clk(st.t), ca = clk(la), cl = clk(la + lm), cs = clk(st.t + zm), offA = la !== st.t, offB = la + lm !== st.t + zm;
    var xa = XL(A[2]), xb = XL(B[2]), dir = xb > xa ? 1 : -1, same = A === B;
    dA.setAttribute('cx', xa); dB.setAttribute('cx', xb);
    span.style.display = tip.style.display = Math.abs(xb - xa) > 12 ? '' : 'none';
    span.setAttribute('x1', xa); span.setAttribute('x2', xb - dir * 6);
    tip.setAttribute('d', 'M' + xb + ' 52 l' + (-dir * 8) + ' -4.5 v9 z');
    tA.textContent = 'A ' + (A[5] || A[1]); tB.textContent = 'B ' + (B[5] || B[1]);
    tA.setAttribute('x', api.clamp(xa, 40, 320)); tB.setAttribute('x', api.clamp(xb, 40, 320));
    var a1 = Math.abs(A[2]), b1 = Math.abs(B[2]);                  // opposite sides of Greenwich: add; same side: subtract
    calc.textContent = same ? 'ที่เดียวกัน เวลาเท่ากัน' : (A[2] * B[2] < 0 ? nf(a1) + '° + ' + nf(b1) : nf(Math.max(a1, b1)) + '° − ' + nf(Math.min(a1, b1))) + '° = ' + nf(ad) + '° → ' + nf(ad) + ' ÷ 15 ' + (Math.abs(dl * 4 - lm) < 1e-6 ? '=' : '≈') + ' ' + dur(lm);
    mid[1].textContent = rel(lm); mid[3].textContent = rel(zm);
    hands(cA, c0.m, offA ? ca.m : null); hands(cB, cs.m, offB ? cl.m : null);
    cA.n.textContent = 'A: ' + A[1]; cA.t.textContent = c0.s; cA.z.textContent = utc(A[3]) + ' · ' + lonT(A[2]);
    cB.n.textContent = 'B: ' + B[1]; cB.t.textContent = cs.s; cB.z.textContent = utc(B[3]) + ' · ' + lonT(B[2]);
    roT.set('a', ca.s); roT.set('l', cl.s); roT.set('z', cs.s);
    api.status(same ? 'เลือกที่เดียวกัน เวลาจึงเท่ากัน' : (offA ? 'ถ้านาฬิกาที่' + A[1] + ' บอก ' + c0.s + ' (เวลาท้องถิ่นตามลองจิจูดที่นั่นคือ ' + (Math.floor(la / 1440) === Math.floor(st.t / 1440) ? ca.hm : ca.s) + ')' : 'ถ้าที่' + A[1] + ' เป็นเวลา ' + c0.s) +
      ' ' + B[1] + ' อยู่ทาง' + (dl < 0 ? 'ตะวันตก ' : 'ตะวันออก ') + nf(ad) + '° เวลาท้องถิ่นจึง' + rel(lm) + ' เป็น ' + cl.s +
      (offB ? ' ส่วนนาฬิกาที่นั่นใช้เวลามาตรฐาน ' + utc(B[3]) + ' จึงบอก ' + cs.s : ' ตรงกับเวลามาตรฐาน') + (A[4] || B[4] ? ' (ไม่คิดเวลาออมแสง)' : ''));
  }

  /* ---------- tool 2: map scale (bars drawn at 12 px per map cm, not to real size) ---------- */
  var v2 = api.svg(360, 280, 'แถบเทียบความยาวบนแผนที่ของระยะจริงเดียวกันในแต่ละมาตราส่วน และขั้นตอนการคำนวณ');
  var sHead = tx(v2, 8, 16, 'acc-t');
  tx(v2, 8, 32, 'sm', 'แถบข้างล่างคือความยาวบนแผนที่ (วาดย่อ ไม่ใช่ขนาดจริง)');
  ln(v2, 22, 54, 334, 54, 1.6);
  for (var c = 0; c <= 26; c++) ln(v2, 22 + c * 12, 54, 22 + c * 12, c % 5 ? 57 : 60, c % 5 ? 0.8 : 1.4);
  [0, 5, 10, 15, 20, 25].forEach(function (c) { tx(v2, 22 + c * 12, 49, 'sm mid', c === 25 ? '25 ซม.' : String(c)); });
  var bars = SC.map(function (d, i) { var y = 66 + i * 30; return { r: el(v2, 'rect', { x: 22, y: y, height: 9, rx: 2 }), m: tx(v2, 338, y + 9, 'sm', '»'), t: tx(v2, 22, y + 22) }; });
  var steps = [202, 219, 236].map(function (y) { return tx(v2, 8, y, null, null, 'font-size:12.5px'); });
  tx(v2, 8, 258, 'sm', 'ตัวหารน้อย = มาตราส่วนใหญ่ วาดได้ยาว เห็นรายละเอียดมาก');
  tx(v2, 8, 273, 'sm', 'แต่กระดาษขนาดเท่ากันครอบคลุมพื้นที่แคบกว่า');
  function drawScale() {
    var fwd = st.mode === 'fwd', den = st.den, km = fwd ? st.v * den / 100000 : st.v, cm = km * 100000, map = cm / den, D = F(den), C = F(cm);
    sHead.textContent = 'ระยะจริง ' + nf(km) + ' กม. บนแผนที่แต่ละมาตราส่วนยาวเท่าไร';
    SC.forEach(function (d, i) {
      var len = cm / d, on = d === den, b = bars[i];
      b.r.setAttribute('width', (Math.max(0.15, Math.min(len, 26)) * 12).toFixed(1));
      b.r.setAttribute('style', on ? 'fill:var(--c)' : 'fill:var(--ink-3);fill-opacity:.55');
      b.m.style.display = len > 26 ? '' : 'none';
      b.t.textContent = '1 : ' + F(d) + ' → ' + nf(len) + ' ซม.' + [' (ใหญ่สุดในที่นี้)', '', '', ' (เล็กสุดในที่นี้)'][i];
      b.t.setAttribute('class', on ? 'acc-t' : 'sm');
    });
    var s = fwd ? ['1. 1 ซม. บนแผนที่ แทน ' + D + ' ซม. บนพื้นจริง', '2. ' + nf(map) + ' ซม. → ' + nf(map) + ' × ' + D + ' = ' + C + ' ซม.', '3. 100,000 ซม. = 1 กม. ดังนั้น ' + C + ' ซม. = ' + nf(km) + ' กม.']
      : ['1. ' + nf(km) + ' กม. = ' + nf(km) + ' × 100,000 = ' + C + ' ซม.', '2. 1 ซม. บนแผนที่ แทน ' + D + ' ซม. บนพื้นจริง', '3. ' + C + ' ÷ ' + D + ' = ' + nf(map) + ' ซม. บนแผนที่'];
    steps.forEach(function (t, i) { t.textContent = s[i]; });
    roS.set('m', nf(map) + ' ซม.'); roS.set('r', nf(km) + ' กม.'); roS.set('u', nf(den / 100000) + ' กม.');
    api.status(fwd ? 'แผนที่ 1 : ' + D + ' วัดได้ ' + nf(map) + ' ซม. ระยะจริงคือ ' + nf(map) + ' × ' + D + ' = ' + C + ' ซม. = ' + nf(km) + ' กม.'
      : 'ระยะจริง ' + nf(km) + ' กม. = ' + C + ' ซม. บนแผนที่ 1 : ' + D + ' จะยาว ' + C + ' ÷ ' + D + ' = ' + nf(map) + ' ซม.');
  }

  /* ---------- layout, controls, presets ---------- */
  var tool = api.choices({ label: 'เลือกเครื่องมือ', value: st.tool, items: [{ value: 'time', label: 'เวลากับลองจิจูด' }, { value: 'scale', label: 'มาตราส่วนแผนที่' }], onChange: function (v) { st.tool = v; pre.clear(); show(); } });
  api.stage(h('div', { style: 'max-width:540px;margin:0 auto' }, h('div', { style: 'padding:.2rem .3rem .5rem' }, tool.el), v1, v2));
  var pre = api.presets([
    { label: 'เวลา: 105°E 10.00 น. → 60°W', tool: 'time', a: 'p105', b: 'p60w', t: 600 },
    { label: 'เวลา: กรุงเทพฯ → ลอนดอน', tool: 'time', a: 'bkk', b: 'ldn', t: 600 },
    { label: 'มาตราส่วน 1 : 50,000 วัดได้ 4 ซม.', tool: 'scale', den: 50000, mode: 'fwd', v: 4 },
    { label: 'ระยะจริง 2 กม. บน 1 : 1,000,000', tool: 'scale', den: 1000000, mode: 'rev', v: 2 }
  ], function (p) {
    st.tool = p.tool; tool.set(p.tool, true);
    if (p.a) { st.a = selA.value = p.a; st.b = selB.value = p.b; st.t = p.t; sT.set(p.t, true); }
    else { st.den = p.den; cDen.set(p.den, true); cMode.set(p.mode, true); setMode(p.mode, p.v); }
    show();
  });
  api.add(pre);
  function pick(k, label) {
    var s = h('select', { id: 'tzs-' + k, style: 'min-height:40px;width:100%;font:inherit;font-size:.9rem;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:0 .4rem' });
    P.forEach(function (p) { s.appendChild(h('option', { value: p[0] }, p[1] + (p[5] ? ' (โจทย์ในบทเรียน)' : ' · ' + lonT(p[2])) + ' · ' + utc(p[3]))); });
    s.value = st[k];
    s.addEventListener('change', function () { st[k] = s.value; pre.clear(); drawTime(); });
    pick[k] = h('div', { class: 'sim-field' }, h('label', { for: 'tzs-' + k }, h('span', { class: 'sim-lab' }, label)), s);
    return s;
  }
  var selA = pick('a', 'สถานที่ A (รู้เวลา)'), selB = pick('b', 'สถานที่ B (หาเวลา)');
  var sT = api.slider({ label: 'เวลาบนนาฬิกาที่ A (วันจันทร์)', min: 0, max: 1425, step: 15, value: st.t, format: function (v) { return clk(v).hm; }, onInput: function (v) { st.t = v; pre.clear(); drawTime(); } });
  var ctl1 = api.controls([pick.a, pick.b, sT.el]);
  var cDen = api.choices({ label: 'มาตราส่วน', value: st.den, items: SC.map(function (d) { return { value: d, label: '1 : ' + F(d) }; }), onChange: function (v) { st.den = v; pre.clear(); drawScale(); } });
  var cMode = api.choices({ label: 'โจทย์แบบไหน', value: st.mode, items: [{ value: 'fwd', label: 'วัดบนแผนที่ → หาระยะจริง' }, { value: 'rev', label: 'รู้ระยะจริง → หาระยะบนแผนที่' }], onChange: function (v) { pre.clear(); setMode(v); drawScale(); } });
  var sV = api.slider({ label: 'ระยะบนแผนที่ (วัดได้)', min: 0.5, max: 20, step: 0.5, value: st.v, format: function (v) { return nf(v) + (st.mode === 'fwd' ? ' ซม.' : ' กม.'); }, onInput: function (v) { st.v = v; pre.clear(); drawScale(); } });
  function setMode(m, v) {                                    // keep the same real distance when the direction changes
    var km = st.mode === 'fwd' ? st.v * st.den / 100000 : st.v, fwd = m === 'fwd', lab = fwd ? 'ระยะบนแผนที่ (วัดได้)' : 'ระยะจริง (รู้แล้ว)';
    st.mode = m; sV.input.max = fwd ? 20 : 50;
    st.v = v != null ? v : api.clamp(Math.round((fwd ? km * 100000 / st.den : km) * 2) / 2, 0.5, fwd ? 20 : 50);
    sV.el.querySelector('.sim-lab').textContent = lab; sV.input.setAttribute('aria-label', lab);
    sV.set(st.v, true);
  }
  var ctl2 = api.controls([cDen.el, cMode.el, sV.el]);
  var roT = api.readouts([{ id: 'a', label: 'A: เวลาท้องถิ่นตามลองจิจูด' }, { id: 'l', label: 'B: เวลาท้องถิ่นตามลองจิจูด' }, { id: 'z', label: 'B: เวลามาตรฐาน (นาฬิกาจริง)' }]);
  var roS = api.readouts([{ id: 'm', label: 'ระยะบนแผนที่' }, { id: 'r', label: 'ระยะจริง' }, { id: 'u', label: '1 ซม. บนแผนที่แทน' }]);
  var note = api.note('');
  function show() {
    var t = st.tool === 'time';
    v1.style.display = ctl1.style.display = roT.el.style.display = t ? '' : 'none';
    v2.style.display = ctl2.style.display = roS.el.style.display = t ? 'none' : '';
    note.textContent = t ? 'เวลาที่ตั้งคือเวลาบนนาฬิกาที่ A เวลาท้องถิ่นคิดจากลองจิจูดจริงของแต่ละที่ (15° = 1 ชม. หรือ 1° = 4 นาที) ส่วนเวลามาตรฐานคือเวลาตามเขตเวลาที่ประเทศใช้ เช่น ไทยยึด 105°E (UTC+7) ทั้งประเทศ กรุงเทพฯ อยู่ที่ 100.5°E เวลาท้องถิ่นจึงช้ากว่านาฬิกา 18 นาที ลองจิจูดของเมืองปัดเป็นทศนิยม 1 ตำแหน่ง และไม่คิดเวลาออมแสง (daylight saving time) ซึ่งช่วงฤดูร้อนของแต่ละที่ ลอนดอนเป็น UTC+1 ไคโร UTC+3 นิวยอร์ก UTC−4 ซิดนีย์ UTC+11'
      : 'มาตราส่วน = ระยะบนแผนที่ : ระยะจริง ในหน่วยเดียวกัน และ 100,000 ซม. = 1 กม. แผนที่ภูมิประเทศของไทยที่ใช้แพร่หลายคือ 1 : 50,000';
    if (t) drawTime(); else drawScale();
  }
  pre.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
  show();
});
