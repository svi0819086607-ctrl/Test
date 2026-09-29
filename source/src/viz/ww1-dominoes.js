/* July-August 1914 domino chain (topic wd-ww1). Dates: OpenLearn July Crisis chronology and Wikipedia (German invasion of
   Belgium 4 Aug; Italy neutral Aug 1914, Treaty of London Apr 1915, war on Austria-Hungary 23 May 1915). Step texts are in
   ww1-dominoes.html (ol.domino-steps). Left = Triple Alliance / Central Powers, right = Triple Entente / Allies, as in the
   topic's alliance figure; accent = Central Powers, ink-2 = Allies. */
M6SIM.register('ww1-dominoes', function (root, api) {
  var s = api.s, h = api.h, N = 8, k = 0, playing = false, wait = 0;
  var BC = { n: 'var(--ink-3)', c: 'var(--c)', a: 'var(--ink-2)' }, ON = { n: 'var(--panel)', c: 'var(--on-c)', a: 'var(--panel)' };
  var X = [18, 56, 94, 132, 170, 208, 246, 314], DATE = ['28 มิ.ย.', '28 ก.ค.', '30 ก.ค.', '1 ส.ค.', '3 ส.ค.', '4 ส.ค.', '4 ส.ค.', '23 พ.ค. 1915'];
  var ol = api.box.querySelector('.domino-steps'), items = [].slice.call(ol.children), bloc = items.map(function (li) { return li.getAttribute('data-bloc'); });
  var svg = api.svg(360, 236, 'โดมิโน 8 ตัวของเหตุการณ์ ค.ศ. 1914–1915 และกล่องสองค่ายที่บอกว่าประเทศใดเข้าสงครามแล้ว');

  // dominoes: they fall to the right about their bottom-right corner
  var dom = X.map(function (x, i) {
    var d = { r: s('rect', { x: x - 10, y: 16, width: 20, height: 34, rx: 3, style: 'stroke-width:1.5' + (i === 7 ? ';stroke-dasharray:3 2' : '') }),
      ln: s('line', { x1: x - 6, x2: x + 6, y1: 33, y2: 33, style: 'stroke-width:1.2' }), pip: s('circle', { cx: x, cy: 42, r: 2 }),
      t: s('text', { class: 'mid', x: x, y: 29, style: 'font-size:11px;font-weight:700' }, String(i + 1)), a: 0, to: 0 };
    d.g = svg.appendChild(s('g', null, d.r, d.ln, d.pip, d.t));
    var dm = DATE[i].split(' ');
    d.lab = svg.appendChild(s('text', { class: 'sm mid', x: x, y: 62 }, dm[0]));
    svg.appendChild(s('text', { class: 'sm mid', x: x, y: 75 }, dm.slice(1).join(' ')));
    return d;
  });
  svg.appendChild(s('text', { class: 'sm end', x: 358, y: 10 }, 'ไม่ล้มตามใน 1914'));

  // two camps, laid out like the alliance figure above: [name, box, row, step it enters the war, date]
  var ROWS = [['เยอรมนี', 0, 0, 4, '1 ส.ค.'], ['ออสเตรีย-ฮังการี', 0, 1, 2, '28 ก.ค.'], ['อิตาลี', 0, 2, 0, ''],
    ['อังกฤษ', 1, 0, 7, '4 ส.ค.'], ['ฝรั่งเศส', 1, 1, 5, '3 ส.ค.'], ['รัสเซีย', 1, 2, 4, '1 ส.ค.'],
    ['เซอร์เบีย', 1, 3, 2, '28 ก.ค.'], ['เบลเยียม', 1, 4, 6, '4 ส.ค.'], ['อิตาลี', 1, 5, 8, '23 พ.ค. 1915']];
  var Y0 = 88, BX = [6, 184], HEAD = [['ไตรพันธมิตร', '→ ฝ่ายมหาอำนาจกลาง'], ['ไตรภาคี', '→ ฝ่ายสัมพันธมิตร']];
  BX.forEach(function (bx, b) {
    svg.appendChild(s('rect', { x: bx, y: Y0, width: 170, height: 144, rx: 10, style: 'fill:var(--panel);stroke:var(--line);stroke-width:1.2' }));
    svg.appendChild(s('text', { x: bx + 10, y: Y0 + 18, style: 'font-weight:700;fill:' + (b ? 'var(--ink-2)' : 'var(--c)') }, HEAD[b][0]));
    svg.appendChild(s('text', { class: 'sm', x: bx + 10, y: Y0 + 33 }, HEAD[b][1]));
  });
  svg.appendChild(s('line', { x1: 192, x2: 346, y1: Y0 + 89, y2: Y0 + 89, style: 'stroke:var(--line);stroke-dasharray:3 3' }));
  var rows = ROWS.map(function (r) {
    var bx = BX[r[1]], y = Y0 + 52 + r[2] * 17;
    return { m: svg.appendChild(s('circle', { cx: bx + 14, cy: y - 4, r: 4.5, style: 'stroke-width:1.5' })),
      n: svg.appendChild(s('text', { x: bx + 24, y: y, style: 'font-size:12px' }, r[0])),
      d: svg.appendChild(s('text', { class: 'sm end', x: bx + 162, y: y })) };
  });

  // the step cards come from the HTML list; only the current one is shown
  var intro = h('li', null, h('b', null, 'ก่อนเกิดเหตุ: ยุโรปแบ่งเป็นสองค่าย'), h('span', null, 'ไตรพันธมิตร (1882) กับไตรภาคี (1907) และมีความตึงเครียดสะสมจาก MAIN กด “ทีละขั้น” เพื่อผลักโดมิโนตัวแรก'));
  ol.insertBefore(intro, ol.firstChild);
  ol.setAttribute('style', 'list-style:none;margin:.45rem .2rem .15rem;padding:0');
  [].forEach.call(ol.children, function (li, i) {
    li.setAttribute('style', 'display:none;padding:.55rem .75rem;border:1px solid var(--line);border-left:4px solid ' + (i ? BC[bloc[i - 1]] : 'var(--line)') + ';border-radius:10px;background:var(--paper);font-size:.86rem;line-height:1.6');
    [].forEach.call(li.children, function (c, j) { c.style.display = 'block'; if (!j) c.style.fontSize = '.95rem'; });
  });

  function paint() {
    dom.forEach(function (d, i) {
      var f = i < k, c = bloc[i];
      d.r.style.fill = f ? BC[c] : 'var(--panel)';
      d.r.style.stroke = f ? BC[c] : (i === 7 ? 'var(--c)' : 'var(--ink-3)');
      d.t.style.fill = d.pip.style.fill = f ? ON[c] : 'var(--ink-2)';
      d.ln.style.stroke = f ? ON[c] : 'var(--ink-3)';
      d.lab.setAttribute('class', i === k - 1 ? 'acc-t mid' : 'sm mid');
      d.to = !f ? 0 : (i >= 6 ? 90 : (i + 1 < k ? 60 : 32));   // lean on a standing domino, or lie on a fallen one
    });
    ROWS.forEach(function (r, i) {
      var q = rows[i], war = r[3] && k >= r[3], mob = i === 5 && k === 3, left = !r[3] && k >= 5;   // Italy declared neutrality 2-3 Aug 1914
      q.m.style.fill = war ? BC[r[1] ? 'a' : 'c'] : 'none';
      q.m.style.stroke = war ? BC[r[1] ? 'a' : 'c'] : 'var(--ink-3)';
      q.m.style.strokeDasharray = mob || left ? '2 2' : 'none';
      q.n.style.fill = war || mob ? 'var(--ink)' : 'var(--ink-3)';
      q.n.style.fontWeight = war ? 700 : 500;
      q.n.style.textDecoration = left && k >= 8 ? 'line-through' : 'none';
      q.d.textContent = war ? r[4] : (mob ? 'ระดมพล 30 ก.ค.' : (left ? (k >= 8 ? 'เปลี่ยนข้าง' : 'เป็นกลาง') : ''));
      q.m.style.display = q.n.style.display = q.d.style.display = (i === 8 && k < 8) ? 'none' : '';
    });
    [].forEach.call(ol.children, function (li, i) { li.style.display = i === k ? '' : 'none'; });
    api.status(k ? 'ขั้นที่ ' + k + ' จาก 8: ' + items[k - 1].firstChild.textContent : 'ยังไม่มีประเทศใดเข้าสงคราม กด “ทีละขั้น” หรือ “เล่น” เพื่อผลักโดมิโนตัวแรก');
    if (api.reduced) dom.forEach(function (d, i) { d.a = d.to; turn(i); });
    loop.start();
  }
  function turn(i) { dom[i].g.setAttribute('transform', 'rotate(' + dom[i].a.toFixed(1) + ' ' + (X[i] + 10) + ' 50)'); }
  function go(n) { k = Math.max(0, Math.min(N, n)); paint(); }
  function play(p) { playing = p; pb.textContent = p ? 'หยุด' : 'เล่น'; if (p) loop.start(); }
  var loop = api.loop(function (dt) {
    var moving = false;
    for (var i = 0; i < N; i++) {
      var d = dom[i], diff = d.to - d.a, step = 260 * dt;
      if (diff) { d.a = Math.abs(diff) <= step ? d.to : d.a + (diff > 0 ? step : -step); turn(i); moving = true; }
    }
    if (playing) { wait -= dt; if (wait <= 0) { if (k < N) { go(k + 1); wait = 1.9; } else play(false); } }
    else if (!moving) loop.stop();
  });
  var pb = api.button('เล่น', function () { pre.clear(); if (!playing && k >= N) go(0); wait = 0.4; play(!playing); }, { primary: true });
  var pre = api.presets([{ label: 'ชนวน: ซาราเยโว', k: 1 }, { label: 'เยอรมนีรบรัสเซีย 1 ส.ค.', k: 4 }, { label: 'เบลเยียมดึงอังกฤษเข้าสงคราม', k: 7 }, { label: 'อิตาลีเปลี่ยนข้าง 1915', k: 8 }],
    function (p) { play(false); go(p.k); });
  svg.style.maxWidth = '600px'; ol.style.maxWidth = '600px'; ol.style.marginInline = 'auto';
  api.stage(svg).appendChild(ol);
  api.add(pre);
  api.controls([api.row([api.button('เริ่มใหม่', function () { play(false); pre.clear(); go(0); }), api.button('ทีละขั้น', function () { play(false); pre.clear(); go(k + 1); }), pb])]);
  go(0);
  if (!api.reduced) { wait = 1.2; play(true); }
});
