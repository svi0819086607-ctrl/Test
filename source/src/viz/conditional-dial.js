/* Conditional dial (gr-conditionals). Hand-written items (no generator): [if-first, main-first, fact,
   unless if-first, unless main-first]; '|' splits the clauses, {..} marks the verb form. */
M6SIM.register('conditional-dial', function (root, api) {
  var S = api.s, H = api.h;
  var TN = ['Zero', 'First', 'Second', 'Third', 'Mixed: อดีต → ตอนนี้', 'Mixed: ตอนนี้ → อดีต'];
  var ZN = ['เป็นจริงเสมอ', 'เป็นไปได้ในอนาคต', 'ไม่จริงตอนนี้', 'ไม่จริงในอดีต'];
  var IZ = [0, 1, 2, 3, 3, 2], MZ = [0, 1, 2, 3, 2, 3];      // dial zone of the if-clause / main clause
  var FI = ['present simple', 'present simple', 'past simple (be ใช้ were)', 'past perfect (had + V3)', 'had + V3', 'past simple'];
  var FR = ['present simple', 'will / can / may + V1 หรือประโยคคำสั่ง', 'would / could / might + V1', 'would / could / might have + V3', 'would + V1', 'would have + V3'];
  var ST = ['เป็นจริงเสมอ ใช้ present simple ทั้งสองส่วน (if แทนด้วย when ได้)', 'เป็นไปได้จริงในอนาคต แต่ if-clause ใช้ present simple ห้ามใช้ will', 'ไม่จริงตอนนี้ หรือเป็นไปได้ยาก ถอยจาก First 1 ขั้น: present → past, will → would', 'ไม่จริงในอดีต ถอยอีก 1 ขั้น: had + V3 คู่กับ would have + V3', 'เหตุที่ไม่จริงอยู่ในอดีต แต่ผลอยู่ตอนนี้ (now)', 'สภาพที่ไม่จริงตอนนี้ ทำให้ผลในอดีตต่างไป'];
  var D = [
    [['If you {heat} ice,|it {melts}.', 'Ice {melts}|if you {heat} it.'],
      ['If you {mix} red and blue,|you {get} purple.', 'You {get} purple|if you {mix} red and blue.'],
      ['If it {rains},|the ground {gets} wet.', 'The ground {gets} wet|if it {rains}.'],
      ['If you {don’t water} plants,|they {die}.', 'Plants {die}|if you {don’t water} them.', '', 'Unless you {water} plants,|they {die}.', 'Plants {die}|unless you {water} them.'],
      ['If iron {isn’t kept} dry,|it {rusts}.', 'Iron {rusts}|if it {isn’t kept} dry.', '', 'Unless iron {is kept} dry,|it {rusts}.', 'Iron {rusts}|unless it {is kept} dry.']],
    [['If it {rains} tomorrow,|we{’ll stay} at home.', 'We{’ll stay} at home|if it {rains} tomorrow.'],
      ['If you {don’t hurry},|you{’ll miss} the bus.', 'You{’ll miss} the bus|if you {don’t hurry}.', '', 'Unless you {hurry},|you{’ll miss} the bus.', 'You{’ll miss} the bus|unless you {hurry}.'],
      ['If I {have} time,|I {will help}.', 'I {will help}|if I {have} time.'],
      ['If you {see} Ploy,|{tell} her to call me.', '{Tell} Ploy to call me|if you {see} her.'],
      ['If you {don’t study},|you {won’t pass} the exam.', 'You {won’t pass} the exam|if you {don’t study}.', '', 'Unless you {study},|you {won’t pass} the exam.', 'You {won’t pass} the exam|unless you {study}.'],
      ['If we {leave} now,|we {can catch} the last train.', 'We {can catch} the last train|if we {leave} now.']],
    [['If I {had} a car,|I {would drive} to school.', 'I {would drive} to school|if I {had} a car.', 'I don’t have a car, so I don’t drive to school.'],
      ['If I {were} you,|I{’d apologise}.', 'I{’d apologise}|if I {were} you.'],
      ['If I {had} time,|I {would help}.', 'I {would help}|if I {had} time.', 'I don’t have time, so I won’t help.'],
      ['If I {knew} his number,|I {could call} him.', 'I {could call} him|if I {knew} his number.', 'I don’t know his number, so I can’t call him.'],
      ['If I {were} taller,|I {could reach} the top shelf.', 'I {could reach} the top shelf|if I {were} taller.', 'I’m not tall enough, so I can’t reach the top shelf.'],
      ['If she {lived} near her school,|she {could walk} there.', 'She {could walk} to school|if she {lived} near it.', 'She doesn’t live near her school, so she can’t walk there.']],
    [['If she {had left} earlier,|she {would have caught} the train.', 'She {would have caught} the train|if she {had left} earlier.', 'She left late, so she missed the train.'],
      ['If he {had studied},|he {wouldn’t have failed}.', 'He {wouldn’t have failed}|if he {had studied}.', 'He didn’t study, so he failed.'],
      ['If I {had had} time,|I {would have helped}.', 'I {would have helped}|if I {had had} time.', 'I didn’t have time, so I didn’t help.'],
      ['If I {had known} about the traffic jam,|I {would have left} home earlier.', 'I {would have left} home earlier|if I {had known} about the traffic jam.', 'I didn’t know about the traffic jam, so I didn’t leave home earlier.'],
      ['If you {had told} me,|I {could have helped} you.', 'I {could have helped} you|if you {had told} me.', 'You didn’t tell me, so I couldn’t help you.'],
      ['If we {hadn’t missed} the bus,|we {wouldn’t have been} late.', 'We {wouldn’t have been} late|if we {hadn’t missed} the bus.', 'We missed the bus, so we were late.']],
    [['If I {had studied} medicine,|I {would be} a doctor now.', 'I {would be} a doctor now|if I {had studied} medicine.', 'I didn’t study medicine, so I’m not a doctor now.'],
      ['If I {hadn’t stayed up} late last night,|I {wouldn’t be} tired now.', 'I {wouldn’t be} tired now|if I {hadn’t stayed up} late last night.', 'I stayed up late last night, so I’m tired now.'],
      ['If he {had taken} the medicine last night,|he {would feel} better now.', 'He {would feel} better now|if he {had taken} the medicine last night.', 'He didn’t take the medicine last night, so he doesn’t feel better now.'],
      ['If I {had saved} money,|I {would have} a laptop now.', 'I {would have} a laptop now|if I {had saved} money.', 'I didn’t save money, so I don’t have a laptop now.']],
    [['If he {weren’t} so lazy,|he {would have passed} the exam.', 'He {would have passed} the exam|if he {weren’t} so lazy.', 'He is lazy, so he didn’t pass the exam.'],
      ['If I {spoke} French,|I {would have understood} the film.', 'I {would have understood} the film|if I {spoke} French.', 'I don’t speak French, so I didn’t understand the film.'],
      ['If she {were} more careful,|she {wouldn’t have lost} her phone.', 'She {wouldn’t have lost} her phone|if she {were} more careful.', 'She is careless, so she lost her phone.']]
  ];
  var st = { k: 1, i: 0, sw: false, un: false, mix: false };
  var TC = 'color-mix(in srgb,var(--c) 22%,var(--panel))', TO = 'color-mix(in srgb,var(--ok) 22%,var(--panel))';

  function fmt(t, col, plain) {
    var out = [], re = /\{([^}]+)\}|\[([^\]]+)\]/g, m, last = 0;
    while ((m = re.exec(t))) {
      if (m.index > last) out.push(t.slice(last, m.index));
      out.push(H('b', { style: 'color:' + (m[2] ? 'var(--ok)' : col) }, m[1] || m[2]));
      last = re.lastIndex;
    }
    var rest = t.slice(last);
    if (!plain && rest.slice(-1) === ',') out.push(rest.slice(0, -1), H('b', { title: 'จุลภาค', style: 'background:var(--hl);color:var(--ink);padding:0 .25em;border-radius:3px' }, ','));
    else out.push(rest);
    return out;
  }

  /* ---- dial ---- */
  var C = 180, CY = 150, R1 = 56, R2 = 110;
  function pt(r, a) { a *= Math.PI / 180; return (C + r * Math.cos(a)).toFixed(1) + ' ' + (CY - r * Math.sin(a)).toFixed(1); }
  var svg = api.svg(360, 182, 'หน้าปัด 4 ช่อง จากเป็นจริงเสมอไปถึงไม่จริงในอดีต เข็มสีม่วงชี้ if-clause เข็มสีเขียวชี้ main clause');
  var secs = [], labs = [];
  svg.style.maxWidth = '480px';
  [0, 1, 2, 3].forEach(function (z) {
    var a0 = 180 - 45 * z, a1 = a0 - 45;
    var p = S('path', { d: 'M' + pt(R2, a0) + 'A' + R2 + ' ' + R2 + ' 0 0 1 ' + pt(R2, a1) + 'L' + pt(R1, a1) + 'A' + R1 + ' ' + R1 + ' 0 0 0 ' + pt(R1, a0) + 'Z' });
    p.style.cssText = 'stroke:var(--line);stroke-width:1.5;cursor:pointer';
    p.addEventListener('click', function () { setType(z); });
    var c = pt(83, a0 - 22.5).split(' '), t = S('text', { x: c[0], y: +c[1] + 4.5, 'text-anchor': 'middle' }, TN[z]);
    t.style.pointerEvents = 'none';
    svg.appendChild(p); svg.appendChild(t); secs.push(p); labs.push(t);
  });
  [[97, 175], [118, 24], [242, 24], [263, 175]].forEach(function (q, z) { var zt = S('text', { x: q[0], y: q[1], class: 'sm', 'text-anchor': 'middle' }, ZN[z]); zt.style.fontSize = '13px'; svg.appendChild(zt); });
  var nM = S('line', { x1: C, y1: CY, 'stroke-width': 5, 'stroke-linecap': 'round' }), nI = S('line', { x1: C, y1: CY, 'stroke-width': 4, 'stroke-linecap': 'round' });
  nM.style.stroke = 'var(--ok)'; nI.style.stroke = 'var(--c)';
  svg.appendChild(nM); svg.appendChild(nI); svg.appendChild(S('circle', { cx: C, cy: CY, r: 7, class: 'fill-ink' }));
  var angI = 112.5, angM = 112.5, tw = null;
  function setN(el, r, a) { a *= Math.PI / 180; el.setAttribute('x2', (C + r * Math.cos(a)).toFixed(1)); el.setAttribute('y2', (CY - r * Math.sin(a)).toFixed(1)); }
  function needles() {
    var ti = 157.5 - 45 * IZ[st.k], tm = 157.5 - 45 * MZ[st.k], fi = angI, fm = angM;
    if (tw) tw.cancel();
    tw = api.tween(0, 1, 450, function (e) { angI = fi + (ti - fi) * e; angM = fm + (tm - fm) * e; setN(nI, 40, angI); setN(nM, 50, angM); });
  }

  /* ---- sentence chips, fact, backshift ladder ---- */
  var chips = H('div', { style: 'display:flex;flex-wrap:wrap;gap:.45rem;padding:.2rem .45rem 0' });
  var cm = H('p', { style: 'margin:.3rem .5rem 0;font-size:.8rem;color:var(--ink-3)' });
  var fact = H('p', { style: 'margin:.2rem .5rem 0;font-size:.9rem;color:var(--ink-2)' });
  var lad = H('div', { style: 'margin:.5rem .45rem .35rem;padding:.4rem .6rem;border:1px dashed var(--line);border-radius:10px;font-size:.84rem;line-height:1.6' });
  api.stage(H('div', null, svg, chips, cm, fact, lad));
  var LD = [['If I {have} time,', 'I [will help].'], ['If I {had} time,', 'I [would help].'], ['If I {had had} time,', 'I [would have helped].']];
  var LA = ['ถอย 1 ขั้น: have → had · will → would', 'ถอยอีก 1 ขั้น: had → had had · would → would have + V3'];
  var HL = [[], [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[2, 0], [2, 1]], [[2, 0], [1, 1]], [[1, 0], [2, 1]]];
  var half = [], arw = [];
  lad.appendChild(H('div', { style: 'font-weight:600;color:var(--ink-2);font-size:.8rem' }, 'ถอย tense 1 ขั้น = ห่างจากความจริงอีก 1 ขั้น (ตัวอย่างจาก “ที่มา”)'));
  LD.forEach(function (r, i) {
    var h0 = H('span', { lang: 'en', style: 'border-radius:4px;padding:0 .15em' }, fmt(r[0], 'var(--c)', 1)), h1 = H('span', { lang: 'en', style: 'border-radius:4px;padding:0 .15em' }, fmt(r[1], 'var(--c)', 1));
    half.push([h0, h1]);
    lad.appendChild(H('div', null, H('b', { style: 'display:inline-block;min-width:3.9rem' }, TN[i + 1]), h0, ' ', h1));
    if (i < 2) { var a = H('div', { style: 'padding-left:1.1rem;font-size:.78rem' }, '↓ ' + LA[i]); arw.push(a); lad.appendChild(a); }
  });

  function chip(isIf, text, cap) {
    var col = isIf ? 'var(--c)' : 'var(--ok)';
    return H('div', { style: 'flex:1 1 10rem;min-width:0;border:1.5px solid ' + col + ';border-radius:10px;padding:.25rem .6rem .35rem;background:color-mix(in srgb,' + col + ' 9%,var(--panel))' },
      H('div', { style: 'font-size:.72rem;line-height:1.4;color:var(--ink-3)' }, cap),
      H('div', { lang: 'en', style: 'font-size:1rem;font-weight:500;color:var(--ink)' }, fmt(text, col)));
  }
  function hasU(k, i) { return k < 2 && !!D[k][i][3]; }
  function upd() {
    var it = D[st.k][st.i], un = st.un && hasU(st.k, st.i), p = (un ? it[st.sw ? 4 : 3] : it[st.sw ? 1 : 0]).split('|');
    var cI = chip(true, st.sw ? p[1] : p[0], (un ? 'unless-clause (= if … not)' : 'if-clause') + ' · ' + FI[st.k]);
    var cM = chip(false, st.sw ? p[0] : p[1], 'main clause · ' + FR[st.k]);
    chips.textContent = '';
    if (st.sw) { chips.appendChild(cM); chips.appendChild(cI); } else { chips.appendChild(cI); chips.appendChild(cM); }
    cm.textContent = st.sw ? 'main clause ขึ้นก่อน: ไม่ต้องมีจุลภาค' : (un ? 'unless-clause' : 'if-clause') + ' ขึ้นก่อน: คั่นด้วยจุลภาค (,) ที่ไฮไลต์ไว้';
    fact.textContent = '';
    if (it[2]) fact.appendChild(H('span', null, H('b', null, 'ความจริง: '), H('span', { lang: 'en' }, it[2])));
    secs.forEach(function (s, z) {
      s.style.fill = z === IZ[st.k] ? TC : z === MZ[st.k] ? TO : 'var(--panel)';
      labs[z].style.fontWeight = (z === IZ[st.k] || z === MZ[st.k]) ? 700 : 500;
    });
    half.forEach(function (r) { r[0].style.background = r[1].style.background = ''; });
    HL[st.k].forEach(function (q) { half[q[0]][q[1]].style.background = q[1] ? TO : TC; });
    arw.forEach(function (a, i) { var on = st.k === i + 2; a.style.color = on ? 'var(--ink)' : 'var(--ink-3)'; a.style.fontWeight = on ? 600 : 400; });
    tU.input.disabled = st.k > 1;
    api.status(TN[st.k] + ': ' + ST[st.k] + (un ? ' · unless = if … not จึงไม่ต้องมี not ซ้ำ' : '') + (st.sw ? ' · main clause ขึ้นก่อนจึงไม่มีจุลภาค' : ''));
  }
  function firstU(k) { for (var i = 0; i < D[k].length; i++) if (hasU(k, i)) return i; return 0; }
  function setType(k, fromPreset) {
    st.k = k; if (!fromPreset) { st.i = (st.un && k < 2) ? firstU(k) : 0; pe.clear(); }
    if (k > 1 && st.un) { st.un = false; tU.set(false, true); }
    cK.set(k, true); upd(); needles();
  }

  var cK = api.choices({ label: 'ชนิด (แตะช่องบนหน้าปัดก็ได้)', value: st.k, items: TN.map(function (x, i) { return { value: i, label: x }; }), onChange: function (v) { setType(v); } });
  var kb = cK.el.querySelectorAll('button');
  function showMix(on) { st.mix = on; kb[4].style.display = kb[5].style.display = on ? '' : 'none'; }
  var tM = api.toggle({ label: 'เพิ่ม Mixed (เหตุกับผลคนละเวลา)', value: false, onChange: function (v) { showMix(v); if (v) setType(4); else if (st.k > 3) setType(3); } });
  var tS = api.toggle({ label: 'สลับให้ main clause ขึ้นก่อน', value: false, onChange: function (v) { st.sw = v; pe.clear(); upd(); } });
  var tU = api.toggle({ label: 'ใช้ unless แทน if … not (มีตัวอย่างใน Zero, First)', value: false, onChange: function (v) { st.un = v; if (v && !hasU(st.k, st.i)) st.i = firstU(st.k); pe.clear(); upd(); } });
  var bN = api.button('ประโยคถัดไป', function () {
    var n = D[st.k].length, i = st.i;
    do { i = (i + 1) % n; } while (st.un && st.k < 2 && !hasU(st.k, i) && i !== st.i);
    st.i = i; pe.clear(); upd();
  });
  var PRE = [{ label: 'He didn’t study → Third', k: 3, i: 1 }, { label: 'stayed up late → Mixed', k: 4, i: 1 }, { label: 'have → had: ถอย 1 ขั้น', k: 2, i: 2 }, { label: 'Unless you hurry', k: 1, i: 1, un: true }];
  var pe = api.presets(PRE, function (p) {
    st.sw = false; tS.set(false, true); st.un = !!p.un; tU.set(st.un, true);
    if (p.k > 3 && !st.mix) { tM.set(true, true); showMix(true); }
    st.i = p.i; setType(p.k, true);
  });
  api.add(pe);
  [tM, tS, tU].forEach(function (t) { t.input.style.flex = 'none'; t.el.querySelector('label').style.cssText = 'min-height:40px;display:flex;align-items:center'; });
  api.controls([cK.el, tM.el, tS.el, tU.el, api.row([bN])]);
  api.note('เข็มม่วง = if-clause · เข็มเขียว = main clause (แบบ Mixed เข็มสองอันชี้คนละช่อง) · unless = if … not (เว้นแต่) ภาพนี้มีตัวอย่าง unless เฉพาะแบบ Zero และ First');
  showMix(false);
  setType(1);
});
