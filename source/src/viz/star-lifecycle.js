/* Star life cycle (sc-starlife). Times: topic text (Sun MS ~10,000 Myr, 16 Msun ~10 Myr), Sun pre-MS ~50 Myr (Iben 1965),
   RGB ~1,000 Myr, PN ~10,000 yr, massive He burning ~1 Myr (Woosley & Janka 2005). Schematic sizes and colours. */
M6SIM.register('star-lifecycle', function (root, api) {
  var W = 360, H = 272, CX = 107, CY = 96, s = api.s, lg = Math.log10, b;
  var NEB = ['เนบิวลา', 'ยุบตัวในราวแสนปี', 'เริ่มต้น', 'ยังไม่อยู่บนแผนภาพ', 'เมฆแก๊สเย็นปนฝุ่น แรงโน้มถ่วงดึงส่วนที่หนาแน่นให้ยุบตัว'];
  var PRO = 'ก้อนแก๊สร้อนที่ยังหดตัว ยังไม่มีฟิวชัน', PHR = 'ทางขวาของแถบลำดับหลัก แล้วเลื่อนเข้าหาแถบ';
  // stage: [name, duration, age, H-R position, what happens]; look: n nebula, d disk, o/r/c star, p shell, b burst, m remnants
  var P = {
    low: { tot: 'รวมราว 11,000 ล้านปี', t: [0.1, 50, 10000, 1000, 0.01], st: [NEB,
      ['ดาวฤกษ์ก่อนเกิด', 'หดตัวราว 50 ล้านปี', 'ถึงราว 50 ล้านปี', PHR, PRO],
      ['ลำดับหลัก', 'ราว 10,000 ล้านปี', 'ถึงราว 10,000 ล้านปี (ดวงอาทิตย์ตอนนี้ราว 4,600 ล้านปี)', 'กลางแถบลำดับหลัก เกือบอยู่จุดเดิม', 'ฟิวชัน H เป็น He ในแกน แรงโน้มถ่วงสมดุลกับแรงดัน'],
      ['ดาวยักษ์แดง', 'ราว 1,000 ล้านปี', 'ราว 10,000–11,000 ล้านปี', 'ย้ายไปทางขวาและขึ้นบน', 'H ในแกนหมด ดาวขยายตัว ผิวเย็นลงแต่สว่างขึ้น แกนหลอม He เป็น C และ O'],
      ['เนบิวลาดาวเคราะห์', 'เปลือกกระจายหมดในราวหมื่นปี', 'ราว 11,000 ล้านปี', 'แกนร้อนที่เหลือย้ายไปทางซ้าย', 'เปลือกนอกหลุดออกช้าๆ เหลือแกนร้อนตรงกลาง'],
      ['ดาวแคระขาว', 'ค่อยๆ เย็นลงอีกนานมาก', 'หลังราว 11,000 ล้านปี', 'มุมล่างซ้าย', 'แกนที่เหลือ ขนาดราวโลก ไม่มีฟิวชัน ไม่ระเบิดเป็นซูเปอร์โนวา']],
      look: [{ n: 1 }, { n: .3, d: 1, o: 1, r: 22, c: '#ff9b54' }, { o: 1, r: 15, c: '#ffd84a' }, { o: 1, r: 62, c: '#ff7847' }, { o: 1, r: 5, c: '#f4f7ff', p: 1 }, { o: 1, r: 4, c: '#eef3ff', p: 2 }],
      hr: [0, [[4000, 6]], [[5772, 1]], [[4700, 3], [3100, 2000]], [[30000, 3000]], [[44000, 2000], [44000, 0.4], [20000, 0.021]]] },
    high: { tot: 'รวมราว 11 ล้านปี', t: [0.1, 0.1, 10, 1, 0], st: [NEB,
      ['ดาวฤกษ์ก่อนเกิด', 'ไม่ถึง 1 ล้านปี', 'ไม่ถึง 1 ล้านปีแรก', PHR, PRO],
      ['ลำดับหลัก', 'ราว 10 ล้านปี สำหรับมวล 16 เท่า', 'ถึงราว 10 ล้านปี', 'ซ้ายบนของแถบลำดับหลัก', 'ฟิวชัน H เป็น He เร็วมาก ดาวร้อน สว่าง สีน้ำเงินแกมขาว'],
      ['ดาวยักษ์ใหญ่แดง', 'ราว 1 ล้านปี', 'ราว 10–11 ล้านปี', 'ย้ายไปทางขวาเกือบเป็นแนวนอน ตามขอบบน', 'หลอมต่อเป็นชั้นๆ (C, O, Ne, Si) จนแกนเป็นเหล็ก'],
      ['ซูเปอร์โนวา', 'แกนยุบในไม่ถึง 1 วินาที', 'ราว 11 ล้านปี', 'สว่างวาบเกินขอบบนของแผนภาพ', 'แกนเหล็กยุบตัวฉับพลัน ชั้นนอกถูกผลักออก อาจสว่างกว่าทั้งกาแล็กซีชั่วขณะ'],
      ['ดาวนิวตรอนหรือหลุมดำ', 'คงอยู่ต่อไป', 'หลังราว 11 ล้านปี', 'ไม่อยู่บนแผนภาพ (แทบไม่ส่องแสงแบบดาวปกติ)', 'ดาวนิวตรอนกว้างราว 20 km หรือหลุมดำ ถ้าแกนที่เหลือหนักกว่าราว 3 เท่าของดวงอาทิตย์']],
      look: [{ n: 1 }, { n: .3, d: 1, o: 1, r: 30, c: '#ffb070' }, { o: 1, r: 26, c: '#a9c6ff' }, { o: 1, r: 75, c: '#ff4f3a' }, { r: 24, c: '#fff4d6', b: 1 }, { m: 1, b: 2 }],
      hr: [0, [[8000, 5000]], [[30000, 25000]], [[3600, 80000]], 0, 0] }
  };
  var st = { path: 'low', i: 0, k: 1, from: 0, play: false, hold: 0, end: 5, say: '' };
  var svg = api.svg(W, H, 'ภาพจำลองชีวิตของดาวฤกษ์ พร้อมแผนภาพ H-R ขนาดเล็กและแถบเวลา');
  svg.style.maxWidth = '620px';
  function el(g, tag, a, txt) { var e = s(tag, a, txt); g.appendChild(e); return e; }
  function at(e, o) { for (var k in o) e.setAttribute(k, o[k]); }
  el(el(el(svg, 'defs'), 'filter', { id: 'star-lifecycle-blur', x: '-30%', y: '-30%', width: '160%', height: '160%' }), 'feGaussianBlur', { stdDeviation: 5 });
  var gPic = el(svg, 'g'), gNeb = el(gPic, 'g', { filter: 'url(#star-lifecycle-blur)' }), rnd = api.rng(7);
  for (b = 0; b < 11; b++) {
    var a = rnd() * 6.283, d = 12 + rnd() * 52;
    el(gNeb, 'circle', { cx: CX + Math.cos(a) * d, cy: CY + Math.sin(a) * d * 0.8, r: 16 + rnd() * 24, fill: ['#c77dff', '#ff8fab', '#7fb3ff', '#ffb3c6'][b % 4], 'fill-opacity': 0.32 });
  }
  var shell = el(gPic, 'circle', { cx: CX, cy: CY, fill: '#5cc8c0', 'fill-opacity': 0.28, stroke: '#e8505b', 'stroke-width': 7, 'stroke-opacity': 0.7 });
  var disk = el(gPic, 'ellipse', { cx: CX, cy: CY, fill: '#c9864f', 'fill-opacity': 0.45 });
  var glow = el(gPic, 'circle', { cx: CX, cy: CY }), star = el(gPic, 'circle', { cx: CX, cy: CY, stroke: 'rgba(0,0,0,.3)' });
  var burst = el(gPic, 'g'), sp = [];
  for (b = 0; b < 32; b++) { var R = b % 2 ? 47 : 78; sp.push((CX + Math.cos(b * 0.19635) * R).toFixed(1) + ',' + (CY + Math.sin(b * 0.19635) * R).toFixed(1)); }
  el(burst, 'polygon', { points: sp.join(' '), fill: '#ffd166', 'fill-opacity': 0.85, stroke: '#ff9f43', 'stroke-width': 1.5 });
  el(burst, 'circle', { cx: CX, cy: CY, r: 20, fill: '#fff7e0' });
  var gRem = el(gPic, 'g');
  el(gRem, 'circle', { cx: 62, cy: CY, r: 5, fill: '#dbe7ff', stroke: 'rgba(0,0,0,.4)' });
  el(gRem, 'text', { class: 'sm mid', x: 62, y: CY + 26 }, 'ดาวนิวตรอน');
  el(gRem, 'text', { class: 'mid', x: 107, y: CY + 5 }, 'หรือ');
  el(gRem, 'ellipse', { cx: 152, cy: CY, rx: 24, ry: 7, fill: 'none', stroke: '#ff9f43', 'stroke-width': 3 });
  el(gRem, 'circle', { cx: 152, cy: CY, r: 12, fill: '#05070d', stroke: '#ff9f43' });
  el(gRem, 'text', { class: 'sm mid', x: 152, y: CY + 26 }, 'หลุมดำ');
  var cap = el(svg, 'text', { class: 'acc-t mid halo', x: CX, y: 190 });
  el(svg, 'text', { class: 'sm mid', x: 288, y: 182 }, 'ขนาดในภาพไม่ตามจริง');

  // mini H-R diagram, same axes as the topic's figure (45,000-2,500 K, 1e-4..1e6 Lsun)
  var HX0 = 228, HX1 = 350, HY0 = 30, HY1 = 144, gHR = el(svg, 'g');
  function hx(T) { return HX0 + (lg(45000) - lg(T)) / 1.2553 * (HX1 - HX0); }
  function hy(L) { return HY0 + (6 - lg(L)) / 10 * (HY1 - HY0); }
  function xy(p) { return hx(p[0]).toFixed(1) + ',' + hy(p[1]).toFixed(1); }
  el(gHR, 'rect', { x: 218, y: 4, width: 140, height: 160, rx: 8, fill: 'none', style: 'stroke:var(--line)' });
  el(gHR, 'text', { class: 'sm mid', x: 288, y: 19 }, 'แผนภาพ H-R (บน = สว่าง)');
  el(gHR, 'path', { class: 'ink', d: 'M' + HX0 + ' ' + HY0 + 'V' + HY1 + 'H' + HX1 });
  var MS = [[44900, 5.82], [29000, 4.43], [20600, 3.43], [12300, 2.19], [9700, 1.58], [7400, 0.92], [5770, 0.01], [4440, -0.76], [3660, -1.39], [2930, -2.79], [2500, -3.38]];
  el(gHR, 'polygon', { class: 'fill-acc', points: MS.map(function (p) { return xy([p[0], Math.min(1e6, Math.pow(10, p[1] + 0.45))]); }).concat(MS.reverse().map(function (p) { return xy([p[0], Math.pow(10, p[1] - 0.45)]); })).join(' ') });
  el(gHR, 'text', { class: 'sm', x: HX0, y: 158 }, 'ร้อน');
  el(gHR, 'text', { class: 'sm end', x: HX1, y: 158 }, 'เย็น');
  var done = el(gHR, 'polyline', { class: 'acc', fill: 'none' }), mv = el(gHR, 'polyline', { class: 'acc', fill: 'none' });
  var dot = el(gHR, 'circle', { r: 4.5, stroke: 'rgba(0,0,0,.45)' }), hrMsg = el(gHR, 'text', { class: 'sm mid halo', x: 289 });
  var flash = el(gHR, 'path', { fill: '#ffd166', stroke: '#ff9f43', d: 'M' + hx(3600) + ' ' + (HY0 - 2) + 'l3 8 8-1-6 6 3 8-8-4-8 4 3-8-6-6 8 1z' });
  // per path: polyline string of the finished stages, and the chain of points walked during stage i
  Object.keys(P).forEach(function (key) {
    var p = P[key], acc = [], last = null;
    p.base = []; p.chain = [];
    p.hr.forEach(function (sg, i) {
      p.base[i] = acc.map(xy).join(' ');
      p.chain[i] = sg ? (last ? [last] : []).concat(sg) : null;
      if (sg) { acc = acc.concat(sg); last = sg[sg.length - 1]; }
    });
    p.rgb = p.look.map(function (l, i) { var c = l.c || (p.look[i + 1] || p.look[i - 1]).c; return [1, 3, 5].map(function (j) { return parseInt(c.substr(j, 2), 16); }); });
  });

  // stage bar (tap a box to jump) and proportional time strip
  var gBar = el(svg, 'g'), seg = [], num = [], strip = [], PAST = 'color-mix(in srgb,var(--c) 35%,var(--panel))';
  for (b = 0; b < 6; b++) {
    seg.push(el(gBar, 'rect', { x: 8 + b * 58, y: 198, width: 54, height: 18, rx: 5 }));
    num.push(el(gBar, 'text', { class: 'sm mid', x: 35 + b * 58, y: 211, 'pointer-events': 'none' }, String(b + 1)));
  }
  el(gBar, 'text', { class: 'sm', x: 8, y: 234 }, 'สัดส่วนเวลาจริง (ลำดับหลักราว 90%)');
  var totT = el(gBar, 'text', { class: 'sm end', x: 352, y: 234 });
  for (b = 0; b < 5; b++) strip.push(el(gBar, 'rect', { y: 240, height: 9 }));
  var now = el(gBar, 'g');
  el(now, 'path', { class: 'fill-ink', d: 'M0 252l-4 6h8z' });
  el(now, 'text', { class: 'sm mid', y: 267 }, 'ดวงอาทิตย์ตอนนี้ (4,600 ล้านปี)');

  function lerp(a, b, k) { return a + (b - a) * k; }
  function v(o, key) { return o[key] || 0; }
  function drawBar() {
    var p = P[st.path], t = p.t, x = 8, tot = t.reduce(function (a, v) { return a + v; }, 0), free = 334;
    seg.forEach(function (r, j) { r.setAttribute('style', 'stroke:var(--line);fill:' + (j === st.i ? 'var(--c)' : j < st.i ? PAST : 'var(--line-2)')); num[j].setAttribute('style', j === st.i ? 'fill:var(--on-c)' : ''); });
    strip.forEach(function (r, j) {
      var w = 2 + free * t[j] / tot;
      at(r, { x: x, width: w - 1, style: 'fill:' + (j === st.i ? 'var(--c)' : j < st.i ? PAST : 'var(--ink-3);fill-opacity:.35') });
      x += w;
    });
    totT.textContent = p.tot;
    now.style.display = st.path === 'low' ? '' : 'none';
    now.setAttribute('transform', 'translate(' + (12 + 4650 / tot * free).toFixed(1) + ' 0)');
  }
  function render() {
    var p = P[st.path], A = p.look[st.from], B = p.look[st.i], k = st.k, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    var n = lerp(v(A, 'n'), v(B, 'n'), e), so = lerp(v(A, 'o'), v(B, 'o'), e), r = lerp(A.r || 2, B.r || 2, e);
    var ca = p.rgb[st.from], cb = p.rgb[st.i];
    var c = 'rgb(' + Math.round(lerp(ca[0], cb[0], e)) + ',' + Math.round(lerp(ca[1], cb[1], e)) + ',' + Math.round(lerp(ca[2], cb[2], e)) + ')';
    at(gNeb, { opacity: n, transform: 'translate(' + CX + ' ' + CY + ') scale(' + (0.35 + 0.65 * n).toFixed(3) + ') translate(-' + CX + ' -' + CY + ')' });
    at(star, { r: r, fill: c, opacity: so });
    at(glow, { r: r + 3 + Math.min(18, r * 0.35), fill: c, opacity: so * 0.25 });
    at(disk, { rx: r * 2.3, ry: r * 0.45, opacity: lerp(v(A, 'd'), v(B, 'd'), e) });
    var pa = v(A, 'p'), pb = v(B, 'p'), ba = v(A, 'b'), bb = v(B, 'b');
    at(shell, { r: lerp(pa ? 20 + 22 * pa : 34, pb ? 20 + 22 * pb : 34, e), opacity: lerp(pa === 1 ? 1 : 0, pb === 1 ? 1 : 0, e) });
    at(burst, { opacity: lerp(ba === 1 ? 1 : 0, bb === 1 ? 1 : 0, e), transform: 'translate(' + CX + ' ' + CY + ') scale(' + lerp(ba ? 0.7 + 0.3 * ba : 0.2, bb ? 0.7 + 0.3 * bb : 0.2, e).toFixed(3) + ') translate(-' + CX + ' -' + CY + ')' });
    gRem.setAttribute('opacity', lerp(v(A, 'm'), v(B, 'm'), e));
    // H-R: finished stages, then walk the chain of this stage with the eased progress
    var ch = p.chain[st.i], cur = null;
    done.setAttribute('points', p.base[st.i]);
    if (ch) {
      var m = (ch.length > 1 ? e : 1) * (ch.length - 1), q = Math.min(ch.length - 2, Math.floor(m)), f = m - q, list = ch.slice(0, q + 1);
      cur = q < 0 ? ch[0] : [Math.exp(lerp(Math.log(ch[q][0]), Math.log(ch[q + 1][0]), f)), Math.exp(lerp(Math.log(ch[q][1]), Math.log(ch[q + 1][1]), f))];
      mv.setAttribute('points', list.concat([cur]).map(xy).join(' '));
    } else mv.setAttribute('points', '');
    dot.style.display = cur ? '' : 'none';
    if (cur) at(dot, { cx: hx(cur[0]), cy: hy(cur[1]), fill: c });
    var sn = st.path === 'high' && st.i === 4;
    flash.style.display = sn ? '' : 'none';
    hrMsg.textContent = st.i === 0 ? 'ยังไม่อยู่บนแผนภาพ' : (st.path === 'high' && st.i === 5) ? 'ไม่อยู่บนแผนภาพ' : sn ? 'ระเบิด สว่างเกินขอบบน' : '';
    hrMsg.setAttribute('y', sn ? 70 : 92);
  }
  function report() {
    var x = P[st.path].st[st.i];
    cap.textContent = x[0];
    ro.set('d', x[1]); ro.set('a', x[2]); ro.set('h', x[3]);
    api.status('ช่วงที่ ' + (st.i + 1) + ' ' + x[0] + ': ' + x[4] + ' · ' + x[1]);
    slider.set(st.i + 1, true);
    drawBar();
  }
  function go(i, anim) {
    st.from = st.i; st.i = i; st.k = anim && !api.reduced && st.from !== i ? 0 : 1; st.hold = 0;
    report(); render();
    if (st.k < 1 || st.play) loop.start();
  }
  function setPlay(on) {
    if (on && st.i === 5) go(0, false);
    st.play = on; playBtn.textContent = on ? 'หยุด' : st.i === 5 ? 'เล่นอีกครั้ง' : 'เล่น';
    playBtn.setAttribute('aria-pressed', String(on));
    if (on) loop.start();
  }
  var loop = api.loop(function (dt) {
    if (st.k < 1) { st.k = Math.min(1, st.k + dt / 1.2); render(); return; }
    if (!st.play) { loop.stop(); return; }
    if ((st.hold += dt) > 1.6) { if (st.i < st.end) go(st.i + 1, true); else { setPlay(false); loop.stop(); if (st.say) api.status(st.say); } }
  });
  function manual() { pre.clear(); st.end = 5; st.say = ''; }
  var pre = api.presets([{ label: 'ดาว X: มวลเท่าดวงอาทิตย์', p: 'low', end: 2, say: 'อีก 100 ล้านปีต่อมา ดาว X ยังเป็นดาวในลำดับหลัก เพราะช่วงนี้ยาวราว 10,000 ล้านปี (100 ล้านปีเป็นแค่ราว 1%)' },
    { label: 'ดาว Y: มวล 16 เท่า', p: 'high', end: 5, say: 'อีก 100 ล้านปีต่อมา ดาว Y จบชีวิตแล้ว: อยู่ในลำดับหลักได้ราว 10 ล้านปี ผ่านช่วงดาวยักษ์ใหญ่แดง ระเบิดเป็นซูเปอร์โนวา เหลือเป็นดาวนิวตรอนหรือหลุมดำ' },
    { label: 'ดวงอาทิตย์บนแผนภาพ H-R', p: 'low', from: 2, end: 5, say: 'ดวงอาทิตย์บนแผนภาพ H-R: กลางแถบลำดับหลัก → ขวาบน (ดาวยักษ์แดง) → ไปทางซ้าย → ล่างซ้าย (ดาวแคระขาว)' }], function (it) {
    mass.set(it.p, true); st.path = it.p; setPlay(false); st.end = it.end; st.say = it.say;
    if (api.reduced) { go(it.end, false); setPlay(false); return api.status(it.say); }
    go(it.from || 0, false); setPlay(true);
  });
  var mass = api.choices({ label: 'มวลตั้งต้นของดาว (แบ่งที่ราว 8 เท่าของดวงอาทิตย์)', value: 'low', items: [{ value: 'low', label: 'มวลน้อยถึงปานกลาง เช่นดวงอาทิตย์ (1 เท่า)' }, { value: 'high', label: 'มวลมาก เช่นดาว Y (16 เท่า)' }], onChange: function (x) { manual(); st.path = x; go(st.i, false); } });
  var slider = api.slider({ label: 'ช่วงชีวิต', min: 1, max: 6, step: 1, value: 1, format: function (x) { return x + '/6 ' + P[st.path].st[x - 1][0]; }, onInput: function (x) { manual(); setPlay(false); go(x - 1, true); } });
  var playBtn = api.button('เล่น', function () { manual(); setPlay(!st.play); }, { primary: true });
  svg.addEventListener('click', function (e) {
    var r = svg.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    if (y > 194 && y < 220 && x > 8 && x < 352) { manual(); setPlay(false); go(Math.min(5, Math.floor((x - 8) / 58)), true); }
  });
  api.stage(svg);
  api.add(pre);
  api.controls([mass.el, slider.el, api.row([playBtn])]);
  var ro = api.readouts([{ id: 'd', label: 'ระยะเวลาโดยประมาณ' }, { id: 'a', label: 'อายุของดาวโดยประมาณ' }, { id: 'h', label: 'ตำแหน่งบนแผนภาพ H-R' }]);
  api.note('ภาพแสดงแนวคิด ขนาดและสีไม่ตามจริง (ดาวยักษ์ใหญ่แดงใหญ่กว่าดวงอาทิตย์หลายร้อยเท่า ดาวแคระขาวเล็กราวโลก) เวลาเป็นค่าประมาณ ทางมวลมากใช้มวล 16 เท่าตามดาว Y');
  go(0, false);
  if (!api.reduced) setPlay(true);
});
