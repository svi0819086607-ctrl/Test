/* Trend describer (topic sp-describe): six yearly values (drag or +/-) -> a 3-4 sentence description
   from fixed templates. Thresholds (people per year, axis 0-100) are listed in the caption. */
(function () {
  var YR = [2019, 2020, 2021, 2022, 2023, 2024], FLAT = 2, SLIGHT = 10, SHARP = 20;
  var ADV = ['slightly', 'steadily', 'sharply'], ADJ = ['slight', 'steady', 'sharp'], TH = ['นิดเดียว', 'ค่อยเป็นค่อยไป', 'มากและเร็ว'];
  function cls(a, b, n) { var d = Math.abs(b - a); return d <= SLIGHT ? 0 : (d / n > SHARP ? 2 : 1); }
  function sgn(d, t) { return d > t ? 1 : (d < -t ? -1 : 0); }
  function ext(v, a, b, f) { var m = v[a]; for (var i = a + 1; i <= b; i++) m = f(m, v[i]); return m; }
  function yrs(v, x, a, b) {
    var y = []; for (var i = a; i <= b; i++) if (v[i] === x) y.push(YR[i]);
    return y.length < 3 ? y.join(' and ') : y.slice(0, -1).join(', ') + ' and ' + y[y.length - 1];
  }
  function pm(d) { return (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d); }
  /* yearly steps -> runs up (1) / down (-1) / stable (0) */
  function runs(v) {
    var D = [], R = [], i, j;
    for (i = 0; i < 5; i++) D.push(sgn(v[i + 1] - v[i], FLAT));
    function fix(a, b) {            // small steps: stable if range <= 3, else a slow drift, else split at the turn
      var mx = ext(v, a, b, Math.max), mn = ext(v, a, b, Math.min), net = v[b] - v[a], k;
      if (mx - mn <= 3) return;
      if (Math.abs(net) > FLAT && (v[a] === mx || v[a] === mn) && (v[b] === mx || v[b] === mn)) { for (k = a; k < b; k++) D[k] = sgn(net, 0); return; }
      for (k = a + 1; k < b && v[k] !== mx && v[k] !== mn; k++);
      fix(a, k); fix(k, b);
    }
    for (i = 0; i < 5; i = j) { for (j = i; j < 5 && D[j] === D[i]; j++); if (!D[i]) fix(i, j); }
    for (i = 0; i < 5; i++) {
      if (R.length && R[R.length - 1].d === D[i]) R[R.length - 1].b = i + 1; else R.push({ d: D[i], a: i, b: i + 1 });
    }
    return R;
  }
  /* runs -> clauses (a run is split once where its size class changes), peak, fluctuation stretch s..e */
  function analyse(v) {
    var C = [], M = ext(v, 0, 5, Math.max), top = v.filter(function (x) { return x === M; }).length, i, j, s = -1, e = -1;
    runs(v).forEach(function (r) {
      if (!r.d) { C.push({ d: 0, a: r.a, b: r.b }); return; }
      var c0 = cls(v[r.a], v[r.a + 1], 1), k = r.a + 1;
      while (k < r.b && cls(v[k], v[k + 1], 1) === c0) k++;
      var c1 = cls(v[r.a], v[k], k - r.a), c2 = k < r.b ? cls(v[k], v[r.b], r.b - k) : c1;
      if (c2 !== c1) { C.push({ d: r.d, a: r.a, b: k, c: c1 }); C.push({ d: r.d, a: k, b: r.b, c: c2, two: 1 }); }
      else C.push({ d: r.d, a: r.a, b: r.b, c: cls(v[r.a], v[r.b], r.b - r.a) });
    });
    C.forEach(function (c, i) { if (c.d > 0 && top === 1 && v[c.b] === M && C[i + 1] && C[i + 1].d < 0) c.peak = 1; });
    for (i = 0; i < C.length; i = j + 1) {        // 4+ alternating moves in a row = fluctuation
      for (j = i; C[i].d && j + 1 < C.length && C[j + 1].d === -C[j].d; j++);
      if (C[i].d && j - i >= 3) { s = i; e = j; }
    }
    function mag(x) { return Math.abs(v[C[x].b] - v[C[x].a]); }
    function big(x, a, b) { for (var k = a; k <= b; k++) if (mag(x) <= 2 * mag(k)) return false; return true; }
    if (s >= 0) {                                 // a much bigger first/last move is told on its own
      if (big(s, s + 1, e)) { if (e - s >= 4) s++; else s = -1; } else if (big(e, s, e - 1)) { if (e - s >= 4) e--; else s = -1; }
    }
    return { C: C, s: s, e: e, pre: s > 0 ? C.slice(0, s) : null, post: s >= 0 && e < C.length - 1 ? C.slice(e + 1) : null };
  }
  /* tokens [text, kind]: 1 = trend words (highlight), 2 = from/to/by/about (bold) */
  function describe(v, noun, exact) {             // exact: say the real numbers (used when two values would read alike)
    var T = [], s0 = 0, A = analyse(v), C = A.C, net = v[5] - v[0], moved = net > FLAT || net < -FLAT, said = {}, clash = false, last;
    function w(t, k) { T.push([t, k || 0]); }
    function plain(x) { return exact || x < 10 || x % 5 === 0; }
    function n(x) {
      var r = x % 10, key = x < 10 || exact ? 'e' + x : x % 5 === 0 ? 'a' + x : r <= 3 ? 'o' + (x - r) : r >= 7 ? 'u' + (x - r + 10) : 'a' + (x - r + 5);
      if (said[key] != null && said[key] !== x) clash = true;
      said[key] = last = x;
      if (plain(x)) w(String(x));
      else if (r <= 3) { w('just over', 2); w(' ' + (x - r)); } else if (r >= 7) { w('just under', 2); w(' ' + (x - r + 10)); } else { w('about', 2); w(' ' + (x - r + 5)); }
    }
    function span(a, b) { w(' '); w('from', 2); w(' ' + YR[a] + ' '); w('to', 2); w(' ' + YR[b]); }
    function at(x, y) { w(' '); n(x); w(' in ' + y); }
    function clause(c, first, bare) {             // bare: noun phrase without "there was"
      if (!c.d) {
        var same = ext(v, c.a, c.b, Math.max) === ext(v, c.a, c.b, Math.min), m = 0;
        for (var i = c.a; i <= c.b; i++) m += v[i] / (c.b - c.a + 1);
        m = Math.round(m);
        if (first) { w(noun ? 'the number ' : ''); w(noun ? 'stayed' : 'remained stable', 1); w(' at ' + (same || !plain(m) ? '' : 'around ')); n(m); span(c.a, c.b); }
        else if (noun) { w(bare ? '' : 'there was '); w(same ? 'no change' : 'little change', 1); span(c.a, c.b); }
        else { w('remained stable', 1); w(' '); w('until', 2); w(' ' + YR[c.b]); }
        return;
      }
      if (c.peak && c.two) { w(noun ? 'the number ' : ''); w(noun ? 'reached a peak of' : 'peaked at', 1); at(v[c.b], YR[c.b]); return; }
      if (noun) { w(bare ? '' : 'there was '); w('a ' + ADJ[c.c] + (c.d > 0 ? ' rise' : ' fall'), 1); } else w((c.d > 0 ? 'rose ' : 'fell ') + ADV[c.c], 1);
      if (first || (c.d > 0 ? v[c.b] <= last : v[c.b] >= last)) { w(' '); w('from', 2); at(v[c.a], YR[c.a]); }   // also after a drifting stable stretch
      w(' '); w('to', 2);
      if (c.peak) { w(' '); w('a peak of', 1); }
      at(v[c.b], YR[c.b]);
    }
    function cap() { for (var i = s0; i < T.length; i++) if (T[i][0]) { T[i][0] = T[i][0].charAt(0).toUpperCase() + T[i][0].slice(1); return; } }
    function start(lead) { s0 = T.length; w(lead ? 'After that, ' : ''); if (!noun) w(lead ? 'it ' : 'It '); }
    function list(L, first, lead) {               // one sentence from 1-3 clauses
      var one = 0;                                // noun form: one bare noun phrase per sentence, "followed by" only after a noun
      start(lead);
      L.forEach(function (c, i) {
        var bare = noun && i && !one && !(c.peak && c.two), aft = first && i === 1 && !L[0].d;   // aft: after "the number stayed at"
        if (bare) one = 1;
        if (i) w(noun ? (bare ? (aft ? ', before ' : ', followed by ') : ', and then ') : (i < L.length - 1 ? ', ' : (lead ? ' and ' : (L.length === 2 ? ', and then ' : ' and then '))));
        clause(c, first && !i, bare);
      });
      if (noun && !lead) cap();
      w('. ');
    }
    function overview(tail) {
      w('Overall, the number ');
      if (moved) { w(net > 0 ? 'went up' : 'went down', 1); w(' '); w('by', 2); w(' ' + Math.abs(net) + ' over the period' + tail + '. '); }
      else w('was about the same in 2024 as in 2019. ');
    }
    function fl(a, b, tail) { w(noun ? 'there were ' : ''); w(noun ? 'fluctuations' : 'fluctuated', 1); w(' '); w('between', 2); w(' ' + ext(v, a, b, Math.min) + ' and ' + ext(v, a, b, Math.max) + tail); }
    w('The graph shows the number of members in our school\'s English club from 2019 to 2024. ');
    if (A.s >= 0) {
      var a = C[A.s].a, b = C[A.e].b;
      if (A.pre) { overview(''); list(A.pre, true, false); start(true); fl(a, b, ' '); w('until', 2); w(' 2024. '); }
      else {
        overview(!A.post && moved ? ', but not steadily' : '');
        start(false);
        if (A.post) fl(a, b, ''), span(a, b);
        else fl(a, b, ', with the highest figure in ' + yrs(v, ext(v, a, b, Math.max), a, b) + ' and the lowest in ' + yrs(v, ext(v, a, b, Math.min), a, b));
        if (noun) cap(); w('. ');
        if (A.post) list(A.post, false, true);
      }
    } else if (C.length === 1 && !C[0].d) {
      var same = ext(v, 0, 5, Math.max) === ext(v, 0, 5, Math.min), m = Math.round((v[0] + v[1] + v[2] + v[3] + v[4] + v[5]) / 6);
      w('Overall, the number '); w('remained stable', 1); w(' over the period. ');
      if (noun) { w('There was '); w(same ? 'no change' : 'little change', 1); span(0, 5); w(', with the number at ' + (same ? '' : 'around ') + m + '. '); }
      else { w('It '); w(same ? 'stayed the same' : 'stayed', 1); w(same ? ' at ' + m : ' at around ' + m); span(0, 5); w('. '); }
    } else {
      var k = Math.ceil(C.length / 2);
      overview(''); list(C.slice(0, k), true, false);
      if (C.length > k) list(C.slice(k), false, true);
    }
    if (clash && !exact) return describe(v, noun, true);
    T[T.length - 1][0] = T[T.length - 1][0].replace(/\s+$/, '');
    return T;
  }
  function shape(v) {                             // Thai one-line summary
    var A = analyse(v);
    function th(C) { return C.map(function (c) { return !c.d ? 'คงที่' : (c.d > 0 ? 'ขึ้น' : 'ลง') + (c.peak && c.two ? '' : TH[c.c]) + (c.peak ? 'ถึงจุดสูงสุด' : ''); }).join(' → '); }
    if (A.s < 0) return A.C.length === 1 && !A.C[0].d ? 'คงที่ตลอดช่วง' : th(A.C);
    return (A.pre ? th(A.pre) + ' → ' : '') + 'ขึ้นลงสลับกัน (ผันผวน)' + (A.post ? ' → ' + th(A.post) : '');
  }

  function sim(root, api) {
    var W = 360, H = 232, L = 34, R = 12, T = 22, PH = 160, S = api.s, h = api.h;
    function X(i) { return L + (i + 0.5) * (W - L - R) / 6; }
    function Y(x) { return T + (100 - x) * PH / 100; }
    var v = [20, 60, 80, 72, 72, 72], noun = false, dots = [], vals = [], hand = [], chg = [];
    var svg = api.svg(W, H, 'กราฟเส้นจำนวนสมาชิกชมรม ปี 2019 ถึง 2024 ลากจุดเพื่อแก้ค่า');
    function add(el) { svg.appendChild(el); return el; }
    add(S('text', { class: 'sm', x: L, y: 12 }, 'สมาชิก (คน)'));
    add(S('text', { class: 'sm', x: 2, y: H - 6 }, 'เปลี่ยน'));
    [0, 20, 40, 60, 80, 100].forEach(function (g) {
      add(S('line', { class: 'dim', x1: L, x2: W - R, y1: Y(g), y2: Y(g), 'stroke-opacity': g ? 0.5 : 1 }));
      add(S('text', { class: 'sm end', x: L - 4, y: Y(g) + 4 }, String(g)));
    });
    var path = add(S('path', { class: 'acc' }));
    YR.forEach(function (y, i) {
      add(S('text', { class: 'sm mid', x: X(i), y: T + PH + 18 }, String(y)));
      if (i < 5) chg.push(add(S('text', { class: 'sm mid', x: (X(i) + X(i + 1)) / 2, y: H - 6 })));
      dots.push(add(S('circle', { class: 'fill-ink', r: 5, cx: X(i) })));
      vals.push(add(S('text', { class: 'mid halo', x: X(i) })));
    });
    svg.querySelectorAll('text.sm').forEach(function (t) { t.style.fontSize = '13px'; });   // 11px is under 10px on a 360px phone
    YR.forEach(function (y, i) {                  // drag handles on top
      var c = add(S('circle', { class: 'sim-drag', r: 20, cx: X(i), fill: 'transparent', 'aria-hidden': 'true' }));
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); c.setPointerCapture(e.pointerId); c.on = 1; move(i, e); });
      c.addEventListener('pointermove', function (e) { if (c.on) move(i, e); });
      c.addEventListener('pointerup', function () { c.on = 0; });
      c.addEventListener('pointercancel', function () { c.on = 0; });
      hand.push(c);
    });
    function move(i, e) { var r = svg.getBoundingClientRect(); set(i, Math.round(100 - ((e.clientY - r.top) * W / r.width - T) * 100 / PH)); }
    function set(i, x) { v[i] = api.clamp(x, 0, 100); pre.clear(); draw(); }
    var grid = h('div', { style: 'display:grid;grid-template-columns:repeat(6,1fr);padding:0 ' + (R / W * 100) + '% 0 ' + (L / W * 100) + '%' });
    YR.forEach(function (y, i) {
      grid.appendChild(h('div', null, [5, -5].map(function (d) {
        var b = h('button', { type: 'button', class: 'sim-btn', 'aria-label': (d > 0 ? 'เพิ่ม' : 'ลด') + ' 5 คน ปี ' + y, style: 'padding:0;min-width:0;width:min(100%,2.6rem);margin:0 auto .25rem;display:block;font-size:1.1rem' }, d > 0 ? '+' : '−');
        b.addEventListener('click', function () { set(i, v[i] + d); });
        return b;
      })));
    });
    var out = h('p', { lang: 'en', style: 'margin:.5rem .3rem .2rem;padding:.6rem .8rem;border-radius:10px;background:var(--line-2);font-size:.95rem;line-height:1.75' });
    api.stage([h('div', { style: 'max-width:540px;margin:0 auto' }, svg, grid), out]);
    var pre = api.add(api.presets([
      { label: 'กราฟในใจความ', v: [20, 60, 80, 72, 72, 72] },
      { label: 'ขึ้นแล้วคงที่', v: [20, 35, 50, 65, 66, 65] },
      { label: 'ขึ้นถึงจุดสูงสุดแล้วลด', v: [30, 45, 60, 90, 60, 50] },
      { label: 'ผันผวน', v: [50, 70, 45, 75, 55, 65] }
    ], function (p) { v = p.v.slice(); draw(); }));
    pre.children[1].setAttribute('aria-pressed', 'true');
    var form = api.choices({ label: 'รูปประโยค', value: 'v', items: [{ value: 'v', label: 'กริยา: rose sharply' }, { value: 'n', label: 'คำนาม: a sharp rise' }], onChange: function (x) { noun = x === 'n'; draw(); } });
    var say = api.button('ฟังคำบรรยาย', function () { api.speak(out.textContent, { lang: 'en-US', rate: 0.9 }); });
    say.style.display = 'none';
    api.onVoices(function (ok) { say.style.display = ok ? '' : 'none'; });
    api.controls([form.el, api.row([say])]);
    var ro = api.readouts([{ id: 'net', label: 'ส่วนต่าง 2019 → 2024 (by)' }, { id: 'hi', label: 'สูงสุด' }, { id: 'lo', label: 'ต่ำสุด' }]);
    api.note('ตัวอย่าง “กราฟในใจความ” ในรูปกริยาได้คำบรรยายเดียวกับตัวอย่างที่ 3 ต่างกันแค่เพิ่ม by 52 (72 − 20) ในประโยคภาพรวม ตัวเลขทั้งหมดเป็นข้อมูลสมมติ');

    function draw() {
      var d = '', hi = Math.max.apply(null, v), lo = Math.min.apply(null, v);
      v.forEach(function (x, i) {
        var y = Y(x);
        d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + y.toFixed(1);
        dots[i].setAttribute('cy', y); hand[i].setAttribute('cy', y);
        vals[i].setAttribute('y', x > 88 ? y + 18 : y - 9); vals[i].textContent = x;
        if (i < 5) { chg[i].textContent = pm(v[i + 1] - x); chg[i].setAttribute('class', Math.abs(v[i + 1] - x) > SHARP ? 'sm mid acc-t' : 'sm mid'); }
      });
      path.setAttribute('d', d);
      out.textContent = '';
      describe(v, noun).forEach(function (t) { out.appendChild(t[1] ? h(t[1] === 1 ? 'mark' : 'b', null, t[0]) : document.createTextNode(t[0])); });
      ro.set('net', pm(v[5] - v[0]) + ' คน');
      ro.set('hi', hi + ' คน (' + yrs(v, hi, 0, 5).replace(/ and /g, ', ') + ')');
      ro.set('lo', lo + ' คน (' + yrs(v, lo, 0, 5).replace(/ and /g, ', ') + ')');
      api.status('แนวโน้มตอนนี้: ' + shape(v) + ' · ส่วนต่างทั้งช่วง ' + pm(v[5] - v[0]) + ' คน');
    }
    draw();
  }
  sim.describe = describe; sim.shape = shape;
  M6SIM.register('trend-describer', sim);
})();
