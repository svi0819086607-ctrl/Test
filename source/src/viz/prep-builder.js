/* PREP answer builder (topic sp-answer): 3 options per part, feedback, connectors, time at 130 words/min. */
M6SIM.register('prep-builder', function (root, api) {
  var h = api.h, WPM = 130;
  var PART = ['P · Point: ตอบตรงคำถาม', 'R · Reason: บอกเหตุผล', 'E · Example: ยกตัวอย่างจริง', 'P · Point: สรุปย้ำ'], NAME = ['Point', 'Reason', 'Example', 'Point สรุป'];
  var WEAK = { v: 'กว้างเกินไป', o: 'นอกเรื่อง', c: 'ขัดกับ Point', x: 'ไม่ใช่ตัวอย่าง', s: 'สั้นเกินไป', r: 'ไม่มีเหตุผล', n: 'ไม่ได้สรุป' };
  /* option = "weakness code (empty = best)|English|feedback" */
  var QS = [
    { q: 'Do you prefer studying alone or with friends?', lab: 'เรียนคนเดียว/กับเพื่อน', weak: [0, 1, 1, 0], o: [
      ['v|It depends on many things.|ยังไม่ได้เลือกว่าเรียนแบบไหน',
       "|I'd say I prefer studying with friends, especially before exams.|ตอบตรงทันที หยิบคำจากคำถาม (prefer studying with friends) มาใช้",
       'o|I usually study at the library near my house.|บอกสถานที่ แต่ไม่ได้ตอบว่าเรียนแบบไหน'],
      ["|The main reason is that my friends can explain things I don't understand, and I can help them too.|บอกชัดว่าเรียนกับเพื่อนดีอย่างไร",
       "v|This is because it's good.|ไม่ได้บอกว่าดีอย่างไร (ดูข้อระวัง)",
       "c|This is because I can concentrate better when it's quiet.|เป็นเหตุผลของการเรียนคนเดียว"],
      ['x|For example, friends are very important in life.|เป็นความเห็นกว้าง ๆ ไม่มีเหตุการณ์จริง',
       'o|For example, my friends and I often play football after school.|เล่นกับเพื่อน ไม่ใช่เรียน',
       '|For example, before our last maths test, three of us met at the library, and my friend showed me an easier way to solve the problems.|เหตุการณ์จริง มีเวลา สถานที่ และผลที่ได้'],
      ['c|So overall, studying alone is better for me.|สรุปกลับข้าง ผู้ฟังจะงง',
       "|So that's why I prefer studying with friends.|ย้ำ Point เดิม ผู้ฟังรู้ว่าจบแล้ว",
       'o|Also, I want to be a doctor in the future.|เปิดเรื่องใหม่แทนการสรุป']] },
    { q: 'Do you think teenagers should do more exercise?', lab: 'ออกกำลังกาย', weak: [1, 0, 2, 1], o: [
      ['|Yes, I definitely think teenagers should do more exercise.|ตอบ Yes เป็นประโยคเต็ม หยิบคำจากคำถามมาใช้',
       's|Yes.|หยุดแค่ Yes ผู้สอบไม่มีอะไรให้คะแนน',
       'o|Exercise means moving your body, like running or swimming.|อธิบายคำว่า exercise แต่ไม่ได้ตอบคำถาม'],
      ['r|I just think so.|ผู้ฟังยังไม่รู้ว่าทำไม',
       'c|This is because teenagers already get enough exercise at school.|แปลว่าไม่ต้องออกกำลังกายเพิ่ม',
       '|The main reason is that most of us sit for hours every day, at school and at home.|เหตุผลเจาะจงว่าทำไมต้องขยับมากขึ้น'],
      ['o|For example, my favourite food is fried chicken.|ไม่เกี่ยวกับการออกกำลังกาย',
       '|For example, my brother started playing basketball twice a week last year, and now he sleeps better and feels less stressed.|ตัวอย่างจริง บอกผลที่เห็นได้',
       'x|For example, exercise is good for everyone.|เป็นความเห็นกว้าง ๆ ซ้ำกับ Point'],
      ["c|So overall, I think teenagers don't really need more exercise.|สรุปตรงข้ามกับที่ตอบไว้",
       "n|That's all.|บอกว่าจบ แต่ไม่ได้ย้ำคำตอบ",
       "|So that's why I think teenagers should do more exercise, even just a little every day.|ย้ำ Point และเสนอสิ่งที่ทำได้จริง"]] },
    { q: 'What is the best way to learn new English words?', lab: 'จำศัพท์ใหม่', weak: [1, 0, 1, 2], o: [
      ['o|English is a very important language.|ไม่ได้ตอบว่าวิธีไหนดีที่สุด',
       'v|There are many different ways.|ไม่ได้เลือกวิธีใดเลย',
       '|I think the best way to learn new words is to use them in your own sentences.|ตอบตรง หยิบคำ the best way มาใช้'],
      ['c|One reason is that memorising long word lists is the fastest way.|เป็นเหตุผลของการท่องรายการคำ',
       '|This is because you remember a word much better after you have actually used it.|อธิบายว่าทำไมวิธีนี้ได้ผล',
       "v|Because it's the best way.|วนกลับไปที่ Point ไม่บอกว่าดีอย่างไร"],
      ["|For example, last month I learned the phrase 'meet a deadline' and used it in a message to my project group, so I still remember it.|เหตุการณ์จริงที่ใช้วิธีนี้แล้วได้ผล",
       'o|For example, my English teacher is very kind.|ไม่เกี่ยวกับวิธีจำศัพท์',
       'x|For example, words are very useful.|กว้างเกินไป ไม่มีเหตุการณ์จริง'],
      ['|So overall, I think using new words is the best way to remember them.|ย้ำ Point ด้วยคำใหม่',
       "c|So that's why I think memorising lists is the best way.|สรุปเป็นอีกวิธี ขัดกับที่ตอบไว้",
       'o|Anyway, I also like learning Japanese.|เปลี่ยนเรื่องแทนการสรุป']] }
  ];
  QS.forEach(function (q) { q.o = q.o.map(function (p) { return p.map(function (x) { return x.split('|'); }); }); });
  var CONN = /\b(The main reason is that|This is because|One reason is that|For example|So that's why|So overall|[Bb]ecause|especially|[Aa]lso|Anyway|but\b|[Ss]o\b(?!\.))/g;   // 'think so.' is not a connector
  var qi = 0, pick = [];

  var qText = h('p', { lang: 'en', style: 'margin:.3rem .4rem .1rem;font-weight:600;font-size:1.05rem;line-height:1.5' });
  var slots = PART.map(function (lab, k) {
    var box = h('div', { role: 'group', 'aria-label': lab, style: 'margin:.7rem .4rem 0' }, h('p', { style: 'margin:0 0 .3rem;font-weight:600;font-size:.9rem;color:var(--c)' }, lab));
    var btns = [0, 1, 2].map(function (i) {
      var b = h('button', { type: 'button', class: 'sim-choice', lang: 'en', style: 'display:block;width:100%;text-align:left;border-radius:12px;font-weight:500;line-height:1.45;margin:0 0 .35rem' });
      b.addEventListener('click', function () { pick[k] = i; pre.clear(); paint(); hide(); report(); });
      return box.appendChild(b);
    });
    var fb = box.appendChild(h('p', { style: 'margin:.1rem 0 0;font-size:.85rem;line-height:1.55' }));
    return { box: box, btns: btns, fb: fb };
  });
  api.stage([qText].concat(slots.map(function (s) { return s.box; })));

  var qsel = api.choices({ label: 'คำถาม', value: 0, items: QS.map(function (q, i) { return { value: i, label: (i + 1) + '. ' + q.lab }; }), onChange: function (v) { qi = v; pre.clear(); load(); } });
  var pre = api.presets([{ label: 'ตัวอย่างคำตอบที่ดี', good: 1 }, { label: 'คำตอบที่ยังอ่อน' }], function (p) {
    pick = QS[qi].o.map(function (opts, k) { return p.good ? opts.map(function (o) { return o[0]; }).indexOf('') : QS[qi].weak[k]; });
    paint(); check();
  });
  api.add(h('div', { style: 'padding:.6rem .9rem 0' }, qsel.el));
  pre.style.order = '0';
  api.add(pre);

  var say = api.button('ฟังคำตอบ', function () { if (full()) api.speak(text(), { lang: 'en-US', rate: 0.95 }); });
  say.style.display = 'none';
  api.onVoices(function (ok) { say.style.display = ok ? '' : 'none'; });
  api.controls([api.row([api.button('ตรวจ', function () { check(); }, { primary: true }), api.button('ล้างคำตอบ', function () { pick = []; pre.clear(); paint(); hide(); report(); }), say])]);

  var ans = h('p', { lang: 'en', style: 'margin:0 0 .5rem;padding:.6rem .8rem;border-radius:10px;background:var(--line-2);line-height:1.75' });
  function SX(t) { return 22 + 316 * Math.min(t, 60) / 60; }
  var bar = api.svg(360, 70, 'แถบเวลาพูดโดยประมาณ เทียบกับช่วงแนะนำ 20 ถึง 40 วินาที'), S = api.s;
  bar.style.maxWidth = '420px';
  bar.appendChild(S('rect', { class: 'fill-acc', x: SX(20), y: 25, width: SX(40) - SX(20), height: 19, rx: 3 }));
  bar.appendChild(S('line', { class: 'ink', x1: SX(0), x2: SX(60), y1: 44, y2: 44 }));
  [0, 20, 40, 60].forEach(function (t) {
    bar.appendChild(S('line', { class: 'ink', x1: SX(t), x2: SX(t), y1: 44, y2: 50 }));
    bar.appendChild(S('text', { class: 'mid', style: 'font-size:14px', x: SX(t), y: 66 }, String(t)));
  });
  var mk = bar.appendChild(S('line', { y1: 20, y2: 49 })), mkT = bar.appendChild(S('text', { class: 'mid', style: 'font-size:14px', y: 15 }));
  var tLine = h('p', { style: 'margin:.2rem 0 0;font-size:.85rem;color:var(--ink-2)' });
  var res = api.add(h('div', { style: 'order:5;padding:.7rem .9rem;border-top:1px dashed var(--line)' }, h('p', { style: 'margin:0 0 .3rem;font-weight:600;font-size:.9rem' }, 'คำตอบที่ประกอบแล้ว (คำเชื่อมถูกไฮไลต์)'), ans, bar, tLine));
  api.note('เวลาพูดคิดจาก 130 คำต่อนาที (ค่าสมมติ) ตัวอย่าง Do you like reading? ในหัวข้อนี้มี 50 คำ จึงราว 23 วินาที ตรงกับที่บอกไว้ 20-30 วินาที');

  function full() { return [0, 1, 2, 3].every(function (k) { return pick[k] >= 0; }); }
  function text() { return pick.map(function (p, k) { return QS[qi].o[k][p][1]; }).join(' '); }
  function paint() { slots.forEach(function (s, k) { s.btns.forEach(function (b, i) { b.setAttribute('aria-pressed', String(pick[k] === i)); }); }); }
  function hide() { res.style.display = 'none'; slots.forEach(function (s) { s.fb.textContent = ''; }); }
  function load() {
    pick = [];
    qText.textContent = 'Q: ' + QS[qi].q;
    slots.forEach(function (s, k) { s.btns.forEach(function (b, i) { b.textContent = QS[qi].o[k][i][1]; }); });
    paint(); hide(); report();
  }
  function report() {
    var n = [0, 1, 2, 3].filter(function (k) { return pick[k] >= 0; }).length;
    api.status(n < 4 ? 'เลือกแล้ว ' + n + ' จาก 4 ส่วน' + (n ? '' : ' เริ่มจาก Point ที่ตอบตรงคำถาม') : 'เลือกครบ 4 ส่วนแล้ว กด ตรวจ เพื่อดูผล');
  }
  function check() {
    if (!full()) { api.status('ยังเลือกไม่ครบ ขาด ' + NAME.filter(function (x, k) { return !(pick[k] >= 0); }).join(', ')); return; }
    var good = 0;
    ans.textContent = '';
    slots.forEach(function (s, k) {
      var o = QS[qi].o[k][pick[k]], t = o[1], last = 0, m;
      if (!o[0]) good++;
      s.fb.textContent = '';
      s.fb.appendChild(h('b', { style: 'color:var(--' + (o[0] ? 'bad' : 'ok') + ')' }, (o[0] ? WEAK[o[0]] : 'ดี') + ': '));
      s.fb.appendChild(document.createTextNode(o[2]));
      ans.appendChild(h('b', null, (k ? ' (' : '(') + 'PREP'.charAt(k) + ') '));
      for (CONN.lastIndex = 0; (m = CONN.exec(t)); last = m.index + m[0].length) { ans.appendChild(document.createTextNode(t.slice(last, m.index))); ans.appendChild(h('mark', null, m[0])); }
      ans.appendChild(document.createTextNode(t.slice(last)));
    });
    var n = text().split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length, sec = Math.round(n / WPM * 60);
    var fit = sec < 20 ? 'สั้นกว่า' : sec > 40 ? 'ยาวกว่า' : 'อยู่ใน';
    mk.setAttribute('x1', SX(sec)); mk.setAttribute('x2', SX(sec)); mk.setAttribute('class', sec < 20 || sec > 40 ? 'stroke-bad' : 'stroke-ok');
    mkT.setAttribute('x', api.clamp(SX(sec), 52, 308)); mkT.textContent = '≈ ' + sec + ' วินาที';
    tLine.textContent = n + ' คำ ÷ 130 คำต่อนาที ≈ ' + sec + ' วินาที ' + fit + 'ช่วงแนะนำ 20-40 วินาที (แถบสี)';
    res.style.display = '';
    api.status('ดี ' + good + ' จาก 4 ส่วน · ' + n + ' คำ ≈ ' + sec + ' วินาที ' + fit + 'ช่วง 20-40 วินาที' + (good === 4 ? ' มีครบทั้งคำตอบ เหตุผล ตัวอย่าง และการสรุป' : ' ลองเปลี่ยนส่วนที่ยังอ่อนแล้วตรวจอีกครั้ง'));
  }
  load();
});
