/* Certainty meter for modal deduction (topic gr-modal).
   A vertical meter from "sure it is true" to "sure it is not": must / may, might, could / can't (British: can't is the
   opposite of must; mustn't means prohibition). Now: modal + be; past: modal + have been. Evidence presets check the
   choice. Percentages are rough guides only. Every English sentence is a full hand-written sentence below. */
M6SIM.register('certainty-meter', function (root, api) {
  var s = api.s, h = api.h;
  var LV = [95, 50, 5];
  var MOD = { 95: ['must be', 'must have been'], 50: ['may / might / could be', 'may / might / could have been'], 5: ['can’t / couldn’t be', 'can’t / couldn’t have been'] };
  var TH = { 95: 'ใช่แน่ๆ', 50: 'อาจจะ', 5: 'ไม่ใช่แน่ๆ' }, KEY = { 95: 'must', 50: 'may / might / could', 5: 'can’t / couldn’t' };
  var EV = {
    y: ['The lights are on, and his car is outside.', 'The lights were on all evening, and his car was outside.'],
    w: ['The lights are off, but he sometimes goes to bed early.', 'The lights were off, but he sometimes goes to bed early.'],
    n: ['I’ve just seen him at the airport.', 'I saw him at the airport last night.']
  };
  var CON = {
    95: ['He [must be] at home.', 'He [must have been] at home.'],
    50: ['He [may/might/could be] at home.', 'He [may/might/could have been] at home.'],
    5: ['He [can’t/couldn’t be] at home.', 'He [can’t/couldn’t have been] at home.']
  };
  var EXP = { y: 95, w: 50, n: 5 }, EVTH = { y: 'หลักฐานชัดว่าใช่', w: 'หลักฐานยังไม่ชัด', n: 'หลักฐานชัดว่าไม่ใช่' };
  var st = { e: 'y', lv: 95, past: 0 }, shown = 95;
  var Y0 = 26, Y1 = 206, BX = 50, BW = 18;
  function yOf(p) { return Y1 - (Y1 - Y0) * p / 100; }
  function pOf(y) { return api.clamp((Y1 - y) / (Y1 - Y0) * 100, 0, 100); }
  function zone(p) { return p >= 75 ? 95 : (p > 25 ? 50 : 5); }

  var svg = api.svg(360, 252, 'เส้นความมั่นใจของการเดา: must ด้านบน may, might, could ตรงกลาง can’t ด้านล่าง');
  svg.appendChild(s('text', { class: 'sm', x: 8, y: 14 }, 'ความมั่นใจว่า “ใช่” (ค่าประมาณ)'));
  svg.appendChild(s('rect', { x: BX, y: yOf(100), width: BW, height: yOf(75) - yOf(100), class: 'fill-ok', 'fill-opacity': 0.45 }));
  svg.appendChild(s('rect', { x: BX, y: yOf(75), width: BW, height: yOf(25) - yOf(75), class: 'fill-acc' }));
  svg.appendChild(s('rect', { x: BX, y: yOf(25), width: BW, height: yOf(0) - yOf(25), class: 'fill-bad', 'fill-opacity': 0.45 }));
  svg.appendChild(s('rect', { x: BX, y: Y0, width: BW, height: Y1 - Y0, rx: 3, class: 'ink' }));
  [100, 50, 0].forEach(function (p) {
    svg.appendChild(s('line', { class: 'ink', x1: BX - 5, x2: BX, y1: yOf(p), y2: yOf(p) }));
    svg.appendChild(s('text', { class: 'sm end', x: BX - 8, y: yOf(p) + 4 }, p + '%'));
  });
  var rows = {};
  LV.forEach(function (lv) {                        // one label row per zone; tapping a row moves the needle there
    var top = yOf(lv === 95 ? 100 : lv === 50 ? 75 : 25), bot = yOf(lv === 95 ? 75 : lv === 50 ? 25 : 0), c = (top + bot) / 2;
    var g = s('g', { style: 'cursor:pointer' });
    var bg = s('rect', { x: 100, y: top + 3, width: 252, height: bot - top - 6, rx: 8, class: 'fill-acc' });
    var t1 = s('text', { x: 110, y: c - 3 }), t2 = s('text', { class: 'sm', x: 110, y: c + 13 }, TH[lv] + ' (≈ ' + lv + '%)');
    g.appendChild(bg); g.appendChild(t1); g.appendChild(t2);
    g.appendChild(s('rect', { x: 96, y: top, width: 260, height: bot - top, fill: 'none', 'pointer-events': 'all' }));
    g.addEventListener('click', function () { pick(lv, true); });
    svg.appendChild(g);
    rows[lv] = { bg: bg, t1: t1, g: g };
  });
  var needle = s('g', null, s('path', { class: 'fill-ink', d: 'M71 0 L85 -8 L85 8 Z' }), s('line', { class: 'ink', x1: 85, x2: 100, y1: 0, y2: 0 }));
  svg.appendChild(needle);
  svg.appendChild(s('text', { class: 'sm', x: 8, y: 230 }, 'ขั้วตรงข้ามของ must ในการเดาคือ can’t ไม่ใช่ mustn’t'));
  svg.appendChild(s('text', { class: 'sm', x: 8, y: 246 }, 'mustn’t แปลว่า “ห้าม” เช่น You mustn’t park here.'));
  svg.querySelectorAll('text.sm').forEach(function (t) { t.style.fontSize = '12px'; });   // about 10px on screen at 360px wide
  var hit = s('rect', { class: 'sim-drag', x: 26, y: Y0 - 12, width: 70, height: Y1 - Y0 + 24, fill: 'none', 'pointer-events': 'all' });
  svg.appendChild(hit);

  // drag the needle along the bar; it snaps to the nearest level when released
  var drag = false;
  function yFromEvent(e) { var r = svg.getBoundingClientRect(); return (e.clientY - r.top) * 252 / r.height; }
  hit.addEventListener('pointerdown', function (e) { drag = true; hit.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
  hit.addEventListener('pointermove', function (e) { if (drag) move(e); });
  function end() { if (!drag) return; drag = false; pick(zone(shown), true); }
  hit.addEventListener('pointerup', end); hit.addEventListener('pointercancel', end);
  // touch-action on an SVG child is ignored by Chrome, so a finger drag scrolled the page instead: block scrolling on the handle only
  ['touchstart', 'touchmove'].forEach(function (n) { hit.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  function move(e) { if (tw) tw.cancel(); shown = pOf(yFromEvent(e)); st.lv = zone(shown); draw(); report(); }

  // sentence card under the meter
  function css(el, t) { el.style.cssText = t; return el; }
  function lab(t) { return css(h('div', null, t), 'font:600 12px/1.5 var(--f-body);color:var(--ink-3);margin-top:.35rem'); }
  var qEl = lab(''), evEl = h('div'), coEl = h('div'), vdEl = css(h('div'), 'margin-top:.35rem;font:600 14px/1.5 var(--f-body)');
  var card = css(h('div', null, qEl, lab('หลักฐาน'), evEl, lab('สรุปด้วย modal'), coEl, vdEl), 'padding:.3rem .6rem .55rem;font:500 15px/1.6 var(--f-body);color:var(--ink)');
  svg.style.maxWidth = '500px';                      // keep text size sensible on wide screens
  api.stage(h('div', null, svg, card));

  function draw() {
    needle.setAttribute('transform', 'translate(0,' + yOf(shown).toFixed(1) + ')');
    LV.forEach(function (lv) {
      var r = rows[lv], on = lv === st.lv;
      r.bg.style.display = on ? '' : 'none';
      r.t1.textContent = MOD[lv][st.past];
      r.t1.setAttribute('class', on ? 'acc-t' : '');
      r.g.setAttribute('opacity', on ? 1 : 0.6);
    });
  }
  function report() {
    var ok = EXP[st.e] === st.lv, con = CON[st.lv][st.past], i = con.indexOf('['), j = con.indexOf(']');
    qEl.textContent = st.past ? 'คำถาม: เมื่อคืน Tom อยู่บ้านไหม' : 'คำถาม: ตอนนี้ Tom อยู่บ้านไหม';
    evEl.textContent = EV[st.e][st.past];
    coEl.textContent = '';
    coEl.appendChild(document.createTextNode(con.slice(0, i)));
    coEl.appendChild(css(h('b', null, con.slice(i + 1, j)), 'padding:0 4px;border-radius:5px;color:var(--' + (ok ? 'c' : 'bad') + ');box-shadow:inset 0 0 0 1.5px var(--' + (ok ? 'c' : 'bad') + ')'));
    coEl.appendChild(document.createTextNode(con.slice(j + 1)));
    vdEl.style.color = 'var(--' + (ok ? 'ok' : 'bad') + ')';
    vdEl.textContent = ok ? 'เข้ากับหลักฐาน: ' + EVTH[st.e] + ' จึงใช้ ' + KEY[st.lv] : 'ไม่เข้ากับหลักฐาน: ' + EVTH[st.e] + ' ควรใช้ ' + KEY[EXP[st.e]];
    ro.set('c', TH[st.lv] + ' (≈ ' + st.lv + '%)');
    ro.set('f', (st.lv === 95 ? 'must' : st.lv === 50 ? 'may/might/could' : 'can’t/couldn’t') + (st.past ? ' + have + V3' : ' + V1'));
    ro.set('e', KEY[EXP[st.e]]);
    api.status(TH[st.lv] + ' ใช้ ' + KEY[st.lv] + ': ' + con.replace(/[\[\]]/g, '') + (ok ? ' (เข้ากับหลักฐาน)' : ' (ไม่เข้ากับหลักฐาน ' + EVTH[st.e] + ')'));
  }
  var tw = null;
  function pick(lv, anim) {
    st.lv = lv; sl.set(lv, true);
    if (tw) tw.cancel();
    var from = shown;
    if (anim) tw = api.tween(from, lv, 380, function (v) { shown = v; draw(); });
    else shown = lv;
    draw(); report();
  }

  var PR = api.presets([
    { label: 'ชัดว่าใช่: ไฟเปิด รถจอดอยู่', e: 'y' },
    { label: 'ไม่ชัด: ไฟปิด แต่อาจหลับแล้ว', e: 'w' },
    { label: 'ชัดว่าไม่ใช่: เห็นที่สนามบิน', e: 'n' }
  ], function (p) { st.e = p.e; pick(EXP[p.e], true); }, 'หลักฐาน');
  api.add(PR);
  PR.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');   // the evidence chip stays pressed: it is the current evidence
  var sl = api.slider({ label: 'ความมั่นใจว่า “ใช่” (ค่าประมาณ)', min: 5, max: 95, step: 45, value: 95, format: function (v) { return TH[v] + ' ≈ ' + v + '%'; }, onInput: function (v) { pick(v, true); } });
  var tc = api.choices({ label: 'เหตุการณ์ที่เดา', value: 0, items: [{ value: 0, label: 'ตอนนี้ (modal + V1)' }, { value: 1, label: 'อดีต (modal + have + V3)' }], onChange: function (v) { st.past = v; draw(); report(); } });
  api.controls([sl.el, tc.el]);
  var ro = api.readouts([{ id: 'c', label: 'ความมั่นใจ' }, { id: 'f', label: 'รูปกริยา' }, { id: 'e', label: 'หลักฐานชี้ไปที่' }]);
  api.note('ตัวเลข % เป็นค่าประมาณให้เห็นภาพเท่านั้น หน้านี้ยึดแบบบริติช: can’t คือขั้วตรงข้ามของ must (แบบอเมริกันใช้ must not เดาว่าไม่ใช่ได้ด้วย) ตัวอย่างกระเป๋าสตางค์ในหัวข้อนี้ใช้หลักเดียวกัน: I’m sure → must have, Perhaps → may/might/could have, I’m sure + ปฏิเสธ → can’t have');
  draw(); report();
});
