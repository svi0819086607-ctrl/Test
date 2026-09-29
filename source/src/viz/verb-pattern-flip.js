/* Verb + to V or V-ing (topic gr-verbpat): hand-written sentence + schematic timeline played in order. Symbols as in
   the topic's remember figure (filled = happened, hollow = not yet, red dashed = did not happen, bar = ongoing). */
M6SIM.register('verb-pattern-flip', function (root, api) {
  var s = api.s, h = api.h;
  // items: ['d', t, number, state, main?, English, Thai] dot | ['b', t0, t1, kind, number, English, Thai, label t] bar | ['k', t] tick
  // arc: [from t, to t, label]
  var V = {
    remember: [
      ['Please [remember to turn off] the fan before you leave.', 'จำได้ว่าต้องทำ แล้วไปทำ', 'จำได้ก่อน แล้วค่อยไปปิดพัดลม',
        [['d', 0.28, '1', 'done', 1, 'remember', 'จำได้ (ตอนนี้)'], ['d', 0.72, '2', 'todo', 0, 'to turn off', 'ปิดพัดลม (ยังไม่เกิด)']], [0.28, 0.72, 'to V: มองไปข้างหน้า']],
      ['I [remember visiting] Chiang Mai as a child.', 'จำได้ว่าเคยทำ', 'ไปเชียงใหม่มาแล้วตอนเด็ก ตอนนี้ยังนึกออก',
        [['d', 0.25, '1', 'done', 0, 'visiting', 'ไปเชียงใหม่ (ตอนเด็ก)'], ['d', 0.72, '2', 'done', 1, 'remember', 'นึกออก (ตอนนี้)']], [0.72, 0.25, 'V-ing: มองย้อนกลับ']]],
    forget: [
      ['I [forgot to bring] my homework.', 'ลืมทำ', 'ลืมตอนที่ต้องทำ เลยไม่ได้เอาการบ้านมา',
        [['d', 0.28, '1', 'done', 1, 'forgot', 'ลืม'], ['d', 0.72, '2', 'fail', 0, 'to bring', 'เอาการบ้านมา (ไม่ได้ทำ)']], [0.28, 0.72, 'to V: สิ่งที่ต้องทำต่อ']],
      ['I’ll [never forget seeing] the sea for the first time.', 'ลืมว่าเคยทำ (มักใช้ never forget)', 'เห็นทะเลไปแล้ว และจะจำไปตลอด',
        [['d', 0.22, '1', 'done', 0, 'seeing', 'เห็นทะเลครั้งแรก'], ['d', 0.66, '2', 'done', 1, 'never forget', 'จะไม่มีวันลืม']], [0.66, 0.22, 'V-ing: มองย้อนกลับ']]],
    stop: [
      ['On the way home, we [stopped to buy] some fruit.', 'หยุดสิ่งที่ทำอยู่ เพื่อไปทำสิ่งนี้', 'หยุดการเดินทางก่อน เพื่อไปซื้อผลไม้',
        [['b', 0.02, 0.4, 'bg', '1', '', 'กำลังเดินทาง', 0.2], ['d', 0.4, '', 'done', 1, 'stopped', 'หยุด'], ['d', 0.76, '2', 'todo', 0, 'to buy', 'ซื้อผลไม้']], [0.4, 0.76, 'to V: หยุดเพื่อไปทำ']],
      ['The battery was almost dead, so we [stopped taking] photos.', 'เลิกทำสิ่งนี้', 'ถ่ายรูปมาเรื่อยๆ แล้วหยุด ไม่ถ่ายต่อ',
        [['b', 0.02, 0.5, 'act', '1', 'taking photos', 'ถ่ายรูปมาเรื่อยๆ', 0.23], ['d', 0.5, '2', 'done', 1, 'stopped', 'หยุด'], ['b', 0.5, 0.98, 'ghost', '', '', 'ไม่ถ่ายแล้ว', 0.76]], [0.5, 0.25, 'V-ing: สิ่งที่ทำอยู่']]],
    try: [
      ['I [tried to open] the window, but it was stuck.', 'พยายามทำ (ยาก อาจไม่สำเร็จ)', 'พยายามแล้ว แต่หน้าต่างติด เปิดไม่ได้',
        [['d', 0.28, '1', 'done', 1, 'tried', 'ออกแรงพยายาม'], ['d', 0.72, '2', 'fail', 0, 'to open', 'หน้าต่างเปิด (ไม่สำเร็จ)']], [0.28, 0.72, 'to V: เป้าหมาย']],
      ['If the room is too hot, [try opening] the window.', 'ลองทำดู เพื่อดูว่าได้ผลไหม', 'เปิดหน้าต่างได้จริง แล้วดูว่าช่วยให้เย็นลงไหม',
        [['d', 0.3, '1', 'done', 1, 'try opening', 'เปิดหน้าต่าง (ทำได้)'], ['d', 0.72, '?', 'todo', 0, '', 'ดูผล: เย็นลงไหม']], [0.3, 0.72, 'แล้วดูผล']]],
    regret: [
      ['We [regret to inform] you that the flight has been cancelled.', 'เสียใจที่ต้องแจ้ง (regret to say/inform)', 'เสียใจก่อน แล้วแจ้งข่าวร้ายที่กำลังจะบอก',
        [['d', 0.3, '1', 'done', 1, 'regret', 'เสียใจ'], ['d', 0.7, '2', 'todo', 0, 'to inform', 'แจ้งข่าว (กำลังจะบอก)']], [0.3, 0.7, 'to V: สิ่งที่กำลังจะทำ']],
      ['I [regret shouting] at my sister.', 'เสียใจที่ทำไปแล้ว', 'ตะคอกน้องไปแล้ว ตอนนี้เสียใจ',
        [['d', 0.25, '1', 'done', 0, 'shouting', 'ตะคอกน้อง'], ['d', 0.72, '2', 'done', 1, 'regret', 'เสียใจ (ตอนนี้)']], [0.72, 0.25, 'V-ing: มองย้อนกลับ']]],
    'go on': [
      ['After the introduction, the teacher [went on to explain] the rules.', 'ทำเรื่องใหม่ต่อจากเรื่องเดิม', 'เรื่องเดิม (แนะนำตัว) จบ แล้วทำเรื่องใหม่ (อธิบายกฎ) ต่อ',
        [['b', 0.02, 0.38, 'bg', '1', '', 'แนะนำตัว (เรื่องเดิม)', 0.2], ['d', 0.46, '', 'done', 1, 'went on', 'ต่อ'], ['b', 0.54, 0.98, 'act', '2', 'to explain', 'อธิบายกฎ (เรื่องใหม่)', 0.76]], [0.46, 0.7, 'to V: เรื่องใหม่']],
      ['The teacher [went on talking] even after the bell rang.', 'ทำเรื่องเดิมต่อไป', 'พูดมาก่อน กริ่งดังแล้วก็ยังพูดเรื่องเดิมต่อ',
        [['b', 0.02, 0.98, 'act', '1', 'talking', 'พูดเรื่องเดิม', 0.2], ['k', 0.6], ['d', 0.6, '', 'done', 1, 'went on', 'กริ่งดังแล้วก็ยังพูด']], [0.6, 0.24, 'V-ing: เรื่องเดิมที่ทำอยู่']]],
    mean: [
      ['I [meant to call] you, but I forgot.', 'ตั้งใจจะทำ', 'ตั้งใจจะโทร แต่สุดท้ายลืม ไม่ได้โทร',
        [['d', 0.28, '1', 'done', 1, 'meant', 'ตั้งใจไว้'], ['d', 0.72, '2', 'fail', 0, 'to call', 'โทรหา (ไม่ได้ทำ)']], [0.28, 0.72, 'to V: สิ่งที่ตั้งใจจะทำ']],
      ['Missing the bus [means waiting] another hour.', 'หมายความว่าต้องทำ (involve)', 'ถ้าพลาดรถบัส ก็แปลว่าต้องรออีกหนึ่งชั่วโมง',
        [['d', 0.25, '1', 'done', 0, 'missing the bus', 'พลาดรถบัส'], ['b', 0.5, 0.96, 'act', '2', 'waiting', 'ต้องรออีก 1 ชั่วโมง', 0.73]], [0.25, 0.5, 'means = แปลว่าต้อง']]]
  };
  var st = { v: 'remember', p: 0 };
  var AX = 104, X0 = 30, XW = 300;
  function X(t) { return X0 + XW * t; }
  var svg = api.svg(360, 164, 'เส้นเวลาแสดงลำดับเหตุการณ์ของกริยาที่เลือก');
  var title = s('text', { class: 'acc-t', x: 12, y: 18 });
  svg.appendChild(title);
  svg.appendChild(s('text', { class: 'sm end', x: 348, y: 18, style: 'font-size:12px' }, 'เวลา →'));
  svg.appendChild(s('line', { class: 'ink', x1: 12, y1: AX, x2: 346, y2: AX }));
  svg.appendChild(s('path', { class: 'ink', d: 'M339 99 L347 104 L339 109' }));
  var layer = s('g'), arcP = s('path', { class: 'acc' }), arcH = s('path', { class: 'acc' }), arcL = s('text', { class: 'sm mid', style: 'font-size:12px' });
  var head = s('line', { class: 'dim', y1: 30, y2: 116 });
  svg.appendChild(layer); svg.appendChild(arcP); svg.appendChild(arcH); svg.appendChild(arcL); svg.appendChild(head);
  var sent = h('p'), mean = h('p');
  sent.style.cssText = 'margin:.2rem .5rem .1rem;font:500 15.5px/1.6 var(--f-body);color:var(--ink)';
  mean.style.cssText = 'margin:0 .5rem .45rem;font-size:14px;color:var(--ink-2)';
  svg.style.maxWidth = '540px';                      // keep text size sensible on wide screens
  api.stage(h('div', null, sent, svg, mean));

  var parts = [], arcLen = 0, P = 1;               // parts: [element, reveal x, kind]
  function el(tag, a, kids) { var e = s(tag, a, kids); layer.appendChild(e); return e; }
  function build() {
    var c = V[st.v][st.p];
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    parts = [];
    c[3].forEach(function (it) {
      if (it[0] === 'k') { parts.push([el('line', { class: 'ink', x1: X(it[1]), x2: X(it[1]), y1: AX - 13, y2: AX + 13, 'stroke-width': 2.5 }), X(it[1])]); return; }
      var dot = it[0] === 'd', x = dot ? X(it[1]) : X(it[7]), g = [];
      if (!dot) {
        var ghost = it[3] === 'ghost';
        var bar = el('line', { class: ghost ? 'dim' : it[3] === 'act' ? 'acc' : 'ink', x1: X(it[1]), x2: X(it[1]), y1: AX, y2: AX, 'stroke-linecap': 'round' });
        bar.style.strokeWidth = ghost ? '2px' : '9px'; bar.style.strokeOpacity = ghost ? '1' : it[3] === 'act' ? '.6' : '.3';
        parts.push([bar, X(it[1]), 'bar', X(it[2])]);
        if (it[4]) g.push(badge(X(it[1]), it[4], 'done'));
      } else g.push(badge(x, it[2], it[3], it[4]));
      if (it[5]) g.push(el('text', { class: 'mid' + (dot && it[4] ? ' acc-t' : ''), x: x, y: 134 }, it[5]));
      if (it[6]) g.push(el('text', { class: 'sm mid', x: x, y: 152, style: 'font-size:12px' }, it[6]));
      g.forEach(function (e) { parts.push([e, dot ? x : X(it[1]) + 4]); });
    });
    var a = X(c[4][0]), b = X(c[4][1]), cx = (a + b) / 2, cy = 52, y = AX - 14;
    arcP.setAttribute('d', 'M' + a + ' ' + y + ' Q' + cx + ' ' + cy + ' ' + b + ' ' + y);
    var dx = b - cx, dy = y - cy, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    arcH.setAttribute('d', 'M' + (b - 9 * ux - 5 * uy).toFixed(1) + ' ' + (y - 9 * uy + 5 * ux).toFixed(1) + ' L' + b + ' ' + y + ' L' + (b - 9 * ux + 5 * uy).toFixed(1) + ' ' + (y - 9 * uy - 5 * ux).toFixed(1));
    arcL.setAttribute('x', cx); arcL.setAttribute('y', 66); arcL.textContent = c[4][2];
    try { arcLen = arcP.getTotalLength(); } catch (e) { arcLen = 300; }
    arcP.style.strokeDasharray = arcLen;
    title.textContent = st.v + ' + ' + (st.p ? 'V-ing' : 'to V');
    sent.textContent = '';
    c[0].split(/(\[[^\]]+\])/).forEach(function (q) {
      if (!q) return;
      if (q.charAt(0) !== '[') { sent.appendChild(document.createTextNode(q)); return; }
      var b2 = h('b', null, q.slice(1, -1)); b2.style.cssText = 'color:var(--c);box-shadow:inset 0 -2px 0 var(--c)'; sent.appendChild(b2);
    });
    mean.textContent = 'ความหมาย: ' + c[1];
    ro.set('m', c[1]); ro.set('o', c[2]);
    api.status(st.v + ' + ' + (st.p ? 'V-ing' : 'to V') + ' = ' + c[1] + ': ' + c[0].replace(/[\[\]]/g, '') + ' (' + c[2] + ')');
  }
  function badge(x, n, state, main) {
    var g = s('g');
    if (main) g.appendChild(s('circle', { class: 'acc', cx: x, cy: AX, r: n ? 13 : 10 }));
    var c = s('circle', { cx: x, cy: AX, r: n ? 9 : 6, class: state === 'done' ? 'fill-ink' : 'fill-panel' });
    if (state === 'fail') c.style.cssText = 'stroke:var(--bad);stroke-dasharray:3 2';
    g.appendChild(c);
    if (n) { var t = s('text', { x: x, y: AX + 4.5, class: 'mid', style: 'font-size:12px;font-weight:700;fill:var(--' + (state === 'done' ? 'panel' : state === 'fail' ? 'bad' : 'ink') + ')' }, n); g.appendChild(t); }
    layer.appendChild(g);
    return g;
  }
  // playhead sweeps left to right; each part shows up when the playhead reaches it, then the arrow is drawn
  function apply(p) {
    var hx = 12 + 334 * Math.min(1, p / 0.8);
    head.setAttribute('x1', hx); head.setAttribute('x2', hx); head.style.opacity = p < 0.8 ? 1 : 0;
    for (var i = 0; i < parts.length; i++) {
      var q = parts[i];
      if (q[2] === 'bar') q[0].setAttribute('x2', Math.max(q[1], Math.min(q[3], hx)).toFixed(1));
      else q[0].style.opacity = hx >= q[1] - 2 ? 1 : 0;
    }
    var a = Math.max(0, Math.min(1, (p - 0.8) / 0.2));
    arcP.style.strokeDashoffset = (arcLen * (1 - a)).toFixed(1);
    arcH.style.opacity = arcL.style.opacity = a > 0.97 ? 1 : a.toFixed(2);   // (1 - 0.8) / 0.2 is 0.99999... in floating point
  }
  var T = 0;
  var loop = api.loop(function (dt) { T += dt; P = Math.min(1, T / 2.2); apply(P); if (P >= 1) loop.stop(); });
  function show(animate, force) {
    build();
    if (animate && (force || !api.reduced)) { T = 0; P = 0; apply(0); loop.start(); } else { loop.stop(); P = 1; apply(1); }
  }
  var PR = api.presets([
    { label: 'never forget seeing (ตัวอย่าง)', v: 'forget', p: 1 },
    { label: 'remember to turn off (ตัวอย่าง)', v: 'remember', p: 0 },
    { label: 'stopped taking (ตัวอย่าง)', v: 'stop', p: 1 }
  ], function (q) { st.v = q.v; st.p = q.p; cV.set(q.v, true); cP.set(q.p, true); show(true); });
  api.add(PR);
  var cV = api.choices({ label: 'กริยาตัวหน้า', value: st.v, items: Object.keys(V).map(function (k) { return { value: k, label: k }; }), onChange: function (v) { st.v = v; PR.clear(); show(true); } });
  var cP = api.choices({ label: 'ตามด้วย', value: 0, items: [{ value: 0, label: 'to V' }, { value: 1, label: 'V-ing' }], onChange: function (v) { st.p = v; PR.clear(); show(true); } });
  api.controls([cV.el, cP.el, api.row([api.button('เล่นลำดับเหตุการณ์', function () { show(true, true); }, { primary: true })])]);
  var ro = api.readouts([{ id: 'm', label: 'ความหมาย (ตามตาราง)' }, { id: 'o', label: 'ลำดับเหตุการณ์' }]);
  api.note('ตัวเลขบนจุดคือลำดับที่เกิดก่อนหลัง ลูกศรโค้ง: to V มักชี้ไปข้างหน้าหาสิ่งที่ยังไม่เกิด ส่วน V-ing มักชี้ย้อนกลับไปหาสิ่งที่เกิดแล้ว (try และ mean + V-ing ลูกศรชี้ไปที่ผลที่ตามมา) ระยะบนเส้นเวลาเป็นภาพจำลอง ไม่ใช่มาตราส่วน');
  show(true);
});
