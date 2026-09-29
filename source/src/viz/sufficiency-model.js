/* Sufficiency Economy Philosophy: 3 rings resting on 2 conditions, leading to the outcome (topic wd-suff).
   All wording is copied from the topic text. Tap a part (or use the buttons) to read its meaning and an example. */
M6SIM.register('sufficiency-model', function (root, api) {
  var S = api.s, h = api.h, IND = 'ตัวอย่างระดับบุคคล', PH = 'โจทย์ผ่อนโทรศัพท์ ขั้นที่ ', RISK = 'มองแบบนักบริหารความเสี่ยง';
  var D = {   // n: full name, d: meaning, x: example per lens [everyday, phone worked example, risk manager] (null = use everyday)
    r1: { n: 'ห่วง 1 ความพอประมาณ', c: 'พอประมาณ', d: 'ความพอดี ไม่น้อยและไม่มากเกินไป ไม่เบียดเบียนตนเองและผู้อื่น',
      x: [[IND, 'ใช้จ่ายตามกำลัง ไม่ผ่อนของเกินรายได้'], [PH + '1', 'ค่างวด 15,000 ÷ 10 = 1,500 บาท เท่ากับครึ่งหนึ่งของรายได้ เกินกำลัง'], [RISK, 'ไม่ขยายเกินตัว']] },
    r2: { n: 'ห่วง 2 ความมีเหตุผล', c: 'มีเหตุผล', d: 'ตัดสินใจโดยพิจารณาเหตุปัจจัยและผลที่คาดว่าจะเกิดอย่างรอบคอบ',
      x: [[IND, 'เทียบความจำเป็นและราคาก่อนซื้อ'], [PH + '2', 'เครื่องเดิมยังใช้ได้ไหม รุ่นที่ถูกกว่าทำงานที่ต้องใช้ได้ครบหรือเปล่า'], [RISK, 'ไม่ตัดสินใจตามกระแส']] },
    r3: { n: 'ห่วง 3 การมีภูมิคุ้มกันที่ดีในตัว', c: 'มีภูมิคุ้มกัน', d: 'เตรียมพร้อมรับผลกระทบและการเปลี่ยนแปลงที่อาจเกิดขึ้น',
      x: [[IND, 'มีเงินออมฉุกเฉิน มีทักษะหลายด้าน'], [PH + '3', 'ถ้าผ่อนแล้ว เงินสำรองฉุกเฉินเหลือเท่าไร'], [RISK, 'มีกันชนเมื่อเกิดเรื่องไม่คาดคิด']] },
    k: { n: 'เงื่อนไขความรู้', c: 'ความรู้', d: 'รอบรู้ รอบคอบ ระมัดระวังในการนำความรู้มาใช้',
      x: [[IND, 'ศึกษาข้อมูลก่อนลงทุน'], [PH + '4 (ความรู้)', 'อ่านเงื่อนไขผ่อนและค่าปรับให้ครบ'], null] },
    m: { n: 'เงื่อนไขคุณธรรม', c: 'คุณธรรม', d: 'ซื่อสัตย์สุจริต ขยัน อดทน มีสติ แบ่งปัน',
      x: [[IND, 'ไม่โกง ไม่เอาเปรียบผู้อื่น'], [PH + '4 (คุณธรรม)', 'ไม่ก่อหนี้ที่จ่ายคืนไม่ได้'], null] },
    o: { n: 'ผล', c: 'ผล', d: 'สมดุล มั่นคง ยั่งยืน ทั้งเศรษฐกิจ สังคม สิ่งแวดล้อม วัฒนธรรม',
      x: [['ใช้ได้กับ', 'ทุกระดับ ตั้งแต่ครอบครัว ชุมชน ธุรกิจ จนถึงรัฐ'], ['คำตอบของโจทย์', 'ควรออมก่อนแล้วซื้อ หรือเลือกรุ่นที่ค่างวดไม่กินรายได้มากเกินไป'], null] }
  };
  var ORDER = ['r1', 'r2', 'r3', 'k', 'm', 'o'];
  var CTX = ['', 'โจทย์: นักเรียนได้เงินเดือนละ 3,000 บาท อยากซื้อโทรศัพท์ราคา 15,000 บาทแบบผ่อน 0% นาน 10 เดือน',
    'จากบล็อก “ที่มา”: หากมองแบบนักบริหารความเสี่ยง 3 ห่วงคือ ไม่ขยายเกินตัว ไม่ตัดสินใจตามกระแส และมีกันชนเมื่อเกิดเรื่องไม่คาดคิด'];
  var ROLE = { ring: 'หนึ่งใน 3 ห่วงที่คล้องกันเป็นหลักคิด วางอยู่บน 2 เงื่อนไข คือความรู้และคุณธรรม', cond: 'เป็น “เงื่อนไข” ที่เป็นฐานรองรับทั้ง 3 ห่วง ไม่ได้เป็นห่วงใดห่วงหนึ่ง', out: 'ผลที่ได้เมื่อใช้ 3 ห่วงบนฐาน 2 เงื่อนไข' };
  var st = { sel: 'r1', lens: 0 }, parts = {};
  var svg = api.svg(360, 290, 'แผนภาพปรัชญาของเศรษฐกิจพอเพียง 3 ห่วง คือ พอประมาณ มีเหตุผล มีภูมิคุ้มกัน วางบน 2 เงื่อนไข คือ ความรู้ และคุณธรรม นำไปสู่ผล สมดุล มั่นคง ยั่งยืน');
  function add(par, tag, at, txt) { var n = S(tag, at); if (txt != null) n.textContent = txt; par.appendChild(n); return n; }
  function group(id) {
    var g = add(svg, 'g', { style: 'cursor:pointer' });
    g.addEventListener('click', function () { pick(id); });
    return g;
  }
  function arrowUp(x, y0, y1) { add(svg, 'line', { class: 'ink', x1: x, x2: x, y1: y0, y2: y1 + 6 }); add(svg, 'path', { class: 'fill-ink', d: 'M' + (x - 5) + ' ' + (y1 + 7) + ' L' + x + ' ' + y1 + ' L' + (x + 5) + ' ' + (y1 + 7) + ' Z' }); }

  // outcome (top)
  var g = group('o');
  parts.o = add(g, 'rect', { x: 50, y: 6, width: 260, height: 46, rx: 10 });
  add(g, 'text', { x: 180, y: 26, class: 'mid', style: 'font-weight:700' }, 'ผล: สมดุล มั่นคง ยั่งยืน');
  add(g, 'text', { x: 180, y: 43, class: 'sm mid' }, 'ทั้งเศรษฐกิจ สังคม สิ่งแวดล้อม วัฒนธรรม');
  arrowUp(180, 70, 53);
  // three interlocking rings (middle)
  add(svg, 'text', { x: 8, y: 128, class: 'sm' }, 'หลักคิด');
  add(svg, 'text', { x: 8, y: 144, class: 'acc-t' }, '3 ห่วง');
  [['r1', 180, 112, 'ห่วง 1', 'พอประมาณ', 180, 97], ['r2', 142, 168, 'ห่วง 2', 'มีเหตุผล', 130, 176], ['r3', 218, 168, 'ห่วง 3', 'มีภูมิคุ้มกัน', 230, 176]].forEach(function (r) {
    var gr = group(r[0]);
    parts[r[0]] = add(gr, 'circle', { cx: r[1], cy: r[2], r: 42 });
    add(gr, 'text', { x: r[5], y: r[6], class: 'sm mid halo' }, r[3]);
    add(gr, 'text', { x: r[5], y: r[6] + 16, class: 'mid halo', style: 'font-weight:700;font-size:12.5px' }, r[4]);
  });
  // two conditions (base)
  add(svg, 'text', { x: 8, y: 222, class: 'sm' }, 'ฐาน 2 เงื่อนไข');
  arrowUp(142, 227, 212); arrowUp(218, 227, 212);
  [['k', 16, 'เงื่อนไขความรู้', 'รอบรู้ รอบคอบ', 'ระมัดระวัง'], ['m', 184, 'เงื่อนไขคุณธรรม', 'ซื่อสัตย์สุจริต ขยัน อดทน', 'มีสติ แบ่งปัน']].forEach(function (b) {
    var gb = group(b[0]);
    parts[b[0]] = add(gb, 'rect', { x: b[1], y: 228, width: 160, height: 56, rx: 10 });
    add(gb, 'text', { x: b[1] + 80, y: 248, class: 'mid', style: 'font-weight:700' }, b[2]);
    add(gb, 'text', { x: b[1] + 80, y: 264, class: 'sm mid' }, b[3]);
    add(gb, 'text', { x: b[1] + 80, y: 278, class: 'sm mid' }, b[4]);
  });

  // detail panel under the picture
  var pC = h('p', { style: 'margin:0 0 .3rem;font-size:.82rem;color:var(--ink-2)' });
  var pT = h('p', { style: 'margin:0;font-weight:700;color:var(--c)' });
  var dS = h('span'), xL = h('b'), xS = h('span');
  var pD = h('p', { style: 'margin:.2rem 0 0' }, h('b', null, 'ความหมาย: '), dS);
  var pX = h('p', { style: 'margin:.2rem 0 0;color:var(--ink-2)' }, xL, xS);
  var panel = h('div', { style: 'margin-top:.3rem;padding:.55rem .6rem .5rem;border-top:1px solid var(--line);font-size:.9rem;line-height:1.6' }, pC, pT, pD, pX);

  function paint() {
    ORDER.forEach(function (id) {
      var on = id === st.sel, el = parts[id];
      if (el.tagName === 'circle') el.setAttribute('style', 'fill:var(--c);fill-opacity:' + (on ? 0.2 : 0) + ';stroke:var(--c);stroke-width:' + (on ? 5 : 3));
      else el.setAttribute('style', on ? 'fill:color-mix(in srgb,var(--c) 16%,var(--panel));stroke:var(--c);stroke-width:2.5' : 'fill:var(--panel);stroke:var(--ink-3);stroke-width:1.4');
    });
    var it = D[st.sel], ex = it.x[st.lens] || it.x[0];
    pC.textContent = CTX[st.lens]; pC.style.display = st.lens ? '' : 'none';
    pT.textContent = it.n; dS.textContent = it.d; xL.textContent = ex[0] + ': '; xS.textContent = ex[1];
    api.status(it.n + ': ' + (st.sel === 'o' ? ROLE.out : (st.sel.charAt(0) === 'r' ? ROLE.ring : ROLE.cond)));
  }
  function pick(id, silent) { st.sel = id; if (!silent) sel.set(id, true); paint(); }

  api.stage(h('div', { style: 'max-width:540px;margin:0 auto' }, svg, panel));
  var pre = api.presets([
    { label: 'ความหมาย + ตัวอย่างในชีวิต', lens: 0 },
    { label: 'โจทย์ผ่อนโทรศัพท์ 15,000 บาท', lens: 1 },
    { label: 'มองแบบนักบริหารความเสี่ยง', lens: 2 }
  ], function (p) { st.lens = p.lens; pick('r1'); });
  api.add(pre);
  var sel = api.choices({ label: 'เลือกดูทีละส่วน', value: st.sel, items: ORDER.map(function (id) { return { value: id, label: D[id].c }; }), onChange: function (v) { pick(v, true); } });
  var next = api.button('ส่วนถัดไป →', function () { pick(ORDER[(ORDER.indexOf(st.sel) + 1) % ORDER.length]); });
  api.controls([sel.el, api.row([next])]);
  api.note('ความหมายและตัวอย่างคัดจากตารางในหัวข้อนี้ ความรู้และคุณธรรมเป็น “เงื่อนไข” ไม่ได้อยู่ใน 3 ห่วง และปรัชญานี้ใช้ได้กับทุกคนทุกระดับ ไม่เฉพาะเกษตรกร');
  pre.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
  paint();
});
