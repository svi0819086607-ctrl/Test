/* WW2 two-track timeline, world and Thailand, Jan 1929 - Dec 1946 (topic wd-ww2).
   Dates and wording follow the topic; an event the topic dates only by year sits at its verified month. */
M6SIM.register('ww2-timeline', function (root, api) {
  var h = api.h, W = 360, H = 142, TMAX = 215.999;
  var MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  // [track 0 world / 1 Thailand, y, m, d, date shown as: 0 year, 1 month, 2 day, 3 "late" year; +4 adds พ.ศ., text]
  var EV = [
    [0, 1929, 10, 24, 0, 'ตลาดหุ้นสหรัฐฯ ล่ม เริ่มภาวะเศรษฐกิจตกต่ำครั้งใหญ่ (Great Depression)'],
    [0, 1931, 9, 18, 0, 'ญี่ปุ่นยึดแมนจูเรีย สันนิบาตชาติหยุดไม่ได้'],
    [0, 1933, 1, 30, 0, 'ฮิตเลอร์ได้เป็นนายกรัฐมนตรีเยอรมนีตามกฎหมาย'],
    [0, 1935, 10, 3, 0, 'อิตาลีบุกเอธิโอเปีย สันนิบาตชาติหยุดไม่ได้'],
    [0, 1938, 9, 29, 1, 'ข้อตกลงมิวนิก: อังกฤษและฝรั่งเศสยอมให้เยอรมนีได้ซูเดเทินแลนด์ (นโยบายเอาใจ)'],
    [0, 1939, 8, 23, 1, 'เยอรมนีทำสัญญาไม่รุกรานกับโซเวียต'],
    [0, 1939, 9, 1, 2, 'เยอรมนีบุกโปแลนด์ (Blitzkrieg) อังกฤษและฝรั่งเศสประกาศสงคราม 3 ก.ย.'],
    [0, 1940, 6, 22, 1, 'ฝรั่งเศสพ่ายแพ้ อังกฤษสู้ต่อในยุโรปตะวันตกเพียงลำพัง'],
    [0, 1941, 6, 22, 2, 'เยอรมนีบุกสหภาพโซเวียต'],
    [0, 1941, 12, 7, 2, 'ญี่ปุ่นโจมตีเพิร์ลฮาร์เบอร์ (ตรงกับ 8 ธ.ค. เวลาไทย) สหรัฐฯ เข้าสงคราม'],
    [0, 1942, 6, 4, 1, 'ยุทธนาวีมิดเวย์ จุดเปลี่ยนในทะเล (แปซิฟิก)'],
    [0, 1942, 8, 23, 1, 'เริ่มยุทธการสตาลินกราด (ส.ค. 1942–ก.พ. 1943)'],
    [0, 1942, 10, 23, 3, 'ยุทธการเอล อาลาเมน จุดเปลี่ยนในทะเลทราย (แอฟริกาเหนือ)'],
    [0, 1943, 2, 2, 1, 'สตาลินกราดจบ ฝ่ายอักษะเริ่มถอย'],
    [0, 1944, 6, 6, 2, 'วันดีเดย์ (D-Day) ฝ่ายพันธมิตรยกพลขึ้นบกที่นอร์มังดี ฝรั่งเศส'],
    [0, 1945, 5, 8, 2, 'เยอรมนียอมจำนน วันแห่งชัยชนะในยุโรป (V-E Day)'],
    [0, 1945, 8, 6, 2, 'สหรัฐฯ ทิ้งระเบิดปรมาณูที่ฮิโรชิมา'],
    [0, 1945, 8, 9, 2, 'ระเบิดปรมาณูลูกที่สองที่นางาซากิ (8 ส.ค. โซเวียตประกาศสงครามกับญี่ปุ่น)'],
    [0, 1945, 8, 15, 2, 'ญี่ปุ่นประกาศยอมแพ้'],
    [0, 1945, 9, 2, 2, 'ญี่ปุ่นลงนามยอมจำนนบนเรือรบมิสซูรี (USS Missouri) สงครามยุติ'],
    [0, 1945, 10, 24, 2, 'ก่อตั้งองค์การสหประชาชาติ (UN)'],
    [1, 1941, 12, 8, 6, 'ญี่ปุ่นยกพลขึ้นบกหลายจุด รัฐบาลจอมพล ป. พิบูลสงคราม สั่งหยุดยิงและยอมให้ญี่ปุ่นเดินทัพผ่าน'],
    [1, 1941, 12, 21, 2, 'ทำสัญญาพันธไมตรีกับญี่ปุ่น'],
    [1, 1942, 1, 25, 6, 'ไทยประกาศสงครามกับอังกฤษและสหรัฐฯ แต่ ม.ร.ว.เสนีย์ ปราโมช ไม่ยอมส่งคำประกาศ และตั้งขบวนการเสรีไทยในสหรัฐฯ'],
    [1, 1945, 8, 16, 6, 'นายปรีดี พนมยงค์ ผู้สำเร็จราชการแทนพระองค์ ออกประกาศสันติภาพ ให้การประกาศสงครามเป็นโมฆะ (วันสันติภาพไทย)'],
    [1, 1946, 1, 1, 2, 'ทำความตกลงยุติสถานะสงครามกับอังกฤษ'],
    [1, 1946, 11, 17, 4, 'คืนดินแดนที่ได้จากฝรั่งเศสใน ค.ศ. 1941'],
    [1, 1946, 12, 16, 2, 'เข้าเป็นสมาชิกสหประชาชาติลำดับที่ 55']
  ].map(function (e, i) {
    var p = e[4] & 3, d = p === 0 ? '' + e[1] : p === 3 ? 'ปลาย ' + e[1] : (p === 2 ? e[3] + ' ' : '') + MON[e[2] - 1] + ' ' + e[1];
    return { i: i, k: e[0], t: (e[1] - 1929) * 12 + e[2] - 1 + (e[3] - 1) / 31, d: d + (e[4] & 4 ? ' (พ.ศ. ' + (e[1] + 543) + ')' : ''), x: e[5], on: -1 };
  });
  var ORD = EV.slice().sort(function (a, b) { return a.t - b.t; });
  var WAR0 = EV[6].t, WAR1 = EV[19].t, FT0 = EV[23].t, FT1 = EV[24].t;   // war 1 Sep 1939 - 2 Sep 1945; Free Thai Jan 1942 - Aug 1945
  var st = { t: 0, focus: null, fid: 0 }, hold = 0, touched = false, lastKey = -1, lastM = -1, last = [null, null];
  function X(t) { return 16 + t * 330 / 216; }
  function E(tag, at, style) { var e = api.s(tag, at); if (style) e.setAttribute('style', style); svg.appendChild(e); return e; }
  function T(x, y, txt, cls, anc) { var e = E('text', { class: cls || 'sm', x: x, y: y, 'text-anchor': anc }); e.textContent = txt; return e; }
  function mname(m) { return MON[m % 12] + ' ' + (1929 + Math.floor(m / 12)); }

  var svg = api.svg(W, H, 'เส้นเวลาสองแถบ เหตุการณ์ของโลกและของไทย ค.ศ. 1929 ถึง 1946');
  svg.style.maxWidth = '600px';                       // keep text near page size on wide screens
  E('rect', { x: X(WAR0), y: 26, width: X(WAR1) - X(WAR0), height: 84, rx: 4 }, 'fill:color-mix(in srgb,var(--c) 10%,transparent)');
  T((16 + X(WAR0)) / 2, 20, 'ช่วงสาเหตุ', 'sm', 'middle');
  T((X(WAR0) + X(WAR1)) / 2, 20, 'สงครามโลกครั้งที่ 2', 'sm acc-t', 'middle');
  [46, 94].forEach(function (y, k) { E('line', { x1: 16, x2: 346, y1: y, y2: y }, 'stroke:var(--line);stroke-width:2'); T(16, y - 9, k ? 'ไทย' : 'โลก', 'sm acc-t'); });
  E('line', { x1: X(EV[11].t), x2: X(EV[13].t), y1: 46, y2: 46 }, 'stroke:var(--c);stroke-width:7;opacity:.35');
  E('line', { x1: X(FT0), x2: X(FT1), y1: 94, y2: 94 }, 'stroke:var(--line);stroke-width:7');
  var ftBar = E('line', { x1: X(FT0), y1: 94, y2: 94 }, 'stroke:var(--c);stroke-width:7;opacity:.5');
  T((X(FT0) + X(FT1)) / 2, 110, 'เสรีไทย', 'sm', 'middle');
  [[9, 21, 'วันเดียวกัน', 66, 'start', 4], [18, 24, 'วันถัดมา', 80, 'end', -4]].forEach(function (c) {
    E('line', { x1: X(EV[c[0]].t), x2: X(EV[c[1]].t), y1: 51, y2: 89 }, 'stroke:var(--ink-3);stroke-dasharray:3 2');
    T(X(EV[c[0]].t) + c[5], c[3], c[2], 'sm', c[4]);
  });
  E('line', { x1: 16, x2: 346, y1: 122, y2: 122 }, 'stroke:var(--ink-3)');
  for (var y = 0; y <= 18; y++) {
    E('line', { x1: X(12 * y), x2: X(12 * y), y1: 122, y2: y % 2 ? 124 : 126 }, 'stroke:var(--ink-3)');
    if (y % 2 === 0 && y < 17) T(X(12 * y), 137, String(1929 + y), 'sm', 'middle');
  }
  EV.forEach(function (e) { e.dot = E('circle', { cx: X(e.t), cy: e.k ? 94 : 46, r: 4 }); });
  var rings = [E('circle', { r: 7.5 }, 'fill:none;stroke:var(--ink);stroke-width:1.6'), E('circle', { r: 7.5 }, 'fill:none;stroke:var(--ink);stroke-width:1.6')];
  var cur = E('line', { y1: 26, y2: 122 }, 'stroke:var(--ink);stroke-width:1.4');
  var knob = E('circle', { cy: 122, r: 5.5 }, 'fill:var(--ink)');

  var cards = h('div', { 'aria-live': 'polite', style: 'display:grid;gap:.45rem;padding:.5rem .35rem .3rem' });
  api.stage(svg).appendChild(cards);
  var CARD = 'border-left:4px solid var(--c);background:var(--paper);border-radius:8px;padding:.35rem .6rem;font-size:.86rem;line-height:1.55';
  function line(e, dim) { return h('p', { style: 'margin:0' + (dim ? ';color:var(--ink-3)' : '') }, h('b', null, e.d + ' '), e.x); }
  function passed(k) { return ORD.filter(function (e) { return (k == null || e.k === k) && e.t <= st.t + 1e-9; }); }

  function drawCards(np) {
    var m = Math.floor(st.t + 1e-6), inFT = st.t > FT0 && st.t < FT1, a = last[0] && Math.floor(last[0].t) === m, c = last[1] && Math.floor(last[1].t) === m;
    var key = np + (a ? 100 : 0) + (c ? 200 : 0) + (inFT ? 1e3 : 0) + 1e4 * st.fid;   // changes only when what the cards show changes
    if (key === lastKey) return;
    lastKey = key; cards.textContent = '';
    if (st.focus) {
      var fb = cards.appendChild(h('div', { style: CARD }));
      st.focus.forEach(function (i) { fb.appendChild(line(EV[i], EV[i].t > st.t + 1e-9)); });
      return;
    }
    [0, 1].forEach(function (k) {
      var p = passed(k), now = p.filter(function (e) { return Math.floor(e.t) === m; }), box = cards.appendChild(h('div', { style: CARD + (k ? ';border-left-color:var(--ink-2)' : '') }));
      box.appendChild(h('p', { style: 'margin:0;font-size:.74rem;color:var(--ink-3)' }, (k ? 'ไทย' : 'โลก') + (now.length ? ' · เดือนนี้' : p.length ? ' · ล่าสุด' : '')));
      if (now.length) now.forEach(function (e) { box.appendChild(line(e)); });
      else box.appendChild(p.length ? line(p[p.length - 1], true) : h('p', { style: 'margin:0;color:var(--ink-3)' }, 'ยังไม่มีเหตุการณ์ในแถบนี้'));
      if (k && !now.length && inFT) box.appendChild(h('p', { style: 'margin:.2rem 0 0' }, 'ระหว่างนี้: ขบวนการเสรีไทย (ในประเทศมีนายปรีดี พนมยงค์ เป็นผู้นำ) ร่วมมือกับฝ่ายพันธมิตร ส่งข่าวกรองและเตรียมกำลังต่อต้านญี่ปุ่น'));
    });
  }
  function draw() {                       // runs every frame while playing: no allocations here
    var x = X(st.t), np = 0, i, e, on;
    cur.setAttribute('x1', x); cur.setAttribute('x2', x); knob.setAttribute('cx', x);
    ftBar.setAttribute('x2', X(api.clamp(st.t, FT0, FT1)));
    last[0] = last[1] = null;
    for (i = 0; i < EV.length; i++) {
      e = EV[i];
      on = (e.t <= st.t + 1e-9 ? 1 : 0) + (st.focus && st.focus.indexOf(i) < 0 ? 2 : 0);
      if (on & 1) { np++; last[e.k] = e; }
      if (on === e.on) continue;
      e.on = on;
      e.dot.setAttribute('style', (on & 1 ? 'fill:var(--c);stroke:var(--panel);stroke-width:1' : 'fill:var(--panel);stroke:var(--ink-3);stroke-width:1.2') + (on & 2 ? ';opacity:.3' : ''));
    }
    for (i = 0; i < 2; i++) {
      e = last[i];
      rings[i].style.display = e ? '' : 'none';
      if (e) { rings[i].setAttribute('cx', X(e.t)); rings[i].setAttribute('cy', i ? 94 : 46); }
    }
    drawCards(np);
  }
  function report() {
    var p = passed(), e = p[p.length - 1];
    ro.set('ph', st.t < WAR0 ? 'ก่อนสงคราม (ช่วงสาเหตุ)' : st.t < WAR1 ? 'ระหว่างสงคราม' : 'หลังสงคราม');
    ro.set('n', p.length + '/' + EV.length);
    if (!st.focus) api.status(mname(Math.floor(st.t + 1e-6)) + ': ' + (e ? 'ล่าสุดคือ ' + e.d + ' ' + e.x : 'ยังไม่มีเหตุการณ์ กด “เล่น” หรือเลื่อนแถบเดือน'));
  }
  function setT(t, auto) {
    st.t = api.clamp(t, 0, TMAX);
    var m = Math.floor(st.t + 1e-6);
    if (m !== lastM) { lastM = m; sl.set(m, true); sl.input.setAttribute('aria-valuetext', mname(m)); }
    draw();
    if (!auto) report();
  }

  var lp = api.loop(function (dt) {
    if (hold > 0) { hold -= dt; if (hold <= 0 && st.t >= TMAX) stopPlay(); return; }
    var nt = st.t + 12 * dt, i;
    for (i = 0; i < ORD.length; i++) if (ORD[i].t > st.t + 1e-9) { if (ORD[i].t <= nt) { nt = ORD[i].t; hold = 0.75; } break; }
    if (nt >= TMAX) { nt = TMAX; hold = 0.01; }
    setT(nt, true);
    if (hold > 0) report();
  });
  function play() { if (st.t >= TMAX) setT(0, true); st.focus = null; st.fid = 0; hold = 0; lp.start(); playB.textContent = 'หยุด'; playB.setAttribute('aria-pressed', 'true'); }
  function stopPlay() { lp.stop(); playB.textContent = 'เล่น'; playB.setAttribute('aria-pressed', 'false'); report(); }
  function user() { touched = true; st.focus = null; st.fid = 0; pre.clear(); if (lp.on) stopPlay(); }
  function jump(d) {
    user();
    var e = null, i;
    for (i = 0; i < ORD.length; i++) {
      if (d > 0 && ORD[i].t > st.t + 1e-6) { e = ORD[i]; break; }
      if (d < 0 && ORD[i].t < st.t - 1e-6) e = ORD[i];
    }
    setT(e ? e.t : (d > 0 ? TMAX : 0), false);
  }

  var sl = api.slider({ label: 'เดือน', min: 0, max: 215, step: 1, value: 0, format: mname, onInput: function (v) { user(); setT(v + 0.999, false); } });
  var playB = api.button('เล่น', function () { if (lp.on) user(); else { touched = true; pre.clear(); play(); } }, { primary: true });
  playB.setAttribute('aria-pressed', 'false');
  var pre = api.presets([
    { label: 'ตัวอย่างที่ 1: วิกฤต 1929 → สงคราม', f: [0, 2, 4, 6], t: 6, s: 'ตัวอย่างที่ 1: วิกฤต 1929 ช่วยให้เผด็จการขึ้นสู่อำนาจและขยายดินแดน ขณะที่ฝ่ายที่ควรยับยั้งอ่อนแอเกินกว่าจะหยุดได้' },
    { label: 'ตัวอย่างที่ 2: ไทยพ้นสถานะผู้แพ้', f: [23, 24, 25, 26, 27], t: -1, s: 'ตัวอย่างที่ 2: การทูตของเสนีย์ ผลงานของเสรีไทย และประกาศสันติภาพ ทำให้ไทยพ้นสถานะผู้แพ้สงคราม' },
    { label: '8 ธ.ค. 1941 สองแถบ', f: [9, 21, 22], t: 22, s: '7 ธ.ค. 1941 ที่ฮาวายตรงกับ 8 ธ.ค. ตามเวลาไทย วันเดียวกับที่ญี่ปุ่นยกพลขึ้นบกในไทยและมลายู แล้วไทยทำสัญญาพันธไมตรีกับญี่ปุ่น 21 ธ.ค.' },
    { label: 'จุดเปลี่ยน 1942–1943', f: [10, 11, 12, 13], t: 13, s: 'จุดเปลี่ยนสามสนาม: มิดเวย์ = ทะเล (แปซิฟิก) เอล อาลาเมน = ทะเลทราย (แอฟริกาเหนือ) สตาลินกราด = หิมะ (โซเวียต)' }
  ], function (p, i) {
    touched = true; if (lp.on) stopPlay();
    st.focus = p.f; st.fid = i + 1; setT(p.t < 0 ? TMAX : EV[p.t].t, false); api.status(p.s);
  });
  api.add(pre);
  var prevB = api.button('← ก่อนหน้า', function () { jump(-1); }), nextB = api.button('ถัดไป →', function () { jump(1); });
  prevB.setAttribute('aria-label', 'เหตุการณ์ก่อนหน้า'); nextB.setAttribute('aria-label', 'เหตุการณ์ถัดไป');
  api.controls([sl.el, api.row([prevB, playB, nextB])]);
  var ro = api.readouts([{ id: 'ph', label: 'ช่วงเวลา' }, { id: 'n', label: 'เหตุการณ์ที่ผ่านแล้ว' }]);
  api.note('ปีเป็น ค.ศ. (บวก 543 เป็น พ.ศ.) เหตุการณ์ที่เนื้อหาระบุแค่ปี วางจุดไว้ที่เดือนจริงของเหตุการณ์นั้น');

  setT(0, false);
  if (!api.reduced && window.IntersectionObserver) {       // autoplay once, when the figure is mostly on screen
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); if (!touched) play(); } }, { threshold: 0.6 });
    io.observe(svg);
  }
});
