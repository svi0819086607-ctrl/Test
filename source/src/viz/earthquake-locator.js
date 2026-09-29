/* Epicentre locator (sc-hazard): d = (tS - tP) x vP vS / (vP - vS) = (tS - tP) x 8.4 km with vP = 6, vS = 3.5 km/s.
 Map 600 x 400 km at 0.6 px/km; seismograms 0-110 s after hh:mm:00. */
M6SIM.register('earthquake-locator', function fn(root, api) {
  var s = api.s, uid = 'eql' + (fn.n = (fn.n || 0) + 1), VP = 6, VS = 3.5, K = VP * VS / (VP - VS);
  var KM = 0.6, X0 = 58, PX = (352 - 58) / 110, TOL = 5, NM = ['A', 'B', 'C'], E1 = [330, 200];
  function pol(d, a) { a *= Math.PI / 180; return [E1[0] + d * Math.cos(a), E1[1] + d * Math.sin(a)]; }
  var STA = [pol(210, 210), pol(168, 132.5), pol(126, 352.5)]; // textbook case: S-P 25, 20, 15 s
  var EASY = [273.021, 78.283]; // S-P 15, 30, 25 s
  var sc, r = [0, 0, 0], seed = 1, shown = false, playing = false, anim = 0, tEnd = 0, lastSec = -1, tw = null, goal = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(sec) { // sec after sc.h:sc.m:00
    var t = Math.round(sec * 10) / 10, mi = Math.floor(t / 60), ss = Math.round((t - 60 * mi) * 10) / 10, m = sc.m + mi;
    return pad((sc.h + Math.floor(m / 60)) % 24) + ':' + pad(m % 60) + ':' + (ss % 1 === 0 ? pad(ss) : (ss < 10 ? '0' : '') + ss.toFixed(1));
  }
  function f1(x) { return x.toFixed(1); }
  function T(x, y, txt, cls, st) { return s('text', { x: x, y: y, class: cls || null, style: st || null }, txt); }
  function at(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  function add(el) { svg.appendChild(el); return el; }
  function dist(p, e) { return Math.hypot(p[0] - e[0], p[1] - e[1]); }
  function mirror(e, i, j) { // e reflected in line ij = 2nd crossing of circles i, j
    var a = STA[i], b = STA[j], dx = b[0] - a[0], dy = b[1] - a[1], t = ((e[0] - a[0]) * dx + (e[1] - a[1]) * dy) / (dx * dx + dy * dy);
    return [2 * (a[0] + t * dx) - e[0], 2 * (a[1] + t * dy) - e[1]];
  }
  var BOX = STA.map(function (p) { var x = p[0] * KM, y = p[1] * KM; return [x - 8, y - 18, x + 19, y + 5]; }).concat([[0, 0, 152, 20], [219, 0, 360, 34]]);
  function spot(x, y) { // star label: first of right/left/below/above clear of stations, headers, map edge
    var W = 88, c = [[x + 10, y + 4, 'start', x + 10], [x - 10, y + 4, 'end', x - 10 - W], [x, y + 24, 'middle', x - W / 2], [x, y - 14, 'middle', x - W / 2]];
    for (var i = 0; i < 4; i++) {
      var q = c[i], l = q[3], t = q[1] - 12, b = q[1] + 5;
      if (l >= 2 && l + W <= 358 && t >= 0 && b <= 240 && !BOX.some(function (o) { return l < o[2] && l + W > o[0] && t < o[3] && b > o[1]; })) return q;
    }
    return c[x > 250 ? 1 : 0];
  }

  /* ---------- picture ---------- */
  var svg = api.svg(360, 410, 'แผนที่จำลองสถานีวัดแผ่นดินไหว A B C และไซสโมแกรมของแต่ละสถานี');
  var clipT = s('rect', { x: 0, y: 258, width: 360, height: 132 });
  add(s('defs', null, s('clipPath', { id: uid + 'm' }, s('rect', { width: 360, height: 240 })), s('clipPath', { id: uid + 't' }, clipT)));
  var grid = '';
  for (var g = 60; g < 360; g += 60) grid += 'M' + g + ' 0V240' + (g < 240 ? 'M0 ' + g + 'H360' : '');
  add(s('path', { d: grid, fill: 'none', style: 'stroke:var(--line)' }));
  var mapG = add(s('g', { 'clip-path': 'url(#' + uid + 'm)' }));
  var circ = STA.map(function (p) { return mapG.appendChild(s('circle', { class: 'acc', cx: f1(p[0] * KM), cy: f1(p[1] * KM) })); });
  var wS = mapG.appendChild(s('circle', { class: 'ink', 'stroke-dasharray': '5 4' })), wP = mapG.appendChild(s('circle', { class: 'acc' }));
  var qm = [0, 1].map(function () { return mapG.appendChild(s('g', null, s('circle', { r: 7, class: 'fill-panel' }), T(0, 4.5, '?', 'sm mid', 'font-weight:700'))); });
  var sp = '';
  for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3.4 : 8; sp += (k ? 'L' : 'M') + f1(rr * Math.cos(a)) + ' ' + f1(rr * Math.sin(a)); }
  var star = mapG.appendChild(s('path', { class: 'fill-bad', d: sp + 'Z', style: 'stroke:var(--panel);stroke-width:1.2' }));
  var starLab = mapG.appendChild(T(0, 0, 'จุดเหนือศูนย์เกิด', 'sm halo'));
  STA.forEach(function (p, i) {
    var x = p[0] * KM, y = p[1] * KM;
    add(s('path', { class: 'fill-ink', d: 'M' + f1(x) + ' ' + f1(y - 7) + 'l6.5 11h-13z' }));
    add(T(x + 8, y - 5, NM[i], 'halo', 'font-weight:700'));
  });
  add(T(6, 15, 'แผนที่จำลอง ช่องละ 100 กม.', 'sm halo')); // above the circles
  var leg = add(T(354, 15, 'คลื่น P (ทึบ) · คลื่น S (ประ)', 'sm end halo')), tLab = add(T(354, 30, '', 'sm end halo'));
  add(T(6, 254, 'S−P', 'sm'));
  var axisLab = add(T(X0, 254, '', 'sm')), trG = s('g', { 'clip-path': 'url(#' + uid + 't)' });
  var strips = NM.map(function (n, i) {
    var top = 262 + i * 42, o = { base: top + 24 };
    add(s('line', { x1: X0, x2: 352, y1: o.base, y2: o.base, style: 'stroke:var(--line)' }));
    add(T(6, top + 19, n, null, 'font-weight:700'));
    o.lag = add(T(6, top + 36, '', 'sm', 'font-size:12px'));
    o.tr = trG.appendChild(s('path', { fill: 'none', style: 'stroke:var(--ink-2);stroke-width:.9;stroke-linejoin:round' }));
    o.lp = add(s('line', { class: 'acc', 'stroke-width': 1.5, y1: top + 1, y2: top + 40 }));
    o.ls = add(s('line', { class: 'ink', 'stroke-width': 1.5, 'stroke-dasharray': '3 2', y1: top + 1, y2: top + 40 }));
    o.tp = add(T(0, top + 9, 'P', 'sm acc-t halo'));
    o.ts = add(T(0, top + 9, 'S', 'sm halo', 'font-weight:600'));
    return o;
  });
  add(trG);
  var cur = add(s('line', { class: 'stroke-bad', 'stroke-width': 1.2, y1: 258, y2: 388 }));
  for (var tk = 0; tk <= 100; tk += 20) {
    add(s('line', { x1: X0 + tk * PX, x2: X0 + tk * PX, y1: 388, y2: 392, class: 'ink', 'stroke-width': 1 }));
    add(T(X0 + tk * PX, 402, String(tk), 'sm mid'));
  }
  function trace(tp, ts, sd, y) { // noise, then P, then larger S
    var rnd = api.rng(sd), d = '', a, v, sg = 1;
    for (var t = 0; t <= 110; t += 0.25) {
      a = 0.6 + (t >= tp ? 5 * Math.exp(-(t - tp) / 7) : 0) + (t >= ts ? 12 * Math.exp(-(t - ts) / 10) : 0);
      v = sg * a * (0.35 + 0.65 * rnd()); sg = -sg;
      d += (d ? 'L' : 'M') + f1(X0 + t * PX) + ' ' + f1(y - Math.max(-14, Math.min(14, v)));
    }
    return d;
  }

  /* ---------- scenarios ---------- */
  function setScenario(e, h, m, s0, sd) {
    var d = STA.map(function (p) { return dist(p, e); });
    var tp = d.map(function (x) { return Math.round((s0 + x / VP) * 10) / 10; }), ts = d.map(function (x) { return Math.round((s0 + x / VS) * 10) / 10; });
    sc = { e: e, h: h, m: m, s0: s0, d: d, tp: tp, ts: ts, lag: tp.map(function (x, i) { return Math.round((ts[i] - x) * 10) / 10; }) };
    axisLab.textContent = 'ไซสโมแกรม: วินาทีหลัง ' + pad(h) + ':' + pad(m) + ':00 น.';
    strips.forEach(function (o, i) {
      var xp = f1(X0 + tp[i] * PX), xs = f1(X0 + ts[i] * PX);
      o.tr.setAttribute('d', trace(tp[i], ts[i], sd + i, o.base));
      at(o.lp, { x1: xp, x2: xp }); at(o.ls, { x1: xs, x2: xs }); o.tp.setAttribute('x', +xp + 2); o.ts.setAttribute('x', +xs + 2);
      o.lag.textContent = sc.lag[i].toFixed(1) + ' วิ';
    });
    tEnd = Math.max.apply(null, ts) - s0 + 4;
    var x = e[0] * KM, y = e[1] * KM, q = spot(x, y);
    star.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y) + ')');
    at(starLab, { x: f1(q[0]), y: f1(q[1]), 'text-anchor': q[2] });
    at(wP, { cx: f1(x), cy: f1(y) }); at(wS, { cx: f1(x), cy: f1(y) });
  }
  function good(e) { // 45-300 km from each station; some pair crosses at > 31 deg; each 2nd crossing on the map, > 40 km off
    var ds = STA.map(function (p) { return dist(p, e); }), an = STA.map(function (p) { return Math.atan2(p[1] - e[1], p[0] - e[0]); }), best = 0, two = true;
    [[0, 1], [0, 2], [1, 2]].forEach(function (q) {
      var da = Math.abs(an[q[0]] - an[q[1]]) % Math.PI, m = mirror(e, q[0], q[1]);
      best = Math.max(best, Math.min(da, Math.PI - da));
      two = two && dist(m, e) > 40 && m[0] > 12 && m[0] < 588 && m[1] > 12 && m[1] < 388 && !(m[0] < 260 && m[1] < 40); // clear of the map title
    });
    return two && Math.min.apply(null, ds) >= 45 && Math.max.apply(null, ds) <= 300 && best > 0.55;
  }
  function randomScenario() {
    var rnd = api.rng(seed * 7919 + 13), e, n = 0;
    do { e = [50 + 500 * rnd(), 40 + 320 * rnd()]; } while (!good(e) && ++n < 400);
    setScenario(n >= 400 ? E1 : e, Math.floor(rnd() * 24), Math.floor(rnd() * 60), Math.floor(rnd() * 12), seed * 31);
  }

  /* ---------- state -> picture and text ---------- */
  function okc(i) { return r[i] > 0 && Math.abs(r[i] - sc.d[i]) <= TOL; }
  function draw() {
    var ok = [okc(0), okc(1), okc(2)], nOk = ok[0] + ok[1] + ok[2], pts = [];
    circ.forEach(function (c, i) {
      at(c, { r: f1(Math.max(0, r[i]) * KM), 'stroke-width': ok[i] ? 2.6 : 1.8, 'stroke-dasharray': ok[i] ? 'none' : '6 4' });
      c.style.display = r[i] >= 1 && !playing ? '' : 'none';
    });
    // exact crossings of the 2 correct circles (drawn radii are within 5 km)
    if (nOk === 2 && !playing) { var pr = ok[0] ? (ok[1] ? [0, 1] : [0, 2]) : [1, 2]; pts = [sc.e, mirror(sc.e, pr[0], pr[1])]; }
    qm.forEach(function (q, j) { // after the reveal the star replaces one '?'
      var p = pts[j], on = p && !(shown && dist(p, sc.e) < 15);
      q.style.display = on ? '' : 'none';
      if (on) q.setAttribute('transform', 'translate(' + f1(p[0] * KM) + ' ' + f1(p[1] * KM) + ')');
    });
    star.style.display = starLab.style.display = (shown || nOk === 3) ? '' : 'none';
    wP.style.display = wS.style.display = leg.style.display = tLab.style.display = cur.style.display = playing ? '' : 'none';
    if (!playing) clipT.setAttribute('width', 360);
  }
  function km(i) { return Math.round(sc.lag[i] * K); }
  function report() {
    var ok = [okc(0), okc(1), okc(2)], nOk = ok[0] + ok[1] + ok[2], o0 = clock(sc.s0), names = [];
    sl.forEach(function (o, i) {
      o.hint.textContent = ok[i] ? 'S−P = ' + sc.lag[i].toFixed(1) + ' วิ × 8.4 = ' + km(i) + ' กม. วงนี้ถูกแล้ว'
        : 'P ' + clock(sc.tp[i]) + ' · S ' + clock(sc.ts[i]) + ' → S−P = ' + sc.lag[i].toFixed(1) + ' วิ' + (r[i] >= 1 ? (r[i] > sc.d[i] ? ' (วงใหญ่ไป)' : ' (วงเล็กไป)') : '');
      if (ok[i]) names.push(NM[i]);
    });
    ro.set('n', nOk + ' จาก 3 วง');
    ro.set('o', nOk === 3 || shown ? o0 + ' น.' : '?');
    api.status(playing ? 'คลื่น P (เส้นทึบ) กับ S (เส้นประ) ออกจากจุดเดียวกันพร้อมกัน แต่ P เร็วกว่า ยิ่งไกล S ยิ่งตามหลัง P นาน'
      : nOk === 3 ? 'วงกลม 3 วงตัดกันที่จุดเดียว คือจุดเหนือศูนย์เกิด ห่าง A ' + km(0) + ' กม. B ' + km(1) + ' กม. C ' + km(2) + ' กม. เกิดเวลา ' + o0 + ' น. (เวลาที่ P ถึง A ลบ ระยะ ÷ 6)'
      : nOk === 2 ? 'วงกลม 2 วงตัดกัน 2 จุด (เครื่องหมาย ?) ยังบอกไม่ได้ว่าเป็นจุดไหน ต้องใช้วงของสถานีที่ 3 ชี้ขาด'
      : nOk ? 'วง ' + names[0] + ' ถูกแล้ว จุดเหนือศูนย์เกิดอยู่ที่ไหนสักแห่งบนวงนี้ ตั้งวงของสถานีอื่นต่อ'
      : shown ? 'ดาวสีแดงคือจุดเหนือศูนย์เกิด ลองตั้งรัศมีทุกวงจาก S−P ให้ผ่านจุดนั้น'
      : 'อ่าน S−P ของแต่ละสถานี คูณ 8.4 ได้ระยะ (กม.) แล้วตั้งรัศมีวงกลมรอบสถานีนั้น หรือกด “คำนวณ”');
  }
  function update() { draw(); report(); }
  function setR(v) { r = v.slice(); sl.forEach(function (o, i) { o.set(Math.round(r[i]), true); }); update(); }

  /* ---------- wavefronts; traces appear as the waves arrive ---------- */
  var loop = api.loop(function (dt) {
    anim += Math.max(0, dt) * 10; // 10 s per real second
    if (anim >= tEnd) stopPlay(); else frame();
  });
  function frame() {
    var x = f1(X0 + (sc.s0 + anim) * PX), sec = Math.floor(anim);
    wP.setAttribute('r', f1(anim * VP * KM)); wS.setAttribute('r', f1(anim * VS * KM));
    clipT.setAttribute('width', x); at(cur, { x1: x, x2: x });
    if (sec !== lastSec) { lastSec = sec; tLab.textContent = 'ผ่านไป ' + sec + ' วินาที'; }
  }
  function setPlay(on) { playing = on; playBtn.textContent = on ? 'หยุด' : 'ดูคลื่นเดินทาง'; playBtn.setAttribute('aria-pressed', String(on)); }
  function startPlay() { anim = 0; lastSec = -1; shown = true; setPlay(true); draw(); frame(); report(); loop.start(); }
  function stopPlay() { loop.stop(); setPlay(false); update(); }
  function endTw() { if (tw) { tw.cancel(); tw = null; setR(goal); goal = null; } } // interrupted calc: jump to its result
  function halt() { if (playing) stopPlay(); endTw(); }

  /* ---------- controls ---------- */
  var sl = NM.map(function (n, i) {
    var o = api.slider({ label: 'รัศมีวงกลมรอบ ' + n, min: 0, max: 320, step: 1, value: 0, unit: 'กม.', hint: '-', onInput: function (v) { endTw(); r[i] = v; sl[i].set(v, true); presetsEl.clear(); update(); } });
    o.hint = o.el.querySelector('.sim-hint');
    return o;
  });
  function load(p) { halt(); shown = false; if (p.easy) setScenario(EASY, 10, 0, 0, 101); else setScenario(E1, 10, 0, 0, 11); setR(p.two ? [210, 168, 0] : [0, 0, 0]); }
  var presetsEl = api.presets([{ label: 'ตัวอย่างในบท (A: S−P 25 วิ)' }, { label: 'ง่าย: 15, 30, 25 วิ', easy: 1 }, { label: '2 วงยังไม่พอ', two: 1 }], load);
  function calc() {
    halt(); presetsEl.clear();
    var from = r.slice(), to = goal = sc.lag.map(function (x) { return Math.round(x * K); });
    var t = api.tween(0, 1, 800, function (q) { for (var i = 0; i < 3; i++) r[i] = from[i] + (to[i] - from[i]) * q; draw(); }, function () { tw = goal = null; setR(to); });
    tw = goal ? t : null; // reduced motion: already done
  }
  var playBtn = api.button('ดูคลื่นเดินทาง', function () { if (playing) stopPlay(); else { endTw(); startPlay(); } });
  svg.style.maxWidth = '540px'; // keep text near phone size on wide screens
  api.stage(svg);
  api.add(presetsEl);
  api.controls([sl[0].el, sl[1].el, sl[2].el, api.row([
    api.button('คำนวณ', calc, { primary: true }),
    api.button('ล้างวงกลม', function () { halt(); presetsEl.clear(); setR([0, 0, 0]); }),
    api.button('สุ่มเหตุการณ์ใหม่', function () { halt(); seed++; shown = false; presetsEl.clear(); randomScenario(); setR([0, 0, 0]); }),
    playBtn])]);
  var ro = api.readouts([{ id: 'n', label: 'วงที่ถูก' }, { id: 'o', label: 'เวลาเกิดแผ่นดินไหว' }]);
  setPlay(false);
  load({});
  presetsEl.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
});
