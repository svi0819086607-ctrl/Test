/* Tsunami (sc-hazard): v = sqrt(g d), g = 10 as in the topic; eta = A(x) f(t - tau(x)), tau = travel time, A ~ d^-1/4 (Green).
   Energy ratio of two magnitudes = 10^(1.5 dM). */
M6SIM.register('tsunami-speed', function (root, api) {
  var G = 10, REF = 4000, DIST = 720, TP = 3, TRAIN = 2.5 * TP;
  var DEP = [10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000];
  var KN = [[0, 5000], [0.34, 4000], [0.5, 200], [0.86, 10]], UC = 0.86, US = 0.905; // depth log-linear between knots
  var st = { i: DEP.indexOf(4000), m1: 5, m2: 7, t: 0 };
  var s = api.s, cv, W = 0, H = 0, y0, Dp, tau, amp, fy, ysA, xc, cyc, snap, rock, pal, wFill, wLine, fresh = true;

  function depth(u) {
    for (var k = 0; k < 3; k++) { var a = KN[k], b = KN[k + 1]; if (u <= b[0]) return a[1] * Math.pow(b[1] / a[1], (u - a[0]) / (b[0] - a[0])); }
    return u < US ? 10 * (US - u) / (US - UC) : 0;
  }
  function uOf(d) {
    for (var k = 0; k < 3; k++) { var a = KN[k], b = KN[k + 1]; if (d >= b[1]) return a[0] + (b[0] - a[0]) * Math.log(d / a[1]) / Math.log(b[1] / a[1]); }
    return UC;
  }
  function f(x) { // leading trough (sea draws back), then crests; 2nd crest largest
    if (x <= 0 || x >= TRAIN) return 0; // troughs drawn at 35 % so the thin (exaggerated) shelf does not dry out
    var q = x / TRAIN, w = -Math.sin(2 * Math.PI * x / TP);
    return (w > 0 ? w : 0.35 * w) * Math.pow(Math.sin(Math.PI * q), 0.6) * (0.75 + 0.5 * q);
  }

  /* ---------- cross-section (canvas, not to scale) ---------- */
  var cvo = { label: 'ภาพตัดขวางจากมหาสมุทรลึกถึงชายฝั่ง คลื่นสึนามิเคลื่อนเข้าฝั่ง ช้าลง สั้นลง และสูงขึ้น', onResize: function () { build(); paint(); } };
  Object.defineProperty(cvo, 'aspect', { get: function () { return cv && cv.el.clientWidth > 520 ? 0.42 : 0.6; } });
  cv = api.canvas(cvo);
  function mark() { var d = DEP[st.i]; mx = Math.round(uOf(d) * W); lab = 'ลึก ' + api.fmt(d) + ' ม. → ' + vtxt(d); cv.ctx.font = fnt(12, 600); tw = cv.ctx.measureText(lab).width + 12; }
  function colours() {
    FN = {};
    pal = api.palette();
    var dk = parseInt((pal.panel || '#fff').slice(1, 3), 16) < 128;
    wFill = dk ? 'rgba(92,176,255,.22)' : 'rgba(24,104,183,.16)'; wLine = dk ? '#5CB0FF' : '#1868B7'; // sea (semantic blue)
  }
  function build() {
    W = Math.round(cv.size.w); H = Math.round(cv.size.h);
    if (W < 50) return;
    y0 = Math.round(H * 0.36); Dp = H * 0.5;
    var n = W + 1, k = 0.45 * W / Math.sqrt(G * REF), acc = 0, a0 = H * 0.034; // water 4,000 m deep: 0.45 width per second
    tau = new Float32Array(n); amp = new Float32Array(n); fy = new Float32Array(n); ysA = new Float32Array(n);
    xc = Math.round(UC * W);
    for (var x = 0; x < n; x++) {
      var u = x / W, d = depth(u);
      fy[x] = u < US ? y0 + Dp * Math.pow(d / 5000, 0.35) : y0 - (u - US) / (1 - US) * H * 0.1; // depth axis squeezed
      if (x <= xc) { amp[x] = a0 * Math.pow(REF / d, 0.25); if (x) acc += 1 / (k * Math.sqrt(G * depth((x - 0.5) / W))); tau[x] = acc; }
    }
    cyc = tau[xc] + TRAIN + 1.5;
    snap = tau[Math.round(0.76 * W)] + 0.75 * TP; // still frame: first crest on the shelf, the rest catching up
    if (fresh) { st.t = snap; fresh = false; }
    colours(); drawRock(); mark();
  }
  var FN = {}, lab = '', mx = 0, tw = 0; // fonts and marker label cached: no per-frame string work
  function fnt(px, wt) { var k = px * 1000 + wt; return FN[k] || (FN[k] = api.font(px, wt)); }
  function txt(c, t, x, y, al, col, px, wt) { c.font = fnt(px, wt || 600); c.textAlign = al; c.fillStyle = col; c.fillText(t, x, y); }
  function drawRock() {
    var dpr = cv.size.dpr || 1, x, c;
    rock = rock || document.createElement('canvas');
    rock.width = Math.round(W * dpr); rock.height = Math.round(H * dpr);
    c = rock.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.beginPath(); c.moveTo(0, H);
    for (x = 0; x <= W; x++) c.lineTo(x, fy[x]);
    c.lineTo(W, H); c.closePath(); c.fillStyle = pal.line; c.fill();
    c.beginPath(); for (x = 0; x <= W; x++) c.lineTo(x, fy[x]);
    c.strokeStyle = pal.ink3; c.lineWidth = 1.2; c.stroke();
    c.setLineDash([4, 4]); c.beginPath(); c.moveTo(0, y0); c.lineTo(US * W, y0); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
    txt(c, 'ระดับน้ำปกติ', 4, y0 - 5, 'left', pal.ink3, 10, 400);
    txt(c, 'มหาสมุทรลึก', 6, y0 + Dp * 0.62, 'left', pal.ink2, 12);
    txt(c, 'ไหล่ทวีป', 0.64 * W, y0 + Dp * 0.62, 'center', pal.ink2, 12);
    txt(c, 'ฝั่ง', 0.955 * W, fy[Math.round(0.955 * W)] + 16, 'center', pal.ink2, 12);
    txt(c, 'ภาพไม่ตามมาตราส่วน ขยายความสูงคลื่นให้เห็นชัด', 6, H - 7, 'left', pal.ink2, 10, 400);
  }
  function paint() {
    if (!W || !tau) return;
    var c = cv.ctx, t = st.t, x, ys, on = false, ye = y0 - amp[xc] * f(t - tau[xc]);
    c.clearRect(0, 0, W, H);
    c.beginPath();
    for (x = 0; x <= W; x++) { // past the 10 m point the coast level floods or drains the beach
      ys = ysA[x] = x <= xc ? y0 - amp[x] * f(t - tau[x]) : ye;
      if (ys < fy[x]) c.rect(x, ys, 1.05, H - ys);
    }
    c.fillStyle = wFill; c.fill();
    c.beginPath();
    for (x = 0; x <= W; x++) { ys = ysA[x]; if (ys < fy[x]) { if (on) c.lineTo(x, ys); else c.moveTo(x, ys); on = true; } else on = false; }
    c.strokeStyle = wLine; c.lineWidth = 2; c.stroke();
    c.drawImage(rock, 0, 0, W, H);
    c.strokeStyle = pal.accent; c.lineWidth = 2; c.beginPath(); c.moveTo(mx, 24); c.lineTo(mx, fy[mx]); c.stroke();
    var bx = Math.max(2, Math.min(W - tw - 2, mx - tw / 2));
    c.fillStyle = pal.panel; c.lineWidth = 1.5; c.beginPath(); c.rect(bx, 4, tw, 20); c.fill(); c.stroke();
    txt(c, lab, bx + tw / 2, 18, 'center', pal.ink, 12);
    if (ye > y0 + 2) txt(c, 'น้ำทะเลลดผิดปกติ', W - 4, y0 + 34, 'right', pal.bad, 11);
    else if (ye < y0 - 3) txt(c, 'คลื่นซัดขึ้นฝั่ง', W - 4, y0 + 34, 'right', pal.bad, 11);
  }
  var loop = api.loop(function (dt) { st.t += Math.max(0, dt); if (st.t > cyc) st.t = 0; paint(); });
  function redo() { if (W) { colours(); drawRock(); mark(); paint(); } }
  api.onTheme(redo);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redo); // canvas text again once web fonts arrive

  /* ---------- energy: waffle chart, 1 cell = energy of the smaller earthquake ---------- */
  var GX = 156, GY = 24, CS = 5, NC = 40, NR = 25;
  var es = api.svg(360, 152, 'ตารางเทียบพลังงานของแผ่นดินไหว 2 ขนาด');
  function T(x, y, t, stl, cls) { return es.appendChild(s('text', { x: x, y: y, 'class': cls || null, style: stl || null }, t)); }
  T(4, 15, 'เทียบพลังงาน', 'font-size:12px;font-weight:700');
  var eTitle = T(98, 15, '', 'font-size:12px', 'sm');
  es.appendChild(s('rect', { x: GX, y: GY, width: NC * CS, height: NR * CS, style: 'fill:var(--line-2)' }));
  var fRows = es.appendChild(s('rect', { x: GX, y: GY, width: NC * CS, height: 0, style: 'fill:var(--c)' }));
  var fPart = es.appendChild(s('rect', { x: GX, y: GY, width: 0, height: CS, style: 'fill:var(--c)' }));
  es.appendChild(s('rect', { x: GX, y: GY, width: CS, height: CS, style: 'fill:var(--ink)' }));
  var gl = '', i;
  for (i = 0; i <= NC; i++) gl += 'M' + (GX + i * CS) + ' ' + GY + 'v' + NR * CS;
  for (i = 0; i <= NR; i++) gl += 'M' + GX + ' ' + (GY + i * CS) + 'h' + NC * CS;
  es.appendChild(s('path', { d: gl, style: 'stroke:var(--panel);stroke-width:.8;fill:none' }));
  var eHead = T(4, 42, '', 'font-size:14px;font-weight:700'), eRef = T(4, 60, '', 'font-size:12px', 'sm');
  T(4, 82, 'พลังงานมากกว่า', 'font-size:12px', 'sm');
  var eBig = T(4, 106, '', 'font-size:22px;font-weight:700', 'acc-t'), eAmp = T(4, 127, '', 'font-size:12px'), eFoot = T(4, 146, '', null, 'sm');

  function sig3(x) { if (x < 10) return x.toFixed(1); var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10) - 2); return api.fmt(Math.round(x / p) * p); }
  function energy() {
    var dm = Math.round((st.m2 - st.m1) * 10) / 10, R = Math.pow(10, 1.5 * dm), A = Math.pow(10, dm), n = Math.min(1000, Math.round(R)), full = Math.floor(n / NC);
    fRows.setAttribute('height', full * CS);
    fPart.setAttribute('y', GY + full * CS); fPart.setAttribute('width', (n - full * NC) * CS);
    eTitle.textContent = '1 ช่อง = พลังงานของขนาด ' + st.m1.toFixed(1);
    eHead.textContent = 'ขนาด ' + st.m2.toFixed(1); eRef.textContent = 'เทียบกับขนาด ' + st.m1.toFixed(1);
    eBig.textContent = '×' + sig3(R); eAmp.textContent = 'แอมพลิจูด ×' + sig3(A);
    eFoot.textContent = R > 1000.5 ? 'ล้นตาราง: ต้องใช้ราว ' + sig3(R / 1000) + ' ตาราง' : 'ทั้งตาราง = 1,000 ช่อง';
    es.setAttribute('aria-label', 'แผ่นดินไหวขนาด ' + st.m2.toFixed(1) + ' ปล่อยพลังงานเป็น ' + sig3(R) + ' เท่าของขนาด ' + st.m1.toFixed(1));
    if (!dm) return 'สองครั้งขนาดเท่ากัน (' + st.m1.toFixed(1) + ') จึงปล่อยพลังงานเท่ากัน';
    return (st.n2 || 'ขนาด ' + st.m2.toFixed(1)) + ' ปล่อยพลังงานมากกว่า' + (st.n1 || 'ขนาด ' + st.m1.toFixed(1)) + ' ราว ' + sig3(R) + ' เท่า (10 ยกกำลัง 1.5 × ' + dm.toFixed(1) + ') ส่วนแอมพลิจูดบนไซสโมแกรมมากกว่า ' + sig3(A) + ' เท่า';
  }

  /* ---------- numbers ---------- */
  function vtxt(d) { var x = Math.sqrt(G * d); return (x < 100 ? x.toFixed(1) : api.fmt(x)) + ' m/s'; }
  function hm(h) { var m = Math.round(h * 60), hh = Math.floor(m / 60); return m < 60 ? m + ' นาที' : hh + ' ชม.' + (m % 60 ? ' ' + (m % 60) + ' นาที' : ''); }
  function tsu() {
    var d = DEP[st.i], kmh = Math.sqrt(G * d) * 3.6, g = Math.pow(REF / d, 0.25), l = Math.sqrt(d / REF), gs = g < 1 ? g.toFixed(2) : g.toFixed(1);
    ro.set('v', vtxt(d) + ' = ' + api.fmt(kmh) + ' km/h');
    ro.set('t', hm(DIST / kmh));
    ro.set('h', 'สูง ×' + gs + ' · ยาว ×' + l.toFixed(2));
    return 'ที่ลึก ' + api.fmt(d) + ' ม. คลื่นเร็ว ' + vtxt(d) + ' หรือ ' + api.fmt(kmh) + ' km/h' +
      (kmh >= 600 ? ' เร็วพอ ๆ กับเครื่องบินไอพ่น ข้าม 720 กม. ใช้ราว ' + hm(DIST / kmh)
        : (kmh >= 90 && kmh <= 150 ? ' พอ ๆ กับรถยนต์บนมอเตอร์เวย์' : kmh < 60 ? ' ช้าลงมากแต่ยังเร็วกว่าคนทั่วไปวิ่ง ต้องขึ้นที่สูงก่อนคลื่นมาถึง' : ' ยิ่งตื้นยิ่งช้า') +
          ' คลื่นสั้นลงเหลือ ×' + l.toFixed(2) + ' และสูงขึ้นราว ×' + gs + ' ของตอนอยู่ที่ลึก 4,000 ม.');
  }
  function setDepth(i) { st.i = i; sD.set(i, true); if (W) mark(); paint(); api.status(tsu()); }
  function setMag(a, b, n1, n2) { st.m1 = a; st.m2 = b; st.n1 = n1; st.n2 = n2; s1.set(a, true); s2.set(b, true); api.status(energy()); }

  /* ---------- layout ---------- */
  var stage = api.stage(cv.el);
  var play = api.button('หยุดคลื่น', function () {
    if (loop.on) loop.stop(); else loop.start();
    play.textContent = loop.on ? 'หยุดคลื่น' : 'เล่นคลื่น'; play.setAttribute('aria-pressed', String(loop.on));
  });
  stage.appendChild(api.row([play]));
  es.style.maxWidth = '440px';
  stage.appendChild(es);
  var pT = api.presets([{ label: '4,000 ม. (โจทย์ 720 กม.)', d: 4000 }, { label: '1,000 ม.', d: 1000 }, { label: 'ไหล่ทวีป 100 ม.', d: 100 }, { label: 'ใกล้ฝั่ง 10 ม.', d: 10 }],
    function (p) { setDepth(DEP.indexOf(p.d)); }, 'ตัวอย่าง');
  var pE = api.presets([{ label: '+1 (6 → 7)', a: 6, b: 7 }, { label: '+2 (5 → 7)', a: 5, b: 7 }, { label: 'แม่ลาว → เมียนมา', a: 6.1, b: 7.7, n1: 'แม่ลาว 2557', n2: 'เมียนมา 2568' },
    { label: 'เมียนมา → สุมาตรา', a: 7.7, b: 9.1, n1: 'เมียนมา 2568', n2: 'สุมาตรา 2547' }],
    function (p) { setMag(p.a, p.b, p.n1 && p.n1 + ' (Mw ' + p.a + ')', p.n2 && p.n2 + ' (Mw ' + p.b + ')'); }, 'เทียบขนาด');
  api.add(pT); api.add(pE);
  var sD = api.slider({ label: 'ความลึกของน้ำ d', min: 0, max: DEP.length - 1, step: 1, value: st.i, format: function (i) { return api.fmt(DEP[i]) + ' ม.'; }, onInput: function (i) { pT.clear(); setDepth(i); } });
  function mf(x) { return x.toFixed(1); }
  var s1 = api.slider({ label: 'ขนาดแผ่นดินไหว ครั้งที่เล็กกว่า', min: 4, max: 9.5, step: 0.1, value: st.m1, format: mf, onInput: function (x) { pE.clear(); setMag(x, Math.max(x, st.m2)); } });
  var s2 = api.slider({ label: 'ขนาดแผ่นดินไหว ครั้งที่ใหญ่กว่า', min: 4, max: 9.5, step: 0.1, value: st.m2, format: mf, onInput: function (x) { pE.clear(); setMag(Math.min(x, st.m1), x); } });
  api.controls([sD.el, s1.el, s2.el]);
  var ro = api.readouts([{ id: 'v', label: 'ความเร็ว v = √(g·d)' }, { id: 't', label: 'เวลาข้าม 720 กม. ถ้าลึกเท่านี้ตลอดทาง' }, { id: 'h', label: 'ความสูง/ความยาวคลื่น เทียบที่ลึก 4,000 ม.' }]);
  energy();
  api.status(tsu());
  if (api.reduced) { play.textContent = 'เล่นคลื่น'; play.setAttribute('aria-pressed', 'false'); } else { play.setAttribute('aria-pressed', 'true'); loop.start(); }
  pT.querySelector('.sim-chip').setAttribute('aria-pressed', 'true');
  pE.querySelectorAll('.sim-chip')[1].setAttribute('aria-pressed', 'true');
});
