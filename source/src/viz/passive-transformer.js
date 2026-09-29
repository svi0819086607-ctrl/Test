/* Active -> passive transformer (topic gr-passive): the object moves to the front, the verb becomes be + V3,
   the agent moves to the end as by ... (or is dropped). Curated table: agent, agent (mid-sentence), object,
   new subject, rest, number of the new subject, V3, active verb per tense ('-' = not offered), default tense,
   vague agent. be comes from the fixed paradigm BE. All 58 active/passive pairs were listed and proofread. */
M6SIM.register('passive-transformer', function (root, api) {
  var H = api.h;
  var TN = ['Present simple', 'Present continuous', 'Present perfect', 'Past simple', 'Future simple', 'Modal'];
  var FM = ['[am/is/are] + {V3}', '[am/is/are being] + {V3}', '[have/has been] + {V3}', '[was/were] + {V3}', '[will be] + {V3}', '[modal + be] + {V3}'];
  var BE = { 1: ['am', 'am being', 'have been', 'was', 'will be'], s: ['is', 'is being', 'has been', 'was', 'will be'], p: ['are', 'are being', 'have been', 'were', 'will be'] };
  var X = [
    ['Our teacher', 'our teacher', 'the homework', 'The homework', '', 's', 'checked', 'checks|is checking|has checked|checked|will check|must check', 0, 0],
    ['The postman', 'the postman', 'the letters', 'The letters', '', 'p', 'delivered', 'delivers|is delivering|has delivered|delivered|will deliver|should deliver', 0, 0],
    ['Ploy', 'Ploy', 'me', 'I', '', '1', 'helped', 'helps|is helping|has helped|helped|will help|can help', 0, 0],
    ['The school', 'the school', 'the results', 'The results', '', 'p', 'announced', 'announces|is announcing|has announced|announced|will announce|must announce', 4, 0],
    ['Workers', 'workers', 'the road', 'The road', '', 's', 'repaired', 'repair|are repairing|have repaired|repaired|will repair|must repair', 1, 1],
    ['My brother', 'my brother', 'this song', 'This song', '', 's', 'written', '-|is writing|has written|wrote|will write|should write', 3, 0],
    ['People', 'people', 'English', 'English', 'here', 's', 'spoken', 'speak|are speaking|have spoken|spoke|will speak|must speak', 0, 1],
    ['Students', 'students', 'phones', 'Phones', '', 'p', 'switched off', 'switch off|are switching off|have switched off|switched off|will switch off|must switch off', 5, 1],
    ['My dad', 'my dad', 'the car', 'The car', '', 's', 'washed', 'washes|is washing|has washed|washed|will wash|should wash', 0, 0],
    ['Someone', 'someone', 'my sister', 'My sister', 'a scholarship', 's', 'given', '-|-|has given|gave|will give|should give', 2, 1]
  ];
  var st = { i: 0, t: 0, drop: false }, cur = 0, at = 1, wait = 0, playing = false, fx = {}, pulse = false, K = 'AVOR';
  function acts() { return X[st.i][7].split('|'); }
  function beOf() { var a = acts()[st.t]; return st.t === 5 ? a.split(' ')[0] + ' be' : BE[X[st.i][5]][st.t]; }
  function beV3(be, v3) { return [H('b', { style: 'color:var(--c)' }, be), ' ', H('mark', null, v3)]; }
  function fm(t) {
    var out = [], re = /\[([^\]]+)\]|\{([^}]+)\}/g, m, last = 0;
    while ((m = re.exec(t))) { if (m.index > last) out.push(t.slice(last, m.index)); out.push(m[1] ? H('b', { style: 'color:var(--c)' }, m[1]) : H('mark', null, m[2])); last = re.lastIndex; }
    return out.concat(t.slice(last));
  }

  var CS = { A: 'border:1.5px dashed var(--ink-3);background:var(--panel)', V: 'border:1.5px solid var(--c);background:color-mix(in srgb,var(--c) 10%,var(--panel))', O: 'border:1.5px solid var(--ok);background:color-mix(in srgb,var(--ok) 13%,var(--panel))', R: 'border:1.5px solid var(--line);background:var(--panel)' };
  var ch = {};
  K.split('').forEach(function (k) {
    var l = H('span', { style: 'font-size:.68rem;line-height:1.3;color:var(--ink-3)' }), t = H('span', { lang: 'en', style: 'font-size:1rem;font-weight:500;color:var(--ink)' });
    var el = H('span', { style: 'display:inline-flex;flex-direction:column;max-width:100%;padding:.12rem .55rem .22rem;border-radius:10px;' + CS[k] }, l, t);
    el._l = l; el._t = t; ch[k] = el;
  });
  var dot = H('span', { style: 'font-size:1.2rem;font-weight:700;align-self:flex-end' }, '.');
  var actL = H('p', { lang: 'en', style: 'margin:0 0 .35rem;font-size:.95rem;color:var(--ink-2)' });
  var row = H('div', { style: 'display:flex;flex-wrap:wrap;gap:.4rem;align-items:flex-end;min-height:3.2rem' });
  var stepL = H('p', { style: 'margin:.45rem 0 0;font-size:.86rem;color:var(--ink)' });
  var res = H('p', { style: 'margin:.2rem 0 0;font-size:.95rem' });
  var form = H('p', { style: 'margin:.35rem 0 .1rem;font-size:.84rem;color:var(--ink-2)' });
  api.stage(H('div', { style: 'padding:.4rem .55rem .3rem;line-height:1.6' }, actL, H('div', { style: 'font-size:.75rem;font-weight:600;color:var(--ink-3)' }, 'Passive (ทีละขั้น)'), row, stepL, res, form));

  function lay(k) {
    var x = X[st.i], a = acts()[st.t], dr = k === 3 && st.drop, order = k === 0 ? 'AVOR' : k < 3 ? 'OAVR' : 'OVRA';
    for (var i = 0; i < 4; i++) row.appendChild(ch[order[i]]);
    row.appendChild(dot);
    ch.A._t.textContent = k === 0 ? x[0] : k < 3 ? x[1] : 'by ' + x[1];
    ch.A._l.textContent = k < 3 ? 'ผู้กระทำ' : dr ? 'ตัดทิ้งได้' : 'by + ผู้กระทำ';
    ch.A.style.opacity = dr ? 0.45 : 1; ch.A._t.style.textDecoration = dr ? 'line-through' : '';
    ch.O._t.textContent = k === 0 ? x[2] : x[3]; ch.O._l.textContent = k === 0 ? 'กรรม' : 'ประธานใหม่';
    ch.V._l.textContent = k < 2 ? 'กริยา' : 'be + V3'; ch.V._t.textContent = '';
    if (k < 2) ch.V._t.textContent = a; else beV3(beOf(), x[6]).forEach(function (n) { ch.V._t.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
    ch.R.style.display = x[4] ? 'inline-flex' : 'none'; ch.R._t.textContent = x[4]; ch.R._l.textContent = 'ส่วนที่เหลือ';
  }
  function info() {
    var x = X[st.i], a = acts()[st.t], be = beOf(), t = st.t, lower = x[2].toLowerCase() !== x[3].toLowerCase();
    actL.textContent = '';
    actL.appendChild(H('b', { style: 'color:var(--ink-3)' }, 'Active: '));
    [x[0], ' ', H('b', { style: 'color:var(--c)' }, a), ' ', H('span', { style: 'color:var(--ok);font-weight:600' }, x[2]), x[4] ? ' ' + x[4] : '', '.'].forEach(function (n) { actL.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
    stepL.textContent = ['ประโยค active: ผู้กระทำ + กริยา + กรรม กด “ทีละขั้น” หรือ “เล่นทั้งหมด”',
      'ขั้น 1: กรรม ' + x[2] + ' ขึ้นไปเป็นประธาน' + (lower ? ' ต้องใช้รูปประธาน (' + x[2] + ' → ' + x[3] + ')' : ''),
      'ขั้น 2: กริยาเป็น be + V3 (' + a + ' → ' + be + ' ' + x[6] + ') ' + (t > 3 ? 'หลัง will / modal ใช้ be รูปเดิม ไม่ผันตามประธาน' : 'be ผันตาม tense เดิมและประธานใหม่'),
      st.drop ? 'ขั้น 3: ตัด by ' + x[1] + ' ทิ้ง (ตัดได้เมื่อผู้กระทำไม่ใช่ข้อมูลใหม่หรือสำคัญ)' : 'ขั้น 3: ผู้กระทำย้ายไปท้ายประโยคเป็น by ' + x[1] + (x[9] ? ' แต่ by ' + x[1] + ' ไม่ใช่ข้อมูลใหม่ จึงนิยมตัดทิ้ง' : '')][cur];
    res.textContent = '';
    if (cur === 3) [H('b', null, 'ผลลัพธ์: '), H('span', { lang: 'en' }, x[3] + ' ', beV3(be, x[6]), (x[4] ? ' ' + x[4] : '') + (st.drop ? '' : ' by ' + x[1]) + '.')].forEach(function (n) { res.appendChild(n); });
    form.textContent = '';
    [H('b', null, TN[t] + ' passive: '), H('span', { lang: 'en' }, fm(FM[t]))].forEach(function (n) { form.appendChild(n); });
    var agr = t > 3 ? 'will / modal + be ไม่ผันตามประธาน' : x[5] === '1' ? 'ประธานใหม่คือ I' : 'ประธานใหม่ ' + x[3] + (x[5] === 'p' ? ' เป็นพหูพจน์' : ' เป็นเอกพจน์');
    api.status(TN[t] + ': ' + a + ' → ' + be + ' ' + x[6] + ' · ' + agr + (st.drop ? ' · ตัด by ' + x[1] : x[9] ? ' · by ' + x[1] + ' ไม่ใช่ข้อมูลใหม่ นิยมตัดทิ้ง' : ''));
  }
  function paintF(e) {
    for (var i = 0; i < 4; i++) {
      var c = K[i], f = fx[c], s = '';
      if (f && e < 1) s = 'translate(' + (f[0] * (1 - e)).toFixed(1) + 'px,' + (f[1] * (1 - e)).toFixed(1) + 'px)';
      if (c === 'V' && pulse && e < 1) s += ' scale(' + (1 + 0.14 * Math.sin(Math.PI * e)).toFixed(3) + ')';
      ch[c].style.transform = s;
    }
  }
  function go(k, animate) {
    var first = {}, i, c;
    if (animate) for (i = 0; i < 4; i++) { c = K[i]; first[c] = ch[c].getBoundingClientRect(); }
    fx = {}; paintF(1);
    pulse = animate && k === 2; cur = k; lay(k); info();
    if (!animate) { at = 1; return; }
    for (i = 0; i < 4; i++) { c = K[i]; var r = ch[c].getBoundingClientRect(), f = first[c]; if (f.width && r.width) fx[c] = [f.left - r.left, f.top - r.top]; }
    at = 0; paintF(0); anim.start();
  }
  var anim = api.loop(function (dt) {
    if (at < 1) {
      at = Math.min(1, at + dt / 0.7);
      paintF(at >= 1 ? 1 : (at < 0.5 ? 2 * at * at : 1 - Math.pow(-2 * at + 2, 2) / 2));
      if (at >= 1) wait = 0.35;
      return;
    }
    if (playing && cur < 3) { wait -= dt; if (wait <= 0) go(cur + 1, true); return; }
    playing = false; anim.stop();
  });
  function play(delay) { playing = true; go(0, false); wait = delay; anim.start(); }
  function refresh() { playing = false; anim.stop(); go(cur, false); }

  var sel = H('select', { style: 'font:inherit;font-size:1rem;min-height:44px;width:100%;max-width:100%;padding:.35rem .5rem;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink)' });
  X.forEach(function (x, i) { var a = x[7].split('|'); sel.appendChild(H('option', { value: i, lang: 'en' }, x[0] + ' ' + a[x[8]] + ' ' + x[2] + (x[4] ? ' ' + x[4] : '') + '.')); });
  sel.addEventListener('change', function () {
    st.i = +sel.value;
    if (acts()[st.t] === '-') { st.t = X[st.i][8]; cT.set(st.t, true); }
    syncT(); pe.clear(); refresh();
  });
  var cT = api.choices({ label: 'tense', value: st.t, items: TN.map(function (x, i) { return { value: i, label: x }; }), onChange: function (v) { st.t = v; pe.clear(); refresh(); } });
  var tb = cT.el.querySelectorAll('button');
  function syncT() { var a = acts(); for (var j = 0; j < tb.length; j++) { var off = a[j] === '-'; tb[j].disabled = off; tb[j].style.opacity = off ? 0.4 : ''; } }
  var tD = api.toggle({ label: 'ไม่ระบุผู้กระทำ (ตัด by …)', value: false, onChange: function (v) { st.drop = v; pe.clear(); refresh(); } });
  tD.input.style.flex = 'none'; tD.el.querySelector('label').style.cssText = 'min-height:40px;display:flex;align-items:center';
  var PRE = [{ label: 'has been given (ตัด by someone)', i: 9, t: 2, d: true }, { label: 'is being repaired', i: 4, t: 1, d: true }, { label: 'was written by my brother', i: 5, t: 3, d: false }, { label: 'must be switched off', i: 7, t: 5, d: true }];
  var pe = api.presets(PRE, function (p) {
    st.i = p.i; st.t = p.t; st.drop = p.d; sel.value = p.i; cT.set(p.t, true); tD.set(p.d, true); syncT();
    if (api.reduced) { playing = false; anim.stop(); go(3, false); } else play(0.25);
  });
  api.add(pe);
  api.controls([H('label', { class: 'sim-field' }, H('span', { class: 'sim-lab' }, 'ประโยค active'), sel), cT.el, tD.el,
    api.row([api.button('ทีละขั้น', function () { playing = false; anim.stop(); go(cur >= 3 ? 0 : cur + 1, !api.reduced); }), api.button('เล่นทั้งหมด', function () { play(0.3); }, { primary: true })])]);
  api.note('กล่องเขียว = กรรมที่ขึ้นไปเป็นประธานใหม่ · กล่องม่วง = กริยา (be สีม่วงบอก tense, V3 แถบเหลืองคงเดิมเสมอ) · กล่องประ = ผู้กระทำ ใส่ by เฉพาะเมื่อเป็นข้อมูลใหม่หรือสำคัญ');
  syncT();
  if (api.reduced) go(3, false); else play(0.8);
});
