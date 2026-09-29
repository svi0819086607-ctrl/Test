/* Rebuild the cause-and-effect chains of topic wd-modern (ideas -> revolutions; industry -> imperialism -> Siam).
   Card dates and the reason under each arrow come from the topic's key facts, "ที่มา" and worked examples. */
M6SIM.register('modern-chain', function (root, api) {
  var h = api.h;
  var CH = {
    idea: {
      c: [['ฟื้นฟูศิลปวิทยาการ', 'Renaissance · ศตวรรษที่ 14–16'], ['ปฏิรูปศาสนา', 'Reformation · 1517'], ['ปฏิวัติวิทยาศาสตร์', 'Scientific Revolution · ศตวรรษที่ 16–17'],
        ['ยุคเรืองปัญญา', 'Enlightenment · ศตวรรษที่ 18'], ['ปฏิวัติอเมริกาและฝรั่งเศส', '1776 และ 1789']],
      w: ['ตำรากรีก–โรมันที่ฟื้นกลับมาสอนให้กล้าตั้งคำถาม แท่นพิมพ์ทำให้คำถามแพร่เร็ว ลูเทอร์จึงท้าทายศาสนจักรได้สำเร็จ',
        'เมื่อคำสอนของศาสนจักรและตำราโบราณถูกตั้งคำถามได้ นักวิทยาศาสตร์ก็กล้าพิสูจน์ด้วยการสังเกตและการทดลองแทนการอ้างตำรา',
        'เมื่อเหตุผลอธิบายการโคจรของดาวได้ นักคิดจึงใช้เหตุผลถามต่อว่ารัฐได้อำนาจมาจากไหน',
        'คำตอบว่าอำนาจมาจากประชาชน (ล็อก รูโซ) และต้องแบ่งแยกอำนาจ (มงเตสกิเออ) กลายเป็นอุดมการณ์ของการปฏิวัติ 1776 และ 1789'],
      end: 'ต่อยอด: คนเริ่มมองตัวเองเป็นพลเมืองของ “ชาติ” ชาตินิยมจึงแพร่หลังการปฏิวัติฝรั่งเศสและสงครามนโปเลียน'
    },
    ind: {
      c: [['ทุน ถ่านหิน และแรงงาน', 'ปัจจัยที่อังกฤษมีพร้อม'], ['ปฏิวัติอุตสาหกรรม', 'เริ่มที่อังกฤษ ราวทศวรรษ 1760'], ['ต้องการวัตถุดิบ ตลาด และแหล่งลงทุน', 'ผลของระบบโรงงาน'],
        ['มหาอำนาจแข่งกันยึดอาณานิคม', 'จักรวรรดินิยม มีชาตินิยมเป็นแรงเร่ง'], ['คลื่นมาถึงสยาม', 'สนธิสัญญาเบาว์ริง 1855 · ร.ศ. 112 (1893)'], ['สยามปฏิรูปเพื่อรักษาเอกราช', 'สมัย ร.4–ร.5']],
      w: ['ทุนจากการค้าและอาณานิคม ถ่านหินและแร่เหล็ก และแรงงานที่ย้ายจากชนบท ทำให้อังกฤษเริ่มปฏิวัติอุตสาหกรรม',
        'เครื่องจักรผลิตได้เกินตลาดในประเทศ โรงงานต้องการฝ้าย ยางพารา ดีบุก และนายทุนมีเงินเหลือต้องการแหล่งลงทุน',
        'เรือกลไฟ โทรเลข ยาควินิน ปืนกล ทำให้ยึดดินแดนไกลได้ง่าย ชาตินิยมทำให้แข่งกัน ใครช้าจะเสียเปรียบ จนเกิดจักรวรรดินิยมใหม่ราว 1870–1914',
        'การแข่งนี้มาถึงสยามทั้งก่อนและในยุคจักรวรรดินิยมใหม่: สนธิสัญญาเบาว์ริง (1855) บีบให้เปิดการค้า และ ร.ศ. 112 (1893) คุกคามดินแดน',
        'เบาว์ริงและฉบับที่ตามมาให้คนในบังคับต่างชาติขึ้นศาลกงสุลโดยอ้างว่ากฎหมายสยามล้าหลัง และดินแดนถูกคุกคาม สยามจึงปฏิรูปกฎหมาย ศาล และการปกครอง เพื่อลดข้ออ้างแทรกแซงและรักษาเอกราช'],
      end: 'แยกอีกสาย: การแย่งอาณานิคม ตลาด และวัตถุดิบ คือตัว I (Imperialism) ใน MAIN สาเหตุระยะยาวของสงครามโลกครั้งที่ 1'
    }
  };
  var CARD = 'flex:1;min-width:0;text-align:left;border-radius:10px;padding:.45rem .7rem;line-height:1.45';
  var mode = 'idea', seed = 1, placed = [], pool = [], checked = false, answer = false, focus = [], bad = -1, refocus = null;

  var list = h('ol', { style: 'list-style:none;margin:.6rem 0 0;padding:0', 'aria-label': 'ลำดับเหตุและผลที่สร้าง' });
  var poolLab = h('p', { style: 'margin:.8rem 0 .35rem;font-size:.85rem;color:var(--ink-2)' });
  var poolEl = h('div', { style: 'display:flex;flex-wrap:wrap;gap:.4rem' });
  var modeC = api.choices({ label: 'เลือกสาย', value: 'idea', items: [{ value: 'idea', label: 'ความคิด → ปฏิวัติ' }, { value: 'ind', label: 'อุตสาหกรรม → สยาม' }],
    onChange: function (v) { mode = v; pre.clear(); reset(); } });
  api.stage(h('div', { style: 'padding:.4rem .35rem .6rem' }, modeC.el, list, poolLab, poolEl));

  function Q(i) { return '“' + CH[mode].c[i][0] + '”'; }
  function sub(t) { return h('span', { style: 'display:block;font-size:.76rem;font-weight:400;color:var(--ink-2)' }, t); }
  function shuffle() {
    var n = CH[mode].c.length, rnd = api.rng(seed * 101 + n), a = [], i, j, t;
    for (i = 0; i < n; i++) a.push(i);
    do { for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } }
    while (a.every(function (v, k) { return v === k; }));
    return a;
  }
  function reset() { placed = []; pool = shuffle(); checked = answer = false; focus = []; bad = -1; ro.set('ok', '-'); render(); say(); }

  function why(k) {                       // explain the first wrong link k using the topic's reasons
    var C = CH[mode], n = C.c.length, a = placed[k], b = placed[k + 1];
    return 'ลิงก์ที่ ' + (k + 1) + ' ผิด: ' + (b < a ? Q(b) + ' อยู่ก่อน ' + Q(a) + ' ในสายนี้ ผลจะมาก่อนเหตุไม่ได้' : 'จาก ' + Q(a) + ' ไป ' + Q(b) + ' ข้ามขั้นไป') +
      (a < n - 1 ? ' · ถัดจาก ' + Q(a) + ' ควรเป็น ' + Q(a + 1) + ': ' + C.w[a] : ' · ' + Q(a) + ' เป็นผลปลายทาง ต้องอยู่ท้ายสุด');
  }
  function link(i, a, b) {
    var C = CH[mode], ok = b === a + 1, txt = answer ? C.w[i] : checked ? (ok ? 'ถูก' : i === bad ? why(i) : 'ผิด') : '';
    var col = answer ? 'var(--c)' : checked ? (ok ? 'var(--ok)' : 'var(--bad)') : 'var(--ink-3)';
    return h('li', { style: 'display:flex;gap:.45rem;padding:.1rem 0 .1rem 1rem;font-size:.82rem;line-height:1.5;color:' + (answer ? 'var(--ink-2)' : col) },
      h('b', { 'aria-hidden': 'true', style: 'color:' + col }, '↓'), txt ? h('span', null, focus.indexOf(i) >= 0 ? h('mark', null, txt) : txt) : null);
  }
  function row(ci, k, n) {
    var c = CH[mode].c[ci], lab = (k + 1) + '. ' + c[0];
    if (answer) return h('li', { style: 'display:flex' }, h('div', { style: CARD + ';border:1px solid var(--line);background:var(--panel)' }, h('b', null, lab), sub(c[1])));
    var main = h('button', { type: 'button', class: 'sim-btn', style: CARD, 'aria-label': 'ขั้นที่ ' + (k + 1) + ' ' + c[0] + ' ' + c[1] + ' (แตะเพื่อนำออก)' }, h('b', null, lab), sub(c[1]));
    main.addEventListener('click', function () { pool.push(placed.splice(k, 1)[0]); edited(); });
    var up = api.button('↑', function () { move(k, -1); }), dn = api.button('↓', function () { move(k, 1); });
    up.setAttribute('aria-label', 'เลื่อน ' + c[0] + ' ขึ้น'); dn.setAttribute('aria-label', 'เลื่อน ' + c[0] + ' ลง');
    up.style.cssText = dn.style.cssText = 'border-radius:10px;padding:.3rem .75rem';
    up.disabled = !k; dn.disabled = k === n - 1;
    return h('li', { style: 'display:flex;gap:.3rem;align-items:stretch', 'data-k': k }, main, up, dn);
  }
  function render() {
    var C = CH[mode], n = C.c.length, seq = answer ? C.c.map(function (x, i) { return i; }) : placed;
    list.textContent = '';
    seq.forEach(function (ci, k) { if (k) list.appendChild(link(k - 1, seq[k - 1], ci)); list.appendChild(row(ci, k, seq.length)); });
    if (!answer && placed.length < n) list.appendChild(h('li', { style: 'margin-top:.4rem;padding:.5rem .8rem;border:1px dashed var(--ink-3);border-radius:10px;font-size:.85rem;color:var(--ink-2)' },
      'ขั้นที่ ' + (placed.length + 1) + (placed.length ? '' : ' (ต้นเหตุ)') + ': แตะการ์ดด้านล่าง'));
    if (answer) list.appendChild(h('li', { style: 'margin-top:.55rem;font-size:.84rem;color:var(--ink-2)' }, C.end));
    poolEl.textContent = '';
    pool.forEach(function (ci) {
      var c = C.c[ci], b = h('button', { type: 'button', class: 'sim-btn', style: CARD + ';flex:0 1 auto;max-width:100%' }, h('b', null, c[0]), sub(c[1]));
      b.addEventListener('click', function () { pool.splice(pool.indexOf(ci), 1); placed.push(ci); refocus = 'pool'; edited(); });
      poolEl.appendChild(b);
    });
    poolLab.textContent = answer ? '' : pool.length ? 'การ์ดที่ยังไม่ได้วาง (แตะเพื่อวางต่อท้าย)' : 'วางครบแล้ว';
    ro.set('n', (answer ? n : placed.length) + '/' + n);
    checkB.disabled = answer || placed.length < n;
    if (refocus === 'pool') (poolEl.querySelector('button') || checkB).focus();
    else if (refocus) { var r = list.querySelector('li[data-k="' + refocus[0] + '"]'); if (r) r.querySelectorAll('button')[refocus[1]].focus(); }
    refocus = null;
  }
  function edited() { checked = false; bad = -1; pre.clear(); render(); say(); }
  function move(k, d) { var j = k + d, t = placed[k]; placed[k] = placed[j]; placed[j] = t; refocus = [j, d < 0 ? (j ? 1 : 2) : (j < placed.length - 1 ? 2 : 1)]; edited(); }
  function say(msg) {
    var n = CH[mode].c.length;
    api.status(msg || (placed.length < n ? 'วางแล้ว ' + placed.length + ' จาก ' + n + ' ใบ เริ่มจากต้นเหตุ แล้วต่อด้วยผลของมันทีละขั้น' : 'วางครบ ' + n + ' ใบ กด “ตรวจคำตอบ” ได้เลย'));
  }
  function check() {
    var n = CH[mode].c.length, ok = 0, i;
    bad = -1;
    for (i = 0; i < n - 1; i++) { if (placed[i + 1] === placed[i] + 1) ok++; else if (bad < 0) bad = i; }
    checked = true; ro.set('ok', ok + '/' + (n - 1)); render();
    say(bad < 0 ? 'ถูกทุกลิงก์ (' + ok + '/' + (n - 1) + ') กด “ดูเฉลย” เพื่ออ่านเหตุผลของแต่ละลูกศร' : 'ถูก ' + ok + ' จาก ' + (n - 1) + ' ลิงก์ · ลิงก์ที่ ' + (bad + 1) + ' ผิด ถัดจาก ' + Q(placed[bad]) + (placed[bad] < n - 1 ? ' ควรเป็น ' + Q(placed[bad] + 1) : ' ไม่มีขั้นต่อ') + ' (อ่านเหตุผลใต้ลูกศร)');
  }
  function showAnswer(f, msg) {
    answer = true; checked = false; focus = f || []; pool = []; bad = -1;
    ro.set('ok', '-'); render();
    say(msg || 'เฉลย: อ่านเหตุผลใต้ลูกศรแต่ละอัน แล้วกด “สลับใหม่” เพื่อลองเอง');
  }

  var checkB = api.button('ตรวจคำตอบ', check, { primary: true });
  var pre = api.presets([
    { label: 'ตัวอย่าง 1: อุตสาหกรรม → จักรวรรดินิยม', m: 'ind', f: [1, 2], s: 'ตัวอย่าง 1: “ความต้องการ” (วัตถุดิบ ตลาด การลงทุน) + “ความสามารถ” (เทคโนโลยี) + ชาตินิยมเป็นแรงเร่ง → จักรวรรดินิยมใหม่ราว 1870–1914' },
    { label: 'ตัวอย่าง 2: มาตรา 16 (1789)', m: 'idea', f: [3], s: 'ตัวอย่าง 2: มาตรา 16 = แบ่งแยกอำนาจ (มงเตสกิเออ) + สิทธิธรรมชาติ (ล็อก) → ยุคเรืองปัญญาคือรากความคิดของปฏิวัติฝรั่งเศส' },
    { label: 'ตัวอย่าง 3: ร.5 ปฏิรูปศาล', m: 'ind', f: [4], s: 'ตัวอย่าง 3: ปฏิรูปกฎหมายและศาลเพื่อเรียกอธิปไตยทางศาลคืนและลดข้ออ้างแทรกแซง เป็นทั้งการพัฒนาประเทศและกลยุทธ์รักษาเอกราช' }
  ], function (p) { mode = p.m; modeC.set(p.m, true); showAnswer(p.f, p.s); }, 'ตัวอย่าง');
  api.add(pre);
  api.controls([api.row([checkB, api.button('ดูเฉลย', function () { pre.clear(); showAnswer(); }), api.button('สลับใหม่', function () { seed++; pre.clear(); reset(); })])]);
  var ro = api.readouts([{ id: 'n', label: 'วางแล้ว' }, { id: 'ok', label: 'ลิงก์ที่ถูก (ตรวจล่าสุด)' }]);
  api.note('ลำดับนี้คือเหตุ → ผลตามบล็อก “ที่มา” ด้านบน ไม่ได้เรียงตามปีอย่างเดียว การ์ดที่ไม่มีปีคือขั้นของเหตุผล');
  reset();
});
