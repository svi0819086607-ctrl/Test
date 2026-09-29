/* Sort example rights into the three generations of topic wd-rights (Karel Vasak, 1977).
   Covenant placements checked against the texts: ICCPR arts 6, 14, 18, 19, 25; ICESCR arts 6, 7, 9, 12, 13; art. 1 of both = self-determination. */
M6SIM.register('rights-generations', function (root, api) {
  var h = api.h;
  var G = [['รุ่นที่ 1', 'เสรีภาพ', 'สิทธิพลเมืองและการเมือง รัฐต้องไม่แทรกแซง', ' · อยู่ใน ICCPR'],
    ['รุ่นที่ 2', 'ความเสมอภาค', 'สิทธิทางเศรษฐกิจ สังคม วัฒนธรรม รัฐต้องลงมือจัดให้', ' · อยู่ใน ICESCR'],
    ['รุ่นที่ 3', 'ภราดรภาพ', 'สิทธิร่วมของกลุ่มคนหรือมนุษยชาติ', '']];
  var C = [   // [right, generation, a concrete reason]
    ['สิทธิในชีวิต', 0, 'รัฐจะพรากชีวิตใครตามอำเภอใจไม่ได้'],
    ['เสรีภาพในการแสดงความคิดเห็น', 0, 'รัฐต้องไม่ปิดกั้นการพูดและการเขียน'],
    ['การเลือกตั้ง', 0, 'เป็นสิทธิทางการเมือง (ระวัง: สิทธิเลือกตั้งเป็นของผู้มีสัญชาติตามกฎหมาย)'],
    ['การพิจารณาคดีที่เป็นธรรม', 0, 'รัฐจะลงโทษใครโดยไม่ผ่านกระบวนการยุติธรรมที่เป็นธรรมไม่ได้'],
    ['เสรีภาพในการนับถือศาสนา', 0, 'เลือกนับถือหรือไม่นับถือได้เอง รัฐต้องไม่บังคับ'],
    ['การศึกษา', 1, 'เช่น รัฐจัดโรงเรียนและครู'],
    ['สาธารณสุข', 1, 'เช่น รัฐจัดโรงพยาบาลและบริการรักษา'],
    ['การทำงานและค่าจ้างที่เป็นธรรม', 1, 'เช่น รัฐวางกติกาค่าจ้างและดูแลสภาพการทำงาน'],
    ['ประกันสังคม', 1, 'เช่น รัฐจัดระบบคุ้มครองเมื่อเจ็บป่วย ชรา หรือตกงาน'],
    ['การประกอบอาชีพ', 1, 'ตรงกับกรณีชาวประมงในตัวอย่าง'],
    ['สิ่งแวดล้อมที่ดี', 2, 'น้ำเสียกระทบคนทั้งชุมชนพร้อมกัน (กรณีชาวประมงในตัวอย่าง)'],
    ['สันติภาพ', 2, 'เป็นของมนุษยชาติร่วมกัน'],
    ['สิทธิในการพัฒนา', 2, 'เป็นของประชาชนทั้งกลุ่มหรือทั้งประเทศ'],
    ['การกำหนดใจตนเอง (self-determination)', 2, 'เป็นของประชาชนทั้งกลุ่ม แม้จะอยู่ในข้อ 1 ของทั้ง ICCPR และ ICESCR']
  ];
  var TL = [['10 ธ.ค. 1948', 'UDHR ปฏิญญา 30 ข้อ รับรองทั้งสิทธิรุ่นที่ 1 และ 2 แต่ไม่มีผลผูกพันทางกฎหมายโดยตรง', [0, 1]],
    ['1966 (มีผลปี 1976)', 'ICCPR สิทธิพลเมืองและสิทธิทางการเมือง (รุ่นที่ 1) สนธิสัญญาที่ผูกพันรัฐภาคี', [0]],
    ['1966 (มีผลปี 1976)', 'ICESCR สิทธิทางเศรษฐกิจ สังคม และวัฒนธรรม (รุ่นที่ 2) สนธิสัญญาที่ผูกพันรัฐภาคี', [1]],
    ['1977', 'Karel Vasak แบ่งสิทธิเป็น 3 รุ่น (ตรงกับคำขวัญ เสรีภาพ เสมอภาค ภราดรภาพ)', [2]],
    ['พ.ศ. 2539 · 2542', 'ไทยเป็นภาคี ICCPR ปี 2539 และ ICESCR ปี 2542', []]];
  var seed = 3, deck = [], pos = 0, ans = {}, score = 0;

  var who = h('p', { style: 'margin:0;font-size:.8rem;color:var(--ink-3)' });
  var right = h('p', { style: 'margin:.1rem 0 .55rem;font:600 1.2rem/1.45 var(--f-display);color:var(--ink)' });
  var gbs = G.map(function (g, k) {
    var b = h('button', { type: 'button', class: 'sim-btn', style: 'border-radius:12px;padding:.45rem .3rem;line-height:1.35' }, h('b', null, g[0]), h('span', { style: 'display:block;font-size:.78rem;font-weight:500' }, g[1]));
    b.addEventListener('click', function () { answer(k); });
    return b;
  });
  var fb = h('p', { 'aria-live': 'polite', style: 'margin:.55rem 0 0;font-size:.88rem;line-height:1.6;min-height:2.9rem' });
  var nextB = api.button('ใบต่อไป →', function () { pos++; draw(); if (pos < deck.length) gbs[0].focus(); }, { primary: true });
  var bins = G.map(function (g) { return h('div', { style: 'min-width:0;border:1px dashed var(--line);border-radius:10px;padding:.3rem;display:flex;flex-direction:column;gap:.25rem' }, h('b', { style: 'font-size:.8rem;line-height:1.35;color:var(--c)' }, g[0], h('span', { style: 'display:block;font-size:.72rem;white-space:nowrap' }, g[1]))); });
  var tl = h('ol', { class: 'timeline', style: 'margin:.4rem 0 .2rem .45rem;font-size:.84rem;line-height:1.5' });
  var tli = TL.map(function (r) { return tl.appendChild(h('li', { style: 'padding-bottom:.55rem;border-radius:6px' }, h('time', null, r[0]), r[1])); });
  var GRID = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem';
  api.stage(h('div', { style: 'padding:.5rem .45rem' },
    h('div', { style: 'border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;padding:.45rem .7rem;background:var(--paper)' }, who, right),
    h('div', { style: GRID + ';margin-top:.55rem', role: 'group', 'aria-label': 'เลือกรุ่นของสิทธิ' }, gbs), fb,
    h('div', { style: 'margin:.4rem 0 .7rem' }, nextB),
    h('div', { style: GRID }, bins),
    h('p', { style: 'margin:.8rem 0 0;font-weight:600;font-size:.85rem' }, 'เอกสารสำคัญ (ไฮไลต์ = เอกสารที่เกี่ยวกับการ์ดล่าสุด)'), tl));

  function deal(list) {
    var rnd = api.rng(seed * 131 + list.length), a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    deck = a; pos = 0; ans = {}; score = 0;
    bins.forEach(function (b) { while (b.childNodes.length > 1) b.removeChild(b.lastChild); });
    mark(-1); draw();
  }
  function mark(g, ci) {                  // highlight the documents that cover generation g
    tli.forEach(function (li, i) {
      var on = g >= 0 && (TL[i][2].indexOf(g) >= 0 || (ci === 13 && (i === 1 || i === 2)));
      li.style.background = on ? 'color-mix(in srgb,var(--c) 14%,transparent)' : '';
    });
  }
  function answer(k) {
    var ci = deck[pos], c = C[ci], g = G[c[1]], ok = k === c[1];
    if (ci in ans) return;
    ans[ci] = k; if (ok) score++;
    bins[c[1]].appendChild(h('span', { style: 'font-size:.74rem;line-height:1.35;overflow-wrap:anywhere;padding:.15rem .25rem;border-radius:6px;border:1px solid ' + (ok ? 'var(--ok)' : 'var(--bad)') + ';color:' + (ok ? 'var(--ink)' : 'var(--bad)') }, (ok ? '' : '(ตอบผิด) ') + c[0]));
    fb.textContent = '';
    fb.appendChild(h('b', { style: 'color:' + (ok ? 'var(--ok)' : 'var(--bad)') }, ok ? 'ถูก ' : 'ยังไม่ใช่ '));
    fb.appendChild(h('span', null, c[0] + ' คือ' + g[0] + ' ' + g[1] + (ok ? '' : ' (ไม่ใช่' + G[k][0] + ')') + ' — ' + g[2] + ' · ' + c[2] + (ci === 13 ? '' : g[3])));
    mark(c[1], ci); draw();
    api.status((ok ? 'ถูก: ' : 'ผิด: ') + c[0] + ' คือ' + g[0] + ' ' + g[1] + ' · คะแนน ' + score + '/' + Object.keys(ans).length);
  }
  function draw() {
    var n = deck.length, done = pos >= n, ci = deck[pos], a = !done && ci in ans;
    who.textContent = done ? 'ครบทุกใบแล้ว' : 'การ์ดที่ ' + (pos + 1) + ' จาก ' + n + ': สิทธินี้อยู่รุ่นไหน';
    right.textContent = done ? 'ได้ ' + score + ' จาก ' + n + ' ใบ' : C[ci][0];
    gbs.forEach(function (b, k) {
      var good = a && k === C[ci][1], bad = a && k === ans[ci] && !good;
      b.disabled = done;
      b.setAttribute('aria-disabled', String(!!a));     // keep colours readable after answering; answer() ignores repeats
      b.style.borderColor = good ? 'var(--ok)' : bad ? 'var(--bad)' : '';
      b.style.background = good ? 'var(--ok-bg)' : bad ? 'var(--bad-bg)' : '';
      b.style.opacity = a && !good && !bad ? '.5' : '';
      b.style.cursor = a ? 'default' : '';
    });
    if (!a && !done) fb.textContent = 'แตะรุ่นที่คิดว่าใช่ รุ่นที่ 1 รัฐต้องไม่แทรกแซง รุ่นที่ 2 รัฐต้องลงมือจัดให้ รุ่นที่ 3 เป็นของกลุ่มหรือมนุษยชาติร่วมกัน';
    if (done) fb.textContent = score === n ? 'ถูกครบทุกใบ จำหลัก: เสรีภาพ = รัฐอย่าแทรกแซง · ความเสมอภาค = รัฐต้องจัดให้ · ภราดรภาพ = สิทธิร่วมของกลุ่ม' : 'ดูการ์ดที่ขึ้นว่า (ตอบผิด) ในช่องด้านล่าง แล้วกด “สุ่มใหม่” เพื่อลองอีกครั้ง';
    nextB.disabled = !a;
    nextB.textContent = pos >= n - 1 ? 'ดูผลรวม' : 'ใบต่อไป →';
    ro.set('s', score + '/' + Object.keys(ans).length);
    ro.set('r', Math.max(0, n - pos - (a ? 1 : 0)) + ' ใบ');
    if (done) api.status('ครบแล้ว ได้ ' + score + ' จาก ' + n + ' ใบ');
    else if (!a) api.status('การ์ดที่ ' + (pos + 1) + ' จาก ' + n + ': ' + C[ci][0]);
  }

  var ALL = C.map(function (c, i) { return i; });
  var pre = api.presets([
    { label: 'ครบ 14 ใบ', d: ALL },
    { label: 'ตัวอย่าง: ชาวประมงกับน้ำเสีย', d: [10, 9] },
    { label: 'ใบที่มักสับสน', d: [2, 13, 9, 10, 4] }
  ], function (p) { deal(p.d); });
  api.add(pre);
  api.controls([api.row([api.button('สุ่มใหม่', function () { seed++; pre.clear(); deal(ALL); })])]);
  var ro = api.readouts([{ id: 's', label: 'คะแนน (ถูก/ตอบแล้ว)' }, { id: 'r', label: 'เหลือ' }]);
  api.note('รุ่นของสิทธิเป็นการจัดกลุ่มเพื่ออธิบาย สิทธิทุกรุ่นสำคัญเท่ากันและแบ่งแยกไม่ได้ ICCPR และ ICESCR ผูกพันรัฐภาคี ส่วน UDHR เป็นปฏิญญา');
  deal(ALL);
});
