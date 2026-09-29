/* Four river-valley civilisations: schematic map + time slider (topic wd-civ).
   Outline/rivers: Natural Earth 1:110m land, 1:50m rivers (public domain), plate carree
   (standard parallel 30N, 14-122E, 8-46N), simplified. Dates are the topic's. */
M6SIM.register('civ-map', function (root, api) {
  var h = api.h, W = 360, MH = 146, H = 268, Y0 = 3600, Y1 = 500, BC = ' ปีก่อน ค.ศ.';
  var LAND = 'M219 146l1-7l5 7zM348 141l-4 4l8-12l0 3zM358 106l2 1l-2 12l2 5l-3 1l-2-1l2-3l-3-2l-1-5l1 1l2-9zM321 105l-3 2l-2-1l-1-3l8-3zM357 89l-1 3l-2-6l4-6l2 1zM32 40l9 1l-5 2l-4-2zM5 30l-1 6l-4-2l0-3zM360 0l0 26l-3 1l3-5l-1-3l-14 9l7 6l4-3l4 2l0 2l-9 8l3 2l6 10l0 3l-2 1l2 3l-1 6l-2 1l-8 14l-9 6l-17 6l-2 4l-1 0l0-4l-5-2l-9 8l0 3l10 14l2 7l-1 7l-13 12l0-5l-6-3l-3-6l-6-2l1-3l-3 0l-3 14l4 7l-6-1l-1 1l2-13l-6-21l-6 5l-4-2l1-4l-2-10l-5-4l-3-8l-3 0l-1 4l-4-1l-7 2l-1 5l-5 3l-10 11l-6 3l-1 21l-8 9l-3-3l-11-27l-3-21l-7 2l-4-5l0-3l-6-4l-3-6l-17 2l-13-3l-3-5l-6 2l-4-1l-7-4l-5-9l-4-1l-3 2l2 5l6 7l2 8l0-5l2 1l1 7l7-1l8-9l2 9l6 2l4 5l-7 8l0 5l-8 7l-10 3l-1 3l-11 6l-15 6l-3-1l-3-16l-11-17l-2-9l-4-2l-8-15l-1 0l1-5l-4 7l-5-8l11 22l0 3l4 4l2 13l3 3l3 8l14 13l-2 3l6 5l22-6l-4 15l-120 0l0-95l4 2l2 3l11 5l3-3l0-5l5-2l25 7l7-2l3 2l6 0l7-14l1-8l-5-1l-2 3l-5 0l-3-2l-7 2l-7-2l-4-6l2-3l-2-2l3-4l5 0l2-3l6 1l8-4l6 0l10 4l7 0l4-3l0-3l-16-10l4-3l-10 0l2 2l3 0l-1 1l-8 3l-2 0l1-2l-3-1l3-3l-11 0l-2 4l-3 0l-3 9l3 6l-4 0l-4 4l-1-3l-4-1l-4 1l3 3l-2 0l-4-1l4 10l-3-1l1 6l-3 0l-10-15l0-6l-11-6l-6-7l-1 9l15 10l-1 2l-4-3l-2 3l3 1l-1 2l-4 4l1-4l-7-7l0-20zM117 18l4 4l-2 0l-3 6l1 4l6 3l10 0l0-8l-3-1l1-3l-2 0l1-3l6-1l-4-4l-2 1l-1 3l-1-7l-4-1l-3-6l3 1l0-3l6 0l1-3l-15 0l-7 5z';
  var RIV = 'M55 56l3 5l-2 10l4 5l2 0l0 3l1 3l0 6l-5 3l-3 6l0 8l1 2l2 1l6-6l2 5l0 5l-4 2l0 3M115 62l-4-4l-3 0l-5-2l-3-6l-4-2l-1-3l-5 0l-4-5l-6-2l1-2l-1-2l4-4l-3-1l2-2l-1-2l5 0l0-2l5-1M85 29l3 2l5 1l3 4l4 9l1 1l0 3l4 3l4 0l2 6M219 52l-15-12l-2-1l0 2l-4 0l-2 4l-3 2l-3 9l-1 9l-6 5l-2 1l-1 2l1 5l-3 7l2 0l-1-1M350 32l-5 2l-9 9l-6 0l-4-1l-5 2l1-4l-1-5l2-3l-1-2l3-7l-12-3l-4 3l1 4l-4 5l-5 2l1 2l-2 2l-2 0l-2 1l-6-1l-2 2l0 3l7 5l-1 1l-5-3l-2 2l-3-1l-1-2l-1-1l-2-2l-3 1';
  var CIV = [
    { n: 'เมโสโปเตเมีย', en: 'Mesopotamia', r: 'ไทกริส–ยูเฟรทีส', x: 104.7, y: 54.3, l: [112, 57, 'start'], a: 3500,
      d: 'ราว 3500–3000' + BC + ' เมืองของชาวสุเมเรียนและอักษรลิ่ม (ตำราไทยนิยมใช้ราว 3500' + BC + ')',
      it: ['อักษรลิ่ม (cuneiform) บนแผ่นดินเหนียว', 'ซิกกูแรต (ziggurat) และล้อ', 'เลขฐาน 60 (ที่มาของ 60 นาที และ 360 องศา)', 'ประมวลกฎหมายฮัมมูราบี (ราว 1754' + BC + ')'] },
    { n: 'อียิปต์', en: 'Egypt', r: 'ไนล์', x: 57.3, y: 72.4, l: [47, 77, 'end'], a: 3100,
      d: 'ราว 3100' + BC + ' อียิปต์รวมเป็นอาณาจักรเดียว',
      it: ['อักษรภาพไฮโรกลิฟิก (hieroglyph) บนกระดาษปาปิรุส', 'ปฏิทินสุริยคติ 365 วัน', 'พีระมิดและมัมมี่'] },
    { n: 'สินธุ', en: 'Indus', r: 'สินธุ (ปากีสถานและอินเดียตะวันตกเฉียงเหนือ)', x: 180.3, y: 72, l: [190, 77, 'start'], a: 2600, b: 1900,
      d: 'ราว 2600–1900' + BC + ' เมืองในลุ่มแม่น้ำสินธุรุ่งเรือง',
      it: ['เมืองฮารัปปาและโมเฮนโจ-ดาโร วางผังเป็นตาราง มีท่อระบายน้ำ', 'ใช้อิฐขนาดมาตรฐาน', 'อักษรบนตราประทับยังอ่านไม่ออก'] },
    { n: 'จีน (ชาง)', en: 'Shang', r: 'ฮวงโห (Huang He)', x: 332, y: 43.1, l: [331, 64, 'middle'], a: 1600, b: 1046,
      d: 'ราว 1600–1046' + BC + ' ราชวงศ์ชาง (Shang) ในลุ่มแม่น้ำฮวงโห',
      it: ['อักษรบนกระดูกเสี่ยงทาย (oracle bones) ต้นเค้าอักษรจีนปัจจุบัน', 'การหล่อสำริด', 'ผ้าไหม'] }
  ];
  var STOPS = [3500, 3100, 2600, 1900, 1754, 1600, 1046];
  var ON = 'fill:var(--c)', OFF = 'fill:var(--panel);stroke:var(--ink-3);stroke-width:1.3', INK3 = 'stroke:var(--ink-3)';
  var st = { y: Y0, sel: -1, hi: -1 }, touched = false, cardKey = -1, lastB = 0, hold = 0;
  function SX(y) { return 14 + (Y0 - y) * 332 / (Y0 - Y1); }
  function E(tag, at, style, par) { var e = api.s(tag, at); if (style) e.setAttribute('style', style); (par || svg).appendChild(e); return e; }
  function T(x, y, txt, cls, anc) { var e = E('text', { class: cls || 'sm', x: x, y: y, 'text-anchor': anc }); e.textContent = txt; return e; }
  function zOf(c, y) { return y > c.a ? 0 : (c.b && y < c.b ? 2 : 1); }   // 0 not yet, 1 flourishing, 2 after its period

  var svg = api.svg(W, H, 'แผนที่แบบย่อ อารยธรรมลุ่มแม่น้ำ 4 แห่ง พร้อมเส้นเวลา');
  svg.style.maxWidth = '600px';                       // keep text near page size on wide screens
  E('path', { d: LAND, 'fill-rule': 'evenodd' }, 'fill:var(--line-2);stroke:var(--ink-3);stroke-width:.6;stroke-opacity:.6');   // clipped to the map frame
  E('path', { d: RIV }, 'fill:none;stroke:var(--c);stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round');
  E('rect', { x: .5, y: .5, width: W - 1, height: MH - 1, rx: 4 }, 'fill:none;stroke:var(--line)');
  [['ไนล์', 51, 113, 'end'], ['ยูเฟรทีส', 78, 45, 'end'], ['ไทกริส', 104, 40], ['ฮวงโห', 316, 13, 'middle']].forEach(function (r) { T(r[1], r[2], r[0], 'sm acc-t halo', r[3]); });
  var badge = T(7, 138, '', 'halo');
  badge.setAttribute('style', 'font-weight:700');

  var mk = CIV.map(function (c, i) {
    var g = E('g', {}, 'cursor:pointer'), o = { k: -1 };
    o.pulse = E('circle', { cx: c.x, cy: c.y, r: 7 }, 'fill:none;stroke:var(--c);stroke-width:2;opacity:0', g);
    o.ring = E('circle', { cx: c.x, cy: c.y, r: 11 }, 'fill:none;stroke:var(--ink);stroke-width:1.6', g);
    o.dot = E('circle', { cx: c.x, cy: c.y, r: 6.5 }, '', g);
    o.lab = E('text', { class: 'halo', x: c.l[0], y: c.l[1], 'text-anchor': c.l[2] }, '', g);
    E('circle', { cx: c.x, cy: c.y, r: 18, fill: 'transparent' }, '', g);
    g.addEventListener('click', function () { user(); pick(i, -1); });
    return o;
  });

  // time strip: one bar per civilisation
  T(14, 160, 'ปีก่อน ค.ศ. นับถอยหลัง: ไปทางขวา ตัวเลขลดลง');
  var rows = CIV.map(function (c, i) {
    var yb = 178.5 + 20 * i, x0 = SX(c.a), x1 = SX(c.b || Y1), o = { dots: [] };
    T(x0, yb - 5.5, c.n);
    E('line', { x1: x0, x2: x1, y1: yb, y2: yb }, 'stroke:var(--line);stroke-width:5');
    if (c.b) E('line', { x1: x1, x2: SX(Y1), y1: yb, y2: yb }, INK3 + ';stroke-width:1.4;stroke-dasharray:' + (i > 2 ? '4 3' : '1 5'));
    o.bar = E('line', { x1: x0, x2: x0, y1: yb, y2: yb }, 'stroke:var(--c);stroke-width:5');
    [c.a, c.b, i ? 0 : 1754].forEach(function (yr) { if (yr) o.dots.push([yr, E('circle', { cx: SX(yr), cy: yb, r: 3.2 }), -1]); });
    return o;
  });
  T(SX(1754) + 5, 173, 'ฮัมมูราบี');
  var decl = T(SX(1900) + 5, 213, 'เสื่อมลง'), ended = T(SX(1046) + 5, 233, 'ชางสิ้นสุด');
  E('line', { x1: 14, x2: 346, y1: 250, y2: 250 }, INK3);
  for (var yy = 3500; yy >= 500; yy -= 500) { E('line', { x1: SX(yy), x2: SX(yy), y1: 250, y2: 254 }, INK3); T(SX(yy), 265, String(yy), 'sm', 'middle'); }
  var cur = E('line', { y1: 164, y2: 250 }, 'stroke:var(--ink);stroke-width:1.4');
  var knob = E('circle', { cy: 250, r: 6 }, 'fill:var(--ink)');

  var card = h('div', { 'aria-live': 'polite', style: 'border-top:1px dashed var(--line);margin-top:.35rem;padding:.45rem .5rem .2rem;font-size:.88rem;line-height:1.6;min-height:7.5rem' });
  api.stage(svg).appendChild(card);

  function drawCard() {
    var c = CIV[st.sel], z = c ? zOf(c, st.y) : 0, k = (st.sel + 1) * 100 + (st.hi + 1) * 10 + z;   // numeric: runs every frame
    if (k === cardKey) return;
    cardKey = k; card.textContent = '';
    if (!c) { card.appendChild(h('p', { style: 'margin:0;color:var(--ink-2)' }, 'แตะจุดหรือปุ่มชื่ออารยธรรม เพื่อดูแม่น้ำและผลงาน · จำ 4 แบบอักษร: ลิ่ม ภาพ ตราประทับ กระดูก')); return; }
    var note = z === 0 ? ' · ยังไม่เกิดในปีที่เลือก' : z === 2 ? (c.b === 1900 ? ' · หลังจากนั้นเมืองเสื่อมลง' : ' · หลังจากนั้นราชวงศ์ชางสิ้นสุด แต่อารยธรรมจีนยังสืบต่อ') : '';
    card.appendChild(h('p', { style: 'margin:0' }, h('b', null, c.n + ' (' + c.en + ')'), ' · แม่น้ำ' + c.r));
    card.appendChild(h('p', { style: 'margin:0;font-size:.8rem;color:var(--ink-2)' }, c.d + note));
    var ul = card.appendChild(h('ul', { style: 'margin:.15rem 0 0;padding-left:1.2rem' }));
    c.it.forEach(function (t, i) { ul.appendChild(h('li', { style: 'margin:0' }, i === st.hi ? h('mark', null, t) : t)); });
  }

  function draw() {
    var y = st.y, x = SX(y);
    if (Math.round(y) !== lastB) { lastB = Math.round(y); badge.textContent = lastB + BC; }
    cur.setAttribute('x1', x); cur.setAttribute('x2', x); knob.setAttribute('cx', x);
    CIV.forEach(function (c, i) {
      var z = zOf(c, y), m = mk[i], r = rows[i], k = z * 2 + (st.sel === i ? 1 : 0);
      r.bar.setAttribute('x2', z ? Math.min(x, SX(c.b || Y1)) : SX(c.a));
      r.dots.forEach(function (d) { var on = y <= d[0] ? 1 : 0; if (on !== d[2]) { d[2] = on; d[1].setAttribute('style', on ? ON : OFF); } });
      if (k === m.k) return;
      m.k = k;
      var fade = z === 2 && c.b === 1900;                  // Indus cities declined; Chinese civilisation continued after the Shang
      m.dot.setAttribute('style', z === 0 ? OFF + ';stroke-dasharray:2 2' : (fade ? 'fill:var(--ink-3);opacity:.6' : ON) + ';stroke:var(--panel);stroke-width:2');
      m.lab.setAttribute('style', z === 0 ? 'fill:var(--ink-3)' : fade ? 'fill:var(--ink-2)' : 'font-weight:700');
      m.lab.textContent = z === 2 ? (fade ? 'สินธุ (เสื่อมลง)' : 'จีน') : c.n;
      m.ring.style.display = st.sel === i ? '' : 'none';
    });
    decl.style.display = y < 1900 ? '' : 'none';
    ended.style.display = y < 1046 ? '' : 'none';
    drawCard();
  }

  function report() {
    var y = Math.round(st.y), on = [], next = null;
    CIV.forEach(function (c) { var z = zOf(c, y); if (z === 1 || (z === 2 && c.b === 1046)) on.push(z === 2 ? 'จีน' : c.n); else if (!z && !next) next = c; });
    var t = y + BC + ': ' + (on.length ? 'อารยธรรมลุ่มแม่น้ำที่มีอยู่: ' + on.join(' ') + (y < 1900 ? ' ส่วนเมืองในลุ่มสินธุเสื่อมลงแล้ว' : '') + (y < 1046 ? ' (ราชวงศ์ชางสิ้นสุดแล้ว)' : '') : 'ยังไม่ถึงราว 3500' + BC + ' ที่ตำราไทยใช้เป็นจุดเริ่มของอารยธรรมแรก');
    api.status(t + (next ? ' · ถัดไป: ' + next.n + ' ราว ' + next.a + BC : ''));
  }

  function setYear(y, auto) {
    var prev = st.y;
    st.y = y = api.clamp(y, Y1, Y0);
    CIV.forEach(function (c, i) {
      if (prev > c.a && y <= c.a) { var p = mk[i].pulse; api.tween(0, 1, 900, function (k) { p.setAttribute('r', 7 + 16 * k); p.style.opacity = 0.9 * (1 - k); }); }
    });
    sl.set(-Math.round(y), true);
    sl.input.setAttribute('aria-valuetext', Math.round(y) + BC);
    draw();
    if (!auto) report();
  }
  function pick(i, hi) { st.sel = i; st.hi = hi; chooser.set(i, true); draw(); }

  var lp = api.loop(function (dt) {
    if (hold > 0) { hold -= dt; if (hold <= 0 && st.y <= Y1) stopPlay(); return; }
    var y = st.y, ny = y - 280 * dt;
    STOPS.some(function (s) { if (y > s && ny <= s) { ny = s; hold = 0.8; return true; } });
    if (ny <= Y1) { ny = Y1; hold = 0.01; }
    setYear(ny, true);
    if (hold > 0) report();
  });
  function play() { if (st.y <= Y1) setYear(Y0, true); hold = 0; lp.start(); playB.textContent = 'หยุด'; playB.setAttribute('aria-pressed', 'true'); }
  function stopPlay() { lp.stop(); playB.textContent = 'เล่น'; playB.setAttribute('aria-pressed', 'false'); report(); }
  function user() { touched = true; pre.clear(); if (lp.on) stopPlay(); }

  var sl = api.slider({ label: 'ปี (ก่อน ค.ศ.)', min: -Y0, max: -Y1, step: 1, value: -Y0, format: function (v) { return -v + BC; },
    hint: 'ปุ่มลูกศรเลื่อนทีละ 50 ปี', onInput: function (v) { user(); setYear(-v, false); } });
  sl.input.addEventListener('keydown', function (e) {
    var d = { ArrowRight: -50, ArrowUp: -50, ArrowLeft: 50, ArrowDown: 50, PageUp: -500, PageDown: 500 }[e.key];
    if (d) { e.preventDefault(); user(); setYear(st.y + d, false); }
  });
  var playB = api.button('เล่น', function () { if (lp.on) { user(); } else { touched = true; pre.clear(); play(); } }, { primary: true });
  playB.setAttribute('aria-pressed', 'false');
  var chooser = api.choices({ label: 'ดูการ์ดของ', value: -1, items: CIV.map(function (c, i) { return { value: i, label: c.n }; }), onChange: function (v) { user(); pick(v, -1); } });
  var pre = api.presets([   // the year clause names what began then (not the evidence itself)
    { label: 'รอยลิ่มบนแผ่นดินเหนียว', c: 0, k: 0, w: 'รอยลิ่มบนดินเหนียว = อักษรคูนิฟอร์มของเมโสโปเตเมีย (ราว 3500–3000' + BC + ' เมืองของชาวสุเมเรียนและอักษรลิ่ม)' },
    { label: 'ผังเมืองตาราง ท่อระบายน้ำ', c: 2, k: 0, w: 'ผังเมืองตารางและท่อระบายน้ำ = ฮารัปปาและโมเฮนโจ-ดาโร ลุ่มแม่น้ำสินธุ (รุ่งเรืองราว 2600–1900' + BC + ')' },
    { label: 'กระดองเต่าเสี่ยงทาย', c: 3, k: 0, w: 'กระดองเสี่ยงทาย = อักษรจีนสมัยราชวงศ์ชาง ลุ่มแม่น้ำฮวงโห (ราชวงศ์ชางราว 1600–1046' + BC + ')' },
    { label: 'ปฏิทิน 365 วัน', c: 1, k: 1, w: 'น้ำไนล์หลากปีละครั้ง อียิปต์จึงแบ่งปี 12 เดือน × 30 วัน + 5 วัน = 365 วัน (อียิปต์รวมเป็นอาณาจักรเดียวราว 3100' + BC + ')' }
  ], function (p) {
    touched = true; if (lp.on) stopPlay();
    var c = CIV[p.c];
    setYear(c.a, true); pick(p.c, p.k);
    api.status(p.w);
  }, 'หลักฐาน');
  api.add(pre);
  api.controls([sl.el, api.row([playB]), chooser.el]);
  api.note('แผนที่แบบย่อ (schematic) จากข้อมูล Natural Earth ตำแหน่งและปีเป็นค่าประมาณตามเนื้อหาด้านบน');


  setYear(Y0, false);
  if (!api.reduced && window.IntersectionObserver) {       // autoplay once, when the figure is mostly on screen
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); if (!touched) play(); } }, { threshold: 0.6 });
    io.observe(svg);
  }
});
