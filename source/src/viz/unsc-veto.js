/* UN Security Council vote (topic wd-org). Rule for an important (substantive) resolution, as in the topic text:
   it passes with at least 9 of 15 yes votes and no 'no' vote from a permanent member; an abstention is not a veto. */
M6SIM.register('unsc-veto', function (root, api) {
  var h = api.h, s = api.s;
  var WORD = { y: 'เห็นชอบ', n: 'คัดค้าน', a: 'งดออกเสียง' };
  var NEXT = { y: 'n', n: 'a', a: 'y' };
  var COL = { y: 'var(--ok)', n: 'var(--bad)', a: 'var(--ink-3)' };
  var BG = { y: 'var(--ok-bg)', n: 'var(--bad-bg)', a: 'var(--panel)' };
  var P5 = ['จีน', 'ฝรั่งเศส', 'รัสเซีย', 'สหราชอาณาจักร', 'สหรัฐฯ'];
  var seats = [], i;
  for (i = 0; i < 15; i++) seats.push({ p: i < 5, name: i < 5 ? P5[i] : 'สมาชิกไม่ถาวร ' + (i - 4), v: 'y' });

  function grid() { return h('div', { style: 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px' }); }
  function head(t) { return h('p', { style: 'margin:.25rem 0 .35rem;font-size:.8rem;line-height:1.45;font-weight:600;color:var(--ink-2)' }, t); }
  var g1 = grid(), g2 = grid();
  seats.forEach(function (st, k) {
    var nm = h('span', { style: 'font-weight:600;font-size:.78rem;line-height:1.25' }, st.p ? (k === 3 ? ['สหราช', h('wbr'), 'อาณาจักร'] : st.name) : 'ไม่ถาวร ' + (k - 4));
    var vt = h('span', { style: 'font-size:.72rem;line-height:1.25' });
    var b = h('button', { type: 'button', style: 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;min-height:52px;padding:4px 2px;border-radius:10px;border:' + (st.p ? 2.5 : 1.5) + 'px solid;cursor:pointer;font:inherit;color:var(--ink);text-align:center' }, nm, vt);
    b.addEventListener('click', function () { st.v = NEXT[st.v]; pre.clear(); update(); });
    st.b = b; st.vt = vt;
    (st.p ? g1 : g2).appendChild(b);
  });

  // tally panel: 15 cells sorted by vote, the 9-vote line, the two conditions and the verdict
  var svg = api.svg(360, 138, 'แถบนับคะแนนและเงื่อนไขการผ่านมติ');
  var cnt = s('text', { x: 12, y: 15 });
  svg.appendChild(cnt);
  var cells = [];
  for (i = 0; i < 15; i++) { cells.push(svg.appendChild(s('rect', { x: 12 + i * 22, y: 24, width: 20, height: 20, rx: 4 }))); }
  svg.appendChild(s('line', { class: 'acc', x1: 209, x2: 209, y1: 19, y2: 49, 'stroke-dasharray': '3 2' }));
  svg.appendChild(s('text', { class: 'acc-t mid', x: 209, y: 63 }, 'เกณฑ์ขั้นต่ำ 9 เสียง'));
  svg.appendChild(s('text', { x: 12, y: 86 }, '1) เห็นชอบอย่างน้อย 9 จาก 15 เสียง'));
  svg.appendChild(s('text', { x: 12, y: 108 }, '2) สมาชิกถาวรไม่มีใครคัดค้าน'));
  var r1 = svg.appendChild(s('text', { class: 'end', x: 348, y: 86, style: 'font-weight:700' }));
  var r2 = svg.appendChild(s('text', { class: 'end', x: 348, y: 108, style: 'font-weight:700' }));
  var vd = svg.appendChild(s('text', { x: 12, y: 132, style: 'font-weight:700;font-size:15px' }));

  function list(a) { return a.length < 3 ? a.join('และ') : a.slice(0, -1).join(' ') + ' และ' + a[a.length - 1]; }
  function res(el, ok) { el.textContent = ok ? 'ผ่าน' : 'ไม่ผ่าน'; el.style.fill = ok ? 'var(--ok)' : 'var(--bad)'; }
  function paint(st) {
    var v = st.v, b = st.b;
    b.style.borderColor = COL[v]; b.style.background = BG[v]; b.style.borderStyle = v === 'a' ? 'dashed' : 'solid';
    st.vt.textContent = WORD[v] + (st.p && v === 'n' ? ' (วีโต้)' : '');
    st.vt.style.color = COL[v];
    b.setAttribute('aria-label', st.name + (st.p ? ' สมาชิกถาวร' : '') + ': ' + WORD[v] + ' แตะเพื่อเปลี่ยนเสียง');
  }
  function update() {
    var ny = 0, na = 0, nn = 0, veto = [], abst = [];
    seats.forEach(function (st) {
      paint(st);
      if (st.v === 'y') ny++;
      else if (st.v === 'n') { nn++; if (st.p) veto.push(st.name); }
      else { na++; if (st.p) abst.push(st.name); }
    });
    cnt.textContent = 'เห็นชอบ ' + ny + ' · คัดค้าน ' + nn + ' · งดออกเสียง ' + na;
    for (var k = 0; k < 15; k++) {
      var v = k < ny ? 'y' : (k < ny + na ? 'a' : 'n'), c = cells[k];
      c.style.fill = v === 'y' ? 'var(--ok)' : (v === 'n' ? 'var(--bad)' : 'var(--panel)');
      c.style.stroke = v === 'a' ? 'var(--ink-3)' : 'none';
      c.style.strokeDasharray = v === 'a' ? '3 2' : 'none';
    }
    var ok1 = ny >= 9, ok2 = !veto.length, pass = ok1 && ok2, why;
    res(r1, ok1); res(r2, ok2);
    vd.textContent = 'ผลมติ: ' + (pass ? 'ผ่าน' : 'ตก');
    vd.style.fill = pass ? 'var(--ok)' : 'var(--bad)';
    if (pass) why = 'ผ่าน: เห็นชอบ ' + ny + ' เสียง (ถึงเกณฑ์ 9) และไม่มีสมาชิกถาวรคัดค้าน' + (abst.length ? ' ส่วนการงดออกเสียงของ' + list(abst) + ' ในทางปฏิบัติไม่นับเป็นวีโต้' : '');
    else if (!ok2 && ok1) why = 'ตกเพราะวีโต้ของ' + list(veto) + ' แม้มีเสียงเห็นชอบ ' + ny + ' เสียง';
    else if (ok2) why = 'ตกเพราะมีเสียงเห็นชอบไม่ถึง 9 (ได้ ' + ny + ' เสียง) แม้ไม่มีสมาชิกถาวรคัดค้าน';
    else why = 'ตกเพราะมีเสียงเห็นชอบไม่ถึง 9 (ได้ ' + ny + ' เสียง) และมีสมาชิกถาวรคัดค้านด้วย (' + list(veto) + ')';
    api.status(why);
  }
  function setAll(code) { seats.forEach(function (st, k) { st.v = code.charAt(k); }); update(); }

  var pre = api.presets([
    { label: 'ผ่านด้วย 13-0-2', v: 'yyyyyyyyyyyyyaa' },
    { label: 'ตกเพราะวีโต้ (14-1)', v: 'ynyyyyyyyyyyyyy' },
    { label: 'มีเสียงเห็นชอบ 8 ไม่ถึงเกณฑ์', v: 'yyyyyyyynnaaaaa' },
    { label: 'งดออกเสียงของสมาชิกถาวรไม่ใช่วีโต้', v: 'ayyyyyyyyyyyyyn' }
  ], function (p) { setAll(p.v); });

  var stage = api.stage(h('div', { style: 'max-width:600px;margin:0 auto' }, head('สมาชิกถาวร 5 ประเทศ มีสิทธิยับยั้ง (วีโต้)'), g1, head('สมาชิกไม่ถาวร 10 ประเทศ สมัชชาใหญ่เลือก วาระ 2 ปี'), g2));
  stage.appendChild(h('div', { style: 'margin:.6rem auto 0;max-width:600px' }, svg));
  api.add(pre);
  api.controls([api.row([api.button('ให้ทุกประเทศเห็นชอบ', function () { pre.clear(); setAll('yyyyyyyyyyyyyyy'); })])]);
  api.note('แบบจำลองอย่างง่าย: ใช้กติกาของมติเรื่องสำคัญตามเนื้อหาในหัวข้อนี้เท่านั้น และถือว่าทั้ง 15 ประเทศเข้าประชุมและลงคะแนน เสียงคัดค้านของสมาชิกไม่ถาวรไม่ใช่วีโต้ ส่วนการงดออกเสียงของสมาชิกถาวร ในทางปฏิบัติไม่นับเป็นวีโต้');
  pre.children[1].setAttribute('aria-pressed', 'true');
  setAll('yyyyyyyyyyyyyaa');
});
