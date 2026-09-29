/* Magnitudes (topic sc-starprop). Two figures share this sim; data-panel picks one.
   compare:  b1/b2 = 100^((m2 - m1)/5) = 2.512^(m2 - m1); disc area proportional to brightness.
   distance: m = M + 5 log10(d/10), brightness vs 10 pc = (10/d)^2, L/Lsun = 2.512^(4.8 - M) (visual light, Sun M = +4.8 as in the text). */
M6SIM.register('magnitude-brightness', function (root, api) {
  var W = 360;
  function el(p, tag, a, txt) { var e = api.s(tag, a, txt); p.appendChild(e); return e; }
  function at(e, o) { for (var k in o) e.setAttribute(k, o[k]); }
  function sg(v, d) { v = +v.toFixed(d); return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d); }
  function mf(v) { return sg(v, Math.abs(v * 10 - Math.round(v * 10)) > 1e-6 ? 2 : 1); }
  function sf(x, n) { var v = Number(x.toPrecision(n)); return api.fmt(v, Math.max(0, n - 1 - Math.floor(Math.log10(v)))).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }   // n sig. figs
  function ratio(r) { return r < 3 ? r.toFixed(3) : r < 100 ? r.toFixed(1) : sf(r, 3); }
  var svg = api.svg(W, 252, '');
  svg.style.maxWidth = '560px';
  api.stage(svg);
  if (api.box.getAttribute('data-panel') === 'distance') distance(); else compare();

  /* shared magnitude number line: x0..x1 covers lo..hi */
  function ruler(y, lo, hi, x0, x1, step, lab) {
    var X = function (m) { return x0 + (m - lo) / (hi - lo) * (x1 - x0); };
    el(svg, 'line', { class: 'ink', x1: x0, y1: y, x2: x1, y2: y });
    for (var m = lo; m <= hi; m++) {
      var big = (m - lo) % step === 0;
      el(svg, 'line', { class: 'ink', x1: X(m), x2: X(m), y1: y - (big ? 5 : 3), y2: y + (big ? 5 : 3) });
      if (big) el(svg, 'text', { x: X(m), y: y + lab, class: 'sm mid' }, sg(m, 0));
    }
    return X;
  }

  function compare() {
    var st = { m1: 1, m2: 4 }, X, R0 = 50;
    svg.setAttribute('aria-label', 'ดาว A และ B บนท้องฟ้ากลางคืน พื้นที่วงกลมแทนความสว่าง และเส้นจำนวนโชติมาตรที่เลขน้อยอยู่ซ้าย (สว่างกว่า)');
    el(svg, 'rect', { x: 2, y: 2, width: 356, height: 150, rx: 10, fill: '#0B1224', style: 'stroke:var(--line)' });
    var g = el(el(svg, 'defs'), 'radialGradient', { id: 'sci1-star' });
    [['0', '#FFFFFF'], ['.55', '#FFF3C4'], ['1', '#FFD36B']].forEach(function (s) { el(g, 'stop', { offset: s[0], 'stop-color': s[1] }); });
    var sky = '#E9EEFA', S = [95, 265].map(function (x, i) {
      el(svg, 'text', { x: x, y: 19, class: 'mid', style: 'fill:' + sky }, 'ดาว ' + 'AB'[i]);
      return { disc: el(svg, 'circle', { cx: x, cy: 82, fill: 'url(#sci1-star)' }), lab: el(svg, 'text', { x: x, y: 146, class: 'mid', style: 'fill:' + sky }) };
    });
    var mid1 = el(svg, 'text', { x: 180, y: 78, class: 'mid sm', style: 'fill:' + sky }), mid2 = el(svg, 'text', { x: 180, y: 96, class: 'mid', style: 'fill:#FFD36B;font-weight:600' });
    X = ruler(180, -2, 8, 30, 330, 1, 16);
    var mk = ['A', 'B'].map(function (t) { return { tri: el(svg, 'path', { class: 'fill-ink' }), t: el(svg, 'text', { class: 'mid halo' }, t) }; });
    el(svg, 'text', { x: 30, y: 214, class: 'sm' }, '← สว่างกว่า');
    el(svg, 'text', { x: 180, y: 214, class: 'sm mid' }, 'โชติมาตรปรากฏ m');
    el(svg, 'text', { x: 330, y: 214, class: 'sm end' }, 'จางกว่า →');
    el(svg, 'text', { x: 180, y: 240, class: 'mid acc-t' }, 'ต่างกัน 1 = 2.512 เท่า · ต่างกัน 5 = 100 เท่า');

    function upd() {
      var m = [st.m1, st.m2], dm = st.m2 - st.m1, r = Math.pow(10, 0.4 * Math.abs(dm)), br = dm > 0 ? 'A' : 'B', dim = dm > 0 ? 'B' : 'A';
      S.forEach(function (s, i) { at(s.disc, { r: Math.max(0.6, R0 * Math.pow(10, -0.2 * (m[i] + 2))) }); s.lab.textContent = 'm = ' + mf(m[i]); });
      var xa = X(st.m1), xb = X(st.m2), sep = Math.abs(xa - xb) < 14 ? (xa <= xb ? 7 : -7) : 0;
      mk.forEach(function (k, i) { var x = i ? xb : xa, o = i ? sep : -sep; at(k.tri, { d: 'M' + x + ' 176l-5-9h10z' }); at(k.t, { x: x + o, y: 163 }); });
      var same = Math.abs(dm) < 0.005;
      mid1.textContent = same ? 'สว่าง' : br + ' สว่างกว่า';
      mid2.textContent = same ? 'เท่ากัน' : '×' + ratio(r);
      lbl.textContent = same ? 'สว่างกว่ากี่เท่า' : 'ดาว ' + br + ' สว่างกว่า ' + dim;
      ro.set('who', same ? 'เท่ากัน' : br + ' (เลขน้อยกว่า)');
      ro.set('dm', Math.abs(dm).toFixed(2).replace(/0$/, '') + ' โชติมาตร');
      ro.set('r', same ? '1 เท่า' : ratio(r) + ' เท่า');
      ro.set('calc', '2.512^' + Math.abs(dm).toFixed(2).replace(/0$/, '') + ' ≈ ' + ratio(r));
      api.status(same ? 'โชติมาตรเท่ากัน ดาวทั้งสองจึงดูสว่างเท่ากัน'
        : 'ดาว ' + br + ' (m = ' + mf(m[br === 'A' ? 0 : 1]) + ') สว่างกว่าดาว ' + dim + ' (m = ' + mf(m[br === 'A' ? 1 : 0]) + ') ราว ' + ratio(r) + ' เท่า เพราะต่างกัน ' + Math.abs(dm).toFixed(2).replace(/0$/, '') + ' โชติมาตร' +
          (Math.abs(Math.abs(dm) - 5) < 0.005 ? ' ต่างกัน 5 จึงเป็น 100 เท่าพอดี' : Math.abs(Math.abs(dm) - 10) < 0.005 ? ' ต่างกัน 10 = 100 × 100 = 10,000 เท่า' : '') + ' (เลขน้อยกว่า = สว่างกว่า)');
    }
    var pre = api.presets([
      { label: 'ตัวอย่าง: +1 กับ +4', a: 1, b: 4 }, { label: 'ต่างกัน 5: −1 กับ +4', a: -1, b: 4 },
      { label: 'ซิริอุส −1.46 กับดาวจางสุด +6', a: -1.46, b: 6 }, { label: 'ต่างกัน 10: −2 กับ +8', a: -2, b: 8 }
    ], function (p) { st.m1 = p.a; st.m2 = p.b; s1.set(p.a, true); s2.set(p.b, true); upd(); });
    api.add(pre);
    var o = { min: -2, max: 8, step: 0.01, format: mf, hint: 'เลื่อนไปซ้าย (เลขน้อยลง) = สว่างขึ้น' };
    var s1 = api.slider(Object.assign({ label: 'ดาว A: โชติมาตรปรากฏ m₁', value: st.m1, onInput: function (v) { st.m1 = v; pre.clear(); upd(); } }, o));
    var s2 = api.slider(Object.assign({ label: 'ดาว B: โชติมาตรปรากฏ m₂', value: st.m2, onInput: function (v) { st.m2 = v; pre.clear(); upd(); } }, o));
    api.controls([s1.el, s2.el]);
    var ro = api.readouts([{ id: 'who', label: 'ดูสว่างกว่า' }, { id: 'dm', label: 'ต่างกัน' }, { id: 'r', label: '' }, { id: 'calc', label: 'คิดจาก 2.512^(ผลต่าง)' }]);
    var lbl = ro.el.querySelectorAll('.sim-rl')[2];
    upd();
    pre.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
  }

  function distance() {
    var EXC = 'ตรงกับตัวอย่างดาว C ที่ให้ m = +7 และ d = 100 pc แล้วหาได้ M = +2', st = { M: 2, d: 100 }, cy = 62, u = 92, s = 20, ex = EXC;
    svg.setAttribute('aria-label', 'แสงจากดาวกระจายบนพื้นที่ 1, 4 และ 9 ช่องที่ระยะ d, 2d และ 3d และเส้นจำนวนโชติมาตรแสดง M กับ m');
    el(svg, 'text', { x: 4, y: 16, class: 'sm' }, 'แสงเท่าเดิม กระจายบนพื้นที่กว้างขึ้น');
    function P(X, y, z) { return (22 + X + 0.5 * z).toFixed(1) + ' ' + (cy - y - 0.3 * z).toFixed(1); }   // oblique view of a screen square
    var h3 = 1.5 * s, rays = '';
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) { rays += 'M22 ' + cy + 'L' + P(3 * u, c[0] * h3, c[1] * h3); });
    el(svg, 'path', { class: 'dim', d: rays });
    var labs = [];
    [1, 2, 3].forEach(function (k) {
      var X = k * u, h = k * s / 2, d = 'M' + P(X, h, -h) + 'L' + P(X, h, h) + 'L' + P(X, -h, h) + 'L' + P(X, -h, -h) + 'Z';
      for (var j = 1; j < k; j++) { var q = -h + j * s; d += 'M' + P(X, q, -h) + 'L' + P(X, q, h) + 'M' + P(X, -h, q) + 'L' + P(X, h, q); }
      el(svg, 'path', { d: d, fill: '#FFC940', 'fill-opacity': (0.9 / (k * k)).toFixed(3), style: 'stroke:var(--ink-2);stroke-width:1' });
      el(svg, 'text', { x: 22 + X, y: 132, class: 'sm mid' }, k * k + ' ช่อง' + (k > 1 ? ' → 1/' + k * k : ''));
      labs.push([el(svg, 'text', { x: 22 + X, y: 118, class: 'sm mid' }), el(svg, 'text', { x: 22 + X, y: 146, class: 'mid acc-t' })]);
    });
    el(svg, 'circle', { cx: 22, cy: cy, r: 7, fill: '#FFC940', style: 'stroke:var(--ink);stroke-width:1' });
    var Y = 198, X = ruler(Y, -15, 25, 20, 340, 5, 31), x6 = X(6);   // covers every reachable m (-13..+22)
    el(svg, 'line', { class: 'dim', x1: x6, x2: x6, y1: Y - 8, y2: Y + 19 });
    el(svg, 'text', { x: x6, y: Y + 49, class: 'sm mid' }, 'ขีดจำกัดตาเปล่า +6');
    el(svg, 'text', { x: 20, y: Y + 49, class: 'sm' }, '← สว่างกว่า');
    el(svg, 'text', { x: 340, y: Y + 49, class: 'sm end' }, 'จางกว่า →');
    var br = el(svg, 'path', { class: 'acc', fill: 'none' }), brT = el(svg, 'text', { y: Y - 20, class: 'sm mid acc-t halo' });
    var mM = el(svg, 'circle', { r: 5, cy: Y, class: 'fill-panel' }), mm = el(svg, 'circle', { r: 5, cy: Y, style: 'fill:var(--c)' });
    var tM = el(svg, 'text', { y: Y + 17, class: 'mid halo' }, 'M'), tm = el(svg, 'text', { y: Y + 17, class: 'mid halo acc-t' }, 'm');

    function pc(d) { return d < 10 ? d.toFixed(2) : d < 100 ? d.toFixed(1) : api.fmt(d); }
    function upd() {
      var M = st.M, d = st.d, dm = 5 * Math.log10(d / 10), m = M + dm, f = d / 10;
      labs.forEach(function (l, i) { l[0].textContent = (i ? i + 1 : '') + 'd = ' + pc(d * (i + 1)) + ' pc'; l[1].textContent = 'm = ' + sg(m + 5 * Math.log10(i + 1), 2); });
      var xM = Math.max(14, Math.min(346, X(M))), xm = Math.max(14, Math.min(346, X(m))), far = Math.abs(xm - xM) > 3;
      at(mM, { cx: xM }); at(mm, { cx: xm });
      var sep = Math.abs(xm - xM) < 14 ? (xm >= xM ? 7 : -7) : 0;
      at(tM, { x: xM - sep }); at(tm, { x: xm + sep });
      br.style.display = far ? '' : 'none';
      var ah = xm + (xm > xM ? -5 : 5);
      at(br, { d: 'M' + xM + ' ' + (Y - 7) + 'V' + (Y - 14) + 'H' + xm + 'V' + (Y - 7) + 'M' + ah + ' ' + (Y - 17) + 'L' + xm + ' ' + (Y - 14) + 'L' + ah + ' ' + (Y - 11) });
      at(brT, { x: Math.max(68, Math.min(292, (xM + xm) / 2)) }); brT.textContent = '5 log(d/10) = ' + sg(dm, 2);
      var b = f > 1 ? '1/' + sf(f * f, 3) + ' เท่า' : sf(1 / (f * f), 3) + ' เท่า', L = Math.pow(10, 0.4 * (4.8 - M));
      ro.set('m', sg(m, 2)); ro.set('dm', sg(dm, 2)); ro.set('b', Math.abs(f - 1) < 1e-9 ? '1 เท่า (m = M)' : b);
      ro.set('L', '≈ ' + sf(L, 2) + ' เท่า'); ro.set('eye', m <= 6 ? 'มองเห็น (m ≤ +6)' : 'มองไม่เห็น (m > +6)');
      api.status('ดาวที่มี M = ' + sg(M, 2) + ' อยู่ห่าง ' + pc(d) + ' pc ' +
        (Math.abs(f - 1) < 1e-9 ? 'คือ 10 pc พอดี จึงได้ m = M = ' + sg(m, 2)
          : (f > 1 ? 'ไกลกว่า 10 pc อยู่ ' + sf(f, 3) + ' เท่า แสงจึงจางลง ' + sf(f * f, 3) + ' เท่า' : 'ใกล้กว่า 10 pc จึงสว่างกว่าตอนอยู่ที่ 10 pc ' + sf(1 / (f * f), 3) + ' เท่า') +
            ' ได้ m = ' + sg(M, 2) + ' + 5 log(' + pc(d) + '/10) = ' + sg(m, 2)) + (ex ? ' · ' + ex : ''));
    }
    var pre = api.presets([
      { label: 'ตัวอย่าง: ดาว C', M: 2, d: 100, ex: EXC },
      { label: 'ดวงอาทิตย์ที่ 10 pc', M: 4.8, d: 10, ex: 'ถ้าย้ายดวงอาทิตย์ไปไว้ที่ 10 pc จะเห็นเป็นดาวจางๆ ดวงหนึ่ง' },
      { label: 'ซิริอุส A', M: 1.43, d: 2.64, ex: 'ซิริอุส A อยู่ใกล้ จึงเป็นดาวฤกษ์ที่ดูสว่างที่สุดในท้องฟ้ากลางคืน' },
      { label: 'บีเทลจุส (ค่าประมาณ)', M: -5.85, d: 168, ex: 'ค่า M และ d จาก Wikipedia (ดาวแปรแสง m จริงอยู่ราว 0.0 ถึง +1.6) บีเทลจุสดูจางกว่าซิริอุส แต่ M น้อยกว่าราว 7 จึงส่องสว่างจริงมากกว่ามาก (เฉพาะแสงที่ตาเห็นราว 800 เท่า รวมอินฟราเรดแล้วยิ่งมากกว่านี้)' }
    ], function (p) { st.M = p.M; st.d = p.d; ex = p.ex; sM.set(p.M, true); sD.set(Math.log10(p.d), true); upd(); });
    api.add(pre);
    var sM = api.slider({ label: 'โชติมาตรสัมบูรณ์ M', min: -8, max: 12, step: 0.01, value: st.M, format: mf, hint: 'ความสว่างถ้าดาวอยู่ห่าง 10 pc (M น้อย = ส่องสว่างจริงมาก)', onInput: function (v) { st.M = v; ex = null; pre.clear(); upd(); } });
    var sD = api.slider({ label: 'ระยะห่าง d', min: 0, max: 3, step: 0.001, value: 2, format: function (v) { var d = Number(Math.pow(10, v).toPrecision(3)); return pc(d) + ' pc (' + sf(d * 3.26, 3) + ' ปีแสง)'; }, hint: 'สเกลลอการิทึม: 1, 10, 100, 1000 pc ห่างเท่ากัน', onInput: function (v) { st.d = Number(Math.pow(10, v).toPrecision(3)); ex = null; pre.clear(); upd(); } });
    api.controls([sM.el, sD.el]);
    var ro = api.readouts([{ id: 'm', label: 'โชติมาตรปรากฏ m' }, { id: 'dm', label: 'm − M = 5 log(d/10)' }, { id: 'b', label: 'ความส่องสว่าง เทียบตอนอยู่ที่ 10 pc' },
      { id: 'L', label: 'กำลังส่องสว่าง (แสงที่ตาเห็น) เทียบดวงอาทิตย์' }, { id: 'eye', label: 'ตาเปล่า' }]);
    upd();
    pre.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
  }
});
