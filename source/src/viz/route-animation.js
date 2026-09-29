/* East-West routes (wd-exchange), built by work/world2/mkroute2.py: Natural Earth 1:110m land, projection of the topic's
   static map widened west; schematic routes; voyage dates from Britannica. Cards: route-animation.html [data-route]. */
M6SIM.register('route-animation', function (root, api) {
  var s = api.s, h = api.h, MH = 175, TB = MH + 13, RT = {"malu":{"p":"352 98 348 105 338 110 326 109 318 105 315 98"},"sea":{"p":"329 58 328 62 327 68 325 77 320 84 315 93 314 97 313 97 311 95 309 92 305 89 300 87 291 88 278 90 273 89 270 86 268 82 268 79 262 77 239 74 229 75 218 77 215 77 212 71 207 63 203 55 200 50 197 45 193 43 187 39 178 35 175 30 175 27 170 22 166 19 164 17","n":{"0":"ออกจากกวางโจว","8":"ผ่านมะละกา","17":"ผ่านกาลิกัต (อินเดีย)","22":"เข้าทะเลแดง","28":"ถึงอเล็กซานเดรีย","35":"ถึงเวนิส"}},"silk":{"p":"322 37 314 34 299 27 289 24 277 25 268 28 254 28 245 31 228 35 220 31 212 27 198 27 191 25","n":{"0":"ออกจากฉางอาน","5":"ผ่านเอเชียกลาง","8":"ผ่านเปอร์เซีย","10":"ผ่านอานาโตเลีย","12":"ถึงคอนสแตนติโนเปิล"}},"colu":{"p":"133 32 128 38 122 46 116 49 116 49 95 48 70 49 46 50 33 52 26 54 22 56 21 58 20 61 22 63 24 64","n":{"0":"ออกเรือจากสเปน","3":"แวะหมู่เกาะคานารี","5":"ข้ามมหาสมุทรแอตแลนติก","10":"ขึ้นฝั่งที่หมู่เกาะบาฮามาส","12":"ถึงคิวบา","14":"ถึงเกาะฮิสปันโยลา"},"d":{"0":[1492,8,3],"3":[1492,8,12],"4":[1492,9,6],"10":[1492,10,12],"12":[1492,10,28],"14":[1492,12,6]}},"gama":{"p":"129 29 124 39 117 53 112 65 106 72 106 72 110 88 105 110 101 128 108 144 124 156 147 162 164 160 173 158 174 161 180 161 189 160 196 153 202 143 204 132 211 126 210 117 209 107 210 105 210 105 223 97 242 87 258 81 268 79","n":{"0":"ออกจากลิสบอน","4":"แวะหมู่เกาะเคปเวิร์ด","6":"ข้ามแอตแลนติกใต้","14":"อ้อมแหลมกู๊ดโฮป","15":"เลียบชายฝั่งแอฟริกา","23":"ได้ต้นหนที่มาลินดี","25":"ข้ามมหาสมุทรอินเดีย","28":"ถึงกาลิกัต (อินเดีย)"},"d":{"0":[1497,7,8],"4":[1497,7,26],"5":[1497,8,3],"13":[1497,11,7],"14":[1497,11,22],"15":[1497,11,25],"19":[1498,1,25],"20":[1498,3,2],"22":[1498,4,7],"23":[1498,4,14],"24":[1498,4,24],"28":[1498,5,20]}}}, LB = [["ฉางอาน",322,37,0,13,"middle","silk",1],["ซามาร์คันด์",254,28,8,15,"middle","silk",1],["คอนสแตนติโนเปิล",191,25,4,-9,"start","silk",1],["เวนิส",164,17,-4,-3,"end","sea",1],["กวางโจว",329,58,-5,4,"end","sea",1],["มะละกา",311,95,-4,11,"end","sea",1],["โมลุกกะ",352,98,6,-9,"end","sea",1],["กาลิกัต",268,79,4,-5,"start","sea gama",1],["ลิสบอน",129,29,-4,-2,"end","gama",1],["แหลมกู๊ดโฮป",174,161,0,13,"middle","gama",1],["อินดีสตะวันตก",22,56,-18,-12,"start","colu",1],["1492",70,49,0,15,"middle","colu",0],["1497–98",129,117,0,-5,"middle","gama",0]];
  var K = { malu: ['sea', 0, 'dim'], sea: ['sea', 0, 'dim', 'var(--ink-3)'], silk: ['silk', 0, 'ink', 'var(--ink)'],
    colu: ['exp', 1, 'acc', 'var(--c)'], gama: ['exp', 2, 'acc', 'var(--c)'] };   // family, chapter, line class, dot colour
  var M = 'ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.'.split(' '), CH = ['ก่อนยุคสำรวจ', 'โคลัมบัส 1492', 'ดา กามา 1497–98'];
  var ids = Object.keys(K), R = {}, on = { silk: 1, sea: 1, exp: 1 }, V = 0, sig, hold = 0, playing, MON = [];
  [[1492, 7, 12], [1497, 6, 17]].forEach(function (a) { for (var m = a[1]; m < a[2]; m++) MON.push([Date.UTC(a[0], m, 1) / 864e5, M[m % 12] + ' ' + (a[0] + (m / 12 | 0))]); });
  function mIdx(t) { for (var i = 0; i < MON.length - 1 && MON[i + 1][0] <= t;) i++; return i; }
  function chOf(v) { return Math.min(2, v * 3 | 0); }
  function chVis(c) { return c ? on.exp : on.silk || on.sea; }
  function shown(id, c) { return on[K[id][0]] && K[id][1] <= c; }

  var svg = api.svg(360, MH + 42, 'แผนที่เส้นทางการค้าและการเดินเรือ มีจุดเคลื่อนตามไทม์ไลน์');
  svg.appendChild(s('path', { class: 'fill-acc', d: 'M226 124l0 4-4 14-4 4-3-6 1-9 9-10zM361 157l-11 0-4 3-11 3-3-2 1-5-4-10 2 1-1-4 1-4 0 1 11-5 8-10 6 1 5-7zM322 112l3-1 8 3-12-1-5-1 2-2zM349 97l-3 2-5 0 1 3 4-2-3 3 3 6-3-1-1-4-2 6-2-6 2-6zM317 110l-5-3-12-18 4 1 10 9-1 2 5 4zM337 96l2 2-2 0-3 9-10-2-2-8 7-3 6-7 4 3-3 3zM351 84l-2 5-3-4-2 1 5-4zM277 88l-2-1 0-5 3 4zM343 66l1 2-1 5 4 1 0 3-7-5zM25 63l7 3-9 1-1-1 4 0-2-2zM14 58l8 5-5 0 1-1-3-2-5-2-5 2 4-3zM361 38l-3 0 2 1-2 4-2-4 5-4zM52 8l-1 1 5 1 1 5-2-2-2 2-6-2 3-5 3-2zM133 5l-5 1 0-4 5-2 2 1zM141-1l6 5-1 3-11 2 3-3-3-1 4-3-4-3zM-1-1l10 1 1 3 3 4 2-3-2-3 4-2 29 0 4 2 3 4-7 4-11 0-7 6 10-5 1 6 4 0 2-2 1 2-9 5-1-2 3-1-5 0-6 4 2 2-7 1 3 0-3 1-2 3-1-1 0 4-1-3 1 6-9 8 1 11-5-9-8-1 0 17 3 0-3 10 9 1-1 7 4 4 3-1 4 2 3-5 6-2 0 6 3-6 2 3 11 0-1 1 8 8 10 3 2 7 9 3 0 2 8 0 7 5 1 4-6 10-4 16-11 5-2 7-8 10-8 0 3 5-4 3-5 0-1 4-4 0 3 3-17 0 1-10 3-8 2-26-9-6-9-16 2-6-1-3 6-9-2-8-2-1-2 3-4-1-4-4-3-6-2 0zM361-1l0 23-9 7 3 3 0 4-4 1 1-4-4-3 1-2-7 1 1-4-6 4 2 3 5 0-5 4 4 6 0 6-9 10-9 3 0 2-3-3-5 4 6 11 0 3-7 6 0-3-8-6-2 8 6 6 3 8-5-3-2-6-3-3 1-6-3-10-5 1 0-4-4-8-8 2-11 11 0 10-4 4-7-15-1-9-4 1-6-9-15 0-2-3-2 1-6-2-2-4-3 0 4 10 1-2 1 3 3 0 4-4 1 4 5 3-8 9-19 8-1-7-13-20 0-3-1 3-3-4 7 15 1 6 10 11-1 1 3 2 11-2 0 2-6 12-14 16 0 7 2 4 0 9-9 7 1 8-5 3 0 4-4 6-7 5-12 0 0-5-5-8-6-19 3-8 0-6-8-14 2-7-2-3-4 1-3-4-3 0-17 3-8-6-8-12 2-5-1-7 2-5 4-7 6-4 1-4 5-6 6 1 6-3 14-1 2 1-1 5 14 7 4-5 12 4 8-1 4-10-14 0-2-5 12-5 8 2 5-1 0-2-8-4 4-4-7 2 2 2-4 1-2-2 1-1-4-1-5 7 2 3-10 2 2 4-1 0-1 3-5-7 0-3-10-7-1 3 9 7-2-1-2 5-1-4-10-8-10 3-9 11-5 1-6-1 0-11 13-2 0-4-6-5 5 0 0-2 5 0 6-6 5 0 0-4 10 3 12-3-14 0z' }));
  ids.forEach(function (id) {
    var r = R[id] = RT[id], a = r.p.split(' '), cur = -1, i;
    r.x = []; r.y = []; r.c = [0]; r.ni = [];
    for (i = 0; i < a.length / 2; i++) {
      r.x[i] = +a[2 * i]; r.y[i] = +a[2 * i + 1];
      if (i) r.c[i] = r.c[i - 1] + Math.hypot(r.x[i] - r.x[i - 1], r.y[i] - r.y[i - 1]);
      if (r.n && r.n[i]) cur = i;
      r.ni[i] = cur;
    }
    r.last = cur; r.len = r.c[i - 1];
    if (r.d) { r.di = []; r.dd = []; for (i in r.d) { r.di.push(+i); r.dd.push(Date.UTC(r.d[i][0], r.d[i][1] - 1, r.d[i][2]) / 864e5); } }
    r.line = svg.appendChild(s('path', { class: K[id][2], d: 'M' + r.p, 'stroke-dasharray': id === 'colu' ? '5 4' : null }));
  });
  var lbl = LB.map(function (a) {                     // [text, x, y, dx, dy, anchor, routes, has dot]
    return svg.appendChild(s('g', null, a[7] ? s('circle', { class: 'fill-ink', cx: a[1], cy: a[2], r: 2.2 }) : null,
      s('text', { class: a[7] ? 'sm halo' : 'acc-t halo', x: a[1] + a[3], y: a[2] + a[4], 'text-anchor': a[5] }, a[0])));
  });
  ids.forEach(function (id) {
    var r = R[id];
    if (!K[id][3]) return;
    r.dot = svg.appendChild(s('circle', { r: 4.5, style: 'fill:' + K[id][3] + ';stroke:var(--panel);stroke-width:1.5' }));
    if (r.d) r.tag = svg.appendChild(s('text', { class: 'acc-t halo', style: 'font-size:12px' }));
  });
  var seg = CH.map(function (t, i) {                   // time bar: three chapters of unequal real length
    var x0 = 12 + 112 * i + (i ? 2 : 0), w = i === 1 ? 108 : 110;
    svg.appendChild(s('text', { class: 'sm mid', x: x0 + w / 2, y: TB + 21 }, t));
    return svg.appendChild(s('rect', { x: x0, y: TB - 3, width: w, height: 6, rx: 3 }));
  });
  var knob = svg.appendChild(s('circle', { cy: TB, r: 6, style: 'fill:var(--c);stroke:var(--panel);stroke-width:2' }));
  var cards = {}, cb = h('div', { style: 'display:grid;gap:.45rem;margin:.45rem .2rem .15rem;font-size:.86rem;line-height:1.65' });
  [].forEach.call(api.box.querySelectorAll('[data-route]'), function (p) { var id = p.getAttribute('data-route'); p.style.borderLeft = '4px solid ' + K[id][3]; cards[id] = cb.appendChild(p); });

  function place(r, arc) {                             // move the dot to arc length `arc`; returns the last named stop
    var c = r.c, k = 0, f, x, y;
    while (k < c.length - 2 && c[k + 1] <= arc) k++;
    f = c[k + 1] > c[k] ? Math.max(0, Math.min(1, (arc - c[k]) / (c[k + 1] - c[k]))) : 1;
    x = r.x[k] + (r.x[k + 1] - r.x[k]) * f; y = r.y[k] + (r.y[k + 1] - r.y[k]) * f;
    r.dot.setAttribute('cx', x.toFixed(1)); r.dot.setAttribute('cy', y.toFixed(1));
    if (r.tag) { r.tag.setAttribute('x', (x > 200 ? x - 8 : x + 8).toFixed(1)); r.tag.setAttribute('y', (x < 85 ? y + 17 : y - 8).toFixed(1)); r.tag.setAttribute('text-anchor', x > 200 ? 'end' : 'start'); }   // below the dot near the West Indies label
    return r.ni[f < 1 ? k : k + 1];
  }
  function tOf(r, u) { return r.dd[0] + u * (r.dd[r.dd.length - 1] - r.dd[0]); }
  function arcT(r, t) {                                // arc length on day t, linear between dated stops
    for (var dd = r.dd, j = 1; j < dd.length - 1 && dd[j] <= t;) j++;
    var c0 = r.c[r.di[j - 1]];
    return c0 + (r.c[r.di[j]] - c0) * Math.max(0, Math.min(1, (t - dd[j - 1]) / (dd[j] - dd[j - 1] || 1)));
  }
  function draw() {
    var c = chOf(V), u = Math.max(0, Math.min(1, (V * 3 - c) / 0.997)), k1 = -1, k2 = -1, mi = 0, i, id, r, t, mv;
    for (i = 0; i < 5; i++) {
      id = ids[i]; r = R[id]; mv = shown(id, c) && r.dot && K[id][1] === c;
      r.line.style.display = shown(id, c) ? '' : 'none';
      if (!r.dot) continue;
      r.dot.style.display = mv ? '' : 'none';
      if (r.tag) r.tag.style.display = mv ? '' : 'none';
      if (!mv) continue;
      if (r.d) { t = tOf(r, u); k1 = place(r, arcT(r, t)); mi = mIdx(t); if (r.mi !== mi) r.tag.textContent = MON[r.mi = mi][1]; }
      else if (id === 'silk') k1 = place(r, u * r.len);
      else k2 = place(r, u * r.len);
    }
    knob.setAttribute('cx', (12 + 336 * V).toFixed(1));
    var g = (((c * 64 + k1 + 1) * 64 + k2 + 1) * 32 + mi) * 8 + (on.silk ? 4 : 0) + (on.sea ? 2 : 0) + (on.exp ? 1 : 0);
    if (g !== sig) { sig = g; texts(c, k1, k2, mi); }
  }
  function texts(c, k1, k2, mi) {
    LB.forEach(function (a, i) { lbl[i].style.display = a[6].split(' ').some(function (id) { return shown(id, c) && (a[7] || K[id][1] < c || k1 === R[id].last); }) ? '' : 'none'; });   // year labels wait until that voyage ends (the moving tag shows the date)
    seg.forEach(function (el, i) { el.style.fill = i === c ? 'var(--c)' : 'var(--line)'; });
    for (var id in cards) cards[id].style.display = shown(id, c) && K[id][1] === c ? '' : 'none';
    if (!chVis(c)) return api.status('ช่วงนี้ถูกซ่อนอยู่ เปิดสวิตช์เส้นทางด้านล่างเพื่อดู');
    if (!c) return api.status('ก่อนยุคสำรวจ: ' + (k1 < 0 ? '' : 'สินค้าทางบก' + R.silk.n[k1] + ' ') + (k2 < 0 ? '' : 'สินค้าทางทะเล' + R.sea.n[k2] + ' ') + 'สินค้าต้องส่งต่อผ่านคนกลางหลายทอด');
    var r = R[c === 1 ? 'colu' : 'gama'];
    api.status(MON[mi][1] + ': ' + (c === 1 ? 'โคลัมบัส' : 'ดา กามา') + r.n[k1] + (k1 === r.last ? (c === 1 ? ' (อินดีสตะวันตก ไม่ใช่เอเชีย)' : ' โดยไม่ผ่านคนกลาง') : ''));
  }
  function setV(v) { V = v; sl.set(Math.round(v * 1000), true); draw(); }
  function nextVis(c) { while (++c < 3) if (chVis(c)) return c; return -1; }
  function play(p) { playing = p; pb.textContent = p ? 'หยุด' : 'เล่น'; if (p) loop.start(); else loop.stop(); }
  var loop = api.loop(function (dt) {
    if (hold > 0) { hold -= dt; return; }
    var c = chOf(V), end = (c + 1) / 3 - 1e-4, n;
    if (!chVis(c) || V >= end) { n = nextVis(c); return n < 0 ? play(false) : setV(n / 3); }
    if (V + dt / 27 >= end) { hold = 1.5; setV(end); } else setV(V + dt / 27);   // pause 1.5 s at each destination
  });
  var pb = api.button('เล่น', function () {
    var c = chOf(V);
    if (!playing && V >= (c + 1) / 3 - 2e-4 && nextVis(c) < 0) setV(chVis(0) ? 0 : Math.max(0, nextVis(0)) / 3);
    hold = 0; play(!playing);
  }, { primary: true });
  var sl = api.slider({ label: 'ไทม์ไลน์', min: 0, max: 1000, step: 1, value: 0, hint: 'ช่วงแรกแทนเวลาหลายศตวรรษ สองช่วงหลังเดินตามวันที่จริง',
    format: function (x) { var c = chOf(x / 1000); return c ? MON[mIdx(tOf(R[c === 1 ? 'colu' : 'gama'], Math.min(1, (x / 1000 * 3 - c) / 0.997)))][1] : CH[0]; },
    onInput: function (x) { play(false); pre.clear(); V = x / 1000; draw(); } });
  function smp(cls, dash) { return s('svg', { viewBox: '0 0 24 8', width: 24, height: 8, 'aria-hidden': 'true', style: 'margin-right:5px;vertical-align:middle' }, s('line', { class: cls, x1: 1, y1: 4, x2: 23, y2: 4, 'stroke-dasharray': dash })); }
  function nw(t) { return h('span', { style: 'white-space:nowrap' }, t); }
  var T = {};
  [['silk', [smp('ink'), 'ทางบก: เส้นทางสายไหม']], ['sea', [smp('dim'), 'ทางทะเลเดิม: ลมมรสุม']], ['exp', [nw([smp('acc', '5 4'), 'โคลัมบัส 1492']), ' ', nw([smp('acc'), 'ดา กามา 1497–98'])]]].forEach(function (a) {
    T[a[0]] = api.toggle({ label: h('span', null, a[1]), value: true, onChange: function (x) { on[a[0]] = x; pre.clear(); draw(); } });
  });
  var pre = api.presets([{ label: 'เส้นทางสายไหม', f: 'silk' }, { label: 'ทางทะเล (ลมมรสุม)', f: 'sea' }, { label: 'โคลัมบัส 1492 กับ ดา กามา 1497–98', f: 'exp' }], function (p) {
    for (var f in on) { on[f] = f === p.f; T[f].set(on[f], true); }
    hold = 0;
    if (api.reduced) { play(false); setV(p.f === 'exp' ? 1 : 1 / 3 - 1e-4); } else { setV(p.f === 'exp' ? 1 / 3 : 0); play(true); }
  });
  svg.style.maxWidth = cb.style.maxWidth = '640px'; cb.style.marginInline = 'auto';
  api.stage(svg).appendChild(cb);
  api.add(pre);
  sl.el.style.flex = '1 1 12rem';
  api.controls([api.row([pb, sl.el]), h('div', { style: 'display:grid;gap:.4rem' }, T.silk.el, T.sea.el, T.exp.el)]);
  draw();
  if (!api.reduced) play(true);
});
