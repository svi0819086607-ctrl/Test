/* Tense timeline (gr-tenses): point = simple, wave = continuous, arc into the reference point R = perfect.
   Sentences are hand-written and checked (no generator). Markup: [aux] {verb form} <R time> ^label^ */
M6SIM.register('tense-timeline', function (root, api) {
  var S = api.s, H = api.h;
  function CL(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  var NM = ['Past simple', 'Past continuous', 'Past perfect', 'Past perfect continuous', 'Present simple', 'Present continuous', 'Present perfect', 'Present perfect continuous', 'Future simple', 'Future continuous', 'Future perfect', 'Future perfect continuous', 'be going to'];
  var FM = ['{V2}', '[was/were] + {V‑ing}', '[had] + {V3}', '[had been] + {V‑ing}', '{V1, V‑s/es}', '[am/is/are] + {V‑ing}', '[have/has] + {V3}', '[have/has been] + {V‑ing}', '[will] + {V1}', '[will be] + {V‑ing}', '[will have] + {V3}', '[will have been] + {V‑ing}', '[be going to] + {V1}'];
  var US = ['จบแล้วในอดีต ระบุเวลาได้', 'กำลังทำ ณ จุดหนึ่งในอดีต หรือถูกขัดจังหวะ', 'เกิดก่อนอีกเหตุการณ์ในอดีต', 'ทำต่อเนื่องจนถึงจุดหนึ่งในอดีต', 'ความจริง นิสัย ตารางเวลา', 'กำลังทำตอนนี้ เรื่องชั่วคราว นัดหมาย', 'อดีตที่ผลยังอยู่ ประสบการณ์ เรื่องที่ยังไม่จบ', 'ทำต่อเนื่องถึงตอนนี้ เน้นระยะเวลา', 'ตัดสินใจตอนพูด คาดเดา สัญญา', 'กำลังทำ ณ จุดหนึ่งในอนาคต', 'เสร็จก่อนจุดหนึ่งในอนาคต', 'ทำต่อเนื่องจนถึงจุดหนึ่งในอนาคต'];
  var AS = ['จุดเดียว = มองทั้งเหตุการณ์', 'เส้นคลื่นคร่อมจุดอ้างอิง = กำลังทำอยู่ ณ จุดนั้น', 'ลูกศรโค้งจากเหตุการณ์ที่เกิดก่อนมาถึงจุดอ้างอิง', 'เส้นคลื่นทำต่อเนื่องมาจนถึงจุดอ้างอิง'];
  var TS = ['โดยจุดอ้างอิงอยู่ในอดีต', 'โดยจุดอ้างอิงคือตอนนี้', 'โดยจุดอ้างอิงอยู่ในอนาคต'];
  /* shape [kind,x1,x2,n]: P point E=x1 R=x2, D dots, W wave, A arc E->R, V wave into R, F now->E */
  var SH = [['P', 115, 115], ['W', 80, 150], ['A', 50, 120], ['V', 35, 120], ['D'], ['W', 145, 215], ['A', 105, 180], ['V', 95, 180], ['P', 265, 265], ['W', 230, 300], ['A', 230, 305], ['V', 215, 305]];
  var VB = [
    { v: 'study', f: 'study – studied – studied · studying', s: [
      ['Mali {studied} in the library <last Sunday>.', 'วันอาทิตย์ที่แล้วมะลิอ่านหนังสือที่ห้องสมุด'],
      ['Mali [was] {studying} <when the lights went out>.', 'มะลิกำลังอ่านหนังสืออยู่ตอนที่ไฟดับ'],
      ['Mali [had] {studied} the chapter <before the test started>.', 'มะลิอ่านบทนั้นไว้แล้วก่อนการสอบจะเริ่ม'],
      ['Mali [had been] {studying} ^for two hours^ <when her friend called>.', 'มะลิอ่านหนังสือมาสองชั่วโมงแล้วตอนที่เพื่อนโทรมา'],
      ['Mali {studies} English ^every evening^.', 'มะลิเรียนภาษาอังกฤษทุกเย็น (กิจวัตร)'],
      ['Mali [is] {studying} for her exam <at the moment>.', 'ตอนนี้มะลิกำลังอ่านหนังสือสอบอยู่'],
      ['Mali [has] {studied} English ^since she was ten^.', 'มะลิเรียนภาษาอังกฤษมาตั้งแต่อายุสิบขวบ (ตอนนี้ยังเรียนอยู่)'],
      ['Mali [has been] {studying} ^for three hours^.', 'มะลิอ่านหนังสือมาสามชั่วโมงแล้ว (ตอนนี้ยังอ่านอยู่)'],
      ['Mali [will] probably {study} abroad <next year>.', 'ปีหน้ามะลิน่าจะไปเรียนต่อต่างประเทศ (คาดเดา)'],
      ['Mali [will be] {studying} <at this time tomorrow>.', 'พรุ่งนี้เวลานี้ มะลิจะกำลังอ่านหนังสืออยู่'],
      ['Mali [will have] {studied} all the chapters <by the time the exam starts>.', 'พอถึงเวลาสอบ มะลิจะอ่านครบทุกบทแล้ว'],
      ['<By March>, Mali [will have been] {studying} at this school ^for six years^.', 'พอถึงเดือนมีนาคม มะลิจะเรียนที่โรงเรียนนี้มาครบหกปี', ['V', 30, 305]]] },
    { v: 'play', f: 'play – played – played · playing', s: [
      ['We {played} football <yesterday>.', 'เมื่อวานพวกเราเตะฟุตบอล'],
      ['We [were] {playing} football <at 5 p.m. yesterday>.', 'เมื่อวานตอนห้าโมงเย็น พวกเรากำลังเตะฟุตบอลกันอยู่'],
      ['We [had] {played} two matches <before it started to rain>.', 'พวกเราแข่งไปแล้วสองนัดก่อนที่ฝนจะเริ่มตก', ['A', 40, 120, 2]],
      ['We [had been] {playing} ^for an hour^ <when it started to rain>.', 'พวกเราเล่นมาได้ชั่วโมงหนึ่งแล้วตอนที่ฝนเริ่มตก'],
      ['We {play} football ^every Saturday^.', 'พวกเราเตะฟุตบอลทุกวันเสาร์ (กิจวัตร)'],
      ['We [are] {playing} football <now>.', 'ตอนนี้พวกเรากำลังเตะฟุตบอลกันอยู่'],
      ['We [have] {played} against that team ^twice^.', 'พวกเราเคยแข่งกับทีมนั้นมาแล้วสองครั้ง (ประสบการณ์)', ['A', 75, 180, 2]],
      ['We [have been] {playing} ^for an hour^.', 'พวกเราเล่นมาได้ชั่วโมงหนึ่งแล้ว (ตอนนี้ยังเล่นอยู่)'],
      ['We [will] {play} better <next time>.', 'คราวหน้าพวกเราจะเล่นให้ดีกว่านี้ (สัญญา)'],
      ['We [will be] {playing} a match <at 4 p.m. on Saturday>.', 'บ่ายสี่โมงวันเสาร์ พวกเราจะกำลังแข่งกันอยู่'],
      ['We [will have] {played} ten matches <by the end of the season>.', 'พอจบฤดูกาล พวกเราจะแข่งไปแล้วสิบนัด'],
      ['<By six o’clock>, we [will have been] {playing} ^for three hours^.', 'พอถึงหกโมง พวกเราจะเล่นมาครบสามชั่วโมง']] },
    { v: 'write', f: 'write – wrote – written · writing', s: [
      ['I {wrote} my essay <last week>.', 'สัปดาห์ที่แล้วฉันเขียนเรียงความ'],
      ['I [was] {writing} my essay <at 8 p.m. yesterday>.', 'เมื่อวานตอนสองทุ่ม ฉันกำลังเขียนเรียงความอยู่'],
      ['I [had] {written} my essay <before the class started>.', 'ฉันเขียนเรียงความเสร็จแล้วก่อนคาบเรียนจะเริ่ม'],
      ['I [had been] {writing} ^for three hours^ <when my computer crashed>.', 'ฉันเขียนมาสามชั่วโมงแล้วตอนที่คอมพิวเตอร์ค้าง'],
      ['I {write} in my diary ^every night^.', 'ฉันเขียนไดอารีทุกคืน (กิจวัตร)'],
      ['I [am] {writing} an email <now>.', 'ตอนนี้ฉันกำลังเขียนอีเมลอยู่'],
      ['I [have] ^already^ {written} my essay.', 'ฉันเขียนเรียงความเสร็จแล้ว (ผลยังอยู่ถึงตอนนี้)'],
      ['I [have been] {writing} my essay ^for two hours^.', 'ฉันเขียนเรียงความมาสองชั่วโมงแล้ว (ตอนนี้ยังเขียนอยู่)'],
      ['I [will] {write} my essay <tomorrow>.', 'พรุ่งนี้ฉันจะเขียนเรียงความ'],
      ['I [will be] {writing} my essay <at 8 p.m. tonight>.', 'คืนนี้ตอนสองทุ่ม ฉันจะกำลังเขียนเรียงความอยู่'],
      ['I [will have] {written} my essay <by Friday>.', 'ภายในวันศุกร์ ฉันจะเขียนเรียงความเสร็จแล้ว'],
      ['<By 10 p.m.>, I [will have been] {writing} ^for three hours^.', 'พอถึงสี่ทุ่ม ฉันจะเขียนมาครบสามชั่วโมง']] }
  ];
  var PS = ['When we arrived', 'หนังเริ่มไปก่อนที่เราจะไปถึง'];
  var PR = [
    { l: 'lost / ’ve lost', st: 'lost เป็นจุดในอดีตที่บอกเวลาได้ ส่วน ’ve lost ลากผลมาถึงตอนนี้ จึงใช้กับ yesterday ไม่ได้',
      a: [0, 'I {lost} my key <yesterday>.', 'ฉันทำกุญแจหายเมื่อวาน'], b: [6, 'I[’ve] {lost} my key.', 'ฉันทำกุญแจหาย (ตอนนี้ยังหาไม่เจอ)', ['A', 115, 180]] },
    { l: 'was cooking / had cooked', st: 'was cooking คร่อมจุดที่แม่มาถึง (ทำอยู่) ส่วน had cooked อยู่ก่อนจุดนั้น (เสร็จแล้ว)',
      a: [1, '<When Mum came home>, I [was] {cooking} dinner.', 'ตอนแม่กลับถึงบ้าน ฉันกำลังทำอาหารเย็นอยู่', ['W', 85, 155]], b: [2, '<When Mum came home>, I [had] already {cooked} dinner.', 'ตอนแม่กลับถึงบ้าน ฉันทำอาหารเย็นเสร็จแล้ว'] },
    { l: 'had started / started', st: 'had started = หนังเริ่มก่อนเราไปถึง ส่วน started = ไปถึงก่อนแล้วหนังจึงเริ่ม',
      a: [2, '<' + PS[0] + '>, the film [had] {started}.', PS[1]], b: [0, '<' + PS[0] + '>, the film {started}.', 'เราไปถึงแล้วหนังจึงเริ่ม', ['P', 150, 120]] },
    { l: '’ll / ’s going to', st: 'will ตัดสินใจตอนพูด ส่วน be going to คาดจากหลักฐานตรงหน้า (หรือแผนที่ตั้งใจไว้แล้ว)',
      a: [8, 'It’s hot. I[’ll] {open} the window.', 'ร้อนจัง เดี๋ยวฉันเปิดหน้าต่างเอง (ตัดสินใจตอนพูด)', ['P', 205, 180]], b: [12, 'Look at those clouds! It[’s going to] {rain}.', 'ดูเมฆพวกนั้นสิ ฝนกำลังจะตก (คาดจากหลักฐานตรงหน้า)', ['F', 180, 262]] },
    { l: 'had started / will have started', st: 'โครงเดียวกัน ต่างกันที่กริยาช่วยตัวแรก: had ชี้จุดอ้างอิงในอดีต will ชี้ไปอนาคต',
      a: [2, '<' + PS[0] + '>, the film [had] {started}.', PS[1]], b: [10, '<By the time we arrive>, the film [will have] {started}.', 'พอเราไปถึง หนังจะเริ่มไปแล้ว'] }
  ];
  var st = { t: 1, a: 2, v: 0, pair: -1 }, parts = [], prog = 1, dur = 1.4, low = 0;

  function parse(str) {
    var out = [], r = '', d = '', re = /\[([^\]]+)\]|\{([^}]+)\}|<([^>]+)>|\^([^^]+)\^/g, m, last = 0;
    while ((m = re.exec(str))) {
      if (m.index > last) out.push(str.slice(last, m.index));
      if (m[1]) out.push(H('b', { style: 'color:var(--c)' }, m[1]));
      else if (m[2]) out.push(H('mark', null, m[2]));
      else { if (m[3]) r = m[3]; else d = m[4]; out.push(H('span', { style: 'text-decoration:underline dotted;text-underline-offset:3px' }, m[3] || m[4])); }
      last = re.lastIndex;
    }
    if (last < str.length) out.push(str.slice(last));
    return { n: out, r: r, d: d };
  }
  function wave(a, b, y) {
    var n = Math.max(2, Math.round((b - a) / 9)), s = (b - a) / n, d = 'M' + a + ' ' + y;
    for (var i = 0; i < n; i++) d += 'Q' + (a + s * i + s / 2).toFixed(1) + ' ' + (y + (i % 2 ? 5 : -5)) + ' ' + (a + s * (i + 1)).toFixed(1) + ' ' + y;
    return d;
  }
  function hgt(a, b) { return Math.min(38, (b - a) * 0.5); }
  function arc(a, b, y) { return 'M' + a + ' ' + y + 'Q' + (a + b) / 2 + ' ' + (y - 2 * hgt(a, b)) + ' ' + b + ' ' + y; }
  function head(a, b, y) {
    var g = Math.atan2(2 * hgt(a, b), (b - a) / 2);
    function p(s) { return (b - 9 * Math.cos(g + s)).toFixed(1) + ' ' + (y - 9 * Math.sin(g + s)).toFixed(1); }
    return 'M' + p(0.45) + 'L' + b + ' ' + y + 'L' + p(-0.45);
  }
  function tx(x, y, t) {
    var w = t.length * 6.8, an = 'middle', el;
    if (x - w / 2 < 3) { x = 3; an = 'start'; } else if (x + w / 2 > 357) { x = 357; an = 'end'; }
    el = S('text', { x: x, y: y, class: 'sm halo', 'text-anchor': an }, t);
    el.style.fontSize = '13px';
    return el;
  }

  var svg = api.svg(360, 128, 'เส้นเวลาอดีต ตอนนี้ อนาคต แสดงตำแหน่งเหตุการณ์เทียบกับจุดอ้างอิงของ tense ที่เลือก');
  var box = H('div', { style: 'padding:.35rem .6rem .1rem;line-height:1.65;min-width:0' });
  svg.style.maxWidth = '560px';
  api.stage(H('div', null, svg, box));

  function lane(L, y, sp, col) {
    var g = S('g'), sh = sp[3] || SH[sp[0]], k = sh[0], x1 = sh[1], x2 = sh[2], n = sh[3] || 1, lb = parse(sp[1]), yy = y - 7, i;
    var R = k === 'W' ? (x1 + x2) / 2 : (k === 'D' || k === 'F') ? 180 : x2;
    svg.appendChild(g);
    function put(el, a, b, kind, r) { g.appendChild(el); parts.push([el, a, b, kind, r || 0, L]); return el; }
    function fade(el, a, b) { el.style.opacity = 0; return put(el, a, b, 'f'); }
    function line(d, a, b, w) {
      var el = S('path', { d: d, fill: 'none', 'stroke-width': w || 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      el.style.stroke = col;
      if (a == null) { g.appendChild(el); return el; }
      el.setAttribute('pathLength', 100); el.setAttribute('stroke-dasharray', 100); el.style.strokeDashoffset = 100;
      return put(el, a, b, 'd');
    }
    function dot(x, a, b, r, hollow) {
      var el = S('circle', { cx: x, cy: y, r: 0 });
      if (hollow) { el.style.fill = 'var(--panel)'; el.style.stroke = col; el.style.strokeWidth = 2.2; } else el.style.fill = col;
      return put(el, a, b, 'r', r);
    }
    g.appendChild(S('line', { class: 'ink', x1: 8, y1: y, x2: 350, y2: y }));
    g.appendChild(S('path', { class: 'ink', d: 'M342 ' + (y - 5) + 'L350 ' + y + 'L342 ' + (y + 5) }));
    g.appendChild(S('line', { class: 'ink', x1: 180, y1: y - 58, x2: 180, y2: y + 6, 'stroke-width': 2.4 }));
    if (st.pair >= 0) { var ll = S('text', { x: 12, y: y - 40, 'font-weight': 700 }, L ? 'B' : 'A'); ll.style.fill = col; g.appendChild(ll); }
    if (R !== 180) fade(S('line', { class: 'dim', x1: R, y1: y - 58, x2: R, y2: y }), 0, 0.2);
    if (lb.r) fade(tx(R, y - 64, lb.r), 0, 0.2);
    if (k === 'P') dot(x1, 0.2, 0.5, 6.5);
    else if (k === 'D') for (i = 0; i < 9; i++) dot(30 + i * 37.5, 0.1 + i * 0.07, 0.22 + i * 0.07, 4.5);
    else if (k === 'W' || k === 'V') {
      line(wave(x1, x2, yy), 0.2, 0.85, 3);
      if (k === 'V') { fade(line('M' + (x2 - 8) + ' ' + (yy - 5) + 'L' + x2 + ' ' + yy + 'L' + (x2 - 8) + ' ' + (yy + 5)), 0.8, 0.9); dot(x2, 0.85, 1, 5); }
    } else if (k === 'A') {
      for (i = 0; i < n; i++) { var e = x1 + i * 40; dot(e, 0.12, 0.28, 5, true); line(arc(e, x2, y), 0.3, 0.85); fade(line(head(e, x2, y)), 0.8, 0.9); }
      dot(x2, 0.85, 1, 5.5);
    } else if (k === 'F') { dot(x1, 0.12, 0.28, 5, true); line(arc(x1, x2, y), 0.3, 0.8); fade(line(head(x1, x2, y)), 0.75, 0.85); dot(x2, 0.8, 0.95, 6.5); }
    if (lb.d) {
      var dl = k === 'A' ? tx(x1 + (n - 1) * 20, y + 37, lb.d) : tx(k === 'D' ? 105 : (x1 + x2) / 2, y - 21, lb.d);
      dl.style.fill = col; fade(dl, 0.85, 1);
      if (k === 'A') low = y + 42;
    }
  }

  function paint(p) {
    var pr = st.pair >= 0 ? [CL(p * 1.8), CL(p * 1.8 - 0.8)] : [p];
    for (var i = 0; i < parts.length; i++) {
      var o = parts[i], q = CL((pr[o[5]] - o[1]) / (o[2] - o[1]));
      if (o[3] === 'f') o[0].style.opacity = q;
      else if (o[3] === 'd') o[0].style.strokeDashoffset = 100 - 100 * q;
      else o[0].setAttribute('r', (o[4] * q).toFixed(2));
    }
  }
  var anim = api.loop(function (dt) { prog = Math.min(1, prog + dt / dur); paint(prog); if (prog >= 1) anim.stop(); });
  function play() { prog = 0; paint(0); anim.start(); }

  function render() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    parts = []; box.textContent = ''; low = 0;
    var pr = st.pair >= 0 ? PR[st.pair] : null, k = st.t * 4 + st.a;
    var L = pr ? [pr.a, pr.b] : [[k].concat(VB[st.v].s[k])], ys = pr ? [100, 196] : [100];
    L.forEach(function (sp, i) {
      var col = i ? 'var(--ok)' : 'var(--c)';
      lane(i, ys[i], sp, col);
      box.appendChild(H('div', { style: 'font-size:.86rem;color:var(--ink-2)' }, pr ? H('b', { style: 'color:' + col }, i ? 'B  ' : 'A  ') : null, H('b', { style: 'color:var(--ink)' }, NM[sp[0]]), '   ', parse(FM[sp[0]]).n));
      box.appendChild(H('p', { lang: 'en', style: 'margin:0;font-size:1.02rem;font-weight:500;color:var(--ink)' }, parse(sp[1]).n));
      box.appendChild(H('p', { style: 'margin:0 0 .3rem;font-size:.9rem;color:var(--ink-2)' }, sp[2]));
    });
    if (!pr) box.appendChild(H('p', { style: 'margin:0 0 .2rem;font-size:.8rem;color:var(--ink-3)' }, 'ใช้เมื่อ: ' + US[k] + ' · ', H('span', { lang: 'en' }, VB[st.v].f)));
    var yb = ys[ys.length - 1] + 20;
    [['อดีต', 8, 'start'], ['ตอนนี้', 180, 'middle'], ['อนาคต', 352, 'end']].forEach(function (z) { svg.appendChild(S('text', { x: z[1], y: yb, 'text-anchor': z[2] }, z[0])); });
    svg.setAttribute('viewBox', '0 0 360 ' + Math.max(yb + 8, low));
    dur = pr ? 2.6 : 1.4;
    api.status(pr ? pr.st : NM[k] + ': ' + (k === 4 ? 'จุดซ้ำ ๆ = ทำเป็นประจำ' : AS[st.a]) + ' ' + TS[st.t]);
    if (api.reduced) { anim.stop(); prog = 1; paint(1); } else play();
  }

  function single() {
    if (st.pair >= 0) { st.pair = -1; pe.clear(); cT.set(st.t, true); cA.set(st.a, true); cV.set(st.v, true); }
    render();
  }
  var pe = api.presets(PR.map(function (p) { return { label: p.l }; }), function (p, i) {
    st.pair = i; cT.set(-1, true); cA.set(-1, true); cV.set(-1, true); render();
  }, 'ตัวอย่างเทียบคู่');
  var cT = api.choices({ label: 'เวลาของจุดอ้างอิง', value: st.t, items: [{ value: 0, label: 'อดีต' }, { value: 1, label: 'ปัจจุบัน' }, { value: 2, label: 'อนาคต' }], onChange: function (v) { st.t = v; single(); } });
  var cA = api.choices({ label: 'มุมมอง (aspect)', value: st.a, items: ['simple', 'continuous', 'perfect', 'perfect continuous'].map(function (x, i) { return { value: i, label: x }; }), onChange: function (v) { st.a = v; single(); } });
  var cV = api.choices({ label: 'กริยา', value: st.v, items: VB.map(function (x, i) { return { value: i, label: x.v }; }), onChange: function (v) { st.v = v; single(); } });
  api.add(pe);
  api.controls([cT.el, cA.el, cV.el, api.row([api.button('เล่นภาพอีกครั้ง', play, { primary: true })])]);
  api.note('จุดทึบ = เหตุการณ์ หรือจุดอ้างอิงที่ลูกศรโค้งชี้เข้า · วงกลมโปร่ง = เรื่องที่เกิดหรือเริ่มก่อน · เส้นประ = จุดอ้างอิง (ใน present คือเส้น “ตอนนี้”) · ขีดเส้นประใต้คำ = คำบอกเวลา');
  render();
});
