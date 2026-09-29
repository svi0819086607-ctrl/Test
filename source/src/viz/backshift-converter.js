/* Direct -> reported speech (topic gr-reported). Every reported sentence is hand-written for each setting:
   [type, direct, present reporting verb, past + same day/place, past + later/elsewhere ('' = same as before), note].
   {x:old>new} marks a changed part (t tense, p pronoun, w time/place, o structure; 'to' = tense + structure); {r:said} = reporting verb. */
M6SIM.register('backshift-converter', function (root, api) {
  var H = api.h;
  var CAT = [['s', 'บอกเล่า (statement)'], ['y', 'คำถาม yes/no'], ['w', 'คำถาม wh-'], ['c', 'คำสั่ง (command)'], ['r', 'ขอร้อง (request)']];
  var RULE = { s: 'บอกเล่า: said (that) + ประโยค หรือ told + คน (that) + ประโยค', y: 'คำถาม yes/no: asked (+ คน) + if / whether + S + V ไม่มี ?', w: 'คำถาม wh-: asked (+ คน) + wh- + S + V ตัด do / did ไม่มี ?', c: 'คำสั่ง: told + คน + (not) to V1', r: 'ขอร้อง: asked + คน + (not) to V1' };
  var TG = { t: 'tense', p: 'สรรพนาม', w: 'เวลา/สถานที่', o: 'ลำดับคำ/โครงสร้าง' };
  var SP = { t: 'color:var(--c);font-weight:700;border-bottom:2px solid var(--c)', p: 'color:var(--ok);font-weight:700;border-bottom:2px solid var(--ok)', w: 'background:var(--hl);color:var(--ink);border-radius:3px;padding:0 .15em', o: 'font-weight:700;border-bottom:2px dashed var(--ink)' };
  var CH = { t: 'background:var(--c);color:var(--on-c)', p: 'background:var(--ok);color:var(--paper)', w: 'background:var(--hl);color:var(--ink)', o: 'background:var(--ink);color:var(--paper)' };
  var D = [
    ['s', '“I am very busy today,” said Mali.', 'Mali {r:says} (that) {p:I am>she is} very busy today.', 'Mali {r:said} (that) {p:I>she} {t:am>was} very busy today.', 'Mali {r:said} (that) {p:I>she} {t:am>was} very busy {w:today>that day}.', ''],
    ['s', '“I am revising for my exam now,” said Ploy.', 'Ploy {r:says} (that) {p:I am>she is} revising for {p:my>her} exam now.', 'Ploy {r:said} (that) {p:I>she} {t:am revising>was revising} for {p:my>her} exam {w:now>then}.', '', 'now คือขณะที่ผู้พูดพูด ถ้าตอนเล่าขณะนั้นผ่านไปแล้ว (แม้ในวันเดียวกัน) จึงเปลี่ยนเป็น then หรือ at that time'],
    ['s', '“I have left my bag here,” said Ken.', 'Ken {r:says} (that) {p:I have>he has} left {p:my>his} bag here.', 'Ken {r:said} (that) {p:I>he} {t:have left>had left} {p:my>his} bag here.', 'Ken {r:said} (that) {p:I>he} {t:have left>had left} {p:my>his} bag {w:here>there}.', ''],
    ['s', '“I saw Nina yesterday,” said Ton.', 'Ton {r:says} (that) {p:I>he} saw Nina yesterday.', 'Ton {r:said} (that) {p:I>he} {t:saw>had seen} Nina yesterday.', 'Ton {r:said} (that) {p:I>he} {t:saw>had seen} Nina {w:yesterday>the day before}.', 'past simple ถอยเป็น had + V3 แต่ถ้าลำดับเวลาชัด คง saw ไว้ได้'],
    ['s', '“I will call you tomorrow,” Ploy said to me.', 'Ploy {r:says} (that) {p:I>she} will call {p:you>me} tomorrow.', 'Ploy {r:said} (that) {p:I>she} {t:will>would} call {p:you>me} tomorrow.', 'Ploy {r:said} (that) {p:I>she} {t:will>would} call {p:you>me} {w:tomorrow>the next day}.', ''],
    ['s', '“I can’t come to the party tonight,” said Nina.', 'Nina {r:says} (that) {p:I>she} can’t come to the party tonight.', 'Nina {r:said} (that) {p:I>she} {t:can’t>couldn’t} come to the party tonight.', 'Nina {r:said} (that) {p:I>she} {t:can’t>couldn’t} come to the party {w:tonight>that night}.', ''],
    ['s', '“You must hand in the report next week,” the teacher told us.', 'The teacher {r:tells} us (that) {p:you>we} must hand in the report next week.', 'The teacher {r:told} us (that) {p:you>we} {t:must>had to} hand in the report next week.', 'The teacher {r:told} us (that) {p:you>we} {t:must>had to} hand in the report {w:next week>the following week}.', 'must เปลี่ยนเป็น had to หรือคง must ไว้ก็ได้'],
    ['s', '“You should see a doctor,” Mum said to me.', 'Mum {r:tells} me (that) {p:you>I} should see a doctor.', 'Mum {r:told} me (that) {p:you>I} should see a doctor.', '', 'should ไม่ต้องถอย (เช่นเดียวกับ would, could, might, ought to)'],
    ['y', '“Are you ready?” she asked me.', 'She {r:asks} me {o:>if} {p:you>I} {p:are>am} ready.', 'She {r:asked} me {o:>if} {p:you>I} {t:are>was} ready.', '', ''],
    ['y', '“Will you be here tomorrow?” the teacher asked me.', 'The teacher {r:asks} me {o:>if} {p:you>I} will be here tomorrow.', 'The teacher {r:asked} me {o:>if} {p:you>I} {t:will>would} be here tomorrow.', 'The teacher {r:asked} me {o:>if} {p:you>I} {t:will>would} be {w:here>there} {w:tomorrow>the next day}.', ''],
    ['w', '“Where do you live?” he asked me.', 'He {r:asks} me where {p:you>I} {o:do … live>live}.', 'He {r:asked} me where {p:you>I} {to:do … live>lived}.', '', ''],
    ['w', '“Where did you buy this phone yesterday?” Ken asked me.', 'Ken {r:asks} me where {p:you>I} {o:did … buy>bought} this phone yesterday.', 'Ken {r:asked} me where {p:you>I} {to:did … buy>had bought} this phone yesterday.', 'Ken {r:asked} me where {p:you>I} {to:did … buy>had bought} {w:this>that} phone {w:yesterday>the day before}.', ''],
    ['c', '“Don’t touch the wires,” the electrician said to us.', 'The electrician {r:tells} us {o:Don’t touch>not to touch} the wires.', 'The electrician {r:told} us {o:Don’t touch>not to touch} the wires.', '', ''],
    ['r', '“Please don’t shout,” she said to us.', 'She {r:asks} us {o:Please don’t shout>not to shout}.', 'She {r:asked} us {o:Please don’t shout>not to shout}.', '', ''],
    ['r', '“Could you help me with this box?” Mali asked me.', 'Mali {r:asks} me {o:Could you help>to help} {p:me>her} with this box.', 'Mali {r:asked} me {o:Could you help>to help} {p:me>her} with this box.', 'Mali {r:asked} me {o:Could you help>to help} {p:me>her} with {w:this>that} box.', '']
  ];
  var st = { i: 0, rep: 1, tm: 1 };

  function seg(str) {
    var out = [], chg = [], re = /\{(\w+):([^}]*)\}/g, m, last = 0;
    while ((m = re.exec(str))) {
      if (m.index > last) out.push(str.slice(last, m.index));
      var ty = m[1], v = m[2].split('>'), nw = v[v.length - 1], old = v.length > 1 ? v[0] : '';
      if (ty === 'r') out.push(H('b', null, nw));
      else { out.push(H('span', { style: SP[ty[0]] }, nw)); chg.push([ty, old, nw]); }
      last = re.lastIndex;
    }
    if (last < str.length) out.push(str.slice(last));
    return { n: out, c: chg };
  }
  var LS = 'margin:0;font-size:.74rem;font-weight:600;color:var(--ink-3)';
  var dir = H('p', { lang: 'en', style: 'margin:.1rem 0 .15rem;padding:.35rem .6rem;border:1px solid var(--line);border-radius:10px;background:var(--paper);font-size:.98rem' });
  var out = H('p', { lang: 'en', style: 'margin:.1rem 0 0;font-size:1.08rem;font-weight:500;line-height:1.75;color:var(--ink)' });
  var list = H('div', { style: 'display:flex;flex-wrap:wrap;gap:.35rem .6rem;margin:.45rem 0 .2rem' });
  var rule = H('p', { style: 'margin:.25rem 0 0;font-size:.82rem;color:var(--ink-2)' });
  var why = H('p', { style: 'margin:.15rem 0 0;font-size:.82rem;color:var(--ink-2)' });
  api.stage(H('div', { style: 'padding:.45rem .6rem .35rem;line-height:1.6' }, H('p', { style: LS }, 'คำพูดตรง (direct speech)'), dir,
    H('p', { style: LS + ';margin-top:.35rem' }, '↓ คำพูดรายงาน (reported speech)'), out, list, rule, why));

  function upd() {
    var d = D[st.i], s = seg(st.rep ? (st.tm && d[4] ? d[4] : d[3]) : d[2]);
    dir.textContent = d[1];
    out.textContent = ''; s.n.forEach(function (n) { out.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
    list.textContent = '';
    s.c.forEach(function (c) {
      list.appendChild(H('span', { style: 'display:inline-flex;align-items:center;gap:.35rem;font-size:.86rem' },
        H('span', { style: CH[c[0][0]] + ';font-size:.7rem;font-weight:600;padding:.05rem .5rem;border-radius:999px;white-space:nowrap' }, c[0].split('').map(function (k) { return TG[k]; }).join(' + ')),
        H('span', { lang: 'en' }, c[1] ? c[1] + ' → ' + c[2] : '+ ' + c[2])));
    });
    rule.textContent = RULE[d[0]];
    why.textContent = !st.rep ? 'กริยารายงานเป็น present (says / asks / tells) ใช้เมื่อเล่าต่อทันทีหรือคำพูดนั้นยังเป็นปัจจุบัน จึงไม่ถอย tense และคงคำบอกเวลาไว้'
      : (st.tm ? 'เล่าวันหลังที่อื่น: เล็งคำบอกเวลาและสถานที่ใหม่จากจุดยืนของผู้เล่า' : 'เล่าวันเดียวกันที่เดิม: today, tomorrow, here, this ยังชี้วันและที่เดิม จึงคงไว้ได้') + (d[5] ? ' · ' + d[5] : '');
    var cs = s.c.map(function (c) { return c[1] ? c[1] + ' → ' + c[2] : '+ ' + c[2]; });
    api.status((st.rep ? 'กริยารายงานเป็นอดีต' : 'กริยารายงานเป็น present ไม่ถอย tense') + ' เปลี่ยน ' + cs.length + ' จุด: ' + cs.join(', '));
  }

  var sel = H('select', { style: 'font:inherit;font-size:1rem;min-height:44px;width:100%;max-width:100%;padding:.35rem .5rem;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink)' });
  CAT.forEach(function (c) {
    var g = H('optgroup', { label: c[1] });
    D.forEach(function (d, i) { if (d[0] === c[0]) g.appendChild(H('option', { value: i, lang: 'en' }, d[1])); });
    sel.appendChild(g);
  });
  sel.addEventListener('change', function () { st.i = +sel.value; pe.clear(); upd(); });
  var cR = api.choices({ label: 'กริยารายงาน', value: st.rep, items: [{ value: 0, label: 'says / asks (present)' }, { value: 1, label: 'said / asked (อดีต)' }], onChange: function (v) { st.rep = v; syncTm(); pe.clear(); upd(); } });
  var cM = api.choices({ label: 'เวลาที่รายงาน', value: st.tm, items: [{ value: 0, label: 'วันเดียวกัน ที่เดิม' }, { value: 1, label: 'วันหลัง ที่อื่น' }], onChange: function (v) { st.tm = v; pe.clear(); upd(); } });
  var mb = cM.el.querySelectorAll('button');
  function syncTm() { var off = !st.rep; mb[1].disabled = off; mb[1].style.opacity = off ? 0.4 : ''; if (off && st.tm) { st.tm = 0; cM.set(0, true); } }
  var PRE = [{ label: 'am revising → was revising', i: 1, rep: 1, tm: 1 }, { label: 'did buy → had bought', i: 11, rep: 1, tm: 1 }, { label: 'will → would (วันเดียวกัน)', i: 4, rep: 1, tm: 0 }, { label: 'have left → had left', i: 2, rep: 1, tm: 1 }];
  var pe = api.presets(PRE, function (p) { st.i = p.i; st.rep = p.rep; st.tm = p.tm; sel.value = p.i; cR.set(p.rep, true); cM.set(p.tm, true); syncTm(); upd(); });
  api.add(pe);
  api.controls([H('label', { class: 'sim-field' }, H('span', { class: 'sim-lab' }, 'คำพูดตรง'), sel), cR.el, cM.el]);
  api.note('สีบอกเหตุผลที่คำเปลี่ยน: ม่วง = ถอย tense · เขียว = สรรพนามตามผู้เล่า · เหลือง = คำบอกเวลาและสถานที่ · ขีดเส้นประ = ลำดับคำและโครงสร้าง (if / wh- + S + V, to V1)');
  syncTm(); upd();
});
