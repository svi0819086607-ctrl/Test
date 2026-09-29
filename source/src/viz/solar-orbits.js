/* Solar-system orbits (sc-solar). a and sidereal periods: NASA planetary fact sheets. Circular orbits, log radial scale,
   planets start in a line so laps are easy to count. Belt 2.2-3.2 au; frost line ~3 au (topic text). */
M6SIM.register('solar-orbits', function (root, api) {
  var W = 360, C = 180, R0 = 16, R1 = 165, s = api.s, lg = Math.log10;
  // [name, short, a (au), period (days), draw radius, colour, type]
  var PL = [['ดาวพุธ', 'พุธ', 0.387, 87.969, 3, '#a3a3a3', 0], ['ดาวศุกร์', 'ศุกร์', 0.723, 224.701, 4, '#e3bb76', 0], ['โลก', 'โลก', 1, 365.256, 4.2, '#3b82f6', 0],
    ['ดาวอังคาร', 'อังคาร', 1.524, 686.98, 3.4, '#d9603b', 0], ['ดาวพฤหัสบดี', 'พฤหัสบดี', 5.203, 4332.589, 7, '#d6a26a', 1], ['ดาวเสาร์', 'เสาร์', 9.537, 10755.699, 6, '#e8c872', 1],
    ['ดาวยูเรนัส', 'ยูเรนัส', 19.191, 30685.4, 5, '#7fd8e3', 2], ['ดาวเนปจูน', 'เนปจูน', 30.069, 60189.018, 5, '#4166f5', 2]];
  var TYPE = ['ดาวเคราะห์หิน', 'ดาวเคราะห์แก๊ส', 'ดาวเคราะห์แก๊ส (น้ำแข็งยักษ์)'];
  var SP = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000], YR = 365.256;
  function rad(a) { return R0 + (R1 - R0) * lg(a / 0.387) / lg(30.069 / 0.387); }
  var st = { day: 0, sp: 6, sel: 2, play: false, target: 0, pre: -1 };
  var svg = api.svg(W, W, 'ระบบสุริยะมองจากด้านบน ดาวเคราะห์ 8 ดวงโคจรรอบดวงอาทิตย์ทวนเข็มนาฬิกา');
  svg.style.maxWidth = '540px';
  function el(g, tag, a, txt) { var e = s(tag, a, txt); g.appendChild(e); return e; }
  var gB = el(svg, 'g'), gP = el(svg, 'g'), gT = el(svg, 'g');
  var b0 = rad(2.2), b1 = rad(3.2), rnd = api.rng(3);
  el(gB, 'circle', { cx: C, cy: C, r: (b0 + b1) / 2, fill: 'none', style: 'stroke:var(--ink-3);stroke-opacity:.14;stroke-width:' + (b1 - b0).toFixed(1) });
  for (var i = 0; i < 150; i++) {
    var ang = rnd() * 6.2832, rr = rad(2.2 + rnd());
    el(gB, 'circle', { cx: (C + rr * Math.cos(ang)).toFixed(1), cy: (C + rr * Math.sin(ang)).toFixed(1), r: 0.8, style: 'fill:var(--ink-3)' });
  }
  var orb = PL.map(function (p) { return el(gB, 'circle', { cx: C, cy: C, r: rad(p[2]).toFixed(1), fill: 'none', style: 'stroke:var(--ink-3);stroke-opacity:.5' }); });
  el(gB, 'circle', { cx: C, cy: C, r: rad(3).toFixed(1), fill: 'none', 'stroke-dasharray': '5 4', style: 'stroke:var(--c);stroke-width:1.5' });
  el(gB, 'text', { class: 'sm mid halo', x: C, y: C - rad(3) - 5 }, 'แนวน้ำแข็ง ~3 au');
  el(gB, 'text', { class: 'sm mid halo', x: C, y: C + b1 - 3 }, 'แถบดาวเคราะห์น้อย 2.2–3.2 au');
  el(gB, 'line', { class: 'dim', x1: C + 12, y1: C, x2: W - 4, y2: C });
  el(gB, 'text', { class: 'sm end halo', x: W - 4, y: C + 26 }, 'แนวเริ่ม');
  el(gB, 'circle', { cx: C, cy: C, r: 13, fill: '#ffcc33', 'fill-opacity': 0.3 });
  el(gB, 'circle', { cx: C, cy: C, r: 8.5, fill: '#ffcc33', stroke: '#d99a00' });
  el(gB, 'text', { class: 'sm end', x: W - 4, y: W - 6 }, 'ระยะใช้สเกลลอการิทึม');
  var blur = [], grp = PL.map(function (p) {
    blur.push(el(gP, 'circle', { cx: C, cy: C, r: rad(p[2]).toFixed(1), fill: 'none', stroke: p[5], 'stroke-width': 2 * p[4], 'stroke-opacity': 0.35, style: 'display:none' }));
    var g = el(gP, 'g');
    if (p[1] === 'เสาร์') el(g, 'ellipse', { rx: 11, ry: 3.6, fill: 'none', stroke: '#c9a959', 'stroke-width': 1.6, transform: 'rotate(-20)' });
    el(g, 'circle', { r: p[4], fill: p[5], stroke: 'rgba(0,0,0,.4)', 'stroke-width': 0.8 });
    return g;
  });
  var ring = s('circle', { class: 'acc', r: 9 }), lab = el(gT, 'text', { class: 'halo' });
  var cnt1 = el(gT, 'text', { class: 'sm halo', x: 4, y: 14 }), cnt2 = el(gT, 'text', { class: 'sm halo', x: 4, y: 28 });

  var pos = PL.map(function () { return [0, 0, 0]; }), lastDt = 1 / 60, shown = -1, labW = 40;
  function draw() {
    PL.forEach(function (p, j) {
      var th = 6.28318 * st.day / p[3], r = rad(p[2]), x = C + r * Math.cos(th), y = C - r * Math.sin(th);
      pos[j][0] = x; pos[j][1] = y; pos[j][2] = th;
      var fast = st.play && 360 * SP[st.sp] * lastDt / p[3] > 40;
      grp[j].setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
      grp[j].style.display = fast ? 'none' : '';
      blur[j].style.display = fast ? '' : 'none';
      if (j === st.sel) {
        lab.style.display = fast ? 'none' : '';
        var tx = -Math.sin(th), d = p[4] + 9, lx = x + tx * d, al = tx > 0.35 ? 0 : tx < -0.35 ? 1 : 0.5;   // label ahead along the orbit
        lx += Math.max(0, 3 - (lx - al * labW)) + Math.min(0, W - 3 - (lx + (1 - al) * labW));
        lab.setAttribute('x', lx.toFixed(1)); lab.setAttribute('y', (y - Math.cos(th) * d + 4).toFixed(1));
        lab.setAttribute('class', 'halo' + (al === 0 ? '' : al === 1 ? ' end' : ' mid'));
      }
    });
    var dk = st.day < 1000 ? Math.round(st.day * 10) : Math.round(st.day) * 10;
    if (dk !== shown) {
      shown = dk;
      cnt1.textContent = 'ผ่านไป ' + api.fmt(st.day, st.day < 1000 ? 1 : 0) + ' วัน (' + api.fmt(st.day / YR, 2) + ' ปี)';
      cnt2.textContent = 'โลกโคจรไป ' + api.fmt(st.day / YR, 2) + ' รอบ';
      ro.set('n', api.fmt(st.day / PL[st.sel][3], 2) + ' รอบ');
    }
  }
  function laps(j) { return api.fmt(st.day / PL[j][3], 2); }
  function describe() {
    var p = PL[st.sel], j = st.sel, inner = p[2] < 2.2;
    api.status(p[0] + ': ' + TYPE[p[6]] + ' อยู่' + (inner ? 'ด้านในแถบดาวเคราะห์น้อย (ชั้นใน)' : 'ด้านนอกแถบดาวเคราะห์น้อยและเลยแนวน้ำแข็ง (ชั้นนอก)') +
      (j < 2 ? ' และอยู่ในวงโคจรโลก (วงใน)' : j === 2 ? '' : (inner ? ' แต่' : ' และ') + 'อยู่นอกวงโคจรโลก (วงนอก)') +
      ' ระยะเฉลี่ย ' + api.fmt(p[2], 2) + ' au โคจร 1 รอบ ' + per(p));
  }
  function per(p) { return p[3] < 1000 ? api.fmt(p[3], 2) + ' วัน' : api.fmt(p[3] / YR, 2) + ' ปี (' + api.fmt(p[3], 0) + ' วัน)'; }
  function select(j) {
    st.sel = j; var p = PL[j];
    orb.forEach(function (o, k) { o.setAttribute('style', k === j ? 'stroke:var(--c);stroke-width:2' : 'stroke:var(--ink-3);stroke-opacity:.5'); });
    ring.setAttribute('r', p[4] + 4); grp[j].appendChild(ring);
    lab.textContent = p[1]; labW = lab.getComputedTextLength() || 8 * p[1].length;
    ro.set('p', p[0] + ' · ' + TYPE[p[6]]); ro.set('a', api.fmt(p[2], 2) + ' au'); ro.set('t', per(p));
    ro.set('z', p[2] < 2.2 ? 'ด้านใน (ชั้นใน)' : 'ด้านนอก (ชั้นนอก)');
    shown = -1; draw();
  }
  function finish() {
    var j = st.pre, p = PL[[2, 4, 7][j]];
    api.status(p[0] + 'โคจรครบ 1 รอบใช้เวลา ' + per(p) + ' ระหว่างนั้น' + (j === 0 ? 'ดาวพุธโคจรไป ' + laps(0) + ' รอบ ดาวศุกร์ ' + laps(1) + ' รอบ แต่ดาวอังคารไปได้ ' + laps(3) + ' รอบ' :
      j === 1 ? 'โลกโคจรไป ' + laps(2) + ' รอบ (ปีของดาวพฤหัสบดีจึงยาวราว 11.9 ปีโลก)' : 'โลกโคจรไป ' + laps(2) + ' รอบ ดาวพฤหัสบดี ' + laps(4) + ' รอบ ดาวยูเรนัส ' + laps(6) + ' รอบ'));
  }
  function setPlay(on) {
    st.play = on; playBtn.textContent = on ? 'หยุด' : 'เล่น'; playBtn.setAttribute('aria-pressed', String(on));
    if (on) loop.start(); else { loop.stop(); draw(); }
  }
  var loop = api.loop(function (dt) {
    lastDt = dt || lastDt;
    st.day += SP[st.sp] * dt;
    if (st.target && st.day >= st.target) { st.day = st.target; st.target = 0; setPlay(false); finish(); return; }
    draw();
  });
  svg.addEventListener('click', function (e) {
    var r = svg.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, best = -1, bd = 14;
    pos.forEach(function (q, j) { var d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = j; } });
    if (best < 0) { var dc = Math.hypot(x - C, y - C); PL.forEach(function (p, j) { if (Math.abs(dc - rad(p[2])) < 5) best = j; }); }
    if (best >= 0) { pre.clear(); st.pre = -1; st.target = 0; choose.set(best); }
  });
  var pre = api.presets([{ label: 'โลกครบ 1 รอบ' }, { label: 'ดาวพฤหัสบดี 1 รอบ (ดูโลกโคจรกี่รอบ)' }, { label: 'ดาวเนปจูน 1 รอบ' }], function (it, j) {
    var pl = [2, 4, 7][j];
    st.pre = j; st.day = 0; st.sp = [6, 9, 12][j]; speed.set(st.sp, true); choose.set(pl, true); select(pl);
    if (api.reduced) { st.day = PL[pl][3]; st.target = 0; setPlay(false); finish(); }
    else { st.target = PL[pl][3]; setPlay(true); api.status('กำลังเดินเวลา: ดู' + PL[pl][0] + 'โคจรจนครบ 1 รอบ'); }
  });
  var speed = api.slider({ label: 'ความเร็วของเวลา', min: 0, max: SP.length - 1, step: 1, value: st.sp, format: function (v) { return 'ผ่านไป ' + api.fmt(SP[v], 0) + ' วัน/วินาที'; }, onInput: function (v) { st.sp = v; st.target = 0; pre.clear(); } });
  var choose = api.choices({ label: 'เลือกดาวเคราะห์ (หรือแตะดาวในภาพ)', value: 2, items: PL.map(function (p, j) { return { value: j, label: p[1] }; }), onChange: function (j) { pre.clear(); select(j); describe(); } });
  [].forEach.call(choose.el.querySelectorAll('button'), function (bt, j) { bt.insertBefore(api.h('span', { 'aria-hidden': 'true', style: 'display:inline-block;width:.6em;height:.6em;border-radius:50%;margin-right:.35em;background:' + PL[j][5] }), bt.firstChild); });
  var playBtn = api.button('เล่น', function () { pre.clear(); st.target = 0; setPlay(!st.play); if (!st.play) describe(); }, { primary: true });
  var reset = api.button('เริ่มใหม่ (เรียงแนวเดียวกัน)', function () { pre.clear(); st.target = 0; st.day = 0; shown = -1; draw(); describe(); });
  api.stage(svg);
  api.add(pre);
  api.controls([api.row([playBtn, reset]), speed.el, choose.el]);
  var ro = api.readouts([{ id: 'p', label: 'ดาวเคราะห์' }, { id: 'a', label: 'ระยะเฉลี่ยจากดวงอาทิตย์' }, { id: 't', label: 'โคจร 1 รอบ' }, { id: 'z', label: 'เทียบแถบดาวเคราะห์น้อย' }, { id: 'n', label: 'โคจรไปแล้ว (ดวงที่เลือก)' }]);
  api.note('มองจากเหนือระนาบวงโคจร ดาวเคราะห์ทุกดวงโคจรทวนเข็มนาฬิกา วงโคจรวาดเป็นวงกลม ระยะห่างย่อด้วยสเกลลอการิทึม (จริงๆ ดาวเนปจูนไกลกว่าดาวพุธราว 78 เท่า) ขนาดดาวไม่ตามจริง ดาวที่โคจรเร็วเกินตาจะเห็นเป็นวงจาง · ข้อมูลวงโคจร: NASA');
  select(2); describe();
  if (!api.reduced) setPlay(true);
});
