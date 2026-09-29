/* Cold War timeline 1945-1991 (topic wd-cold). Events live in cold-war-timeline.html (ol.cw-events: data-d start
   "YYYY-MM", data-e end, data-g tag p/e/m/w). Dates checked against the topic text, Britannica, HISTORY and the JFK
   Library; founding members: NATO 12, Warsaw Pact 8. One month per slider step. */
M6SIM.register('cold-war-timeline', function (root, api) {
  var s = api.s, L = 76, R = 352, NM = 564, M0 = 8, M = M0, playing = false, wait = 0, acc = 0, hl = null, pst = '', filt = '', sig, shown = -2, drag = false;
  var TH = 'ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.'.split(' ');
  var TAG = { p: 'การเมือง', e: 'เศรษฐกิจ', m: 'ทหาร/วิกฤต', w: 'สงครามตัวแทน' }, LANE = { p: 30, e: 52, m: 74, w: 96 };
  function mo(d) { d = d.split('-'); return (d[0] - 1945) * 12 + (d[1] - 1); }
  function X(m) { return L + (R - L) * m / NM; }
  function mlab(m) { return TH[m % 12] + ' ' + (1945 + (m / 12 | 0)); }
  var ol = api.box.querySelector('.cw-events');
  var EV = [].map.call(ol.children, function (li) { var e = li.getAttribute('data-e'); return { li: li, m: mo(li.getAttribute('data-d')), me: e ? mo(e) : -1, g: li.getAttribute('data-g'), t: li.firstChild.textContent }; });

  var svg = api.svg(360, 134, 'ไทม์ไลน์สงครามเย็น ค.ศ. 1945–1991 แยกแถวตามประเภทเหตุการณ์ จุดทึบคือเหตุการณ์ที่ผ่านมาแล้ว');
  Object.keys(LANE).forEach(function (g) {
    svg.appendChild(s('line', { x1: L, x2: R, y1: LANE[g], y2: LANE[g], style: 'stroke:var(--line)' }));
    svg.appendChild(s('text', { class: 'sm', x: 2, y: LANE[g] + 4 }, TAG[g]));
  });
  svg.appendChild(s('line', { x1: L, x2: R, y1: 110, y2: 110, style: 'stroke:var(--ink-3)' }));
  for (var y = 1945; y <= 1990; y += 5) {
    svg.appendChild(s('line', { x1: X((y - 1945) * 12), x2: X((y - 1945) * 12), y1: 110, y2: y % 10 ? 113 : 115, style: 'stroke:var(--ink-3)' }));
    if (!(y % 10)) svg.appendChild(s('text', { class: 'sm mid', x: X((y - 1945) * 12), y: 128 }, String(y)));
  }
  EV.forEach(function (ev) {
    if (!ev.g) return;
    var yy = LANE[ev.g];
    ev.el = svg.appendChild(ev.me < 0 ? s('circle', { cx: X(ev.m), cy: yy, r: 4 }) : s('rect', { x: X(ev.m), y: yy - 4, width: X(ev.me) - X(ev.m), height: 8, rx: 4 }));
    ev.el.style.strokeWidth = 1.5;
    if (ev.me >= 0) ev.bar = svg.appendChild(s('rect', { x: X(ev.m), y: yy - 4, height: 8, rx: 4, style: 'fill:var(--c)' }));   // part already passed
  });
  var ring = svg.appendChild(s('circle', { r: 7.5, style: 'fill:none;stroke:var(--c);stroke-width:2' }));
  var cur = svg.appendChild(s('line', { y1: 16, y2: 110, style: 'stroke:var(--c);stroke-width:1.5' }));
  var clab = svg.appendChild(s('text', { class: 'acc-t halo mid', y: 11, style: 'font-size:12px' }));
  var knob = svg.appendChild(s('circle', { cy: 110, r: 6, style: 'fill:var(--c);stroke:var(--panel);stroke-width:2' }));
  var hit = svg.appendChild(s('circle', { cy: 110, r: 15, class: 'sim-drag', style: 'fill:transparent' }));
  function atX(e) { var b = svg.getBoundingClientRect(); return Math.round(((e.clientX - b.left) * 360 / b.width - L) / (R - L) * NM); }
  hit.addEventListener('pointerdown', function (e) { hit.setPointerCapture(e.pointerId); drag = true; manual(); setM(atX(e)); });
  hit.addEventListener('pointermove', function (e) { if (drag) setM(atX(e)); });
  ['pointerup', 'pointercancel'].forEach(function (n) { hit.addEventListener(n, function () { drag = false; }); });
  svg.addEventListener('click', function (e) {                    // tap near a marker: jump exactly to that event
    if (e.target === hit) return;
    var m = atX(e), best = m, d = 9;
    for (var i = 1; i < EV.length; i++) if (ok(i) && Math.abs(X(EV[i].m) - X(m)) < d) { d = Math.abs(X(EV[i].m) - X(m)); best = EV[i].m; }
    manual(); setM(best);
  });

  // cards: the list items, one shown at a time, each with a tag chip
  ol.setAttribute('style', 'list-style:none;margin:.45rem .2rem .15rem;padding:0');
  EV.forEach(function (ev) {
    ev.li.setAttribute('style', 'display:none;padding:.55rem .75rem;border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;background:var(--paper);font-size:.86rem;line-height:1.6');
    ev.li.firstChild.setAttribute('style', 'display:block;font-size:.95rem');
    if (ev.g) ev.li.insertBefore(api.h('span', { class: 'tag', style: 'float:right;margin-left:.4rem' }, TAG[ev.g]), ev.li.firstChild);
  });

  function ok(i) { var ev = EV[i]; return ev.g && (!filt || ev.g === filt) && (!hl || hl.indexOf(i) >= 0); }
  function nextEv(m) { for (var i = 1; i < EV.length; i++) if (ok(i) && EV[i].m > m) return i; return -1; }
  function prevEv(m) { for (var i = EV.length - 1; i > 0; i--) if (ok(i) && EV[i].m < m) return i; return -1; }
  function draw() {
    var c = -1, n = 0, tot = 0, x = X(M);
    for (var i = 1; i < EV.length; i++) {
      var ev = EV[i], past = ev.m <= M, on = ok(i);
      if (on) { tot++; if (past) { n++; c = i; } }
      ev.el.style.fill = past && !ev.bar ? 'var(--c)' : 'var(--panel)';
      ev.el.style.stroke = past ? 'var(--c)' : 'var(--ink-3)';
      ev.el.style.opacity = on ? 1 : 0.22;
      if (ev.bar) { ev.bar.setAttribute('width', Math.max(0, Math.min(X(ev.me), x) - X(ev.m))); ev.bar.style.opacity = on ? 1 : 0.22; }
    }
    cur.setAttribute('x1', x); cur.setAttribute('x2', x); knob.setAttribute('cx', x); hit.setAttribute('cx', x);
    clab.setAttribute('x', Math.max(30, Math.min(330, x))); clab.textContent = mlab(M);
    ring.style.display = c < 0 ? 'none' : '';
    if (c >= 0) { ring.setAttribute('cx', X(EV[c].m)); ring.setAttribute('cy', LANE[EV[c].g]); }
    if (c !== shown) { if (shown > -2) EV[Math.max(0, shown)].li.style.display = 'none'; shown = c; EV[Math.max(0, c)].li.style.display = ''; }
    var g = c * 1000 + n * 30 + tot;
    if (g !== sig) {
      sig = g;
      api.status(pst || (c < 0 ? EV[0].t + ' จุดเริ่มของการแข่งขันระหว่างสหรัฐฯ กับโซเวียต กด “เล่น” หรือ “ถัดไป”' : 'ล่าสุด: ' + EV[c].t + ' (' + TAG[EV[c].g] + ') ผ่านมาแล้ว ' + n + ' จาก ' + tot + ' เหตุการณ์'));
    }
  }
  function setM(m) { M = Math.max(M0, Math.min(NM - 1, m)); sl.set(M, true); draw(); }
  function manual() { play(false); pre.clear(); if (hl || pst) { hl = null; pst = ''; sig = -1; } }
  function play(p) { playing = p; pb.textContent = p ? 'หยุด' : 'เล่น'; if (p) loop.start(); else loop.stop(); }
  var loop = api.loop(function (dt) {
    if (wait > 0) { wait -= dt; return; }
    acc += dt * 24;                                   // two years per second
    var st = acc | 0, m2, nx;
    if (!st) return;
    acc -= st; m2 = Math.min(NM - 1, M + st); nx = nextEv(M);
    if (nx >= 0 && EV[nx].m <= m2) { m2 = EV[nx].m; wait = 1.6; }   // pause on each event
    setM(m2);
    if (M >= NM - 1) play(false);
  });
  var pb = api.button('เล่น', function () { var p = !playing; manual(); if (p && M >= NM - 1) setM(M0); acc = 0; wait = 0; play(p); }, { primary: true });
  var prev = api.button('‹ ก่อนหน้า', function () { manual(); var i = prevEv(M); setM(i < 0 ? M0 : EV[i].m); });
  var next = api.button('ถัดไป ›', function () { manual(); var i = nextEv(M); setM(i < 0 ? NM - 1 : EV[i].m); });
  var sl = api.slider({ label: 'เวลา', min: M0, max: NM - 1, step: 1, value: M0, format: mlab, onInput: function (v) { manual(); M = v; draw(); } });
  var fc = api.choices({ label: 'แสดงประเภท', value: '', items: [{ value: '', label: 'ทั้งหมด' }].concat(Object.keys(TAG).map(function (g) { return { value: g, label: TAG[g] }; })),
    onChange: function (v) { manual(); filt = v; sig = -1; draw(); } });
  var pre = api.presets([
    { label: 'ตะวันตกทำก่อน โซเวียตตอบ', ids: [3, 5, 6, 7, 12], m: '1955-05', st: 'ตะวันตกทำก่อน โซเวียตตอบทีหลัง: แผนมาร์แชล 1947 → COMECON 1949 · เยอรมนีตะวันตก (พ.ค. 1949) → เยอรมนีตะวันออก (ต.ค. 1949) · NATO 1949 → วอร์ซอ 1955 ห่างกัน 6 ปี' },
    { label: 'เรียงเรื่องเบอร์ลิน', ids: [4, 13, 19, 20, 21], m: '1991-12', st: 'เบอร์ลินเรียงให้ถูก: ปิดล้อม 1948–1949 → สร้างกำแพง 1961 → กำแพงพัง 1989 → รวมเยอรมนี 1990 → โซเวียตล่มสลาย 1991' },
    { label: 'เทียบสงครามตัวแทน', f: 'w', m: '1991-12', st: 'สงครามตัวแทน: เกาหลี 1950–1953 · เวียดนาม (สหรัฐฯ ส่งทหารรบ 1965 ถอนออก 1973 ไซ่ง่อนแตก 1975) · อัฟกานิสถาน 1979–1989 สองอภิมหาอำนาจหนุนคนละฝ่าย แต่ไม่รบกันเอง' },
    { label: 'ทางสู่จุดจบ', ids: [18, 19, 20, 21], m: '1991-12', st: 'จบสงครามเย็น: กอร์บาชอฟปฏิรูป (1985) → กำแพงเบอร์ลินพัง 9 พ.ย. 1989 → เยอรมนีรวมประเทศ 3 ต.ค. 1990 → โซเวียตล่มสลาย 26 ธ.ค. 1991' }
  ], function (p) { play(false); hl = p.ids || null; filt = p.f || ''; fc.set(filt, true); pst = p.st; sig = -1; setM(mo(p.m)); });
  svg.style.maxWidth = '680px'; ol.style.maxWidth = '680px'; ol.style.marginInline = 'auto';
  api.stage(svg).appendChild(ol);
  api.add(pre);
  api.controls([api.row([pb, prev, next]), sl.el, fc.el]);
  draw();
});
