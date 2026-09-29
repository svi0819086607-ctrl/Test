/* Greenhouse effect with a one-layer energy-balance model (topic wd-env).
   Surface temperature Ts = 255 K x (1 - e/2)^(-1/4); e = fraction of the surface infrared absorbed by the gas layer.
   255 K (-18 C) is the no-greenhouse value for sunlight 1361 W/m2 and albedo 0.30; e = 0.77 gives about 288 K (15 C). */
M6SIM.register('greenhouse-effect', function (root, api) {
  var W = 360, H = 268, S = api.s, T0 = 255, SIG = 5.670374e-8;
  var LY0 = 74, LY1 = 110, GY = 212, RX = 284, TX = 320, TT = 36, TB = 200;
  var st = { e: 0.77 }, SUN = '#B7791F';
  var svg = api.svg(W, H, 'แผนภาพปรากฏการณ์เรือนกระจก แสงอาทิตย์ผ่านลงมาถึงพื้นโลก พื้นโลกแผ่อินฟราเรดขึ้นไป ชั้นก๊าซเรือนกระจกดูดกลืนแล้วแผ่ออกทั้งขึ้นและลง พร้อมเทอร์มอมิเตอร์บอกอุณหภูมิผิวโลก');
  function Ts(e) { return T0 * Math.pow(1 - e / 2, -0.25); }
  function add(tag, at, txt) { var n = S(tag, at); if (txt != null) n.textContent = txt; svg.appendChild(n); return n; }
  function deg(c) { return (c < 0 ? '−' : '') + Math.abs(c); }

  // gas layer, ground, sun and labels
  var layer = add('rect', { x: 0, y: LY0, width: RX, height: LY1 - LY0, rx: 4 });
  add('rect', { x: 0, y: GY, width: RX, height: 24, rx: 4, style: 'fill:var(--line);stroke:none' });
  add('text', { x: 40, y: GY + 16, class: 'sm' }, 'พื้นโลก');
  var sun = add('circle', { cx: 26, cy: 17, r: 10 });
  add('text', { x: 42, y: 15, style: 'font-size:12px;font-weight:600' }, 'แสงอาทิตย์');
  add('text', { x: 42, y: 28, class: 'sm' }, 'คลื่นสั้น');
  add('text', { x: RX - 4, y: 15, class: 'sm end' }, 'อวกาศ');
  add('text', { x: 40, y: LY0 + 15, class: 'sm' }, 'ก๊าซเรือนกระจก');
  var absT = add('text', { x: 40, y: LY0 + 29, class: 'acc-t', style: 'font-size:12px' });
  // energy flows: a translucent band (width = energy) with a thin wave moving inside (short wave = sunlight, long wave = infrared)
  function wave(x, y0, y1, lam, amp) {
    var d = 'M' + x + ' ' + y0, n = Math.abs(y1 - y0), s = y1 > y0 ? 1 : -1;
    for (var k = 2; k <= n; k += 2) d += ' L' + (x + amp * Math.sin(2 * Math.PI * k / lam)).toFixed(1) + ' ' + (y0 + s * k);
    return d;
  }
  function flow(x, y0, y1, lam, amp, labs) {
    var dir = y1 > y0 ? 1 : -1, e = y1 - dir * 9;
    return {
      x: x, e: e, y1: y1, dir: dir,
      band: add('line', { x1: x, x2: x, y1: y0, y2: e, style: 'stroke-opacity:.22' }),
      p: add('path', { d: wave(x, y0, e, lam, amp), style: 'fill:none;stroke-width:2;stroke-linecap:round;stroke-dasharray:10 6' }),
      hd: add('path', {}),
      labs: labs.map(function (q) { return add('text', { x: x + 13, y: q[0], class: 'sm' }, q[1]); })
    };
  }
  var F = [flow(26, 32, GY - 1, 7, 2.5, []),                                   // sunlight in (short wave)
    flow(132, GY - 1, LY1 + 1, 18, 3.5, [[178, 'อินฟราเรด'], [191, 'จากพื้นโลก']]), // infrared from the surface
    flow(132, LY0 - 1, 20, 18, 3.5, [[50, 'ผ่านออกไป']]),                       // part that passes through to space
    flow(206, LY0 - 1, 20, 18, 3.5, [[50, 'แผ่ขึ้น']]),                          // gas layer emits upward
    flow(206, LY1 + 1, GY - 1, 18, 3.5, [[164, 'แผ่คืนลงมา']])];                 // gas layer emits back down

  // thermometer (-20 C to 35 C)
  function TY(c) { return TB - (c + 20) / 55 * (TB - TT); }
  add('rect', { x: TX - 6, y: TT - 6, width: 12, height: TB - TT + 12, rx: 6, class: 'fill-panel' });
  add('circle', { cx: TX, cy: 214, r: 11, class: 'fill-panel' });
  var merc = add('rect', { x: TX - 3, width: 6, style: 'fill:var(--bad)' });
  add('circle', { cx: TX, cy: 214, r: 8, style: 'fill:var(--bad)' });
  [-18, 0, 15, 30].forEach(function (c) {
    add('line', { class: 'ink', x1: TX - 11, x2: TX - 6, y1: TY(c), y2: TY(c), style: 'stroke-width:1' });
    add('text', { x: TX - 13, y: TY(c) + 4, class: 'sm end' }, deg(c) + '°');
  });
  var tRead = add('text', { x: TX, y: 246, class: 'mid', style: 'font-weight:700;font-size:13px' });
  var kRead = add('text', { x: TX, y: 260, class: 'sm mid' });
  var tag = add('text', { x: 8, y: 256, style: 'font-weight:600;font-size:12px' });

  function paintColors() {
    sun.setAttribute('style', 'fill:' + SUN);
    F.forEach(function (f, i) { var c = i ? 'var(--bad)' : SUN; f.p.style.stroke = f.band.style.stroke = c; f.hd.setAttribute('style', 'fill:' + c); });
  }
  function isDark(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(hex).trim()); if (!m) return false;
    var n = parseInt(m[1], 16); return 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) < 128;
  }
  function theme() { SUN = isDark(api.palette().panel) ? '#FBBF24' : '#B7791F'; paintColors(); }

  function update(quiet) {
    var e = st.e, T = Ts(e), Fs = SIG * Math.pow(T, 4), c = Math.round(T - 273.15), pct = Math.round(e * 100);
    var f = [SIG * Math.pow(T0, 4), Fs, (1 - e) * Fs, e * Fs / 2, e * Fs / 2];      // W/m2 in the model
    for (var i = 0; i < 5; i++) {
      var q = F[i], on = f[i] > 2, w = 3 + f[i] / 480 * 14, hw = w / 2 + 3;
      q.band.style.display = q.p.style.display = q.hd.style.display = on ? '' : 'none';
      q.labs.forEach(function (t) { t.style.display = on ? '' : 'none'; });
      q.band.style.strokeWidth = w.toFixed(2) + 'px';
      q.hd.setAttribute('d', 'M' + (q.x - hw).toFixed(1) + ' ' + q.e + ' L' + q.x + ' ' + q.y1 + ' L' + (q.x + hw).toFixed(1) + ' ' + q.e + ' Z');
    }
    layer.setAttribute('style', 'fill:var(--c);fill-opacity:' + (0.05 + 0.3 * e).toFixed(3) + ';stroke:none');
    absT.textContent = 'ดูดกลืน ' + pct + '%';
    var yT = TY(T - 273.15);
    merc.setAttribute('y', yT.toFixed(1)); merc.setAttribute('height', (214 - yT).toFixed(1));
    tRead.textContent = deg(c) + '°C'; kRead.textContent = (c + 273) + ' K';             // K and "+°C" follow the shown °C
    var zone = e < 0.005 ? 0 : (c < 15 ? 1 : (c === 15 ? 2 : 3));                       // "present" only at the topic's 15°C
    tag.textContent = ['ไม่มีก๊าซเรือนกระจก: หนาวจัด', 'ก๊าซน้อย: หนาวกว่าปัจจุบัน', 'ปัจจุบัน: อุ่นพอเหมาะต่อชีวิต', 'ก๊าซเพิ่มมากเกินไป: โลกร้อน'][zone];
    tag.style.fill = zone === 2 ? 'var(--ok)' : (zone === 1 ? 'var(--ink-2)' : 'var(--bad)');
    if (quiet) return;
    ro.set('t', deg(c) + '°C (' + (c + 273) + ' K)');
    ro.set('g', (c > -18 ? '+' : '') + (c + 18) + '°C');
    ro.set('a', pct + '%');
    api.status([
      'ไม่มีก๊าซเรือนกระจก: อินฟราเรดจากพื้นโลกหนีออกสู่อวกาศหมด ผิวโลกเฉลี่ยราว −18°C หนาวจนน้ำกลายเป็นน้ำแข็ง แสดงว่าปรากฏการณ์เรือนกระจกจำเป็นต่อชีวิต',
      'ก๊าซน้อยกว่าปัจจุบัน: ดูดกลืนอินฟราเรดไว้ ' + pct + '% แผ่คืนลงมาน้อย ผิวโลกเฉลี่ยราว ' + deg(c) + '°C ยังหนาวกว่าปัจจุบัน',
      'ใกล้ปัจจุบัน: ก๊าซดูดกลืนอินฟราเรด ' + pct + '% แล้วแผ่คืนลงมาบางส่วน ผิวโลกเฉลี่ยราว ' + deg(c) + '°C นี่คือปรากฏการณ์เรือนกระจกตามธรรมชาติ',
      'ก๊าซเพิ่มมากเกินไป: ดูดกลืน ' + pct + '% และแผ่คืนลงมามากขึ้น ผิวโลกต้องอุ่นขึ้นเป็นราว ' + deg(c) + '°C จึงสมดุลใหม่ ส่วนที่ร้อนขึ้นจากก๊าซที่มนุษย์เพิ่มคือภาวะโลกร้อน (global warming)'][zone]);
  }

  svg.style.maxWidth = '540px';                        // keep text a sensible size on wide screens
  api.stage(svg);
  var tw = null;
  var pre = api.presets([
    { label: 'ไม่มีก๊าซเรือนกระจก (−18°C)', e: 0 },
    { label: 'ปัจจุบัน (ประมาณ 15°C)', e: 0.77 },
    { label: 'ก๊าซเพิ่มขึ้น', e: 0.82 }
  ], function (p) {
    if (tw) tw.cancel();
    var from = st.e;
    sE.set(p.e, true);
    tw = api.tween(from, p.e, 700, function (v) { st.e = v; update(true); }, function () { st.e = p.e; update(false); });
  });
  api.add(pre);
  var sE = api.slider({ label: 'ปริมาณก๊าซเรือนกระจก', min: 0, max: 1, step: 0.01, value: st.e, format: function (v) { return 'ดูดกลืน ' + Math.round(v * 100) + '%'; }, hint: 'ค่า ε ในแบบจำลอง = สัดส่วนอินฟราเรดจากพื้นโลกที่ชั้นก๊าซดูดกลืนไว้', onInput: function (v) { if (tw) tw.cancel(); st.e = v; pre.clear(); update(false); } });
  var playing = !api.reduced, off = 0;
  var loop = api.loop(function (dt) { off = (off - 26 * dt) % 16; for (var i = 0; i < 5; i++) F[i].p.setAttribute('stroke-dashoffset', off.toFixed(2)); });
  var btn = api.button(playing ? 'หยุดภาพเคลื่อนไหว' : 'เล่นภาพเคลื่อนไหว', function () {
    playing = !playing;
    if (playing) loop.start(); else loop.stop();
    btn.textContent = playing ? 'หยุดภาพเคลื่อนไหว' : 'เล่นภาพเคลื่อนไหว';
  });
  api.controls([sE.el, api.row([btn])]);
  var ro = api.readouts([{ id: 't', label: 'อุณหภูมิผิวโลกเฉลี่ย (แบบจำลอง)' }, { id: 'g', label: 'อุ่นกว่าตอนไม่มีก๊าซ' }, { id: 'a', label: 'อินฟราเรดที่ก๊าซดูดกลืน' }]);
  api.note('แบบจำลองชั้นเดียวอย่างง่าย: แสงอาทิตย์ 1,361 W/m² เฉลี่ยทั่วผิวโลกเหลือ 1/4 (ราว 340 W/m²) และสะท้อนกลับ 30% ถ้าไม่มีก๊าซดูดกลืนอินฟราเรด ผิวโลกเฉลี่ยราว 255 K (−18°C) ชั้นก๊าซดูดกลืนอินฟราเรดไว้สัดส่วน ε แล้วแผ่ออกทั้งขึ้นและลงอย่างละครึ่ง ได้ T = 255 K × (1 − ε/2) ยกกำลัง −1/4 เมื่อ ε ≈ 0.77 ได้ราว 288 K (15°C) โลกจริงยังมีเมฆและการพาความร้อน ตัวเลขจึงใช้ดูทิศทาง ไม่ใช่การพยากรณ์');
  api.onTheme(theme);
  theme();
  pre.querySelectorAll('.sim-chip')[1].setAttribute('aria-pressed', 'true');
  update(false);
  if (playing) loop.start();
});
