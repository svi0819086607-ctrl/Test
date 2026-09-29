/* Relative-clause picker (topic gr-relative): noun + job of the relative word + comma -> which words work (topic
   table rules) and a merge of two hand-written sentences (each merge checked against its parts: work/gram2/rp_data.py). */
M6SIM.register('relative-picker', function (root, api) {
  // ant.role.type: [sentence 1 ([noun], | = clause goes here), sentence 2 ({replaced}), relative word(s), merged, alternatives]
  var C={
  'p.s.d':["[The girl]|is my sister.","{She} won the race.","who","The girl who won the race is my sister.",["The girl [that] won the race is my sister.",0]],
  'p.s.n':["[My cousin]|is a doctor.","{She} lives in Chiang Mai.","who","My cousin, who lives in Chiang Mai, is a doctor.",[]],
  'p.o.d':["[The man]|was very kind.","I met {him} at the station.","whom","The man whom I met at the station was very kind.",["The man [who] I met at the station was very kind.",1,"The man [that] I met at the station was very kind.",0,"The man I met at the station was very kind.",2]],
  'p.o.n':["[Mr Somchai]|is retiring this year.","Everyone respects {him}.","whom","Mr Somchai, whom everyone respects, is retiring this year.",["Mr Somchai, [who] everyone respects, is retiring this year.",1]],
  'p.w.d':["I met [a woman]|.","{Her son} is a famous actor.","whose son","I met a woman whose son is a famous actor.",[]],
  'p.w.n':["[Ploy]|wants to study medicine.","{Her father} is a doctor.","whose father","Ploy, whose father is a doctor, wants to study medicine.",[]],
  'p.b.d':["That is [the man]|.","I spoke {to him}.","to whom","That is the man to whom I spoke.",["That is the man [who] I spoke [to].",3,"That is the man [that] I spoke [to].",3,"That is the man I spoke [to].",2]],
  'p.b.n':["I have [two cousins]|.","{Both of them} are doctors.","both of whom","I have two cousins, both of whom are doctors.",[]],
  't.s.d':["This is [the book]|.","{It} changed my life.","that","This is the book that changed my life.",["This is the book [which] changed my life.",0]],
  't.s.n':["[My phone]|has stopped working.","{It} is only a year old.","which","My phone, which is only a year old, has stopped working.",[]],
  't.o.d':["[The film]|was great.","We watched {it}.","that","The film that we watched was great.",["The film [which] we watched was great.",0,"The film we watched was great.",2]],
  't.o.n':["[This bag]|was very cheap.","I bought {it} in Chiang Mai.","which","This bag, which I bought in Chiang Mai, was very cheap.",[]],
  't.w.d':["She lent me [a book]|.","{Its cover} was torn.","whose cover","She lent me a book whose cover was torn.",[]],
  't.w.n':["[My old laptop]|still works.","{Its screen} is cracked.","whose screen","My old laptop, whose screen is cracked, still works.",[]],
  't.b.d':["This is [the company]|.","My father works {for it}.","for which","This is the company for which my father works.",["This is the company [which] my father works [for].",3,"This is the company my father works [for].",2]],
  't.b.n':["She bought [ten books]|.","{Some of them} were second-hand.","some of which","She bought ten books, some of which were second-hand.",[]],
  'l.s.d':["This is [the museum]|.","{It} opened last year.","that","This is the museum that opened last year.",["This is the museum [which] opened last year.",0]],
  'l.s.n':["[Chiang Mai]|is cool in December.","{It} is in the north.","which","Chiang Mai, which is in the north, is cool in December.",[]],
  'l.o.d':["This is [the museum]|.","We visited {it}.","which","This is the museum which we visited.",["This is the museum [that] we visited.",0,"This is the museum we visited.",2]],
  'l.o.n':["[Phuket]|is famous for its beaches.","We visited {it} last year.","which","Phuket, which we visited last year, is famous for its beaches.",[]],
  'l.w.d':["We stayed in [a village]|.","I can’t remember {its name}.","whose name","We stayed in a village whose name I can’t remember.",[]],
  'l.w.n':["[Our school]|is near the river.","{Its library} is very large.","whose library","Our school, whose library is very large, is near the river.",[]],
  'l.b.d':["This is [the house]|.","I was born {in it}.","where","This is the house where I was born.",["This is the house [in which] I was born.",4,"This is the house [that] I was born [in].",3,"This is the house I was born [in].",2]],
  'l.b.n':["[Khon Kaen]|has changed a lot.","I grew up {in that city}.","where","Khon Kaen, where I grew up, has changed a lot.",[]],
  'm.s.d':["I’ll never forget [the day]|.","{It} changed everything.","that","I’ll never forget the day that changed everything.",["I’ll never forget the day [which] changed everything.",0]],
  'm.s.n':["[Songkran]|is the Thai New Year.","{It} falls in April.","which","Songkran, which falls in April, is the Thai New Year.",[]],
  'm.o.d':["I often think about [the summer]|.","We spent {it} in Krabi.","that","I often think about the summer that we spent in Krabi.",["I often think about the summer [which] we spent in Krabi.",0,"I often think about the summer we spent in Krabi.",2]],
  'm.o.n':["[Last Sunday]|was very quiet.","I spent {it} at home.","which","Last Sunday, which I spent at home, was very quiet.",[]],
  'm.b.d':["I still remember [the day]|.","We first met {on that day}.","when","I still remember the day when we first met.",["I still remember the day [on which] we first met.",4,"I still remember the day [that] we first met.",0,"I still remember the day we first met.",2]],
  'm.b.n':["We moved to Bangkok in [2015]|.","I was ten {at that time}.","when","We moved to Bangkok in 2015, when I was ten.",[]],
  'r.b.d':["Nobody knows [the reason]|.","She left {for that reason}.","why","Nobody knows the reason why she left.",["Nobody knows the reason [for which] she left.",4,"Nobody knows the reason [that] she left.",0,"Nobody knows the reason she left.",2]]};
  var TAG = ['', 'ภาษาพูด', 'ละคำเชื่อม', 'บุพบทไว้ท้าย', 'ทางการ'];
  var ANT = { p: 'คน', t: 'สิ่งของ', l: 'สถานที่', m: 'เวลา', r: 'เหตุผล' }, ROLE = { s: 'ประธาน', o: 'กรรม', w: 'ของใคร', b: 'หลังบุพบท' };
  var st = { a: 'p', r: 'w', n: false }, h = api.h;
  function css(el, s) { el.style.cssText = s; return el; }
  function mix(v, p) { return 'background:color-mix(in srgb,var(--' + v + ') ' + p + '%,transparent);'; }
  var S_ANT = 'text-decoration:underline 2px var(--c);text-underline-offset:4px;font-weight:600;', S_PRO = 'color:var(--bad);font-weight:600;' + mix('bad', 13),
    S_REL = 'color:var(--c);font-weight:700;box-shadow:inset 0 0 0 1.5px var(--c);' + mix('c', 16), S_CL = mix('c', 8);
  function lab(t) { return css(h('div', null, t), 'font:600 12px/1.5 var(--f-body);color:var(--ink-3);margin-top:.4rem'); }
  var L1 = h('div'), L2 = h('div'), L3 = css(h('div'), 'position:relative'), altT = lab('แบบอื่นที่ถูกด้วย'), alts = css(h('div'), 'font-size:14px');
  var main = h('div', null, lab('ประโยค 1'), L1, lab('ประโยค 2'), L2, lab('รวมเป็นประโยคเดียว ↓'), L3, altT, alts);
  var msg = css(h('p'), 'margin:.7rem 0;color:var(--ink-2)'), hint = css(h('p'), 'margin:.5rem 0 .1rem;font-size:13px;color:var(--ink-2)');
  api.stage(css(h('div', null, main, msg, hint), 'padding:.2rem .45rem .35rem;font:500 15px/1.65 var(--f-body);color:var(--ink)'));
  function span(t, s) { var e = css(h('span'), 'display:inline-block;border-radius:5px;' + (s && s !== S_ANT ? 'padding:0 3px;' : '') + s); e.textContent = t; return e; }
  function put(line, list) { line.textContent = ''; list.forEach(function (e) { line.appendChild(e); line.appendChild(document.createTextNode(' ')); }); }

  // FLIP: each merged word flies in from its source word
  var A = [], T = 0;
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function apply(p) {
    for (var i = 0; i < A.length; i++) {
      var x = A[i], k = cl((p - x.t0) / (x.t1 - x.t0));
      k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
      x.el.style.transform = k >= 1 ? '' : 'translate(' + (x.dx * (1 - k)).toFixed(1) + 'px,' + (x.dy * (1 - k)).toFixed(1) + 'px)';
      if (x.g) x.el.style.opacity = p < 0.5 ? 1 : 0;              // replaced words of sentence 2 ...
      if (x.r) x.el.style.opacity = p < 0.5 ? 0 : 1;              // ... become the relative word
      if (x.c) x.c.style.opacity = cl((p - 0.8) / 0.2);
    }
  }
  var loop = api.loop(function (dt) { T += dt; var p = cl((T - 0.3) / 1.5); apply(p); if (p >= 1) loop.stop(); });

  // rules from the topic table
  function wordsTxt(c, prep) {
    var a = st.a, r = st.r, n = st.n, P = a === 'p';
    if (r === 's') return P ? (n ? 'who' : 'who, that') : (n ? 'which' : 'which, that');
    if (r === 'o') return P ? (n ? 'whom (ภาษาพูดใช้ who)' : 'whom, who, that') : (n ? 'which' : 'which, that');
    if (r === 'w') return 'whose + คำนาม';
    if (n) return c[2];
    return P || a === 't' ? c[2] + ' หรือ ' + (P ? 'who' : 'which') + '/that … ' + prep : c[2] + ' = ' + prep + ' which';
  }
  function thatTxt(c) {
    var r = st.r;
    if (st.n) return 'ไม่ได้ (หลัง comma)';
    if (r === 'w') return 'ไม่ได้ (ต้องเป็น whose)';
    if (r !== 'b') return 'ได้';
    return st.a === 'm' || st.a === 'r' ? 'ได้ (แทน ' + c[2] + ')' : 'ได้ ถ้าย้ายบุพบทไปท้าย';
  }
  function omitTxt() {
    var r = st.r;
    if (st.n) return 'ไม่ได้ (มี comma)';
    if (r === 's') return 'ไม่ได้ (เป็นประธาน)';
    if (r === 'o') return 'ได้ (เป็นกรรม)';
    if (r === 'w') return 'ไม่ได้';
    return st.a === 'm' || st.a === 'r' ? 'ได้' : 'ได้ ถ้าบุพบทไปอยู่ท้าย';
  }
  function hintTxt() {
    var a = st.a, r = st.r, w = a === 'p' ? 'whom' : 'which';
    if ((a === 'l' || a === 'm') && (r === 's' || r === 'o')) return (a === 'l' ? 'where' : 'when') + ' ใช้ไม่ได้ เพราะอนุประโยคยังขาด' + (r === 's' ? 'ประธาน' : 'กรรม') + ' (ต้องตามด้วยประโยคที่ครบในตัว)';
    if (r === 'w') return 'whose ต้องมีคำนามตามทันที ใช้กับสิ่งของได้ด้วย';
    if (r === 'b' && (a === 'p' || a === 't')) return st.n ? 'หลังบุพบทใช้ ' + w + ' ห้ามใช้ that' : 'ยกบุพบทไปไว้หน้า ' + w + ' ได้ (ทางการ) แต่วางบุพบทหน้า that ไม่ได้';
    return '';
  }
  function naTxt() {
    if (st.a === 'm') return 'คำบอกเวลาแทบไม่ใช้กับ whose ลองเลือกหน้าที่อื่น';
    return st.r === 'b' ? 'why ใช้หลัง the reason แบบไม่มี comma' : 'the reason ใช้คู่กับ why (= for that reason) ให้เลือก “หลังบุพบท” (ถ้า reason เป็นประธานหรือกรรมในอนุประโยค ใช้ which/that แบบสิ่งของ)';
  }

  function render(animate, force) {
    var c = C[st.a + '.' + st.r + '.' + (st.n ? 'n' : 'd')], i;
    main.hidden = !c; msg.hidden = !!c; A = []; T = 0;
    if (!c) {
      loop.stop(); msg.textContent = naTxt(); hint.textContent = '';
      'wtoc'.split('').forEach(function (k) { ro.set(k, '-'); });
      return api.status(ANT[st.a] + ' + ' + ROLE[st.r] + ': ' + naTxt());
    }
    var a = c[0].split('|'), aL = a[0].trim(), aR = a[1].trim(), antN = aL.slice(aL.indexOf('[') + 1, -1).split(' ').length;
    var aLw = aL.replace(/[\[\]]/g, '').split(' '), nL = aLw.length, b = c[1], p0 = b.indexOf('{'), p1 = b.indexOf('}');
    var pre = b.slice(0, p0).trim(), pro = b.slice(p0 + 1, p1), post = b.slice(p1 + 1).trim(), proW = pro.split(' ');
    function words(s, st2) { return s ? s.split(' ').map(function (w) { return span(w, st2 || ''); }) : []; }
    var s1 = aLw.map(function (w, i) { return span(w + (aR === '.' && i === nL - 1 ? '.' : ''), i >= nL - antN ? S_ANT : ''); }).concat(words(aR === '.' ? '' : aR));
    var s2a = words(pre), s2b = words(post === '.' ? '' : post), s2p = words(pro + (post === '.' ? '.' : ''), S_PRO);
    put(L1, s1); put(L2, s2a.concat(s2p, s2b));
    // the merged sentence (hand-written): map each word to its source
    var rwN = c[2].split(' ').length, rest = s2a.concat(s2b);
    A = c[3].split(' ').map(function (w, i) {
      var com = /,$/.test(w), j = i - nL, x = { t0: 0, t1: 0.45, dx: 0, dy: 0 }, s = '';
      if (j < 0) { x.src = s1[i]; s = i >= nL - antN ? S_ANT : ''; }
      else if (j < rwN) { x.src = s2p[0]; x.r = 1; x.t0 = 0.25; x.t1 = 0.75; s = S_REL; }
      else if (j < rwN + rest.length) { x.src = rest[j - rwN]; x.t0 = 0.3; x.t1 = 0.8; s = S_CL; }
      else x.src = s1[nL + j - rwN - rest.length];
      x.el = span(com ? w.slice(0, -1) : w, s);
      if (com) x.el.appendChild(x.c = css(h('span', null, ','), 'background:var(--hl);font-weight:700;border-radius:3px;padding:0 2px'));
      return x;
    });
    put(L3, A.map(function (x) { return x.el; }));
    var L3r = L3.getBoundingClientRect(), g = null;
    A.forEach(function (x) {                        // measure after layout
      if (!x.src) return;
      var r0 = x.src.getBoundingClientRect(), r1 = x.el.getBoundingClientRect();
      x.dx = r0.left - r1.left; x.dy = r0.top - r1.top;
      if (x.r && !g) { g = { g: 1, t0: x.t0, t1: x.t1, dx: x.dx, dy: x.dy, el: L3.appendChild(span(pro, S_PRO + 'position:absolute;white-space:nowrap;left:' + (r1.left - L3r.left) + 'px;top:' + (r1.top - L3r.top) + 'px')) }; g.el.setAttribute('aria-hidden', 'true'); }
    });
    if (g) A.push(g);
    alts.textContent = '';
    for (i = 0; i < c[4].length; i += 2) {
      var d = alts.appendChild(h('div'));
      c[4][i].split(/(\[[^\]]+\])/).forEach(function (q) {
        if (q) d.appendChild(q.charAt(0) === '[' ? css(h('b', null, q.slice(1, -1)), 'color:var(--c)') : document.createTextNode(q));
      });
      if (c[4][i + 1]) d.appendChild(css(h('small', null, ' (' + TAG[c[4][i + 1]] + ')'), 'color:var(--ink-3);white-space:nowrap'));
    }
    altT.hidden = !c[4].length;
    var wt = wordsTxt(c, proW[0]);
    ro.set('w', wt); ro.set('t', thatTxt(c)); ro.set('o', omitTxt()); ro.set('c', st.n ? 'มี (ข้อมูลเสริม)' : 'ไม่มี (ระบุว่าตัวไหน)');
    hint.textContent = hintTxt();
    api.status(ANT[st.a] + ' + ' + ROLE[st.r] + (st.n ? ' + มี comma' : '') + ': ใช้ ' + wt + ' → ' + c[3]);
    if (animate && (force || !api.reduced) && L3r.width) { apply(0); loop.start(); } else { loop.stop(); apply(1); }   // no layout yet (hidden): show the result
  }

  var PR = api.presets([
    { label: 'whose son (ตัวอย่าง 1)', a: 'p', r: 'w', n: false },
    { label: 'the house … born (ตัวอย่าง 2)', a: 'l', r: 'b', n: false },
    { label: 'Chiang Mai, which …', a: 'l', r: 's', n: true },
    { label: 'The film (that) we watched', a: 't', r: 'o', n: false }
  ], function (p) {
    st.a = p.a; st.r = p.r; st.n = p.n;
    cA.set(p.a, true); cR.set(p.r, true); cN.set(p.n ? 'n' : 'd', true);
    render(true);
  });
  api.add(PR);
  function ch(k) { return function (v) { st[k] = k === 'n' ? v === 'n' : v; PR.clear(); render(true); }; }
  function it(s) { return s.split('|').map(function (x) { return { value: x.charAt(0), label: x.slice(2) }; }); }
  var cA = api.choices({ label: 'คำนามข้างหน้า', value: 'p', onChange: ch('a'), items: it('p คน|t สิ่งของ|l สถานที่|m เวลา|r เหตุผล (the reason)') });
  var cR = api.choices({ label: 'คำเชื่อมทำหน้าที่อะไรในอนุประโยค', value: 'w', onChange: ch('r'), items: it('s ประธาน (she, it)|o กรรม (him, it)|w ของใคร (her, its)|b หลังบุพบท (in it)') });
  var cN = api.choices({ label: 'comma', value: 'd', onChange: ch('n'), items: it('d ไม่มี (defining)|n มี (non-defining)') });
  api.controls([cA.el, cR.el, cN.el, api.row([api.button('รวมประโยคอีกครั้ง', function () { render(true, true); })])]);
  var ro = api.readouts([{ id: 'w', label: 'คำเชื่อมที่ใช้ได้' }, { id: 't', label: 'ใช้ that ได้ไหม' }, { id: 'o', label: 'ละคำเชื่อมได้ไหม' }, { id: 'c', label: 'comma' }]);
  api.note('ขีดเส้นใต้ = คำนามข้างหน้า, สีแดง = คำในประโยค 2 ที่ถูกแทน, กรอบสี = คำเชื่อม, แถบเหลือง = comma ของ non-defining');
  render(true);
});
