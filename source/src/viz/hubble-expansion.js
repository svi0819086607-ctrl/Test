/* Hubble's law, toy 2-D universe (sc-universe). Base px at a = 1, 1 px = 1.5 Mpc; view centred on the observer:
   screen = centre + a (base - observer). Numbers at a = 1: d rounded to 1 Mpc, v = H0 d, z = v/c, lambda = 656.3 (1 + z). */
M6SIM.register('hubble-expansion', function (root, api) {
  var W = 360, H = 230, CX = 180, CY = 115, HX = 170, HY = 105, K = 1.5, G = 100 / K, H0 = 70, C = 300000, L0 = 656.3;
  var st = { a: 1, ox: 0, oy: 0 }, gal = [], obs, sel, tw, n, rnd = api.rng(11);
  function el(p, tag, at, txt) { var e = api.s(tag, at, txt); p.appendChild(e); return e; }
  function css(e, v) { e.setAttribute('style', v); return e; }
  function at(e, o) { for (var k in o) e.setAttribute(k, o[k]); }
  function shw(e, on) { e.style.display = on ? '' : 'none'; }

  var fld = api.svg(W, H, 'กาแล็กซีรอบผู้สังเกต เมื่อเอกภพขยาย ระยะทุกคู่ยืดเป็นจำนวนเท่าเดียวกัน');
  fld.setAttribute('role', 'group');                        // holds focusable galaxy buttons
  var gGrid = el(fld, 'g'), gTrail = el(fld, 'g'), dLine = el(fld, 'line', { class: 'acc', 'stroke-dasharray': '5 4', 'stroke-width': 1.6 });
  var gGal = el(fld, 'g'), ring = el(fld, 'circle', { r: 10, class: 'acc' }), gLab = el(fld, 'g');
  var oLab = el(fld, 'text', { class: 'halo' }, 'ผู้สังเกต'), hud = el(fld, 'text', { x: 352, y: 16, class: 'sm halo end' });
  el(fld, 'path', { class: 'ink', d: 'M8 217v8M8 221h' + G + 'M' + (8 + G) + ' 217v8' });
  el(fld, 'text', { x: 8, y: 212, class: 'sm halo' }, '100 Mpc');
  var grid = [];
  for (n = -6; n <= 5; n++) grid.push({ c: (n + 0.5) * G, v: 1, e: css(el(gGrid, 'line', { y1: 0, y2: H }), 'stroke:var(--line)') });
  for (n = -4; n <= 3; n++) grid.push({ c: (n + 0.5) * G, v: 0, e: css(el(gGrid, 'line', { x1: 0, x2: W }), 'stroke:var(--line)') });

  function addG(x, y, name, rx, q, rot) {
    var g = { x: x, y: y, name: name };
    g.ghost = css(el(gTrail, 'circle', { r: 2.4 }), 'fill:none;stroke:var(--ink-3)');
    g.trail = css(el(gTrail, 'line'), 'stroke:var(--ink-3)');
    g.el = el(gGal, 'g', name ? { tabindex: 0, role: 'button' } : null);   // keyboard: named galaxies only (taps reach all)
    g.body = el(g.el, 'ellipse', { rx: rx, ry: rx * q, transform: 'rotate(' + rot + ')' });
    el(g.el, 'circle', { r: 11, fill: 'transparent' });
    if (name) { g.lab = el(gLab, 'text', { class: 'halo' }); g.el.addEventListener('focus', function () { pick(g); }); }   // a focus listener alone makes SVG focusable
    gal.push(g);
    return g;
  }
  var US = addG(0, 0, 'เรา', 6.5, 0.62, -25), GA = addG(27.31, -19.12, 'A', 5, 0.7, 30), GB = addG(-93.97, -34.2, 'B', 5, 0.55, -40);
  var GC = addG(-115.47, -66.67, 'C', 5, 0.8, 10), GD = addG(165, 87.29, 'D', 5, 0.6, 60);
  for (n = 0; n < 4000 && gal.length < 168; n++) {          // seeded layout, minimum spacing
    var x = (rnd() * 2 - 1) * 352, y = (rnd() * 2 - 1) * 222, ok = true;
    for (var i = 0; i < gal.length && ok; i++) {
      var dx = gal[i].x - x, dy = gal[i].y - y, lim = gal[i].name ? 40 : 25;
      ok = dx * dx + dy * dy >= lim * lim;
    }
    if (ok) addG(x, y, '', 2.8 + rnd() * 2.4, 0.45 + rnd() * 0.5, Math.round(rnd() * 180));
  }
  obs = US; sel = GC;

  function inPic(g, o) { return Math.abs(g.x - o.x) <= HX && Math.abs(g.y - o.y) <= HY; }
  function dMpc(g, o) { return Math.round(Math.sqrt(Math.pow(g.x - o.x, 2) + Math.pow(g.y - o.y, 2)) * K); }
  function nm(g, o) { return g === US ? 'เรา' : g.name ? 'กาแล็กซี ' + g.name : o ? 'กาแล็กซีผู้สังเกต' : 'กาแล็กซีที่เลือก'; }
  function has() { return sel && sel !== obs; }
  function sx(g) { return CX + st.a * (g.x - st.ox); }
  function sy(g) { return CY + st.a * (g.y - st.oy); }

  function paint() {
    gal.forEach(function (g) {
      css(g.body, 'fill:var(' + (g === obs ? '--c' : g.name ? '--ink' : '--ink-2') + ')');
      if (g.name && inPic(g, obs)) g.el.setAttribute('aria-label', g === obs ? 'ผู้สังเกต' : nm(g).replace('ที่เลือก', '') + ' ห่าง ' + dMpc(g, obs) + ' Mpc');
      if (g.lab) g.lab.textContent = g.name + (g === obs ? ' (ผู้สังเกต)' : '');
    });
  }
  function draw() {
    var a = st.a, tr = a > 1.004;
    gal.forEach(function (g) {
      var gx = g.x - st.ox, gy = g.y - st.oy, x = CX + a * gx, y = CY + a * gy;
      var on = Math.abs(a * gx) <= HX && Math.abs(a * gy) <= HY, pic = tr && Math.abs(gx) <= HX && Math.abs(gy) <= HY;
      if (on !== g.on) { shw(g.el, on); if (g.lab) shw(g.lab, on); g.on = on; }
      if (pic !== g.pic) { shw(g.ghost, pic); shw(g.trail, pic); g.pic = pic; }
      if (on) {
        g.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
        if (g.lab) { var r = x < W - 34; at(g.lab, { x: r ? x + 13 : x - 13, y: y + 4, 'text-anchor': r ? 'start' : 'end' }); }
      }
      if (pic) { at(g.ghost, { cx: CX + gx, cy: CY + gy }); at(g.trail, { x1: CX + gx, y1: CY + gy, x2: x, y2: y }); }
    });
    grid.forEach(function (l) { var p = l.v ? CX + a * (l.c - st.ox) : CY + a * (l.c - st.oy); at(l.e, l.v ? { x1: p, x2: p } : { y1: p, y2: p }); });
    shw(ring, has()); shw(dLine, has());
    if (has()) { at(ring, { cx: sx(sel), cy: sy(sel) }); at(dLine, { x1: sx(obs), y1: sy(obs), x2: sx(sel), y2: sy(sel) }); }
    shw(oLab, !obs.name); at(oLab, { x: sx(obs) + 13, y: sy(obs) + 4 });
    hud.textContent = 'ขนาดของเอกภพ ×' + a.toFixed(2);
  }

  /* v-d plot and spectrum strip */
  var PL = 56, PR = 346, PT = 24, PB = 118, Y1 = 166, Y2 = 190, SH = 12;
  function PX(d) { return PL + d / 300 * (PR - PL); }
  function PY(v) { return PB - v / 21000 * (PB - PT); }
  function SX(l) { return PL + (l - 400) / 320 * (PR - PL); }
  var plt = api.svg(W, 236, 'กราฟ v กับ d ของกาแล็กซีในภาพเป็นเส้นตรงผ่านจุดกำเนิด และสเปกตรัมที่เลื่อนไปทางแดง');
  el(plt, 'line', { class: 'ink', x1: PL, y1: PB, x2: PR, y2: PB });
  el(plt, 'line', { class: 'ink', x1: PL, y1: PT - 6, x2: PL, y2: PB });
  [0, 100, 200, 300].forEach(function (d) { el(plt, 'text', { x: PX(d), y: PB + 13, class: 'sm mid' }, String(d)); });
  [0, 7000, 14000, 21000].forEach(function (v) { el(plt, 'text', { x: PL - 5, y: PY(v) + 4, class: 'sm end' }, api.fmt(v)); });
  el(plt, 'text', { x: 4, y: 14, class: 'sm' }, 'ความเร็วถอยห่าง v (km/s)');
  el(plt, 'text', { x: PR, y: PB + 27, class: 'sm end' }, 'ระยะ d (Mpc)');
  el(plt, 'line', { class: 'acc', x1: PX(0), y1: PY(0), x2: PX(300), y2: PY(21000) });
  el(plt, 'text', { x: PL + 8, y: PT + 8, class: 'sm' }, 'v = 70 d (ความชัน = H₀)');
  var gPts = el(plt, 'g'), pts = [];
  for (n = 0; n < 60; n++) pts.push(el(gPts, 'circle', { r: 2.6, class: 'fill-ink' }));
  var gX = el(plt, 'line', { class: 'dim' }), gY = el(plt, 'line', { class: 'dim' }), sDot = el(plt, 'circle', { r: 5, class: 'acc' });
  var sLab = el(plt, 'text', { x: PR - 2, y: PB - 8, class: 'sm end acc-t halo' });
  var grad = el(el(plt, 'defs'), 'linearGradient', { id: 'sci1-hub-spec' });   // 400-720 nm data colours
  ['#8E38B9', '#3838FF', '#38D7FF', '#55FF38', '#C6FF38', '#FFC238', '#FF4738', '#FF3838', '#DC3838'].forEach(function (c, i) { el(grad, 'stop', { offset: i / 8, 'stop-color': c }); });
  [Y1, Y2].forEach(function (y) { css(el(plt, 'rect', { x: PL, y: y, width: PR - PL, height: SH, fill: 'url(#sci1-hub-spec)' }), 'stroke:var(--ink-3);stroke-width:.8'); });
  el(plt, 'text', { x: 4, y: Y1 + 10, class: 'sm' }, 'อยู่นิ่ง');
  el(plt, 'text', { x: 4, y: Y2 + 10, class: 'sm' }, 'กาแล็กซี');
  [400, 500, 600, 700].forEach(function (l) { el(plt, 'text', { x: SX(l), y: Y2 + SH + 29, class: 'sm mid' }, l + (l < 500 ? ' nm' : '')); });
  var shift = [434.0, 486.1, L0].map(function (l) {          // H-gamma, H-beta, H-alpha
    el(plt, 'line', { x1: SX(l), x2: SX(l), y1: Y1, y2: Y1 + SH, stroke: '#111', 'stroke-width': 2 });
    el(plt, 'line', { class: 'ink', x1: SX(l), x2: SX(l), y1: Y1 - 4, y2: Y1 });
    return { l: l, a: el(plt, 'line', { y1: Y2, y2: Y2 + SH, stroke: '#111', 'stroke-width': 2 }), b: el(plt, 'line', { class: 'ink', y1: Y2 + SH, y2: Y2 + SH + 4 }) };
  });
  el(plt, 'text', { x: SX(L0), y: Y1 - 6, class: 'sm mid' }, 'Hα 656.3');
  el(plt, 'text', { x: SX(434), y: Y1 - 6, class: 'sm mid' }, 'Hγ');
  el(plt, 'text', { x: SX(486.1), y: Y1 - 6, class: 'sm mid' }, 'Hβ');
  var link = el(plt, 'line', { class: 'acc', 'stroke-width': 1.4, 'stroke-dasharray': '3 2', x1: SX(L0), y1: Y1 + SH, y2: Y2 });
  var lamLab = el(plt, 'text', { y: Y2 + SH + 14, class: 'sm mid acc-t' });

  function plot() {
    var k = 0, d = has() ? dMpc(sel, obs) : 0, z = H0 * d / C;
    gal.forEach(function (g) {
      if (g === obs || !inPic(g, obs) || k >= pts.length) return;
      var q = dMpc(g, obs);
      at(pts[k], { cx: PX(q), cy: PY(H0 * q) }); shw(pts[k++], 1);
    });
    for (; k < pts.length; k++) shw(pts[k], 0);
    [sDot, gX, gY, sLab].forEach(function (e) { shw(e, has()); });
    if (has()) {
      var px = PX(d), py = PY(H0 * d);
      at(sDot, { cx: px, cy: py }); at(gX, { x1: px, y1: py, x2: px, y2: PB }); at(gY, { x1: PL, y1: py, x2: px, y2: py });
      sLab.textContent = (sel === US ? 'เรา' : sel.name || 'ที่เลือก') + ': ' + d + ' Mpc, ' + api.fmt(H0 * d) + ' km/s';
    }
    shift.forEach(function (s) { var x = SX(s.l * (1 + z)); at(s.a, { x1: x, x2: x }); at(s.b, { x1: x, x2: x }); });
    at(link, { x2: SX(L0 * (1 + z)) }); at(lamLab, { x: SX(L0 * (1 + z)) });
    lamLab.textContent = has() ? (L0 * (1 + z)).toFixed(1) + ' nm' : '';
  }

  function hudRead() {
    var d = has() ? dMpc(sel, obs) : 0, A = +st.a.toFixed(2), da = Math.round(A * d);   // same factor as shown
    sLbl.textContent = 'เมื่อทุกระยะยืด ×' + A.toFixed(2);
    ro.set('s', has() ? da + ' Mpc (เพิ่ม ' + (da - d) + ')' : '-');
  }
  function report() {
    hudRead();
    if (!has()) {
      ['d', 'v', 'z', 'l'].forEach(function (k) { ro.set(k, '-'); });
      return api.status(obs === US ? 'แตะกาแล็กซีในภาพเพื่อดูระยะ ความเร็วถอยห่าง และ redshift' : 'ตอนนี้มองจาก' + nm(obs, 1) + ' แตะกาแล็กซีอื่นเพื่อดูว่าถอยห่างเร็วเท่าใด');
    }
    var d = dMpc(sel, obs), v = H0 * d, z = v / C, lam = (L0 * (1 + z)).toFixed(1), from = 'มองจาก' + nm(obs, 1) + ': ';
    ro.set('d', d + ' Mpc ≈ ' + api.fmt(d * 3.26) + ' ล้านปีแสง');
    ro.set('v', api.fmt(v) + ' km/s'); ro.set('z', z.toFixed(4)); ro.set('l', lam + ' nm');
    var core = nm(sel) + ' อยู่ห่าง ' + d + ' Mpc จึงถอยห่าง 70 × ' + d + ' = ' + api.fmt(v) + ' km/s';
    api.status(obs === US ? core + ', z = ' + api.fmt(v) + ' ÷ 300,000 ≈ ' + z.toFixed(4) + ' และเส้น Hα เลื่อนจาก 656.3 ไปที่ ' + lam + ' nm (redshift)' +
        (sel === GC ? ' · ตรงกับตัวอย่างที่คิดย้อนกลับ d = ' + api.fmt(v) + ' ÷ 70 = ' + d + ' Mpc ≈ ' + api.fmt(d * 3.26) + ' ล้านปีแสง' : '')
      : sel === US ? from + core + ' เท่ากับที่เราเห็น' + nm(obs, 1).replace('ผู้สังเกต', 'นั้น') + ' ถอยห่าง ทุกกาแล็กซีเห็นแบบเดียวกัน จึงไม่มีจุดศูนย์กลาง'
      : from + core + ' จุดทุกจุดในกราฟยังอยู่บนเส้น v = 70 d เหมือนตอนมองจากเรา');
  }
  function pick(g) {
    if (g === sel || !inPic(g, obs)) return;
    sel = g; pre.clear(); paint(); draw(); plot(); report();
  }
  function go(o, s) {                                       // observer o (view pans to it), selection s
    var fx = st.ox, fy = st.oy;
    obs = o; sel = s && inPic(s, o) ? s : null;
    tg.set(o !== US, true); paint(); plot(); report();
    if (tw) tw.cancel();
    tw = api.tween(0, 1, 700, function (k) { st.ox = fx + (o.x - fx) * k; st.oy = fy + (o.y - fy) * k; draw(); });
  }
  fld.addEventListener('click', function (e) {             // nearest visible galaxy within 26 units
    var r = fld.getBoundingClientRect(), f = W / r.width, px = (e.clientX - r.left) * f, py = (e.clientY - r.top) * f, best = null, bd = 676;
    gal.forEach(function (g) {
      var q = g.on ? Math.pow(sx(g) - px, 2) + Math.pow(sy(g) - py, 2) : 1e9;
      if (q < bd) { bd = q; best = g; }
    });
    if (best) pick(best);
  });

  api.stage(api.h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:6px;align-items:center' }, fld, plt));
  var loop = api.loop(function (dt) {
    st.a = Math.min(2, st.a + dt * 0.25);
    sl.set(Math.round(st.a * 100) / 100, true); draw(); hudRead();
    if (st.a >= 2) { stopPlay(); report(); }
  });
  function stopPlay() { loop.stop(); pb.textContent = 'เล่น'; }
  function play() { if (st.a >= 2) st.a = 1; loop.start(); pb.textContent = 'หยุด'; }
  var pre = api.presets([
    { label: 'ใกล้: A ห่าง 50 Mpc', g: GA, o: US }, { label: 'ตัวอย่าง: v = 14,000 km/s', g: GC, o: US },
    { label: 'ไกล: D ห่าง 280 Mpc', g: GD, o: US }, { label: 'ย้ายไปดูจาก B', g: US, o: GB }
  ], function (p) {
    go(p.o, p.g);
    if (p.o !== US) { stopPlay(); st.a = api.reduced ? 1.6 : 1; sl.set(st.a, true); draw(); hudRead(); if (!api.reduced) play(); }
  });
  api.add(pre);
  var sl = api.slider({ label: 'ขนาดของเอกภพ', min: 1, max: 2, step: 0.01, value: 1, format: function (v) { return '×' + v.toFixed(2); }, hint: 'ทุกระยะคูณด้วยค่านี้ (×1.00 คือตอนนี้)', onInput: function (v) { stopPlay(); st.a = v; draw(); report(); } });
  var pb = api.button('เล่น', function () { if (loop.on) stopPlay(); else play(); }, { primary: true });
  var tg = api.toggle({ label: 'ดูจากกาแล็กซีอื่น', onChange: function (on) { pre.clear(); if (on) go(has() && sel !== US ? sel : GB, US); else go(US, obs); } });
  api.controls([sl.el, api.row([pb]), api.h('div', { class: 'sim-field' }, tg.el, api.h('small', { class: 'sim-hint' }, 'แตะกาแล็กซีที่อยากไปยืนดูก่อน แล้วเปิดสวิตช์นี้'))]);
  var ro = api.readouts([{ id: 'd', label: 'ระยะห่าง d (ตอนนี้)' }, { id: 'v', label: 'ความเร็วถอยห่าง v = H₀d' }, { id: 'z', label: 'redshift z = v/c' },
    { id: 'l', label: 'เส้น Hα (656.3 nm) ย้ายไปที่' }, { id: 's', label: '' }]);
  var sLbl = ro.el.querySelectorAll('.sim-rl')[4];
  paint(); draw(); plot(); report();
  pre.querySelectorAll('.sim-chip')[1].setAttribute('aria-pressed', 'true');
  if (!api.reduced) play();
});
