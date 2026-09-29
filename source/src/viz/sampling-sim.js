/* Sampling simulator (st-basic): made-up school, N = 200 in 3 grade levels, each dot hides reading hours/week (0-20).
   Four ways to choose a sample of size n; x-bar (statistic) vs mu (parameter). All randomness is seeded. */
M6SIM.register('sampling-sim', function (root, api) {
  var S = api.s, W = 360, HT = 358, N = 200, ROWS = 10;
  var GR = [{ name: 'ม.4', n: 80, m: 4, sd: 2 }, { name: 'ม.5', n: 80, m: 6, sd: 2.2 }, { name: 'ม.6', n: 40, m: 12, sd: 3 }];
  var METH = { srs: 'สุ่มอย่างง่าย', sys: 'สุ่มแบบมีระบบ', strat: 'สุ่มแบบแบ่งชั้นภูมิ', conv: 'เลือกตามสะดวก' };
  var pop = [], r0 = api.rng(20240611), col = 0, ALL = [], i;
  GR.forEach(function (g, gi) {
    for (var k = 0; k < g.n; k++) {
      var z = (r0() + r0() + r0() + r0() - 2) * Math.sqrt(3);
      pop.push({ g: gi, v: api.clamp(Math.round(g.m + g.sd * z), 0, 20), c: col + Math.floor(k / ROWS), r: k % ROWS });
    }
    col += g.n / ROWS;
  });
  var NCOL = col, MU = 0;
  for (i = 0; i < N; i++) { ALL.push(i); MU += pop[i].v; }
  MU /= N;
  function d2(p) { return (NCOL - 1 - p.c) * (NCOL - 1 - p.c) + p.r * p.r; }
  var near = ALL.slice().sort(function (a, b) { return d2(pop[a]) - d2(pop[b]) || a - b; });   // closest to the top-right corner first

  function pick(pool, n, r) {                                     // partial Fisher-Yates: n distinct units, equal chance
    var a = pool.slice();
    for (var q = 0; q < n; q++) { var t = q + Math.floor(r() * (a.length - q)), x = a[q]; a[q] = a[t]; a[t] = x; }
    return a.slice(0, n);
  }
  function draw(m, n, seed) {
    var r = api.rng(seed), idx = [], info = null, b = 0;
    if (m === 'srs') idx = pick(ALL, n, r);
    else if (m === 'sys') {                                        // n is kept to a divisor of N (fitN), so k = N/n is whole as in the topic
      var k = N / n, s0 = r() * k;
      for (var q = 0; q < n; q++) idx.push(Math.min(N - 1, Math.floor(s0 + q * k)));
      info = { k: k, start: Math.floor(s0) + 1 };
    } else if (m === 'strat') {
      GR.forEach(function (g) { idx = idx.concat(pick(ALL.slice(b, b + g.n), n * g.n / N, r)); b += g.n; });
    } else idx = pick(near.slice(0, Math.ceil(n * 13 / 10) + 2), n, r);
    var sum = 0, cnt = [0, 0, 0];
    idx.forEach(function (u) { sum += pop[u].v; cnt[pop[u].g]++; });
    return { idx: idx, mean: sum / n, cnt: cnt, info: info, m: m, n: n };
  }

  /* ---------- drawing ---------- */
  var svg = api.svg(W, HT, 'ประชากร 200 จุดแบ่งเป็น 3 ระดับชั้น จุดที่ถูกเลือกเป็นตัวอย่างมีสีเข้ม ด้านล่างเป็นค่าของตัวอย่างและค่าเฉลี่ยจากการทำซ้ำ');
  function el(tag, a, t, parent) { var e = S(tag, a, t); (parent || svg).appendChild(e); return e; }
  svg.style.maxWidth = '600px';
  function CX(p) { return 22 + p.c * 15.5 + p.g * 10; }
  function CY(p) { return 28 + p.r * 12.4; }
  var XP = function (v) { return 24 + v * 15.6; }, B2 = 226, B3 = 320, c0 = 0;
  GR.forEach(function (g, gi) {
    var x1 = 22 + c0 * 15.5 + gi * 10 - 8, wd = (g.n / ROWS) * 15.5;
    el('rect', { x: x1, y: 19, width: wd, height: 128, rx: 6, style: 'fill:var(--paper);stroke:var(--line)' });
    el('text', { class: 'sm mid', x: x1 + wd / 2, y: 13 }, g.name + ' · ' + g.n + ' คน');
    c0 += g.n / ROWS;
  });
  var dots = pop.map(function (p) { return el('circle', { cx: CX(p), cy: CY(p), r: 4.2 }); });
  el('text', { class: 'sm', x: 4, y: 164 }, 'ข้อมูลจากตัวอย่าง (แต่ละจุด = 1 คน)');
  el('text', { class: 'sm', x: 4, y: 262 }, 'x̄ จากการทำซ้ำ 30 ครั้ง (แต่ละจุด = 1 ตัวอย่าง)');
  [B2, B3].forEach(function (b) {
    el('line', { class: 'ink', x1: XP(0) - 6, y1: b, x2: XP(20) + 6, y2: b });
    for (var v = 0; v <= 20; v += 2) {
      el('line', { class: 'ink', x1: XP(v), x2: XP(v), y1: b, y2: b + 4 });
      el('text', { class: 'sm mid', x: XP(v), y: b + 15 }, String(v));
    }
  });
  el('text', { class: 'sm end', x: W - 4, y: HT - 3 }, 'ชั่วโมงอ่านหนังสือต่อสัปดาห์');
  var hint = el('text', { class: 'sm mid', x: 180, y: 300 }, 'กด “ซ้ำ 30 ครั้ง” เพื่อดู x̄ จากหลายตัวอย่างพร้อมกัน');
  var sDots = [], rDots = [];
  for (i = 0; i < 50; i++) sDots.push(el('circle', { r: 3.6, style: 'fill:var(--c)' }));
  for (i = 0; i < 30; i++) rDots.push(el('circle', { r: 2.3, style: 'fill:var(--c);opacity:.8' }));
  var xbLine = el('line', { y1: 172, y2: B2, style: 'stroke:var(--c);stroke-width:2' });
  var xbLab = el('text', { class: 'acc-t halo', y: 180 });
  var muLine = el('path', { style: 'stroke:var(--ink);stroke-width:1.6;stroke-dasharray:5 3;fill:none' });
  var muLab = el('text', { class: 'halo', y: 180 });

  var st = { m: 'srs', n: 20, reveal: false, cur: null, reps: [], dc: 0, rc: 0, anim: 0, acc: 0, sum: false };
  var isSel = new Uint8Array(N);

  function stack(vals, bin, base, top, maxPitch, pool, rMax) {  // stacked dot plot, one column per bin
    var cols = {}, hi = 1, q;
    for (q = 0; q < vals.length; q++) { var kk = Math.round(vals[q] / bin); cols[kk] = (cols[kk] || 0) + 1; if (cols[kk] > hi) hi = cols[kk]; }
    var pitch = Math.min(maxPitch, (base - top) / hi), rad = Math.min(rMax, pitch / 2 + 0.3), seen = {};
    for (q = 0; q < pool.length; q++) {
      var c = pool[q];
      if (q >= vals.length) { c.style.display = 'none'; continue; }
      var kb = Math.round(vals[q] / bin), lv = seen[kb] || 0;
      seen[kb] = lv + 1;
      c.style.display = '';
      c.setAttribute('cx', XP(kb * bin)); c.setAttribute('cy', base - rad - 1 - lv * pitch); c.setAttribute('r', rad);
    }
  }

  function render() {
    var cur = st.cur, q;
    isSel.fill(0);
    if (cur) cur.idx.forEach(function (u) { isSel[u] = 1; });
    for (q = 0; q < N; q++) {
      var on = isSel[q];
      dots[q].setAttribute('r', on ? 5 : 4.2);
      dots[q].style.fill = on ? 'var(--c)' : 'var(--panel)';
      dots[q].style.stroke = on ? 'var(--c)' : 'var(--ink-3)';
    }
    var sv = cur ? cur.idx.map(function (u) { return pop[u].v; }).sort(function (a, b) { return a - b; }) : [];
    stack(sv, 1, B2, 190, 9, sDots, 3.8);
    stack(st.reps.slice(0, st.anim).map(function (x) { return x.mean; }), 0.2, B3, 272, 5, rDots, 2.4);
    hint.style.display = st.reps.length ? 'none' : '';
    var xb = cur ? cur.mean : null, left = xb != null && xb < MU;
    xbLine.style.display = xbLab.style.display = cur ? '' : 'none';
    if (cur) {
      xbLine.setAttribute('x1', XP(xb)); xbLine.setAttribute('x2', XP(xb));
      place(xbLab, XP(xb), !st.reveal || !left, 'x̄ = ' + api.fmt(xb, 2), 180);
    }
    muLine.style.display = muLab.style.display = st.reveal ? '' : 'none';
    muLine.setAttribute('d', 'M' + XP(MU) + ' 172V' + B2 + (st.reps.length ? 'M' + XP(MU) + ' 268V' + B3 : ''));   // lower part only with means to compare
    place(muLab, XP(MU), left, 'μ = ' + api.fmt(MU, 2), 180);
    report();
  }
  function place(t, x, right, txt, y) {                          // label beside its line, on the side away from the other one
    if (right && x + 70 > W) right = false;
    if (!right && x < 70) right = true;
    t.textContent = txt; t.setAttribute('y', y);
    t.setAttribute('x', right ? x + 5 : x - 5); t.setAttribute('text-anchor', right ? 'start' : 'end');
  }

  function report() {
    var c = st.cur, done = st.sum && st.anim >= 30;
    ro.set('n', 'n = ' + st.n + ' จาก N = ' + N);
    ro.set('mix', c ? c.cnt.join(' / ') : '-');
    ro.set('xb', c ? api.fmt(c.mean, 2) : '-');
    ro.set('mu', st.reveal ? api.fmt(MU, 2) : '? (ยังไม่เปิดเผย)');
    ro.set('gap', st.reveal && c ? sgn(c.mean - MU) : '?');
    var ms = st.reps.slice(0, st.anim).map(function (x) { return x.mean; }), lo = Math.min.apply(null, ms), hi = Math.max.apply(null, ms);
    ro.set('rep', ms.length ? api.fmt(lo, 2) + ' ถึง ' + api.fmt(hi, 2) : '-');
    if (!c) return;
    var name = METH[c.m] + ' n = ' + c.n, txt;
    if (done) {
      var avg = ms.reduce(function (s, x) { return s + x; }, 0) / 30;
      txt = name + ' ซ้ำ 30 ครั้ง: x̄ อยู่ระหว่าง ' + api.fmt(lo, 2) + ' ถึง ' + api.fmt(hi, 2) + ' ชั่วโมง ';
      if (c.m === 'conv') txt += 'ทุกค่าสูงกว่า μ = ' + api.fmt(MU, 2) + ' เพราะในประชากรสมมตินี้คนที่หาง่ายส่วนใหญ่เป็น ม.6 ซึ่งอ่านมาก นี่คือความลำเอียง (bias) จากการไม่สุ่ม ซึ่งเพิ่ม n ก็ไม่หาย';
      else if (lo > MU || hi < MU) txt += 'ทั้ง 30 ค่าบังเอิญอยู่ด้านเดียวของ μ = ' + api.fmt(MU, 2) + ' ลองกดซ้ำอีกครั้ง';
      else {
        txt += 'กระจายรอบ μ = ' + api.fmt(MU, 2) + ' (ค่าเฉลี่ยของ x̄ ทั้ง 30 ค่า = ' + api.fmt(avg, 2) + ')';
        txt += c.n <= 10 ? ' ตัวอย่างเล็กจึงคลาดเคลื่อนได้มาก ลองเพิ่ม n' : (c.n >= 40 ? ' ตัวอย่างใหญ่จึงเกาะอยู่ใกล้ μ' : '');
      }
    } else {
      txt = name + ': ได้ค่าสถิติ x̄ = ' + api.fmt(c.mean, 2) + ' ชั่วโมง';
      txt += st.reveal ? ' ห่างจากพารามิเตอร์ μ = ' + api.fmt(MU, 2) + ' อยู่ ' + api.fmt(Math.abs(c.mean - MU), 2) : ' (ยังไม่รู้ μ ลองกดเปิดเผยเพื่อเทียบ)';
      if (c.m === 'sys') txt += ' เลือกทุก ๆ k = 200/' + c.n + ' = ' + c.info.k + ' คน เริ่มที่คนที่ ' + c.info.start + ' (สุ่มจาก 1 ถึง ' + c.info.k + ') ของรายชื่อที่เรียง ม.4 ถึง ม.6';
      if (c.m === 'strat') txt += ' ได้ ม.4 ' + c.cnt[0] + ' คน ม.5 ' + c.cnt[1] + ' คน ม.6 ' + c.cnt[2] + ' คน ตามสัดส่วน 80 : 80 : 40';
      if (c.m === 'conv') txt += ' ถามแค่คนใกล้มุมขวาบน ได้ ม.6 ถึง ' + c.cnt[2] + ' จาก ' + c.n + ' คน ทั้งที่ ม.6 มีแค่ 20% ของประชากร';
    }
    api.status(txt);
  }
  function sgn(x) { var s = api.fmt(Math.abs(x), 2); return x > 0.0049 ? '+' + s : (x < -0.0049 ? '−' + s : '0.00'); }

  var lp = api.loop(function (dt) {                               // drop the 30 sample means in one at a time
    var a0 = st.anim;
    st.acc += dt;
    while (st.acc > 0.07 && st.anim < 30) { st.acc -= 0.07; st.cur = st.reps[st.anim]; st.anim++; }
    if (st.anim !== a0) render();
    if (st.anim >= 30) lp.stop();
  });
  function newDraw(clearReps) {
    lp.stop();
    if (clearReps) { st.reps = []; st.anim = 0; }
    st.sum = false;
    st.cur = draw(st.m, st.n, 1000 + st.dc++);
    render();
  }
  function repeat() {
    lp.stop();
    st.reveal = true; revealBtn.textContent = 'ซ่อนค่า μ';
    st.reps = [];
    for (var q = 0; q < 30; q++) st.reps.push(draw(st.m, st.n, 5000 + 30 * st.rc + q));
    st.rc++; st.sum = true;
    if (api.reduced) { st.anim = 30; st.cur = st.reps[29]; render(); }
    else { st.anim = 0; st.acc = 0; lp.start(); }
  }

  api.stage(svg);
  var presetsEl = api.presets([
    { label: 'n=5 สุ่มง่าย', m: 'srs', n: 5 },
    { label: 'n=50 สุ่มง่าย', m: 'srs', n: 50 },
    { label: 'แบ่งชั้นภูมิ n=20', m: 'strat', n: 20 },
    { label: 'เลือกตามสะดวก n=50', m: 'conv', n: 50 }
  ], function (p) {
    st.m = p.m; st.n = p.n; st.dc = 0; st.rc = 0;
    meth.set(p.m, true); nS.set(p.n, true);
    repeat();
  }, 'สถานการณ์');
  api.add(presetsEl);
  var DIV = [5, 10, 20, 25, 40, 50];                              // n that divide N = 200, so systematic k = N/n is a whole number
  function fitN(n, prev) {                                        // systematic only: move n to a divisor (in the direction of the change)
    if (st.m !== 'sys' || N % n === 0) return n;
    var up = DIV.filter(function (d) { return d > n; })[0], dn = DIV.filter(function (d) { return d < n; }).pop();
    if (prev != null) return n < prev ? (dn || up) : (up || dn);
    return !dn || (up && up - n <= n - dn) ? up : dn;
  }
  var meth = api.choices({ label: 'วิธีเลือกตัวอย่าง', value: st.m, items: [{ value: 'srs', label: 'สุ่มอย่างง่าย' }, { value: 'sys', label: 'มีระบบ' }, { value: 'strat', label: 'แบ่งชั้นภูมิ' }, { value: 'conv', label: 'ตามสะดวก' }], onChange: function (v) { st.m = v; st.n = fitN(st.n); nS.set(st.n, true); presetsEl.clear(); newDraw(true); } });
  var nS = api.slider({ label: 'ขนาดตัวอย่าง n', min: 5, max: 50, step: 5, value: st.n, unit: 'คน', onInput: function (v) { var n = fitN(v, st.n); if (n !== v) nS.set(n, true); st.n = n; presetsEl.clear(); newDraw(true); } });
  var revealBtn = api.button('เปิดเผยค่าเฉลี่ยประชากร (μ)', function () {
    st.reveal = !st.reveal; revealBtn.textContent = st.reveal ? 'ซ่อนค่า μ' : 'เปิดเผยค่าเฉลี่ยประชากร (μ)'; render();
  });
  api.controls([meth.el, nS.el, api.row([api.button('เลือกตัวอย่างใหม่', function () { presetsEl.clear(); newDraw(false); }, { primary: true }), api.button('ซ้ำ 30 ครั้ง', function () { presetsEl.clear(); repeat(); }), revealBtn])]);
  var ro = api.readouts([
    { id: 'n', label: 'ตัวอย่าง' }, { id: 'mix', label: 'ม.4 / ม.5 / ม.6 ในตัวอย่าง' }, { id: 'xb', label: 'ค่าสถิติ x̄ (จากตัวอย่าง)' },
    { id: 'mu', label: 'พารามิเตอร์ μ (จากประชากร)' }, { id: 'gap', label: 'x̄ − μ' }, { id: 'rep', label: 'x̄ จากการทำซ้ำ 30 ครั้ง' }
  ]);
  api.note('ประชากรสมมติ: แต่ละจุดคือนักเรียน 1 คนที่มีชั่วโมงอ่านหนังสือต่อสัปดาห์ซ่อนอยู่ (ค่าสร้างขึ้นเพื่อสาธิต ม.6 อ่านมากที่สุด) การเลือกตามสะดวกถามแค่คนใกล้มุมขวาบน จึงได้ ม.6 เกินสัดส่วน ส่วนวิธีมีระบบจะปรับ n ให้หาร 200 ลงตัว (5, 10, 20, 25, 40, 50) เพื่อให้ k = N/n เป็นจำนวนเต็ม');
  newDraw(true);
});
