/* Centre explorer (st-center): coins on a see-saw; mean = balance point, Me at (n+1)/2, Q_r at r(n+1)/4, P_r at r(n+1)/100. */
M6SIM.register('center-explorer', function (root, api) {
  var S = api.s, H = api.h, W = 360, YB = 126, HT = YB + 62, VMAX = 60, OUT = 60;
  var SETS = {
    hw: [25, 12, 30, 18, 22, 15, 36, 25, 17, 20],
    sym: [12, 15, 17, 18, 20, 20, 20, 22, 23, 25, 28],
    skew: [12, 25, 8, 15, 56, 10, 18, 12, 30, 5, 22, 15, 12, 20, 10]
  };
  var pts = [], nid = 0, sel = -1, outId = -1, tw = null, drag = -1;
  function X(v) { return 18 + v / VMAX * 324; }
  function fm(x) { return String(Math.round(x * 100) / 100); }
  function rd(x) { return Math.abs(x * 100 - Math.round(x * 100)) > 1e-6; }   // fm() rounds
  function eq(x) { return (rd(x) ? ' ≈ ' : ' = ') + fm(x); }
  function ap(x) { return (rd(x) ? '≈ ' : '') + fm(x); }
  function find(id) { for (var i = 0; i < pts.length; i++) if (pts[i].id === id) return pts[i]; return null; }
  function vals(skip) { return pts.filter(function (p) { return p.id !== skip; }).map(function (p) { return p.v; }); }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function fit(t, txt, x) { t.textContent = txt; var h = (t.getComputedTextLength ? t.getComputedTextLength() : 120) / 2 + 4; t.setAttribute('x', api.clamp(x, h, W - h)); }   // centred label kept inside

  function stats(list) {
    var a = list.slice().sort(function (x, y) { return x - y; }), n = a.length, sum = 0, left = 0, right = 0, cnt = {}, keys = [], maxc = 0;
    a.forEach(function (x) { sum += x; if (!cnt[x]) keys.push(x); cnt[x] = (cnt[x] || 0) + 1; maxc = Math.max(maxc, cnt[x]); });
    var mean = sum / n;
    a.forEach(function (x) { if (x < mean) left += mean - x; else right += x - mean; });
    function at(pos) {
      var k = Math.floor(pos + 1e-9), fr = pos - k;
      return fr < 1e-9 ? { pos: pos, k: k, fr: 0, v: a[k - 1] } : { pos: pos, k: k, fr: fr, v: a[k - 1] + fr * (a[k] - a[k - 1]) };
    }
    var none = maxc < 2 || (keys.length > 1 && keys.every(function (x) { return cnt[x] === maxc; }));   // all values equal: that value is Mo
    var q1 = at((n + 1) / 4), q3 = at(3 * (n + 1) / 4), lo = q1.v - 1.5 * (q3.v - q1.v), hi = q3.v + 1.5 * (q3.v - q1.v);
    return {
      a: a, n: n, sum: sum, mean: mean, left: left, right: right, me: at((n + 1) / 2), q1: q1, q3: q3, p90: at(90 * (n + 1) / 100),
      modes: none ? [] : keys.filter(function (x) { return cnt[x] === maxc; }), maxc: maxc, lo: lo, hi: hi,
      outs: a.filter(function (x) { return x < lo || x > hi; })
    };
  }

  var svg = api.svg(W, HT, 'คานสมดุล: สามเหลี่ยมคือค่าเฉลี่ย เส้นประคือมัธยฐาน เหรียญสีเหลืองคือฐานนิยม');
  function el(tag, a, t, p) { var e = S(tag, a, t); (p || svg).appendChild(e); return e; }
  svg.style.maxWidth = '600px';
  svg.setAttribute('role', 'group');                            // holds focusable coin sliders, so not role=img
  el('rect', { class: 'fill-ink', x: 8, y: YB, width: 344, height: 4, rx: 2 });
  var ticks = [];
  for (var t = 0; t <= VMAX; t += 5) {
    el('line', { class: 'ink', x1: X(t), x2: X(t), y1: YB + 4, y2: YB + (t % 10 ? 7 : 9) });
    if (t % 10 === 0) ticks.push(el('text', { class: 'sm ' + (t === VMAX ? 'end' : 'mid'), x: t === VMAX ? X(t) + 8 : X(t), y: YB + 21 }, t === VMAX ? '60 นาที' : String(t)));
  }
  var meLine = el('line', { class: 'dim', y1: 21, y2: YB }), meLab = el('text', { class: 'mid halo', y: 15 });
  var coinsG = el('g'), moG = el('g'), fulcrum = el('polygon', { style: 'fill:var(--c)' });
  var mLab = el('text', { class: 'acc-t mid halo', y: YB + 40 }), balLab = el('text', { class: 'sm mid', y: YB + 56 });
  var outLab = el('text', { class: 'sm end halo' }, 'ค่าสุดโต่ง');

  function toVal(cx) { var r = svg.getBoundingClientRect(); return api.clamp(((cx - r.left) / r.width * W - 18) / 324 * VMAX, 0, VMAX); }
  function build() {
    clear(coinsG);
    pts.forEach(function (p, i) {
      p.b = el('circle', { r: 7.5, style: 'fill:var(--panel);pointer-events:none' }, null, coinsG);   // --hl is translucent in dark mode
      p.c = el('circle', { r: 7.5 }, null, coinsG);
      var h = p.h = el('circle', { r: 15, fill: 'transparent', class: 'sim-drag', tabindex: 0, role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': VMAX, 'aria-label': 'ข้อมูลตัวที่ ' + (i + 1) }, null, coinsG);
      h.addEventListener('pointerdown', function (e) { stopTween(); drag = sel = p.id; try { h.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); render(); });
      h.addEventListener('pointermove', function (e) { if (drag === p.id) setV(p, Math.round(toVal(e.clientX))); });
      h.addEventListener('pointerup', function () { drag = -1; });
      h.addEventListener('pointercancel', function () { drag = -1; });
      h.addEventListener('focus', function () { if (sel !== p.id) { sel = p.id; render(); } });
      h.addEventListener('keydown', function (e) {
        var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5, Home: -VMAX, End: VMAX }[e.key];
        if (d == null) return;
        e.preventDefault(); stopTween(); setV(p, Math.round(p.v) + d);
      });
    });
  }
  function setV(p, v) { v = api.clamp(v, 0, VMAX); if (p.v === v) return; p.v = v; presetsEl.clear(); render(); }

  function render(light) {                                       // light: SVG only (during the slide)
    var s = stats(vals(-1)), cnt = {}, hi = 1, tops = {}, lvl = {};
    pts.forEach(function (p) { cnt[p.v] = (cnt[p.v] || 0) + 1; hi = Math.max(hi, cnt[p.v]); });
    var pitch = Math.min(16, (YB - 52) / Math.max(1, hi - 1));
    pts.forEach(function (p) {
      var L = lvl[p.v] || 0, cx = X(p.v), cy = YB - 8.5 - L * pitch, on = p.id === sel;
      lvl[p.v] = L + 1;
      tops[p.v] = Math.min(tops[p.v] || 1e9, cy);
      [p.b, p.c, p.h].forEach(function (e) { e.setAttribute('cx', cx); e.setAttribute('cy', cy); });
      p.h.setAttribute('aria-valuenow', fm(p.v));
      p.c.style.cssText = 'pointer-events:none;fill:' + (s.modes.indexOf(p.v) >= 0 ? 'var(--hl)' : 'var(--panel)') + ';stroke:' + (on ? 'var(--c)' : 'var(--ink)') + ';stroke-width:' + (on ? 3 : 1.5);
    });
    clear(moG);
    var lastX = -99;                                              // skip a label that would sit on the previous one (coins stay yellow)
    s.modes.forEach(function (v) { if (X(v) - lastX < 18) return; lastX = X(v); el('text', { class: 'sm mid halo', x: X(v), y: tops[v] - 12 }, 'Mo', moG); });
    var mx = X(s.me.v), fx = X(s.mean), op = find(outId), sp = find(sel);
    meLine.setAttribute('x1', mx); meLine.setAttribute('x2', mx);
    meLab.setAttribute('x', api.clamp(mx, 36, 324)); meLab.textContent = 'Me' + eq(s.me.v);
    fulcrum.setAttribute('points', fx + ',' + (YB + 4) + ' ' + (fx - 10) + ',' + (YB + 24) + ' ' + (fx + 10) + ',' + (YB + 24));
    fit(mLab, 'x̄' + eq(s.mean) + ' (จุดสมดุล)', fx);
    fit(balLab, 'ระยะรวม ซ้าย ' + fm(s.left) + ' = ขวา ' + fm(s.right), fx);
    ticks.forEach(function (tx, i) { tx.style.display = Math.abs(X(i * 10) - fx) < 18 ? 'none' : ''; });
    var ext = isExt(op);
    outLab.style.display = ext ? '' : 'none';
    if (ext) {                                                   // label on the inner side of a low or high extreme
      var low = op.v < s.mean;
      outLab.style.textAnchor = low ? 'start' : 'end';
      outLab.setAttribute('x', low ? Math.max(X(op.v) - 8, 8) : Math.min(X(op.v) + 8, 352)); outLab.setAttribute('y', tops[op.v] - 12);
    }
    selV.textContent = sp ? fm(sp.v) + ' นาที' : '-';
    if (!light) { chips(s); table(s); report(s); }
  }

  var rawLine = H('p', { style: 'margin:.35rem .3rem 0;font-size:.8rem;line-height:1.5;color:var(--ink-2)' });
  var chipBox = H('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:.3rem .3rem .2rem;font-size:.8rem' });
  function chips(s) {
    rawLine.textContent = 'ข้อมูลดิบ (ยังไม่เรียง): ' + pts.map(function (p) { return fm(p.v); }).join(', ');
    clear(chipBox);
    chipBox.appendChild(H('span', { style: 'color:var(--ink-2)' }, 'เรียงแล้ว (เลขเล็ก = ตำแหน่ง):'));
    s.a.forEach(function (v, i) {
      var mid = i + 1 === s.me.k || (s.me.fr && i === s.me.k);
      chipBox.appendChild(H('span', { style: 'display:inline-flex;flex-direction:column;align-items:center;min-width:1.9rem;padding:0 .25rem;border-radius:6px;line-height:1.25;border:' + (mid ? '2px solid var(--c)' : '1px solid var(--line)') + ';background:' + (s.modes.indexOf(v) >= 0 ? 'var(--hl)' : 'var(--panel)') },
        H('b', null, fm(v)), H('small', { style: 'font-size:.66rem;color:var(--ink-3)' }, String(i + 1))));
    });
  }
  var tbody = H('tbody'), verdict = H('p', { style: 'margin:.55rem 0 0;font-size:.9rem;line-height:1.6' });
  var tbox = H('div', { style: 'order:4;padding:.65rem .9rem;border-top:1px dashed var(--line)' },
    H('div', { class: 'tw', style: 'margin:0' }, H('table', { style: 'font-size:.82rem' },
      H('thead', null, H('tr', null, H('th', null, 'ค่า'), H('th', null, 'ผล'), H('th', null, 'วิธีหา (ข้อมูลเรียงแล้ว)'))), tbody)), verdict);
  function posTxt(p, head, a) {
    return head + ' = ' + fm(p.pos) + (p.fr ? ' ได้ ' + fm(a[p.k - 1]) + ' + ' + fm(p.fr) + '(' + fm(a[p.k]) + ' − ' + fm(a[p.k - 1]) + ')' : ' ได้ตัวที่ ' + p.k);
  }
  function table(s) {
    var n1 = s.n + 1, me = s.me, mo = s.modes.length;
    clear(tbody);
    [['ค่าเฉลี่ย x̄', ap(s.mean), 'Σx/n = ' + fm(s.sum) + '/' + s.n],
      ['มัธยฐาน Me', ap(me.v), 'ตำแหน่ง ' + n1 + '/2 = ' + fm(me.pos) + (me.fr ? ' ได้ (' + fm(s.a[me.k - 1]) + ' + ' + fm(s.a[me.k]) + ')/2' : ' ได้ตัวที่ ' + me.k)],
      ['ฐานนิยม Mo', mo ? s.modes.map(fm).join(', ') : 'ไม่มี', mo ? 'ซ้ำ ' + s.maxc + ' ครั้ง มากที่สุด' : (s.maxc < 2 ? 'ไม่มีค่าใดซ้ำ' : 'ทุกค่าซ้ำเท่ากัน')],
      ['Q₁', ap(s.q1.v), posTxt(s.q1, 'ตำแหน่ง ' + n1 + '/4', s.a)],
      ['Q₃', ap(s.q3.v), posTxt(s.q3, 'ตำแหน่ง ' + 3 * n1 + '/4', s.a)],
      ['P₉₀', ap(s.p90.v), posTxt(s.p90, 'ตำแหน่ง 90(' + n1 + ')/100', s.a)]
    ].forEach(function (r) { tbody.appendChild(H('tr', null, H('th', null, r[0]), H('td', null, r[1]), H('td', null, r[2]))); });
  }
  function isExt(op) {                                           // the added coin still lies beyond every other value
    if (!op) return false;
    var r = vals(op.id);
    return op.v > Math.max.apply(null, r) || op.v < Math.min.apply(null, r);
  }
  function report(s) {                                           // verdict = rough guide from the topic's table, not a fixed rule
    var v, why, me = s.me.v, op = find(outId), b = isExt(op) ? stats(vals(outId)) : null;
    var hiO = s.outs.filter(function (x) { return x > s.hi; }), loO = s.outs.filter(function (x) { return x < s.lo; });
    if (s.outs.length) {
      v = 'มัธยฐาน';
      why = 'มีค่านอกเกณฑ์ ' + [hiO.length ? hiO.map(fm).join(', ') + ' (เกิน Q₃ + 1.5 IQR' + eq(s.hi) + ')' : '', loO.length ? loO.map(fm).join(', ') + ' (ต่ำกว่า Q₁ − 1.5 IQR' + eq(s.lo) + ')' : ''].filter(Boolean).join(' และ ') +
        ' ซึ่งดึงค่าเฉลี่ยได้ง่าย แต่มัธยฐานดูแค่ลำดับ';
    } else if (Math.abs(s.mean - me) > 0.1 * (s.a[s.n - 1] - s.a[0])) { v = 'มัธยฐาน'; why = 'ค่าเฉลี่ยกับมัธยฐานห่างกันเกิน 10% ของพิสัย (ตัวเลขที่ตัวจำลองนี้ตั้งเอง) เป็นสัญญาณว่าข้อมูลเบ้'; }
    else { v = 'ค่าเฉลี่ย'; why = 'ไม่มีค่านอกเกณฑ์ และค่าเฉลี่ยใกล้มัธยฐาน (ไม่มีสัญญาณของความเบ้) ค่าเฉลี่ยใช้ข้อมูลทุกค่า'; }
    verdict.textContent = 'เกณฑ์คร่าว ๆ ตามตารางในหัวข้อ (ไม่ใช่กฎตายตัว): ใช้' + v + ' เพราะ' + why + ' (ถ้าถามว่าค่าใดพบบ่อยที่สุดจึงใช้ฐานนิยม)';
    var dMe = Math.abs(me - (b ? b.me.v : 0)), dMean = Math.abs(s.mean - (b ? b.mean : 0));
    api.status((b ? 'เพิ่มค่าสุดโต่ง ' + fm(op.v) + ': ค่าเฉลี่ยเปลี่ยนจาก ' + ap(b.mean) + ' เป็น ' + ap(s.mean) +
      (b.me.v === me ? ' แต่มัธยฐานยังเป็น ' + ap(me) + ' เท่าเดิม' : (dMe < dMean ? ' แต่' : ' และ') + 'มัธยฐานเปลี่ยนจาก ' + ap(b.me.v) + ' เป็น ' + ap(me) + (dMe < dMean ? ' เท่านั้น' : ''))
      : 'n = ' + s.n + ': x̄' + eq(s.mean) + ', Me' + eq(me) + ', Mo = ' + (s.modes.length ? s.modes.map(fm).join(', ') : 'ไม่มี')) + ' เกณฑ์คร่าว ๆ แนะนำ' + v);
  }

  function stopTween() { if (tw) { tw.cancel(); tw = null; var p = find(outId); if (p) p.v = Math.round(p.v); } }
  function reset(list) {
    stopTween();
    pts = list; outId = -1; outBtn.textContent = 'เพิ่มค่าสุดโต่ง';
    var b = null;
    pts.forEach(function (p) { if (!b || p.v >= b.v) b = p; });
    sel = b ? b.id : -1;
    build(); render();
  }
  function load(name) { reset(SETS[name].map(function (v) { return { id: nid++, v: v }; })); }
  function addOut() {
    stopTween();
    var mx = Math.max.apply(null, vals(-1)), p = { id: nid++, v: mx };
    pts.push(p); outId = sel = p.id; outBtn.textContent = 'เอาค่าสุดโต่งออก';
    build(); render();
    tw = api.tween(mx, OUT, 1200, function (v) { p.v = v; render(true); }, function () { p.v = OUT; tw = null; render(); });
  }

  var stage = api.stage(svg);
  stage.appendChild(rawLine); stage.appendChild(chipBox);
  var presetsEl = api.presets([
    { label: 'เวลาทำการบ้าน 10 คน', set: 'hw' },
    { label: 'ชุดสมมาตร', set: 'sym' },
    { label: 'สมมาตร + ค่าสุดโต่ง', set: 'sym', out: true }
  ], function (p) { skewT.set(false, true); load(p.set); if (p.out) addOut(); });
  api.add(presetsEl);
  var outBtn = api.button('เพิ่มค่าสุดโต่ง', function () {
    presetsEl.clear();
    if (outId < 0) addOut(); else reset(pts.filter(function (p) { return p.id !== outId; }));
  });
  var skewT = api.toggle({ label: 'ข้อมูลเบ้ขวา (เวลาเดินทาง 15 คน)', value: false, onChange: function (v) { presetsEl.clear(); load(v ? 'skew' : 'hw'); } });
  var selV = H('b', { class: 'sim-val' });
  function nudge(d) { return api.button((d > 0 ? '+' : '−') + Math.abs(d), function () { var p = find(sel); if (p) { stopTween(); setV(p, Math.round(p.v) + d); } }); }
  api.controls([api.row([outBtn]), skewT.el,
    H('div', { class: 'sim-field' }, H('span', { class: 'sim-lab' }, 'เหรียญที่เลือก: ', selV), api.row([nudge(-5), nudge(-1), nudge(1), nudge(5)]),
      H('small', { class: 'sim-hint' }, 'ลากเหรียญ หรือแตะเลือกแล้วกดปุ่ม (ใช้ปุ่มลูกศรได้)'))]);
  api.add(tbox);
  api.note('เหรียญหนักเท่ากันทุกเหรียญ จุดสมดุลจึงอยู่ที่ค่าเฉลี่ยเสมอ (Σ(x − x̄) = 0) ชุดเบ้ขวาคือเวลาเดินทางจากหัวข้อรูปร่างการแจกแจง ชุดสมมาตรเป็นข้อมูลสมมติ');
  load('hw');
});
