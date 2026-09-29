/* Word builder (lg-vocab): prefix + base word/root + suffix. Words checked in Merriam-Webster, Thai glosses after
   Cambridge English-Thai. Letters that change on joining (in- -> im/il/ir, y -> i, drop e, -le + -ly, ex + s) are explained. */
M6SIM.register('word-builder', function (root, api) {
  var h = api.h, s = api.s, J = '\u2060', CP = 'var(--c-math)', CB = 'var(--c)', CS = 'var(--c-science)', CD = 'var(--ink-3)';
  var PRE = { '': 'ไม่มี', un: 'ไม่, ตรงข้าม', 'in': 'ไม่', dis: 'ไม่, ตรงข้าม', re: 'อีกครั้ง, กลับ', ex: 'ออก', trans: 'ข้าม', mal: 'ไม่ดี, ผิดปกติ' };
  var BASE = { happy: 'มีความสุข|adj', agree: 'เห็นด้วย|v', possible: 'เป็นไปได้|adj', legal: 'ถูกกฎหมาย|adj', regular: 'สม่ำเสมอ|adj', success: 'ความสำเร็จ|n', construct: 'สร้าง|v', predict: 'ทำนาย|v|pre ก่อน + dict พูด', value: 'คุณค่า|n', price: 'ราคา|n', 'function': 'หน้าที่|n' };
  var ROOT = { spect: 'ดู', port: 'ถือ, ขน', aud: 'ฟัง', vis: 'เห็น' };
  var SUF = { '': 'ไม่มี', ness: 'ทำให้เป็น noun', ment: 'ทำให้เป็น noun', ion: 'ทำให้เป็น noun', ful: 'adj: เต็มไปด้วย…', less: 'adj: ไม่มี…', able: 'adj: …ได้', ly: 'adv: อย่าง…' };
  var POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };
  /* 'prefix base suffix|pos|Thai|flags|note on picture|note in status|related'
     flags: b base word alone, i in- = into, t trap, k special. Rare dictionary words (transportable, portly, revalue ...) are left out on purpose. */
  var RAW = ['- happy -|adj|มีความสุข|b', 'un happy -|adj|ไม่มีความสุข', '- happy ness|n|ความสุข', 'un happy ness|n|ความทุกข์ใจ',
    '- happy ly|adv|อย่างมีความสุข', 'un happy ly|adv|อย่างทุกข์ใจ', '- agree -|v|เห็นด้วย, ตกลง|b', 'dis agree -|v|ไม่เห็นด้วย',
    '- agree ment|n|ข้อตกลง', 'dis agree ment|n|ความเห็นไม่ตรงกัน', '- agree able|adj|เป็นที่พึงพอใจ', 'dis agree able|adj|ไม่ถูกใจ, น่ารำคาญ',
    '- possible -|adj|เป็นไปได้|b', 'in possible -|adj|เป็นไปไม่ได้', '- possible ly|adv|บางที, อาจจะ', 'in possible ly|adv|จนแทบเป็นไปไม่ได้, อย่างเหลือเชื่อ|||เช่น impossibly difficult = ยากจนแทบเป็นไปไม่ได้',
    '- legal -|adj|ถูกกฎหมาย|b', 'in legal -|adj|ผิดกฎหมาย', '- legal ly|adv|อย่างถูกกฎหมาย', 'in legal ly|adv|อย่างผิดกฎหมาย',
    '- regular -|adj|สม่ำเสมอ, เป็นประจำ|b', 'in regular -|adj|ไม่สม่ำเสมอ, ผิดระเบียบ', '- regular ly|adv|อย่างเป็นประจำ', 'in regular ly|adv|อย่างไม่สม่ำเสมอ',
    '- success -|n|ความสำเร็จ|b', '- success ful|adj|ประสบความสำเร็จ', 'un success ful|adj|ไม่ประสบความสำเร็จ',
    '- success ion|n|การรับช่วงต่อ, การต่อเนื่อง|k|ความหมายมาจาก succeed = ตามมา|succession มาจาก succeed อีกความหมายหนึ่งคือ “ตามมา สืบต่อ” จึงไม่ได้แปลว่าความสำเร็จ|succeed (v), successor (n)',
    '- construct -|v|สร้าง|b', '- construct ion|n|การก่อสร้าง', 're construct -|v|สร้างใหม่', 're construct ion|n|การสร้างใหม่',
    '- predict -|v|ทำนาย|b', '- predict ion|n|การทำนาย', '- predict able|adj|คาดเดาได้', 'un predict able|adj|คาดเดาไม่ได้',
    '- value -|n, v|คุณค่า; ให้คุณค่า|b', '- value able|adj|มีคุณค่า', '- value less|adj|ไร้ค่า',
    'in value able|adj|มีค่ามาก (ประเมินค่ามิได้)|t|ระวัง: แปลว่ามีค่ามาก ไม่ใช่ไร้ค่า|คำที่แปลว่าไร้ค่าคือ valueless, worthless|valuable (adj), valueless (adj)',
    '- price -|n|ราคา|b', '- price less|adj|มีค่ามาก (ประเมินค่ามิได้)|t|ระวัง: -less ตรงนี้ = ตั้งราคาไม่ได้|-less ปกติแปลว่าไม่มี แต่ priceless คือมีค่าเกินกว่าจะตั้งราคาได้|price (n), invaluable (adj)',
    '- function -|n, v|หน้าที่; ทำงาน|b', 'mal function -|n, v|การทำงานผิดปกติ; ทำงานผิดปกติ',
    '- aud ible|adj|ดังพอที่จะได้ยิน', 'in aud ible|adj|ฟังไม่ได้ยิน (เบาเกินกว่าจะได้ยิน)', '- vis ible|adj|มองเห็นได้', 'in vis ible|adj|มองไม่เห็น',
    '- vis ion|n|การมองเห็น, วิสัยทัศน์', 're vis ion|n|การแก้ไขใหม่, การทบทวน', 'in spect -|v|ตรวจสอบ|i', 'in spect ion|n|การตรวจสอบ|i',
    're spect -|n, v|ความเคารพ; เคารพ', 're spect ful|adj|ที่แสดงความเคารพ', 're spect able|adj|น่านับถือ', 'ex spect -|v|คาดว่า, คาดหวัง',
    'ex port -|n, v|สินค้าส่งออก; ส่งออก', 'in port -|n, v|สินค้านำเข้า; นำเข้า|i', 'trans port -|n, v|การขนส่ง; ขนส่ง', 're port -|n, v|รายงาน', '- port able|adj|พกพาได้',
    '- port -|n|ท่าเรือ|k|port เดี่ยว ๆ = ท่าเรือ คนละคำกับราก|port ที่แปลว่าท่าเรือมาจากละติน portus คนละคำกับราก port (portare = ถือ ขน) ใน transport|airport (n), passport (n)',
    '- port ion|n|ส่วนหนึ่ง|k|portion ไม่ได้มาจาก port (ถือ ขน)|portion เป็นคำจริง แต่มาจากละติน portio (ส่วน) ไม่ได้มาจาก port ที่แปลว่าถือ ขน|'];
  var MAP = {}, LIST = [], TOTAL = 0;
  RAW.forEach(function (l) {
    var f = l.split('|'), k = f[0].split(' '), e = { p: k[0].replace('-', ''), b: k[1], s: k[2].replace('-', ''), pos: f[1], th: f[2], fl: f[3] || '', sn: f[4], ln: f[5], fam: f[6] };
    e.chip = e.s === 'ible' ? 'able' : e.s;
    MAP[e.p + ' ' + e.b + ' ' + e.chip] = e; LIST.push(e);
    if (!/[bk]/.test(e.fl)) TOTAL++;
  });
  function spell(e) {                          // raw pieces -> written pieces, with the reasons
    var p = e.p, b = e.b, x = e.s, pf = p, bf = b, notes = [], box = -1, c = b[0];
    if (p === 'in') {
      var to = /[bmp]/.test(c) ? 'im' : c === 'l' ? 'il' : c === 'r' ? 'ir' : '';
      box = to ? ['im', 'il', 'ir'].indexOf(to) : 3;
      notes.push(to ? 'n → ' + to[1] + ' เพราะตามด้วย ' + c : 'in- คงเดิม เพราะตามด้วย ' + c);
      if (to) pf = to;
    }
    if (p === 'ex' && c === 's') { bf = b.slice(1); notes.push('ex + s → ex (x มีเสียง s อยู่แล้ว)'); }
    if (x === 'ly' && /le$/.test(bf)) { bf = bf.slice(0, -2); notes.push('-le + -ly → -ly'); }
    else if (x && /[^aeiou]y$/.test(bf)) { bf = bf.slice(0, -1) + 'i'; notes.push('y → i ก่อนเติม -' + x); }
    else if (/^[aeiou]/.test(x) && /[^e]e$/.test(bf)) { bf = bf.slice(0, -1); notes.push('ตัด e ก่อนเติม -' + x); }
    return { P: [p, pf], B: [b, bf], notes: notes, box: box, word: pf + bf + x };
  }
  function diff(a, b) {                        // [same head, old letters, new letters, same tail]
    var i = 0, j = 0;
    while (i < a.length && a[i] === b[i]) i++;
    while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return [a.slice(0, i), a.slice(i, a.length - j), b.slice(i, b.length - j), a.slice(a.length - j)];
  }

  /* ---------- picture ---------- */
  var svg = api.svg(360, 154, 'ภาพการต่อ prefix ราก และ suffix เป็นคำ');
  svg.style.maxWidth = '440px';
  var hl = [0, 1].map(function () { var r = s('rect', { rx: 4, y: 9, height: 39 }); r.style.fill = 'var(--hl)'; svg.appendChild(r); return r; });
  var word = s('text', { x: 180, y: 40, 'text-anchor': 'middle', lang: 'en' }), T = {};
  var SEQ = 'pH pO pN pT pD S1 bH bO bN bT S2 sD sH sO sN sT'.split(' ');
  SEQ.forEach(function (n) { var t = T[n] = s('tspan'); t.style.fill = /D|S/.test(n) ? CD : { p: CP, b: CB, s: CS }[n[0]]; word.appendChild(t); });
  function line(y, css) { var t = s('text', { x: 180, y: y, 'text-anchor': 'middle' }); t.style.cssText = 'font-size:12.5px;' + css; svg.appendChild(t); return t; }
  svg.appendChild(word);
  var posLine = line(70, 'fill:var(--ink-2)'), noteLine = line(88, 'font-weight:600');
  var strip = s('g', null, s('text', { x: 10, y: 108, class: 'sm', style: 'font-size:12px' }, 'กฎ in-: เปลี่ยนรูปตามตัวอักษรตัวถัดไป'));
  var BOX = [['im-', 'b, m, p'], ['il-', 'l'], ['ir-', 'r'], ['in-', 'ตัวอื่น']].map(function (d, i) {
    var x = 10 + i * 86, a = { x: x, y: 114, width: 80, height: 38, rx: 8 }, r = s('rect', a), o = s('rect', a);
    var t1 = s('text', { x: x + 40, y: 131, 'text-anchor': 'middle', lang: 'en' }, d[0]), t2 = s('text', { x: x + 40, y: 146, 'text-anchor': 'middle', class: 'sm' }, d[1]);
    r.style.cssText = 'fill:var(--panel);stroke:var(--line)'; o.style.cssText = 'fill:var(--c);stroke:var(--c);stroke-width:2;fill-opacity:0;stroke-opacity:0';
    t1.style.cssText = 'font-size:15px;font-weight:700'; t2.style.fontSize = '12px';
    [r, o, t1, t2].forEach(function (n) { strip.appendChild(n); });
    return o;
  });
  svg.appendChild(strip);
  var chips = h('div');
  chips.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;padding:4px 0 6px';
  function chip(txt, mean, col, dash) {
    var a = h('b', { lang: 'en' }, txt), b = h('span', null, mean), d = h('div', null, a, b);
    d.style.cssText = 'display:flex;flex-direction:column;align-items:center;padding:2px 8px 3px;border:1px ' + (dash ? 'dashed' : 'solid') + ' var(--line);border-radius:10px;background:var(--paper);line-height:1.35;text-align:center';
    a.style.cssText = 'font-size:.95rem;color:' + col; b.style.cssText = 'font-size:.74rem;color:var(--ink-2)';
    return d;
  }

  /* ---------- state and drawing ---------- */
  var cur = { p: 'un', b: 'happy', s: 'ness' }, st, anim, phase = 0, F = 30, found = {}, moved = false;
  function analyse() {
    var e = MAP[cur.p + ' ' + cur.b + ' ' + cur.s], r = { e: e };
    if (e) {
      r.sp = spell(e); r.parts = [diff(e.p, r.sp.P[1]), diff(e.b, r.sp.B[1]), [e.s, '', '', '']];
      r.changes = e.p !== r.sp.P[1] || e.b !== r.sp.B[1]; r.max = r.changes ? 2 : 1;
    } else { r.parts = [[cur.p, '', '', ''], [cur.b, '', '', ''], [cur.s === 'able' ? 'able/-' + J + 'ible' : cur.s, '', '', '']]; r.max = 0; }
    return r;
  }
  function fill(j, m) {                        // j: 0 pieces apart .. 1 joined; m: 0 old letters .. 1 new letters
    var P = st.parts;
    SEQ.forEach(function (n) {
      var i = 'pbs'.indexOf(n[0]), r = n[1], txt, k = 1;
      if (n[0] === 'S') { txt = P[n === 'S1' ? 0 : 2].join('') ? ' + ' : ''; k = 1 - j; }
      else if (r === 'D') { txt = P[i].join('') ? '-' + J : ''; k = 1 - j; }
      else { txt = P[i]['HONT'.indexOf(r)]; k = r === 'O' ? 1 - m : r === 'N' ? m : 1; }
      var t = T[n]; t.textContent = txt; t.style.fontSize = (F * k).toFixed(2) + 'px'; t.style.fillOpacity = k < 1 ? k.toFixed(2) : '';
    });
  }
  function ext(names) {                        // x extent of some visible tspans
    var x0 = 1e9, x1 = -1e9, idx = 0;
    SEQ.forEach(function (n) {
      var len = T[n].textContent.length;
      if (len && names.indexOf(n) >= 0 && parseFloat(T[n].style.fontSize) > 0.5) {
        try { var a = word.getExtentOfChar(idx), b = word.getExtentOfChar(idx + len - 1); x0 = Math.min(x0, a.x); x1 = Math.max(x1, b.x + b.width); } catch (err) { /* not laid out */ }
      }
      idx += len;
    });
    return x1 > x0 ? [x0, x1] : null;
  }
  function draw(j, m) {
    fill(j, m);
    [['pO', 'pN'], ['bO', 'bN']].forEach(function (pr, i) {
      var x = st.changes && j > 0.95 && (m < 1 || T[pr[1]].textContent) ? ext(pr) : null;
      hl[i].style.display = x ? '' : 'none';
      if (x) { hl[i].setAttribute('x', x[0] - 2); hl[i].setAttribute('width', x[1] - x[0] + 4); }
    });
    var on = st.e && st.e.p === 'in';
    strip.style.opacity = on ? 1 : 0.5;
    BOX.forEach(function (o, i) { var k = on && st.sp.box === i ? (i < 3 ? m : j) : 0; o.style.fillOpacity = 0.18 * k; o.style.strokeOpacity = k; });
  }
  function fit(el, max, px) {
    el.style.fontSize = px + 'px';
    var w = 0; try { w = el.getComputedTextLength(); } catch (err) { /* not laid out */ }
    if (w > max) el.style.fontSize = Math.max(9.5, px * max / w).toFixed(2) + 'px';
  }
  function sizeWord() { F = 30; fill(0, 0); fit(word, 340, 30); F = parseFloat(word.style.fontSize); }

  /* ---------- words around the picture ---------- */
  function B(k) { return BASE[k] && BASE[k].split('|'); }
  function mean(w) {
    var e = st.e, b = B(cur.b);
    if (w === 'p') return e && /i/.test(e.fl) ? 'เข้าไป, ข้างใน' : PRE[cur.p];
    if (w === 'b') return b ? b[0] + ' (' + b[1] + ')' + (b[2] ? ' = ' + b[2] : '') : ROOT[cur.b] + ' (ราก)';
    return SUF[cur.s];
  }
  function related(e) {
    if (e.fam != null) return e.fam;
    return LIST.filter(function (o) { return o !== e && o.b === e.b && !/k/.test(o.fl); })
      .map(function (o, i) { return { o: o, k: (o.p === e.p ? 2 : 0) + (o.chip === e.chip ? 1 : 0) - i / 99 }; })
      .sort(function (a, b) { return b.k - a.k; }).slice(0, 2)
      .map(function (x) { return spell(x.o).word + ' (' + x.o.pos + ')'; }).join(', ');
  }
  function rootAlone() { return !st.e && ROOT[cur.b] && !cur.p && !cur.s; }
  function statusText() {
    var e = st.e;
    if (rootAlone()) return cur.b + ' เป็นรากศัพท์ (' + ROOT[cur.b] + ') ใช้เดี่ยว ๆ ไม่ได้ ลองเติม prefix หรือ suffix';
    if (!e) return 'ไม่พบคำนี้ ลองเปลี่ยนส่วนใดส่วนหนึ่ง (' + cur.b + ' ต่อเป็นคำที่ใช้บ่อยในชุดนี้ได้ ' + LIST.filter(function (o) { return o.b === cur.b && !/[bk]/.test(o.fl); }).length + ' คำ)';
    var w = st.sp.word;
    if (/b/.test(e.fl)) return w + ' เป็นคำฐาน (' + e.pos + ') แปลว่า ' + e.th + ' ลองเติม prefix หรือ suffix';
    if (/k/.test(e.fl)) return e.ln;
    var parts = [cur.b + ' (' + (B(cur.b) ? B(cur.b)[0] : ROOT[cur.b]) + ')'];
    if (cur.p) parts.unshift(cur.p + '- (' + mean('p') + ')');
    if (cur.s) parts.push('-' + e.s + ' (' + mean('s') + ')');
    return parts.join(' + ') + ' = ' + w + ' (' + e.pos + ') แปลว่า ' + e.th + (e.ln ? ' · ' + e.ln : '');
  }
  function paint() {
    var e = st.e, b = B(cur.b), w = e && st.sp.word, n = e && st.sp.notes;
    posLine.textContent = rootAlone() ? cur.b + ' เป็นรากศัพท์ ใช้เดี่ยว ๆ ไม่ได้' : !e ? 'ไม่พบคำนี้ ลองเปลี่ยนส่วนใดส่วนหนึ่ง' :
      /b/.test(e.fl) ? 'คำฐาน ' + w + ' (' + e.pos + ')' : /k/.test(e.fl) ? w + ' (' + e.pos + ') = ' + e.th : (b ? cur.b + ' (' + b[1] + ')' : cur.b + ' (ราก: ' + ROOT[cur.b] + ')') + ' → ' + w + ' (' + e.pos + ')';
    noteLine.textContent = rootAlone() ? 'ลองเติม prefix หรือ suffix' : !e ? '' : e.sn ? e.sn : /i/.test(e.fl) ? n[0] + ' · in- = “เข้า” ไม่ใช่ “ไม่”' : n.slice(0, 2).join(' · ');
    noteLine.style.fill = e && /[tk]/.test(e.fl) ? 'var(--bad)' : 'var(--ink)';
    fit(posLine, 344, 12.5); fit(noteLine, 344, 12.5);
    chips.textContent = '';
    [[cur.p, cur.p + '-' + J, 'p', CP], [cur.b, cur.b, 'b', CB], [cur.s, '-' + J + (e ? e.s : st.parts[2][0]), 's', CS]].forEach(function (c) {
      if (!c[0]) return;
      if (chips.firstChild) { var pl = h('span', { 'aria-hidden': 'true' }, '+'); pl.style.color = CD; chips.appendChild(pl); }
      chips.appendChild(chip(c[1], mean(c[2]), c[3], !e));
    });
    chips.appendChild(stepBtn);
    ro.set('word', e ? w + ' (' + e.pos.split(', ').map(function (x) { return POS[x]; }).join(', ') + ')' : 'ไม่พบคำนี้');
    ro.set('mean', e ? e.th : '-');
    ro.set('fam', e && related(e) || '-');
    ro.set('count', Object.keys(found).length + ' จาก ' + TOTAL + ' คำ');
    stepBtn.disabled = !e || !(e.p || e.s);
  }
  function stop() { if (anim) anim.cancel(); anim = null; }
  function finish() { draw(1, 1); phase = st.max; api.status(statusText()); }
  function play() {
    stop(); phase = 0; draw(0, 0); api.status(statusText());
    if (!st.e) return;
    anim = api.tween(0, 1, 420, function (v) { draw(v, 0); }, function () {
      if (!st.changes) return finish();
      anim = api.tween(0, 1, 420, function () { draw(1, 0); }, function () {
        anim = api.tween(0, 1, 480, function (v) { draw(1, v); }, finish);
      });
    });
  }
  function step() {
    stop(); if (!st.e) return;
    phase = phase >= st.max ? 0 : phase + 1;
    if (phase === st.max) return finish();
    draw(phase, 0);
    api.status(phase ? 'ขั้นที่ 2: ต่อชิ้นส่วนเข้าด้วยกัน ตัวที่ไฮไลต์จะเปลี่ยน (' + st.sp.notes.join(', ') + ')' : 'ขั้นที่ 1: วางชิ้นส่วนแยกกัน กด “ทีละขั้น” อีกครั้งเพื่อต่อ');
  }
  function update(animate) {
    st = analyse(); sizeWord();
    if (st.e && moved && !/[bk]/.test(st.e.fl)) found[st.sp.word] = 1;
    paint();
    if (animate) play(); else if (st.e) finish(); else { draw(0, 0); api.status(statusText()); }
  }

  /* ---------- controls: prefix and suffix chips, base word or root from a list ---------- */
  function items(o, f) { return Object.keys(o).map(function (k) { return { value: k, label: k ? f(k) : 'ไม่มี' }; }); }
  function pick(key, v) { cur[key] = v; moved = true; presetsEl.clear(); update(true); }
  var cP = api.choices({ items: items(PRE, function (k) { return k + '-' + J; }), value: cur.p, onChange: function (v) { pick('p', v); } });
  var cS = api.choices({ items: items(SUF, function (k) { return '-' + J + (k === 'able' ? 'able/-' + J + 'ible' : k); }), value: cur.s, onChange: function (v) { pick('s', v); } });
  var sel = h('select', { id: 'wb-base-select', lang: 'en' });
  [['คำฐาน (base word)', BASE], ['รากศัพท์ (root ใช้เดี่ยว ๆ ไม่ได้)', ROOT]].forEach(function (g) {
    var og = h('optgroup', { label: g[0] });
    Object.keys(g[1]).forEach(function (k) { og.appendChild(h('option', { value: k }, k + ' (' + g[1][k].split('|')[0] + ')')); });
    sel.appendChild(og);
  });
  sel.value = cur.b;
  sel.style.cssText = 'width:100%;min-height:42px;padding:.4rem .6rem;font:600 1rem/1.3 var(--f-body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:10px';
  sel.addEventListener('change', function () { pick('b', sel.value); });
  [cP, cS].forEach(function (c) { Array.prototype.forEach.call(c.el.children, function (b) { b.style.padding = '.45rem .7rem'; }); });
  var stepBtn = api.button('ทีละขั้น', step);
  function fld(t, el, forId) { return h('div', { class: 'sim-field' }, h(forId ? 'label' : 'span', { class: 'sim-lab', for: forId }, t), el); }
  var ctl = h('div', { class: 'sim-controls' }, fld('prefix (เติมหน้า)', cP.el), fld('คำฐานหรือรากศัพท์', sel, sel.id), fld('suffix (เติมท้าย)', cS.el));
  ctl.style.margin = '0 -.4rem -.4rem';
  api.stage(h('div', null, svg, chips, ctl));
  var presetsEl = api.presets([
    { label: 'construction', p: '', b: 'construct', s: 'ion' }, { label: 'inaudible', p: 'in', b: 'aud', s: 'able' },
    { label: 'successful', p: '', b: 'success', s: 'ful' }, { label: 'unpredictable', p: 'un', b: 'predict', s: 'able' },
    { label: 'impossible', p: 'in', b: 'possible', s: '' }, { label: 'invaluable', p: 'in', b: 'value', s: 'able' }
  ], function (it) {
    cur = { p: it.p, b: it.b, s: it.s }; moved = true;
    cP.set(it.p, true); cS.set(it.s, true); sel.value = it.b;
    update(true);
  });
  api.add(presetsEl);
  var ro = api.readouts([{ id: 'word', label: 'คำที่ได้ (ชนิดคำ)' }, { id: 'mean', label: 'ความหมาย' }, { id: 'fam', label: 'คำที่เกี่ยวข้อง' }, { id: 'count', label: 'คำที่ใช้บ่อยที่หาพบแล้ว' }]);
  api.note('สีน้ำเงิน = prefix · ชมพู = คำฐานหรือราก · เขียว = suffix · พื้นเหลือง = ตัวอักษรที่เปลี่ยน ชุดนี้มีคำที่ใช้บ่อย ' + TOTAL + ' คำ (ตรวจกับ Merriam-Webster) ถ้าไม่พบ แปลว่าต่อแบบนี้แล้วไม่ได้คำที่ใช้กันทั่วไป (บางคำใช้ suffix รูปอื่น เช่น transport + -' + J + 'ation = transportation) ความหมายไทยเป็นความหมายหลัก');
  update(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sizeWord(); paint(); draw(phase ? 1 : 0, phase === st.max ? 1 : 0); });
});
