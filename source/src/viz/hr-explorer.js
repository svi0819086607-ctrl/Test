/* H-R explorer (sc-starprop). T, L: Wikipedia infoboxes (Sep 2026); Vega Yoon+2010; Altair Erspamer & North 2003;
   Alpha Cen A T 5790 (article text); Betelgeuse T Levesque & Massey 2020, L Joyce+2020. Supergiants shown as approximate.
   L is bolometric. R = sqrt(L)/(T/5772)^2 */
M6SIM.register('hr-explorer', function (root, api) {
  var W = 360, H = 336, X0 = 46, X1 = 350, Y0 = 40, Y1 = 294, TS = 5772, A = Math.log10(45000), B = Math.log10(2500), s = api.s, lg = Math.log10;
  function X(T) { return X0 + (A - lg(T)) / (A - B) * (X1 - X0); }
  function Y(l) { return Y0 + (6 - Math.max(-4, Math.min(6, l))) / 10 * (Y1 - Y0); }
  function lr(R, T) { return 2 * lg(R) + 4 * lg(T / TS); }
  var GRP = { ms: 'ลำดับหลัก', late: 'ลำดับหลัก (ช่วงปลาย)', past: 'เพิ่งพ้นลำดับหลัก', gi: 'ดาวยักษ์', sg: 'ดาวยักษ์ใหญ่', rsg: 'ดาวยักษ์ใหญ่แดง', wd: 'ดาวแคระขาว' };
  var ST = ('ดวงอาทิตย์|Sun|G2|ms|5772|1;แอลฟาเซนทอรี A|Alpha Centauri A|G2|ms|5790|1.51|ตำแหน่งแทบซ้อนกับดวงอาทิตย์;ซิริอุส A|Sirius A|A1|ms|9845|24.7;' +
    'เวกา|Vega|A0|ms|9602|40.1;อัลแทร์|Altair|A7|ms|7550|10.6;โปรซิออน A|Procyon A|F5|late|6582|7.05;เอปไซลอนอีริดานี|Epsilon Eridani|K2|ms|5085|0.326;' +
    "ดาวบาร์นาร์ด|Barnard's Star|M4|ms|3195|0.0034;พร็อกซิมาเซนทอรี|Proxima Centauri|M5.5|ms|2992|0.00157|ดาวฤกษ์ที่ใกล้ดวงอาทิตย์ที่สุด;" +
    'สไปกา A|Spica A|B1|past|25300|20500;พอลลักซ์|Pollux|K0|gi|4810|38.4;อาร์คตุรุส|Arcturus|K1.5|gi|4286|170;อัลเดบาแรน|Aldebaran|K5|gi|3900|439;' +
    'อัลนิแทก Aa|Alnitak Aa|O9.5|sg|29500|250000|O9.5 เป็นชนิด O ที่เย็นที่สุด จึงอยู่ตรงรอยต่อกับชนิด B (ขอบเขตอุณหภูมิเป็นค่าประมาณ);ไรเจล|Rigel|B8|sg|12100|120000;' +
    'บีเทลจุส|Betelgeuse|M1–M2|rsg|3600|87100|ค่าไม่แน่นอน แต่ละแหล่งต่างกันได้มาก · แทบซ้อนกับแอนทาเรส แตะซ้ำเพื่อสลับ;แอนทาเรส|Antares|M1.5|rsg|3660|75900|ค่าไม่แน่นอน แต่ละแหล่งต่างกันได้มาก · แทบซ้อนกับบีเทลจุส แตะซ้ำเพื่อสลับ;' +
    'ซิริอุส B|Sirius B|DA2|wd|25000|0.0245;40 อีริดานี B|40 Eridani B|DA4|wd|17200|0.0135;โปรซิออน B|Procyon B|DQZ|wd|7740|0.00049').split(';').map(function (r) {
    r = r.split('|'); var T = +r[4], L = +r[5];
    return { th: r[0], en: r[1], sp: r[2], g: r[3], ap: /sg/.test(r[3]), T: T, L: L, note: r[6] || '', R: Math.sqrt(L) / Math.pow(T / TS, 2), x: X(T), y: Y(lg(L)) };
  });
  var WORD = { O: 'น้ำเงิน', B: 'น้ำเงินแกมขาว', A: 'ขาว', F: 'ขาวแกมเหลือง', G: 'เหลือง', K: 'ส้ม', M: 'แดง' };
  function band(T) { return T >= 30000 ? 'O' : T >= 10000 ? 'B' : T >= 7500 ? 'A' : T >= 6000 ? 'F' : T >= 5200 ? 'G' : T >= 3700 ? 'K' : 'M'; }
  var CA = [[40000, 91, 140, 255], [20000, 143, 179, 255], [9000, 227, 236, 255], [6800, 255, 243, 207], [5600, 255, 223, 110], [4400, 255, 173, 85], [3200, 255, 106, 74]];
  function colour(T) {
    T = Math.max(3200, Math.min(40000, T));
    for (var i = 0; T < CA[i + 1][0]; i++);
    var a = CA[i], b = CA[i + 1], k = (lg(a[0]) - lg(T)) / (lg(a[0]) - lg(b[0]));
    return 'rgb(' + [1, 2, 3].map(function (j) { return Math.round(a[j] + (b[j] - a[j]) * k); }).join(',') + ')';
  }
  var svg = api.svg(W, H, 'แผนภาพ H-R ของดาวจริง 20 ดวง ร้อนอยู่ซ้าย สว่างอยู่บน');
  svg.style.maxWidth = '600px';
  function el(g, tag, at, txt) { var e = s(tag, at, txt); g.appendChild(e); return e; }
  var gReg = el(svg, 'g'), gRad = el(svg, 'g', { style: 'display:none' }), gAx = el(svg, 'g'), gC = el(svg, 'g', { style: 'display:none' }), gD = el(svg, 'g', { style: 'display:none' }), gSt = el(svg, 'g'), gTop = el(svg, 'g');
  function rot(g, cls, x, y, a, t) { el(g, 'text', { class: cls, x: x, y: y, transform: 'rotate(' + a.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, t); }
  function pts(a) { return a.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '); }

  el(gAx, 'path', { class: 'ink', d: 'M' + X0 + ' ' + Y0 + 'V' + Y1 + 'H' + X1 });
  [[6, '10⁶'], [4, '10⁴'], [2, '10²'], [0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴']].forEach(function (t) {
    el(gAx, 'path', { class: 'ink', d: 'M' + (X0 - 4) + ' ' + Y(t[0]) + 'h4' });
    el(gAx, 'text', { class: 'sm end', x: X0 - 6, y: Y(t[0]) + 4 }, t[1]);
  });
  [30000, 20000, 10000, 6000, 3000].forEach(function (T) {
    el(gAx, 'path', { class: 'ink', d: 'M' + X(T) + ' ' + Y1 + 'v4' });
    el(gAx, 'text', { class: 'sm mid', x: X(T), y: Y1 + 16 }, api.fmt(T, 0));
  });
  el(gAx, 'text', { class: 'sm', x: X0, y: H - 6 }, 'ร้อน');
  el(gAx, 'text', { class: 'sm mid', x: 198, y: H - 6 }, 'อุณหภูมิผิว (K)');
  el(gAx, 'text', { class: 'sm end', x: X1, y: H - 6 }, 'เย็น');
  rot(gAx, 'sm mid', 12, 167, -90, 'กำลังส่องสว่าง (เท่าของดวงอาทิตย์)');
  var E = [45000, 30000, 10000, 7500, 6000, 5200, 3700, 2500], kBox;
  'OBAFGKM'.split('').forEach(function (c, i) {
    var a = X(E[i]), b = X(E[i + 1]);
    if (c === 'K') kBox = el(gAx, 'rect', { class: 'fill-acc', x: a, y: Y0 - 20, width: b - a, height: 17, rx: 3, style: 'display:none' });
    el(gAx, 'text', { class: 'acc-t mid', x: (a + b) / 2, y: Y0 - 7 }, c);
    if (i) el(gAx, 'line', { class: 'dim', x1: a, y1: Y0 - 20, x2: a, y2: Y0 - 2 });
  });

  // MS band: Mamajek dwarf table (Teff, log L) +-0.4 dex; white dwarfs: R 0.006-0.022
  var MS = [[44900, 5.82], [37100, 5.18], [29000, 4.43], [26000, 4.13], [20600, 3.43], [17000, 2.99], [14500, 2.57], [12300, 2.19], [9700, 1.58], [8100, 1.09], [7400, 0.92], [6280, 0.39], [5770, 0.01], [5270, -0.34], [4440, -0.76], [3990, -1.06], [3660, -1.39], [3270, -2.03], [2930, -2.79], [2680, -3.19], [2500, -3.38]];
  el(gReg, 'polygon', { class: 'fill-acc', points: pts(MS.map(function (p) { return [p[0], p[1] + 0.4]; }).concat(MS.slice().reverse().map(function (p) { return [p[0], p[1] - 0.4]; }))) });
  var wT = [45000, 20000, 9000, 5500];
  el(gReg, 'polygon', { class: 'fill-acc', points: pts(wT.map(function (T) { return [T, lr(0.022, T)]; }).concat(wT.slice().reverse().map(function (T) { return [T, lr(0.006, T)]; }))) });
  el(gReg, 'rect', { class: 'fill-acc', x: X(40000), y: Y(5.95), width: X(3300) - X(40000), height: Y(4.5) - Y(5.95), rx: 12 });
  var ax = X(5400), ay = Y(0.9), bx = X(3250), by = Y(3.2), cx = (ax + bx) / 2, cy = (ay + by) / 2;
  el(gReg, 'ellipse', { class: 'fill-acc', cx: cx, cy: cy, rx: Math.hypot(bx - ax, by - ay) / 2 + 6, ry: 13, transform: 'rotate(' + (Math.atan2(by - ay, bx - ax) * 180 / Math.PI).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')' });
  rot(gReg, 'acc-t halo mid', X(16000), Y(2.85) + 18, 31, 'ลำดับหลัก');
  el(gReg, 'text', { class: 'halo end', x: cx - 22, y: cy - 4 }, 'ดาวยักษ์');
  el(gReg, 'text', { class: 'halo mid', x: X(6200), y: Y(5.22) + 4 }, 'ดาวยักษ์ใหญ่');
  el(gReg, 'text', { class: 'halo', x: X0 + 6, y: Y(-3.3) }, 'ดาวแคระขาว');

  var ang = Math.atan2(Y(lr(1, 5000)) - Y(lr(1, 10000)), X(5000) - X(10000)) * 180 / Math.PI;
  [[100, 6600], [1, 42000], [0.01, 44000]].forEach(function (r) {
    var Ta = Math.min(45000, TS * Math.pow(10, (6 - 2 * lg(r[0])) / 4)), Tb = Math.max(2500, TS * Math.pow(10, (-4 - 2 * lg(r[0])) / 4));
    el(gRad, 'line', { class: 'dim', x1: X(Ta), y1: Y(lr(r[0], Ta)), x2: X(Tb), y2: Y(lr(r[0], Tb)), style: 'stroke-width:1.4' });
    rot(gRad, 'sm halo', X(r[1]), Y(lr(r[0], r[1])) - 5, ang, 'R = ' + r[0] + ' เท่า');
  });

  var yC = Y(lg(Math.pow(2.512, 2.8))), xD = X(2.898e-3 / 725e-9);
  el(gC, 'line', { class: 'stroke-bad', x1: X0, x2: X1, y1: yC, y2: yC, 'stroke-dasharray': '6 4' });
  el(gC, 'text', { class: 'sm halo', x: X0 + 6, y: yC + 14 }, 'ดาว C: ราว 13 เท่า (M = +2)');
  el(gD, 'line', { class: 'stroke-bad', x1: xD, x2: xD, y1: Y0, y2: Y1, 'stroke-dasharray': '6 4' });
  el(gD, 'text', { class: 'sm halo end', x: xD - 4, y: Y(-2.3) }, 'ดาว D ≈ 4,000 K');

  ST.forEach(function (st) { el(gSt, 'circle', { cx: st.x.toFixed(1), cy: st.y.toFixed(1), r: 4.6, fill: colour(st.T), style: 'stroke:var(--ink-2);stroke-width:1' }); });
  var ring = el(gTop, 'circle', { class: 'acc', r: 9 });
  var sunLab = el(gTop, 'text', { class: 'sm halo end', x: ST[0].x - 7, y: ST[0].y + 14 }, 'ดวงอาทิตย์');
  var lab = el(gTop, 'text', { class: 'halo' }), obs = [].slice.call(svg.querySelectorAll('text.halo'), 0, -1).concat([].slice.call(gSt.childNodes));
  function place(st) {
    var S = svg.getBoundingClientRect(), k = S.width / W, best, bestA = 1e9, r = st.x < 250 ? 1 : -1;
    function hit(a, o) { var b = o.getBoundingClientRect(), w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return b.width && w > 0 && h > 0 ? w * h : 0; }
    function put(c) { lab.setAttribute('x', st.x + 12 * c[0]); lab.setAttribute('y', st.y + c[1]); lab.setAttribute('class', 'halo' + (c[0] > 0 ? '' : c[0] < 0 ? ' end' : ' mid')); }
    [[r, -8], [r, 18], [-r, -8], [-r, 18], [0, -12], [0, 24]].some(function (c) {
      put(c);
      var a = lab.getBoundingClientRect(), ov = (a.left < S.left + X0 * k || a.right > S.right || a.top < S.top + (Y0 - 2) * k || a.bottom > S.top + Y1 * k) ? 1e5 : 0;
      obs.forEach(function (o) { ov += hit(a, o) * (gReg.contains(o) ? 1 : 4); });
      if (ov < bestA) { bestA = ov; best = c; }
      return !ov;
    });
    put(best);
    var a = lab.getBoundingClientRect();
    obs.forEach(function (o) { if (gReg.contains(o)) o.style.opacity = hit(a, o) ? 0.15 : ''; });
  }
  function sig(v, n) { return Number(v.toPrecision(n)); }
  function fL(v) { return v >= 100 ? api.fmt(v, 0) : String(sig(v, 3)); }
  function fI(v) { v = sig(v, 2); return v >= 100 ? api.fmt(v, 0) : String(v); }
  function fR(r) { return r >= 100 ? api.fmt(Math.round(r / 10) * 10, 0) : r >= 10 ? String(Math.round(r)) : r >= 1 ? r.toFixed(2) : String(sig(r, 2)); }
  function say(st) {
    if (st.en === 'Sun') return 'ดวงอาทิตย์คือจุดอ้างอิง: ผิว 5,772 K กำลังส่องสว่าง 1 เท่า รัศมี 1 เท่า อยู่กลางแถบลำดับหลัก';
    var t = st.T / TS, hot = t > 1.02, up = st.L >= 1.05;
    return st.th + ' ' + (hot ? 'ร้อนกว่าดวงอาทิตย์ (อยู่ทางซ้าย)' : t < 0.98 ? 'เย็นกว่าดวงอาทิตย์ (อยู่ทางขวา)' : 'ร้อนพอๆ กับดวงอาทิตย์') +
      (hot === up ? ' และ' : ' แต่') + (up ? 'ส่องสว่างมากกว่า' + (st.ap ? 'ราว ' + fI(st.L) : ' ' + fL(st.L)) + ' เท่า (อยู่สูงกว่า)' : 'ส่องสว่างน้อยกว่าราว ' + fI(1 / st.L) + ' เท่า (อยู่ต่ำกว่า)') +
      (st.R >= 10 ? ' จึงต้องใหญ่มาก' : st.R < 0.1 ? ' จึงต้องเล็กมาก' : '') + ' รัศมีราว ' + fR(st.R) + ' เท่าของดวงอาทิตย์' + (st.R < 0.02 ? ' (ราวขนาดโลก)' : '') + (st.note ? ' · ' + st.note : '');
  }
  var cur = 0;
  function show(i, quiet) {
    var st = ST[cur = i];
    ring.setAttribute('cx', st.x); ring.setAttribute('cy', st.y);
    sunLab.style.display = i < 2 ? 'none' : '';
    lab.textContent = st.th; place(st);
    ro.set('n', st.th + ' (' + st.en + ')');
    ro.set('k', st.sp.charAt(0) === 'D' ? 'ดาวแคระขาว ' + st.sp + ' · สี' + WORD[band(st.T)] : st.sp + ' · ' + GRP[st.g] + ' · สี' + WORD[st.sp.charAt(0)]);
    var ap = st.ap ? 'ราว ' : '';
    ro.set('T', ap + api.fmt(st.T, 0) + ' K'); ro.set('L', ap + (st.ap ? fI(st.L) : fL(st.L)) + ' เท่า'); ro.set('R', ap + fR(st.R) + ' เท่า');
    sel.value = String(i);
    if (!quiet) api.status(say(st));
  }
  function manual(i) { gC.style.display = gD.style.display = kBox.style.display = 'none'; pre.clear(); show(i); }
  svg.addEventListener('click', function (e) {
    var r = svg.getBoundingClientRect(), k = W / r.width, px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k, c = [];
    ST.forEach(function (st, i) { var d = Math.hypot(st.x - px, st.y - py); if (d < 16) c.push([d, i]); });
    if (!c.length) return;
    c.sort(function (a, b) { return a[0] - b[0]; });
    c = c.map(function (a) { return a[1]; });
    var at = c.indexOf(cur);
    manual(at >= 0 ? c[(at + 1) % c.length] : c[0]);
  });
  var sel = api.h('select', { id: 'hr-explorer-star', style: 'min-height:42px;width:100%;font:inherit;font-size:.9rem;padding:.3rem .5rem;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink)' });
  [['ลำดับหลัก', 'ms late past'], ['ดาวยักษ์', 'gi'], ['ดาวยักษ์ใหญ่', 'sg rsg'], ['ดาวแคระขาว', 'wd']].forEach(function (g) {
    var og = api.h('optgroup', { label: g[0] });
    ST.forEach(function (st, i) { if (g[1].split(' ').indexOf(st.g) >= 0) og.appendChild(api.h('option', { value: String(i) }, st.th + ' (' + st.en + ')')); });
    sel.appendChild(og);
  });
  sel.addEventListener('change', function () { manual(+sel.value); });
  var tReg = api.toggle({ label: 'แสดงเขตของดาว', value: true, onChange: function (v) { gReg.style.display = v ? '' : 'none'; } });
  var tRad = api.toggle({ label: 'เส้นรัศมีเท่ากัน (0.01, 1, 100 เท่า)', value: false, onChange: function (v) { gRad.style.display = v ? '' : 'none'; } });
  var TXT = [
    'ดาว C มี M = +2 น้อยกว่าดวงอาทิตย์ (+4.8) อยู่ 2.8 จึงส่องสว่างราว 13 เท่า (เส้นประสีแดง) อยู่สูงกว่าดวงอาทิตย์แม้จะดูจาง เพราะแกนตั้งไม่ขึ้นกับระยะ',
    'ดาว D: T = 2.898 × 10⁻³ ÷ (725 × 10⁻⁹) ≈ 4,000 K อยู่ในช่วงชนิด K (3,700–5,200 K) สีส้ม ใกล้อัลเดบาแรน (3,900 K)',
    'บีเทลจุสและแอนทาเรส (ดาวยักษ์ใหญ่แดง) ใหญ่ที่สุดในชุดนี้ รัศมีราว 700 เท่าของดวงอาทิตย์ (ค่าประมาณ แต่ละแหล่งต่างกันได้มาก) อยู่ขวาบนเหนือเส้น R = 100 เท่า: เย็นแต่ส่องสว่างมาก จึงต้องใหญ่มาก',
    'อัลนิแทก Aa (O9.5) ร้อนที่สุดในชุดนี้ ราว 29,500 K อยู่ซ้ายสุด ส่วนซิริอุส B ร้อนพอๆ กับสไปกา (ราว 25,000 K) แต่ส่องสว่างน้อยกว่าราว 8 แสนเท่า เพราะเล็กกว่ามาก'
  ];
  var pre = api.presets([{ label: 'ดาว C: M = +2' }, { label: 'ดาว D: λmax 725 nm' }, { label: 'หาดาวที่ใหญ่ที่สุด' }, { label: 'หาดาวที่ร้อนที่สุด' }], function (p, i) {
    gC.style.display = i === 0 ? '' : 'none';
    gD.style.display = kBox.style.display = i === 1 ? '' : 'none';
    if (i === 1) show(12, true);
    if (i === 2) { tRad.set(true); show(15, true); }
    if (i === 3) show(13, true);
    api.status(TXT[i]);
  });
  api.stage(svg);
  api.add(pre);
  api.controls([api.h('div', { class: 'sim-field' }, api.h('label', { for: 'hr-explorer-star' }, api.h('span', { class: 'sim-lab' }, 'เลือกดาว (หรือแตะจุดบนแผนภาพ)')), sel), tReg.el, tRad.el]);
  var ro = api.readouts([{ id: 'n', label: 'ดาว' }, { id: 'k', label: 'ชนิดสเปกตรัม · กลุ่ม · สี' }, { id: 'T', label: 'อุณหภูมิผิว' }, { id: 'L', label: 'กำลังส่องสว่าง (เท่าของดวงอาทิตย์)' }, { id: 'R', label: 'รัศมีที่คำนวณได้ (เท่าของดวงอาทิตย์)' }]);
  api.note('รัศมีคำนวณจาก L = 4πR²σT⁴ หรือ R/R☉ = √(L/L☉) ÷ (T/5,772 K)² · R = 0.01 เท่าราวขนาดโลก · กำลังส่องสว่างนับรวมทุกความยาวคลื่น (รวมอินฟราเรดและ UV) · ข้อมูลดาว: Wikipedia และงานวิจัยที่ตีพิมพ์ ดาวคู่แยกเป็นรายดวง (A, B) ค่าของดาวยักษ์ใหญ่เป็นค่าประมาณ · สีจุดโดยประมาณตามชนิดสเปกตรัม');
  show(0);
});
