/* Inversion and wish (topic gr-advanced). A: the negative / limiting word goes to the front, then the auxiliary jumps
   before the subject (do/does/did added if needed). B: fact -> wish / if only, tense one step back. Sentences are
   hand-written tokens word:role=source (checked by work/gram2/inv_data.py). */
M6SIM.register('inversion-transformer', function (root, api) {
  var h = api.h;
  // label, normal sentence, inverted sentence, step 1, step 2, formula
  var A = [
    ['Never', 'I:s have:x never:a seen:v such a mess.', 'Never:a have:x I:s seen:v such a mess.', 'ยก Never ขึ้นต้นประโยค', 'มี have เป็นกริยาช่วยอยู่แล้ว สลับมาไว้หน้า I', 'Never + กริยาช่วย + S (ข้อนี้: have I seen)'],
    ['Rarely', 'We:s rarely:a eat:v out on weekdays.', 'Rarely:a do:n we:s eat:v out on weekdays.', 'ยก Rarely ขึ้นต้นประโยค', 'ไม่มีกริยาช่วย จึงเติม do ไว้หน้า we (present simple)', 'Rarely + do/does/did + S + V1 (เมื่อไม่มีกริยาช่วย)'],
    ['Seldom', 'She:s seldom:a speaks:v in class.', 'Seldom:a does:n she:s speak:v=speaks in class.', 'ยก Seldom ขึ้นต้นประโยค', 'เติม does ไว้หน้า she แล้ว speaks กลับเป็น speak (V1)', 'Seldom + do/does/did + S + V1 (เมื่อไม่มีกริยาช่วย)'],
    ['Hardly … when', 'I:s had:x just:d closed:v my eyes when:c the alarm rang.', 'Hardly:a had:x I:s closed:v my eyes when:c the alarm rang.', 'ยก Hardly ขึ้นต้นประโยค แล้วตัด just ออก', 'สลับ had มาไว้หน้า I และใช้ when คู่กับ Hardly', 'Hardly + had + S + V3 … when'],
    ['No sooner … than', 'I:s had:x just:d closed:v my eyes when:c the alarm rang.', 'No:a sooner:a had:x I:s closed:v my eyes than:c=when the alarm rang.', 'ยก No sooner ขึ้นต้นประโยค แล้วตัด just ออก', 'สลับ had มาไว้หน้า I และเปลี่ยน when เป็น than', 'No sooner + had + S + V3 … than'],
    ['Not only … but also', 'He:s not:a only:a won:v but:c also:c broke the record.', 'Not:a only:a did:n he:s win,:v=won but:c he:u also:c broke the record.', 'ยก Not only ขึ้นต้นประโยค', 'เติม did แล้ว won กลับเป็น win ส่วนหลัง but ใส่ he กลับมา: but he also', 'Not only + กริยาช่วย + S …, but S also … (ข้อนี้: did he win)'],
    ['Only when', 'I:s noticed:v it only:a when:a I:a got:a home.:a', 'Only:a when:a I:a got:a home:a did:n I:s notice:v=noticed it.', 'ยกทั้งวลี Only when I got home ขึ้นต้น (ส่วนนี้เล่าตามปกติ)', 'สลับที่ประโยคหลัง: เติม did แล้ว noticed กลับเป็น notice', 'Only when + ประโยคปกติ + กริยาช่วย + S (ข้อนี้: did I notice)'],
    ['Not until', 'I:s didn’t:x understand:v the rule until:a the:a teacher:a explained:a it.:a', 'Not:a until:a the:a teacher:a explained:a it:a did:x=didn’t I:s understand:v the rule.', 'ยก Not until the teacher explained it ขึ้นต้น (ความหมายปฏิเสธย้ายไปอยู่ที่ Not)', 'สลับที่ประโยคหลัง: didn’t เหลือ did แล้วมาไว้หน้า I', 'Not until + ประโยคปกติ + กริยาช่วย + S (ข้อนี้: did I understand)'],
    ['Little', 'She:s didn’t:x know:v what would happen.', 'Little:a did:x=didn’t she:s know:v what would happen.', 'ยก Little (= ไม่…เลย) ขึ้นต้น จึงตัด n’t ออก', 'สลับ did มาไว้หน้า she กริยาหลัก know คงเป็น V1', 'Little + กริยาช่วย + S (ข้อนี้: did she know)'],
    ['Under no circumstances', 'You:s should:x not:d open:v this door under:a any:a circumstances.:a', 'Under:a no:a=any circumstances:a should:x you:s open:v this door.', 'not … any รวมเป็น Under no circumstances แล้วยกขึ้นต้น', 'สลับ should มาไว้หน้า you', 'Under no circumstances + กริยาช่วย + S (ข้อนี้: should you open)']
  ];
  // situation, fact, wish, if only, step 1, step 2
  var W = [
    ['now', 'I:s don’t:d know:v her number.', 'I:w wish:w I:s knew:v=know her number.', 'If:w only:w I:s knew:v=know her number!', 'ความจริง: ตอนนี้ไม่รู้เบอร์ (present)', 'ถอย tense หนึ่งขั้นและกลับเป็นบอกเล่า: don’t know → knew'],
    ['now', 'It’s:d a:d pity:d I:s can’t:v speak:v Japanese.', 'I:w wish:w I:s could:v=can’t speak:v Japanese.', 'If:w only:w I:s could:v=can’t speak:v Japanese!', 'ความจริง: ตอนนี้พูดญี่ปุ่นไม่ได้', 'can’t speak → could speak'],
    ['now', 'I:s am:v not:d very:d tall.', 'I:w wish:w I:s were:v=am taller.:o=tall', 'If:w only:w I:s were:v=am taller!:o=tall', 'ความจริง: ตอนนี้ไม่สูง', 'am not tall → were taller (were ใช้ได้กับทุกประธาน)'],
    ['past', 'I:s didn’t:d study:v hard enough.:d', 'I:w wish:w I:s had:n studied:v=study harder.:o=hard', 'If:w only:w I:s had:n studied:v=study harder!:o=hard', 'ความจริง: ในอดีตเรียนไม่หนักพอ (past)', 'ถอยจาก past เป็น had + V3: didn’t study → had studied'],
    ['past', 'I’m:d sorry:d I:s didn’t:d go:v to the party.', 'I:w wish:w I:s had:n gone:v=go to the party.', 'If:w only:w I:s had:n gone:v=go to the party!', 'ความจริง: ไม่ได้ไปปาร์ตี้ (past)', 'didn’t go → had gone'],
    ['chg', 'It:s keeps:d raining.', 'I:w wish:w it:s would:n stop:n raining.', 'If:w only:w it:s would:n stop:n raining!', 'ความจริง: ฝนตกไม่หยุด', 'อยากให้เปลี่ยน: would + V1 → would stop raining'],
    ['chg', 'My:s brother:s keeps:d using:v my phone.', 'I:w wish:w my:s brother:s wouldn’t:n use:v=using my phone.', 'If:w only:w my:s brother:s wouldn’t:n use:v=using my phone!', 'ความจริง: น้องใช้โทรศัพท์ของเราอยู่เรื่อย', 'อยากให้เลิก: wouldn’t + V1 → wouldn’t use'],
    ['hope', 'You:s have an exam tomorrow.', 'I:w hope:w you:s pass.:v', '', 'เรื่องนี้เป็นไปได้จริง (อาจสอบผ่าน)', 'ใช้ hope ไม่ถอย tense (ห้าม I wish you will pass.)']
  ];
  var FORM = { now: 'wish + V2 / were / could', past: 'wish + had + V3', chg: 'wish + S + would + V1', hope: 'hope + present หรือ will (ไม่ถอย tense)' };
  var st = { m: 'a', a: 0, b: 0, io: 0 }, sitIdx = { now: 0, past: 3, chg: 5, hope: 7 };
  function css(el, t) { el.style.cssText = t; return el; }
  function mix(v, p) { return 'background:color-mix(in srgb,var(--' + v + ') ' + p + '%,transparent);'; }
  // colours follow the passive figure (gr-passive): green box = subject, purple box = auxiliary that carries the tense,
  // yellow highlighter = main verb, strike = word removed; the negative / limiting word gets a dark outline
  var AUX = 'color:var(--c);font-weight:700;box-shadow:inset 0 0 0 1.5px var(--c);' + mix('c', 10), SUBJ = 'box-shadow:inset 0 0 0 1.5px var(--ok);' + mix('ok', 13);
  var ROLE = { a: 'font-weight:700;box-shadow:inset 0 0 0 1.5px var(--ink);', x: AUX, n: AUX, s: SUBJ, u: SUBJ, v: 'background:linear-gradient(transparent 8%,var(--hl) 8%);',
    c: 'color:var(--c);font-weight:600;', w: 'color:var(--c);font-weight:700;', d: 'color:var(--bad);text-decoration:line-through;', o: '' };
  function lab(t) { return css(h('div', null, t), 'font:600 12px/1.5 var(--f-body);color:var(--ink-3);margin-top:.45rem'); }
  var mode = api.choices({ label: '', value: 'a', items: [{ value: 'a', label: 'A: Inversion' }, { value: 'b', label: 'B: wish / if only' }], onChange: function (v) { st.m = v; PR.clear(); show(true); } });
  var t1 = lab(''), L1 = h('div'), t2 = lab(''), L2 = h('div'), steps = h('ol', { class: 'steps' }, h('li'), h('li'));
  css(steps, 'margin:.55rem 0 .1rem;font-size:14px;line-height:1.55');
  api.stage(css(h('div', null, mode.el, t1, L1, t2, L2, steps), 'padding:.35rem .5rem .4rem;font:500 15px/1.7 var(--f-body);color:var(--ink)'));

  function parse(s) { return s ? s.split(' ').map(function (t) { var q = t.split('='), p = q[0].split(':'); return { w: p[0], r: p[1] || 'o', src: q[1] }; }) : []; }
  function norm(w) { return w.toLowerCase().replace(/[.,!?]+$/, ''); }
  function span(t) { var e = css(h('span'), 'display:inline-block;border-radius:5px;' + (ROLE[t.r] ? 'padding:0 3px;' : '') + ROLE[t.r]); e.textContent = t.w; return e; }
  function put(line, els) { line.textContent = ''; els.forEach(function (e) { line.appendChild(e); line.appendChild(document.createTextNode(' ')); }); }

  // FLIP: each word of the result flies from the matching word of the first sentence (same word and role)
  var X = [], T = 0, DUR = 2, PB = 0.55;
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function build(base, res) {
    var bt = parse(base), rt = parse(res), be = bt.map(span), used = [];
    put(L1, be);
    X = rt.map(function (t) {
      var x = { t: t, el: span(t), dx: 0, dy: 0 }, key = norm(t.src || t.w), i;
      for (i = 0; i < bt.length; i++) if (!used[i] && bt[i].r === t.r && norm(bt[i].w) === key) { used[i] = 1; x.src = be[i]; break; }
      var r = t.r, B = st.m === 'b';
      x.t0 = r === 'a' ? 0.15 : r === 'x' ? 0.55 : (B && r === 'v') ? PB : 0;
      x.t1 = r === 'a' ? PB : r === 'x' ? 0.95 : (B && r === 'v') ? 0.9 : 0.4;
      x.hop = r === 'x' ? 16 : 0;
      x.fade = !x.src ? ((B && r === 'w') || r === 'a' ? [0.15, 0.45] : [0.6, 0.85]) : null;   // a new fronted word (Hardly, Little) appears in step 1
      x.old = r !== 'a' && t.src ? t.src : '';     // changed form (speaks -> speak, when -> than) keeps the old form until step 2
      return x;
    });
    put(L2, X.map(function (x) { return x.el; }));
    X.forEach(function (x) {
      if (!x.src) return;
      var a = x.src.getBoundingClientRect(), b = x.el.getBoundingClientRect();
      x.dx = a.left - b.left; x.dy = a.top - b.top;
    });
  }
  function apply(p) {
    for (var i = 0; i < X.length; i++) {
      var x = X[i], wd = x.old && p <= PB ? x.old : x.t.w;
      if (x.el.textContent !== wd) x.el.textContent = wd;
      if (x.fade) { var f = cl((p - x.fade[0]) / (x.fade[1] - x.fade[0])); x.el.style.opacity = f; x.el.style.transform = f >= 1 ? '' : 'scale(' + (0.6 + 0.4 * f).toFixed(2) + ')'; continue; }
      var k = cl((p - x.t0) / (x.t1 - x.t0));
      k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
      x.el.style.transform = k >= 1 ? '' : 'translate(' + (x.dx * (1 - k)).toFixed(1) + 'px,' + (x.dy * (1 - k) - x.hop * Math.sin(Math.PI * k)).toFixed(1) + 'px)';
    }
    var s = p >= 1 ? 2 : p < PB ? 0 : 1;
    for (var j = 0; j < 2; j++) steps.children[j].style.cssText = s === j ? 'font-weight:600;color:var(--ink)' : (s > j ? 'color:var(--ink-2)' : 'color:var(--ink-3)');
  }
  var P = 1, TP = 1;                                 // current progress, where to stop
  var loop = api.loop(function (dt) { T += dt; P = Math.min(TP, cl((T - 0.25) / DUR)); apply(P); if (P >= TP) loop.stop(); });
  function play(to, restart) { if (restart) { T = 0; P = 0; apply(0); } TP = to; loop.start(); }
  function stepOn() { if (P >= 1) play(PB, true); else play(P < PB ? PB : 1, false); }

  function show(animate) {
    var B = st.m === 'b', c = B ? W[st.b] : A[st.a];
    ctlA.hidden = B; ctlB.hidden = !B;
    var res = B ? (st.io && c[3] ? c[3] : c[2]) : c[2];
    t1.textContent = B ? 'ความจริง' : 'ประโยคปกติ';
    t2.textContent = B ? (c[0] === 'hope' ? 'เรื่องที่เป็นไปได้: hope' : st.io ? 'If only (ความรู้สึกแรงกว่า wish)' : 'wish (ไม่เป็นจริง)') : 'Inversion: ' + c[0] + ' ขึ้นต้น แล้วกริยาช่วยมาหน้าประธาน';
    steps.children[0].textContent = c[B ? 4 : 3]; steps.children[1].textContent = c[B ? 5 : 4];
    build(c[1], res);
    var plain = res.split(' ').map(function (t) { return t.split('=')[0].split(':')[0]; }).join(' ');
    var f = B ? FORM[c[0]].replace('wish', st.io && c[3] ? 'if only' : 'wish') : c[5];
    ro.set('f', f);
    api.status((B ? f : c[0] + ' ขึ้นต้น สลับกริยาช่วยมาหน้าประธาน') + ': ' + plain + (B && st.io && !c[3] ? ' (if only ใช้กับเรื่องที่ไม่เป็นจริงเท่านั้น)' : ''));
    T = 0; TP = 1;
    if (animate && !api.reduced && L2.offsetWidth) { P = 0; apply(0); loop.start(); } else { loop.stop(); P = 1; apply(1); }
  }

  var PR = api.presets([
    { label: 'Hardly … when (ตัวอย่าง)', m: 'a', i: 3 }, { label: 'No sooner … than (ตัวอย่าง)', m: 'a', i: 4 },
    { label: 'wish: ไม่ได้ไปปาร์ตี้', m: 'b', i: 4 }, { label: 'wish: น้องใช้โทรศัพท์', m: 'b', i: 6 }
  ], function (p) {
    st.m = p.m; mode.set(p.m, true);
    if (p.m === 'a') { st.a = p.i; cA.set(p.i, true); } else { st.b = p.i; st.io = 0; cS.set(W[p.i][0], true); cW.set(0, true); }
    show(true);
  });
  api.add(PR);
  function clr() { PR.clear(); show(true); }
  var cA = api.choices({ label: 'เลือกคำขึ้นต้น', value: 0, items: A.map(function (c, i) { return { value: i, label: c[0] }; }), onChange: function (v) { st.a = v; clr(); } });
  var cS = api.choices({ label: 'อยากให้เรื่องไหนต่างจากความจริง', value: 'now', items: [{ value: 'now', label: 'ตอนนี้' }, { value: 'past', label: 'อดีต (เสียดาย)' }, { value: 'chg', label: 'คนอื่นหรือสิ่งอื่นเปลี่ยน' }, { value: 'hope', label: 'เป็นไปได้จริง' }], onChange: function (v) { st.b = sitIdx[v]; clr(); } });
  var cW = api.choices({ label: 'ขึ้นต้นด้วย', value: 0, items: [{ value: 0, label: 'I wish' }, { value: 1, label: 'If only' }], onChange: function (v) { st.io = v; clr(); } });
  var next = api.button('ตัวอย่างอื่น', function () { var s = W[st.b][0], i = st.b + 1; st.b = i < W.length && W[i][0] === s ? i : sitIdx[s]; clr(); });
  var ctlA = api.row([cA.el]), ctlB = api.row([cS.el, cW.el, next]);
  api.controls([ctlA, ctlB, api.row([api.button('ทีละขั้น', stepOn), api.button('เล่นทั้งหมด', function () { play(1, true); }, { primary: true })])]);
  var ro = api.readouts([{ id: 'f', label: 'สูตร' }]);
  api.note('กล่องเขียว = ประธาน · กล่องม่วง = กริยาช่วยที่บอก tense · แถบเหลือง = กริยาหลัก · กรอบเข้ม = คำปฏิเสธหรือคำจำกัดที่ยกขึ้นต้น · ขีดฆ่า = คำที่ตัดออก');
  show(true);
});
