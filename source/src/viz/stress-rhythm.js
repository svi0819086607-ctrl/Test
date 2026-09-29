/* Stress timing (toy model) + word stress in 10 words (topic sp-sound). */
M6SIM.register('stress-rhythm', function (root, api) {
  var h = api.h, S = api.s, DIM = 'color:var(--ink-3)', SM = 'font-size:.85rem;';
  function vis(els, on) { els.forEach(function (el) { el.style.display = on ? '' : 'none'; }); }
  function txt(t) { return document.createTextNode(t); }
  /* words split by spaces, syllables by '·', stressed syllable marked '*'; [text, speech, weak-form note] */
  var SENT = [
    ["I'd *LIKE a *CUP of *TEA.", "I'd like a cup of tea.", 'คำเบา: a /ə/ · of /əv/'],
    ['*CATS *CHASE *MICE.', 'Cats chase mice.', 'ทุกคำเป็นคำเนื้อหา จึงหนักทุกพยางค์'],
    ['The *CATS have *CHASED the *MICE.', 'The cats have chased the mice.', 'คำที่เพิ่มมา (The, have, the) เป็นคำเบาทั้งหมด'],
    ["I'm *GO·ing to the *LI·brar·y to *BOR·row a *BOOK.", "I'm going to the library to borrow a book.", 'คำเบา: to /tə/ · the /ðə/ · a /ə/']
  ];
  function build(src) {                          // e0/e1: English timing in beats, v0/v1: even timing
    var syl = [], t = 0, i = 0, j, k, u;
    src.split(' ').forEach(function (w, wi) { w.split('·').forEach(function (x) { var s = x.charAt(0) === '*'; syl.push({ t: s ? x.slice(1) : x, s: s, w: wi, v0: syl.length / 2 }); }); });
    for (; !syl[i].s; i++) { syl[i].e0 = t; syl[i].e1 = t += 0.25; }   // lead-in: 1/4 beat each
    var lead = t;
    while (i < syl.length) {                     // 1 beat per stressed syllable; stressed = 2 x each weak one
      for (j = i + 1; j < syl.length && !syl[j].s; j++);
      u = 1 / (j - i + 1);
      for (k = i; k < j; k++) { syl[k].e0 = t; syl[k].e1 = t += (k === i ? 2 : 1) * u; }
      i = j;
    }
    syl.forEach(function (x) { x.v1 = x.v0 + 0.5; });
    return { syl: syl, st: syl.filter(function (x) { return x.s; }), lead: lead, te: t, tv: syl.length / 2 };
  }
  var P = 76, RH = 130;                         // px per beat (76, or 48 with the even row), row height
  function X(b) { return 20 + b * P; }
  function fb(x) { return String(Math.round(x * 100) / 100); }
  var si = 0, cur, even = false, bpm = 60, phase = 0, playing = !api.reduced, part = 'a', act = -1, spans = [];

  /* ---------- A: rhythm ---------- */
  var svg = api.svg(360, RH, 'จังหวะของประโยค: กล่องคือพยางค์ ความกว้างคือเวลา วงกลมใหญ่คือพยางค์หนัก เส้นประคือจังหวะ');
  var grid = svg.appendChild(S('g'));
  svg.style.maxWidth = '540px';
  var rows = ['จังหวะภาษาอังกฤษ: พยางค์หนักลงตรงจังหวะ', 'พูดทุกพยางค์ยาวเท่ากัน (ครึ่งจังหวะ)'].map(function (label, r) {
    var y0 = r * RH, g = svg.appendChild(S('g'));
    g.appendChild(S('text', { x: 2, y: y0 + 14 }, label));
    return { y0: y0, g: g, body: g.appendChild(S('g')), ring: g.appendChild(S('circle', { class: 'acc', r: 7, cy: y0 + 70, opacity: 0 })), ball: g.appendChild(S('circle', { class: 'fill-ink', r: 7 })) };
  });
  var line = h('p', { lang: 'en', style: 'margin:.2rem .3rem .3rem;font-size:1.15rem;line-height:1.9;text-align:center' });
  var weakP = h('p', { style: 'margin:0 .3rem .3rem;text-align:center;' + SM + DIM });
  var stageA = api.stage([line, svg, weakP]);

  function fillRow(row, ev) {
    var y0 = row.y0, ends = [-99, -99];
    row.body.textContent = ''; row.box = []; row.L = [];
    cur.syl.forEach(function (x) {
      var a = ev ? x.v0 : x.e0, b = ev ? x.v1 : x.e1, cx = X((a + b) / 2);
      var rc = row.body.appendChild(S('rect', { x: X(a) + 0.5, y: y0 + 70, width: Math.max(1, (b - a) * P - 1), height: 18, rx: 3, class: x.s ? 'fill-acc' : null, style: x.s ? null : 'fill:var(--line)' }));
      rc.f = x.s ? '' : 'var(--line)'; row.box.push(rc);
      row.body.appendChild(S('circle', { cx: cx, cy: y0 + 79, r: x.s ? 5.5 : 2.5, style: 'fill:var(--' + (x.s ? 'c' : 'ink-3') + ')' }));
      if (!x.s) return;
      row.L.push(a);
      var lab = x.t.replace(/[.,]/g, ''), te = row.body.appendChild(S('text', { class: 'mid acc-t', x: cx, y: y0 + 106 }, lab));
      var wd = te.getComputedTextLength() || lab.length * 9.5, ln = cx - wd / 2 >= ends[0] + 4 ? 0 : (cx - wd / 2 >= ends[1] + 4 ? 1 : 0);
      ends[ln] = cx + wd / 2;
      if (ln) te.setAttribute('y', y0 + 120);
    });
  }
  function drawA() {
    var end = Math.max(cur.te, even ? cur.tv : 0), k, x, r;
    P = even ? 48 : 76;
    svg.setAttribute('viewBox', '0 0 360 ' + (even ? 2 : 1) * RH);
    grid.textContent = '';
    for (k = 0; cur.lead + k <= end + 1e-6; k++) {
      x = X(cur.lead + k);
      for (r = 0; r < (even ? 2 : 1); r++) grid.appendChild(S('line', { class: 'dim', x1: x, x2: x, y1: r * RH + 20, y2: r * RH + 92 }));
      if (cur.lead + k < end - 1e-6) grid.appendChild(S('text', { class: 'sm', style: 'font-size:13px', x: x + 4, y: 32 }, String(k + 1)));
    }
    vis([rows[1].g], even);
    fillRow(rows[0], false); fillRow(rows[1], true);
    line.textContent = ''; spans = []; act = -1;
    cur.syl.forEach(function (x, i) {
      if (i) line.appendChild(cur.syl[i - 1].w !== x.w ? txt(' ') : h('span', { style: DIM }, '·'));
      spans.push(line.appendChild(h('span', { style: x.s ? 'font-weight:700;color:var(--c)' : 'color:var(--ink-2)' }, x.t)));
    });
    weakP.textContent = SENT[si][2];
    frame(phase);
  }
  function ball(row, b) {                        // hop between landings (beats); the lead-in falls from the top
    var L = row.L, n = L.length, x = L[n - 1], k = 0, i, d, g;
    if (b < L[0]) { g = b / L[0]; x = L[0] * g; k = 1 - g * g; }
    else for (i = 0; i < n - 1; i++) if (b < L[i + 1]) { d = L[i + 1] - L[i]; g = (b - L[i]) / d; x = L[i] + d * g; k = 4 * g * (1 - g) * Math.min(1, Math.sqrt(d)); break; }
    row.ball.setAttribute('cx', X(x)); row.ball.setAttribute('cy', row.y0 + 63 - 32 * k);
    for (i = n - 1; i >= 0 && L[i] > b; i--);
    var age = i >= 0 ? b - L[i] : 9;
    row.ring.setAttribute('cx', X(i >= 0 ? L[i] : 0)); row.ring.setAttribute('r', 7 + age * 40); row.ring.setAttribute('opacity', age < 0.3 ? 1 - age / 0.3 : 0);
  }
  function frame(b) {
    ball(rows[0], b);
    if (even) ball(rows[1], b);
    for (var a = cur.syl.length - 1; a >= 0 && !(b >= cur.syl[a].e0 && b < cur.syl[a].e1); a--);
    if (a === act) return;
    if (act >= 0) { spans[act].style.background = ''; rows[0].box[act].style.fill = rows[0].box[act].f; }
    if (a >= 0) { spans[a].style.background = 'var(--hl)'; rows[0].box[a].style.fill = 'var(--hl)'; }
    act = a;
  }
  var loop = api.loop(function (dt) {
    var cyc = Math.max(cur.te, even ? cur.tv : 0) + 1;
    phase += dt * bpm / 60;
    if (phase >= cyc) phase -= cyc;
    frame(phase);
  });
  var preA = api.add(api.presets(SENT.map(function (s, i) { return { label: i === 3 ? "I'm going to the library…" : s[1], i: i }; }), function (p) { pickA(p.i); }, 'ประโยค'));
  function pickA(i) { si = i; cur = build(SENT[i][0]); phase = playing ? 0 : cur.lead; drawA(); statusA(); readA(); }
  var bPlay = api.button(playing ? 'หยุด' : 'เล่น', function () { playing = !playing; bPlay.textContent = playing ? 'หยุด' : 'เล่น'; sync(); }, { primary: true });
  var bSay = api.button('ฟัง', function () { api.speak(SENT[si][1], { lang: 'en-US', rate: 0.6 + (bpm - 40) / 200 }); });
  bSay.style.display = 'none';                   // shown by onVoices only when an English voice exists
  var ctlA = api.controls([api.row([bPlay, bSay]),
    api.slider({ label: 'ความเร็ว', min: 40, max: 120, step: 5, value: bpm, unit: 'จังหวะ/นาที', hint: 'ช้ากว่าการพูดจริง เพื่อให้เห็นชัด', onInput: function (v) { bpm = v; readA(); } }).el,
    api.toggle({ label: 'พูดทุกพยางค์ยาวเท่ากัน', value: false, onChange: function (v) { even = v; drawA(); statusA(); } }).el]);
  var ro = api.readouts([{ id: 'n', label: 'พยางค์ทั้งหมด' }, { id: 'k', label: 'พยางค์หนัก = จำนวนจังหวะ' }, { id: 'e', label: 'ยาว: จังหวะภาษาอังกฤษ' }, { id: 'v', label: 'ยาว: ทุกพยางค์เท่ากัน' }]);
  var noteA = api.note('พยางค์ก่อนจังหวะแรกยาว ¼ จังหวะ แถวล่างเป็นแบบที่ตำราเรียกว่า syllable-timed ส่วนภาษาไทยจัดเป็นแบบไหน นักภาษาศาสตร์ยังเห็นไม่ตรงกัน');
  function readA() {
    ro.set('n', String(cur.syl.length)); ro.set('k', String(cur.st.length));
    ro.set('e', fb(cur.te) + ' จังหวะ ≈ ' + (cur.te * 60 / bpm).toFixed(1) + ' วินาที');
    ro.set('v', fb(cur.tv) + ' จังหวะ ≈ ' + (cur.tv * 60 / bpm).toFixed(1) + ' วินาที');
  }
  function statusA() {
    var n = cur.syl.length, st = cur.st, k = st.length, g = [], i;
    var t = si === 1 ? 'ทุกพยางค์เป็นพยางค์หนัก 3 พยางค์ จึงยาว 3 จังหวะเต็ม'
      : si === 2 ? 'พยางค์เพิ่มเป็นสองเท่าของ Cats chase mice (3 → 6) แต่ยังหนัก 3 จังหวะเท่าเดิม ในแบบจำลองนี้จึงยาวขึ้นแค่ 0.25 จังหวะ (3 → 3.25)'
      : 'มี ' + n + ' พยางค์ แต่หนักแค่ ' + k + ' พยางค์ ในแบบจำลองนี้จึงยาว ' + fb(cur.te) + ' จังหวะ พยางค์เบาถูกบีบให้สั้นเพื่อให้พยางค์หนักมาตรงจังหวะ';
    if (even) {
      for (i = 1; i < k; i++) g.push(fb(st[i].v0 - st[i - 1].v0));
      t += ' · แถวล่างยาว ' + fb(cur.tv) + ' จังหวะ ' + (n === k ? '(3 พยางค์ × ครึ่งจังหวะ) ลองเทียบกับประโยคถัดไป'
        : g.every(function (x) { return x === g[0]; }) ? 'พยางค์หนักยังห่างเท่ากัน แต่พยางค์เบายาวเท่าพยางค์หนัก' : 'พยางค์หนักห่างกัน ' + g.join(', ') + ' จังหวะ ไม่สม่ำเสมอ')
        + (si === 2 ? ' และยาวเป็นสองเท่าของ Cats chase mice (1.5 → 3)' : '');
    }
    api.status(t);
  }

  /* ---------- B: word stress (upper case = stressed syllable) ---------- */
  var GR = [
    ['คำนาม vs กริยา', 'คำนามมักหนักพยางค์แรก กริยามักหนักพยางค์หลัง (เป็นแนวโน้ม มีข้อยกเว้น)', [
      ['a', 'REC·ord', 'คำนาม: บันทึก สถิติ', 'a record'], ['to', 're·CORD', 'กริยา: บันทึก อัดเสียง', 'to record'],
      ['a', 'PRES·ent', 'คำนาม: ของขวัญ', 'a present'], ['to', 'pre·SENT', 'กริยา: นำเสนอ มอบ', 'to present']]],
    ['ครอบครัว photo-', 'คำในครอบครัวเดียวกันลงหนักคนละพยางค์ได้ ส่วน ‑ic หนักพยางค์ก่อนส่วนท้ายตามกฎในตาราง', [
      ['', 'PHO·to·graph', 'คำนาม: รูปถ่าย', 'photograph'], ['', 'pho·TOG·ra·pher', 'คำนาม: ช่างภาพ', 'photographer'],
      ['', 'pho·to·GRAPH·ic', 'คุณศัพท์: เกี่ยวกับการถ่ายภาพ', 'photographic']]],
    ['คำที่มักลงผิด', 'ถ้าลงเสียงหนักพยางค์แรกของ dessert ผู้ฟังจะนึกถึง desert (ทะเลทราย) ส่วน comfortable หนักพยางค์แรก', [
      ['', 'DES·ert', 'คำนาม: ทะเลทราย', 'the desert'], ['', 'des·SERT', 'คำนาม: ของหวาน', 'dessert'],
      ['', 'COM·fort·a·ble', 'คุณศัพท์: สบาย', 'comfortable']]]
  ];
  var gi = 0, guess = false, ans = [], speakOK = false, sayB = [];
  var cards = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr));gap:.5rem;padding:.3rem' });
  var rule = h('p', { style: 'margin:.3rem .4rem .2rem;' + SM + DIM });
  var stageB = api.stage([cards, rule]);
  function stressAt(w) { var sy = w[1].split('·'); for (var i = 0; sy[i] !== sy[i].toUpperCase(); i++); return i; }
  function drawB() {
    cards.textContent = ''; sayB = [];
    GR[gi][2].forEach(function (w, wi) {
      var sy = w[1].split('·'), st = stressAt(w), open = !guess || ans[wi] != null, n = sy.length;
      var top = h('div', { lang: 'en', style: 'display:flex;flex-wrap:wrap;align-items:center;gap:.2rem;min-height:2.9rem' }, w[0] ? h('span', { style: 'margin-right:.3rem;' + DIM }, w[0]) : null);
      sy.forEach(function (x, i) {
        var lo = x.toLowerCase(), b;
        if (i) top.appendChild(h('span', { style: DIM }, '·'));
        if (open) top.appendChild(h('span', { style: i === st ? 'font-size:1.6rem;font-weight:700;color:var(--c)' : 'font-size:1.1rem;color:var(--' + (ans[wi] === i ? 'bad);text-decoration:line-through' : 'ink-2)') }, i === st ? x : lo));
        else {
          b = top.appendChild(h('button', { type: 'button', class: 'sim-choice', style: 'min-width:2.75rem;font-size:1.05rem;padding:.35rem .6rem', 'aria-label': 'พยางค์ที่ ' + (i + 1) + ' ' + lo }, lo));
          b.addEventListener('click', function () { ans[wi] = i; drawB(); statusB(); });
        }
      });
      var dots = S('svg', { viewBox: '0 0 ' + n * 14 + ' 14', style: 'margin:0;width:' + n * 14 + 'px;height:14px;display:' + (open ? 'inline-block' : 'none'), 'aria-hidden': 'true' });
      sy.forEach(function (x, i) { dots.appendChild(S('circle', { cx: 7 + i * 14, cy: 7, r: i === st ? 6 : 3, style: 'fill:var(--' + (i === st ? 'c' : 'ink-3') + ')' })); });
      var say = h('button', { type: 'button', class: 'sim-btn', style: 'margin-left:auto;padding:.3rem .8rem;display:' + (speakOK ? '' : 'none'), 'aria-label': 'ฟัง ' + w[3] }, 'ฟัง');
      say.addEventListener('click', function () { api.speak(w[3], { lang: 'en-US', rate: 0.8 }); });
      sayB.push(say);
      cards.appendChild(h('div', { style: 'border:1px solid var(--line);border-radius:12px;padding:.5rem .75rem;background:var(--panel)' }, top,
        h('div', { style: 'display:flex;align-items:center;gap:.5rem;' + SM + DIM }, dots, h('span', null, w[2]), say),
        guess && ans[wi] != null ? h('p', { style: 'margin:.2rem 0 0;font-weight:600;' + SM + 'color:var(--' + (ans[wi] === st ? 'ok)' : 'bad)') }, ans[wi] === st ? 'ถูก' : 'ยังไม่ถูก พยางค์หนักคือ ' + sy[st]) : null));
    });
    rule.textContent = guess && ans.filter(function (x) { return x != null; }).length < GR[gi][2].length ? 'ทายให้ครบทุกคำก่อน แล้วจะเห็นกฎของชุดนี้' : GR[gi][1];   // the rule would give the answers away
  }
  function statusB() {
    var W = GR[gi][2], done = 0, ok = 0;
    W.forEach(function (w, wi) { if (ans[wi] != null) { done++; if (ans[wi] === stressAt(w)) ok++; } });
    api.status(guess ? 'ทายแล้ว ' + done + ' จาก ' + W.length + ' คำ ถูก ' + ok + ' คำ' + (done < W.length ? ' แตะพยางค์ที่คิดว่าหนัก' : '') : 'ชุด “' + GR[gi][0] + '”: พยางค์ตัวพิมพ์ใหญ่ (วงกลมใหญ่) คือพยางค์หนัก');
  }
  function redoB() { ans = []; drawB(); statusB(); }
  var preB = api.add(api.presets(GR.map(function (g, i) { return { label: g[0], i: i }; }), function (p) { gi = p.i; redoB(); }, 'ชุดคำ'));
  var ctlB = api.controls([api.toggle({ label: 'ซ่อนเฉลย แล้วแตะพยางค์ที่คิดว่าหนัก', value: false, onChange: function (v) { guess = v; redoB(); } }).el]);
  var NB = 'แบ่งพยางค์ตามพจนานุกรม เช่น rec·ord (คำนาม) re·cord (กริยา)', noteB = api.note(NB);

  /* ---------- switching ---------- */
  api.onVoices(function (ok) { speakOK = ok; vis([bSay].concat(sayB), ok); noteB.textContent = NB + (ok ? ' ปุ่มฟังใช้เสียงอ่านของเบราว์เซอร์ อาจลงเสียงหนักไม่ตรงทุกครั้ง' : ''); });
  function sync() { if (playing && part === 'a') loop.start(); else loop.stop(); }
  function show(p) {
    part = p;
    vis([stageA, preA, ctlA, ro.el, noteA], p === 'a'); vis([stageB, preB, ctlB, noteB], p === 'b');
    if (p === 'a') statusA(); else statusB();
    sync();
  }
  var tabs = api.choices({ value: 'a', items: [{ value: 'a', label: 'จังหวะในประโยค' }, { value: 'b', label: 'เสียงหนักในคำ' }], onChange: show });
  tabs.el.setAttribute('aria-label', 'เลือกส่วน');
  api.add(h('div', { style: 'padding:.6rem .9rem 0' }, tabs.el));
  preA.children[1].setAttribute('aria-pressed', 'true'); preB.children[1].setAttribute('aria-pressed', 'true');
  pickA(0); drawB(); show('a');
});
