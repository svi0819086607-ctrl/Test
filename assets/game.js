// MEDIAN ADVENTURE — ตัวเกมฝั่งนักเรียน
// คะแนนทั้งหมดมาจากเซิร์ฟเวอร์ (ตัวแปร S.st) หน้าเว็บทำหน้าที่แสดงผลเท่านั้น
(function () {
  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');
  const TOKEN_KEY = 'ma_token';
  const SOUND_KEY = 'ma_sound';

  const LEVELS = {
    1: { scene: 'forest', pic: '🌳', name: 'ป่ามหัศจรรย์แห่งความน่าจะเป็น', mission: 'สำรวจตารางแจกแจงความน่าจะเป็น', npc: '🧚', reward: '🗝️', rewardName: 'กุญแจป่ามหัศจรรย์' },
    2: { scene: 'cave', pic: '⛰️', name: 'ถ้ำปริศนาตัวเลข', mission: 'ค้นหาตำแหน่งมัธยฐาน', npc: '🦉', reward: '💎', rewardName: 'เพชรแห่งมัธยฐาน' },
    3: { scene: 'castle', pic: '🏰', name: 'ปราสาทพิชิตมัธยฐาน', mission: 'ปลดล็อกปราสาทและเอาชนะบอสตัวสุดท้าย', npc: '🛡️', reward: '🏆', rewardName: 'ถ้วยรางวัล MEDIAN MASTER' },
  };

  const S = { token: null, questions: [], st: null, level: null, idx: 0, hintOpen: false, cumChecked: {}, busy: false };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* ใช้งานต่อได้แม้เก็บไม่ได้ */ } },
  };

  // ───────── เสียงและเอฟเฟกต์ ─────────
  let soundOn = store.get(SOUND_KEY) !== 'off';
  let actx = null;
  function tone(notes, type = 'triangle', step = 0.11) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * step);
        g.gain.exponentialRampToValueAtTime(0.16, t0 + i * step + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * step + step * 1.6);
        o.connect(g).connect(actx.destination);
        o.start(t0 + i * step); o.stop(t0 + i * step + step * 1.8);
      });
    } catch { /* อุปกรณ์ไม่รองรับเสียง */ }
  }
  const sfx = {
    click: () => tone([520], 'sine', 0.06),
    correct: () => tone([660, 880, 1320]),
    wrong: () => tone([220, 165], 'sawtooth', 0.16),
    reward: () => tone([523, 659, 784, 1047, 1319], 'triangle', 0.13),
  };

  const fx = document.getElementById('fx');
  function confetti(n = 110) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = fx.getContext('2d');
    fx.width = innerWidth; fx.height = innerHeight;
    const colors = ['#ffc531', '#ef4767', '#19b36b', '#6c4cf1', '#5ec8ff', '#ffffff'];
    const ps = Array.from({ length: n }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 3,
      s: 5 + Math.random() * 7, r: Math.random() * 6, c: colors[(Math.random() * colors.length) | 0],
    }));
    let frame = 0;
    (function tick() {
      c.clearRect(0, 0, fx.width, fx.height);
      ps.forEach((p) => {
        p.vy += 0.32; p.x += p.vx; p.y += p.vy; p.r += 0.2;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c;
        c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); c.restore();
      });
      if (++frame < 150) requestAnimationFrame(tick); else c.clearRect(0, 0, fx.width, fx.height);
    })();
  }

  // ───────── ตัวช่วยคำนวณจากสถานะเซิร์ฟเวอร์ ─────────
  const ansOf = (qid) => S.st && S.st.answers.find((a) => a.qid === qid);
  const qsOf = (lv) => S.questions.filter((q) => q.level === lv);
  function levelStat(lv) {
    const qs = qsOf(lv);
    const as = qs.map((q) => ansOf(q.id)).filter(Boolean);
    return {
      total: qs.length, answered: as.length, done: as.length === qs.length && qs.length > 0,
      score: as.reduce((s, a) => s + a.points, 0),
      correct: as.filter((a) => a.correct).length, wrong: as.filter((a) => !a.correct).length,
    };
  }
  function totals() {
    const l = [1, 2, 3].map(levelStat);
    return {
      score: l.reduce((s, x) => s + x.score, 0), correct: l.reduce((s, x) => s + x.correct, 0),
      wrong: l.reduce((s, x) => s + x.wrong, 0), answered: l.reduce((s, x) => s + x.answered, 0),
    };
  }
  const unlocked = (lv) => lv === 1 || levelStat(lv - 1).done;
  const stars = (score) => (score >= 100 ? 3 : score >= 60 ? 2 : score >= 20 ? 1 : 0);
  const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function rank(score) {
    if (score >= 260) return { icon: '👑', name: 'MEDIAN MASTER ระดับตำนาน', note: 'ยอดเยี่ยมมาก เข้าใจการหามัธยฐานอย่างแม่นยำ' };
    if (score >= 200) return { icon: '🥇', name: 'นักผจญภัยระดับเชี่ยวชาญ', note: 'ดีมาก เหลือจุดเล็กน้อยให้ทบทวน' };
    if (score >= 140) return { icon: '🥈', name: 'นักผจญภัยระดับก้าวหน้า', note: 'พอใช้ ลองทบทวนเฉลยข้อที่ผิดอีกครั้ง' };
    return { icon: '🌱', name: 'นักผจญภัยฝึกหัด', note: 'ควรทบทวนการหาความน่าจะเป็นสะสมและบทนิยามของมัธยฐาน' };
  }

  function setScene(s) { document.body.dataset.scene = s; }
  function show(html) { app.innerHTML = html; window.scrollTo(0, 0); }
  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ''; }

  // ───────── หน้าแรก ─────────
  function viewTitle(note) {
    setScene('sky');
    show(`
      <section class="title-screen">
        <h1 class="logo">MEDIAN ADVENTURE<small>ผจญภัยพิชิตดินแดนมัธยฐาน</small></h1>
        <p class="tagline">ใช้ความน่าจะเป็นสะสมฝ่าป่า ถ้ำ และปราสาท เพื่อเป็น MEDIAN MASTER</p>
        <div class="world" aria-hidden="true">
          <span class="cloud" style="left:6%;top:2%">☁️</span>
          <span class="cloud" style="right:10%;top:10%;animation-duration:19s">☁️</span>
          <svg viewBox="0 0 760 330" preserveAspectRatio="none">
            <path d="M0 250 Q190 170 380 235 T760 205 V330 H0Z" fill="#58c56b"/>
            <path d="M0 285 Q230 225 430 275 T760 255 V330 H0Z" fill="#3fae5a"/>
            <path d="M70 290 C200 200 250 300 380 235 S560 150 660 190" fill="none" stroke="#fff3c4" stroke-width="12" stroke-linecap="round" stroke-dasharray="4 22"/>
          </svg>
          <span class="spot hero" style="left:9%;top:82%">🧙</span>
          <span class="spot" style="left:30%;top:64%">🌳</span>
          <span class="spot" style="left:56%;top:58%">⛰️</span>
          <span class="spot" style="left:86%;top:40%">🏰</span>
          <span class="spot" style="left:70%;top:80%;font-size:2rem">🧰</span>
          <span class="spot" style="left:93%;top:14%;font-size:2.2rem">🐲</span>
        </div>
        <div class="title-actions">
          ${note ? `<div class="msg">${esc(note)}</div>` : ''}
          <button class="btn gold big" id="start">START GAME</button>
          <div class="title-links">
            <button class="btn ghost small" id="how">วิธีเล่นและกติกา</button>
            <button class="btn ghost small" id="board">อันดับคะแนน</button>
          </div>
          <a class="teacher-link" href="teacher.html">สำหรับครู: ตรวจคะแนนนักเรียน</a>
        </div>
      </section>`);
    document.getElementById('start').onclick = async () => {
      sfx.click();
      if (S.token) { if (await loadState()) return viewMap(); }
      viewRegister();
    };
    document.getElementById('how').onclick = () => { sfx.click(); showRules(); };
    document.getElementById('board').onclick = () => { sfx.click(); showLeaderboard(); };
  }

  const RULES = `
    <ol class="rules">
      <li>เกมมี 3 ด่าน ด่านละ 5 ข้อ ข้อละ 20 คะแนน รวมด่านละ 100 คะแนน ทั้งเกม 300 คะแนน</li>
      <li>ทุกข้อมี 4 ตัวเลือก และ<b>ตอบได้ครั้งเดียว</b> คิดให้รอบคอบก่อนกดเลือก</li>
      <li>ตอบถูกได้ 20 คะแนนและ 1 เหรียญ ตอบผิดไม่ได้คะแนนในข้อนั้น แต่จะได้ดูเฉลยพร้อมวิธีคิด</li>
      <li>กดปุ่ม "ขอคำใบ้" ได้ทุกข้อโดยไม่เสียคะแนน</li>
      <li>ต้องทำด่านก่อนหน้าให้ครบ 5 ข้อ จึงจะเข้าด่านถัดไปได้</li>
      <li>คะแนนบันทึกอัตโนมัติทุกข้อ ปิดเกมแล้วกลับมาเล่นต่อได้ด้วยเลขที่และรหัส PIN เดิม</li>
      <li><b>มัธยฐานของตัวแปรสุ่ม</b> ในเกมนี้ คือค่าของตัวแปรสุ่มค่าแรกที่ความน่าจะเป็นสะสมถึงหรือมากกว่า 0.5 เมื่อเรียงค่าจากน้อยไปมาก</li>
    </ol>`;

  function showRules() {
    overlay.hidden = false;
    overlay.innerHTML = `<div class="card modal stack" style="text-align:left">
      <h2 class="center">วิธีเล่นและกติกา</h2>${RULES}
      <div class="center"><button class="btn" id="ok">เข้าใจแล้ว</button></div></div>`;
    document.getElementById('ok').onclick = closeOverlay;
  }

  // ───────── ลงทะเบียน ─────────
  function viewRegister() {
    setScene('sky');
    show(`
      <section class="card stack">
        <div>
          <h2>ลงทะเบียนนักผจญภัย</h2>
          <p class="muted" style="margin:4px 0 0">กรอกข้อมูลจริงของตนเอง ครูจะเห็นคะแนนตามชื่อและเลขที่นี้</p>
        </div>
        <form id="reg" class="stack" novalidate>
          <div class="field"><label for="name">ชื่อ-นามสกุล</label>
            <input id="name" autocomplete="name" maxlength="80" placeholder="เช่น สมชาย ใจดี" required></div>
          <div class="grid2">
            <div class="field"><label for="room">ชั้น/ห้อง</label>
              <input id="room" maxlength="12" placeholder="เช่น ม.6/1" required></div>
            <div class="field"><label for="number">เลขที่</label>
              <input id="number" inputmode="numeric" maxlength="2" placeholder="เช่น 12" required></div>
            <div class="field"><label for="pin">รหัส PIN 4 หลัก (ตั้งเอง)</label>
              <input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" required></div>
          </div>
          <div class="msg info">จำรหัส PIN ไว้ ใช้กลับมาเล่นต่อด้วยเลขที่เดิม และกันไม่ให้ผู้อื่นเล่นแทน</div>
          <div id="err" class="msg" hidden></div>
          <details open><summary style="font-family:var(--display);cursor:pointer">วิธีเล่นและกติกา</summary>${RULES}</details>
          <div class="row spread">
            <button type="button" class="btn ghost" id="back">ย้อนกลับ</button>
            <button class="btn gold" id="go">เริ่มการผจญภัย</button>
          </div>
        </form>
      </section>`);
    document.getElementById('back').onclick = () => viewTitle();
    document.getElementById('reg').onsubmit = async (e) => {
      e.preventDefault();
      const err = document.getElementById('err'), go = document.getElementById('go');
      const name = document.getElementById('name').value.trim();
      const room = document.getElementById('room').value.trim();
      const number = document.getElementById('number').value.trim();
      const pin = document.getElementById('pin').value.trim();
      const fail = (m) => { err.textContent = m; err.hidden = false; };
      if (name.length < 2) return fail('กรุณากรอกชื่อ-นามสกุล');
      if (!room) return fail('กรุณากรอกชั้น/ห้อง เช่น ม.6/1');
      if (!/^\d{1,2}$/.test(number) || +number < 1) return fail('เลขที่ต้องเป็นตัวเลข 1-99');
      if (!/^\d{4}$/.test(pin)) return fail('รหัส PIN ต้องเป็นตัวเลข 4 หลัก');
      go.disabled = true; err.hidden = true;
      try {
        const r = await MA.rpc('ma_register', { p_name: name, p_room: room, p_number: +number, p_pin: pin });
        S.token = r.token; S.st = r.state; store.set(TOKEN_KEY, r.token);
        sfx.reward(); viewMap();
      } catch (ex) { fail(ex.message); go.disabled = false; }
    };
  }

  async function loadState() {
    try { S.st = await MA.rpc('ma_get_state', { p_token: S.token }); return true; }
    catch (ex) {
      if (ex.code === 'INVALID_TOKEN') { S.token = null; S.st = null; store.set(TOKEN_KEY, null); return false; }
      viewTitle(ex.message); throw ex;
    }
  }

  // ───────── แถบสถานะ ─────────
  function hud() {
    const t = totals(), p = S.st.player;
    return `<div class="hud">
      <div class="who">🧙 ${esc(p.name)}<small>${esc(p.room)} เลขที่ ${esc(p.number)}</small></div>
      <div class="chips">
        <span class="chip" title="คะแนนรวม">⭐ ${t.score}/300</span>
        <span class="chip" title="เหรียญ">🪙 ${t.correct}</span>
        <span class="chip ok" title="ตอบถูก">✓ ${t.correct}</span>
        <span class="chip bad" title="ตอบผิด">✗ ${t.wrong}</span>
        <button class="icon-btn" id="snd" aria-label="เปิดหรือปิดเสียง">${soundOn ? '🔊' : '🔇'}</button>
      </div></div>`;
  }
  function bindHud() {
    const b = document.getElementById('snd');
    if (b) b.onclick = () => { soundOn = !soundOn; store.set(SOUND_KEY, soundOn ? 'on' : 'off'); b.textContent = soundOn ? '🔊' : '🔇'; sfx.click(); };
  }

  // ───────── แผนที่ ─────────
  function viewMap() {
    setScene('sky');
    const cur = [1, 2, 3].find((lv) => unlocked(lv) && !levelStat(lv).done);
    const nodes = [1, 2, 3].map((lv) => {
      const L = LEVELS[lv], st = levelStat(lv), open = unlocked(lv);
      return `<button class="node ${cur === lv ? 'current' : ''}" data-lv="${lv}" ${open ? '' : 'disabled'}>
        <span class="pic">${open ? L.pic : '🔒'}</span>
        <span class="nm">ด่าน ${lv}<br>${esc(L.name)}</span>
        <span class="stars">${st.done ? starText(stars(st.score)) : '&nbsp;'}</span>
        <span class="sc">${st.done ? `${st.score}/100 คะแนน` : open ? `ทำแล้ว ${st.answered}/5 ข้อ` : 'ยังล็อกอยู่'}</span>
      </button>`;
    }).join('');
    const bag = [1, 2, 3].map((lv) => `<span class="item ${levelStat(lv).done ? '' : 'locked'}">${LEVELS[lv].reward} ${esc(LEVELS[lv].rewardName)}</span>`).join('');
    const heroX = { 1: 120, 2: 380, 3: 640 }[cur || 3];
    show(`${hud()}
      <section class="stack">
        <div class="map">
          <svg viewBox="0 0 760 250" aria-hidden="true">
            <text x="60" y="52" font-size="40">☁️</text><text x="560" y="40" font-size="34">☁️</text><text x="330" y="60" font-size="26">☁️</text>
            <path d="M40 215 C140 120 220 240 380 170 S560 90 720 150" fill="none" stroke="#fff3c4" stroke-width="16" stroke-linecap="round"/>
            <path d="M40 215 C140 120 220 240 380 170 S560 90 720 150" fill="none" stroke="#e0a94e" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 16"/>
            <text x="120" y="170" font-size="64" text-anchor="middle">🌳</text>
            <text x="175" y="188" font-size="40" text-anchor="middle">🌲</text>
            <text x="380" y="150" font-size="68" text-anchor="middle">⛰️</text>
            <text x="640" y="128" font-size="72" text-anchor="middle">🏰</text>
            <text x="700" y="70" font-size="34" text-anchor="middle">🐲</text>
            <text x="270" y="222" font-size="30" text-anchor="middle">🧰</text>
            <text x="${heroX - 52}" y="225" font-size="44" text-anchor="middle">🧙</text>
          </svg>
          <div class="map-nodes">${nodes}</div>
        </div>
        <div class="bag">${bag}</div>
        <div class="row" style="justify-content:center">
          <button class="btn ghost small" id="board">อันดับคะแนน</button>
          <button class="btn ghost small" id="how">กติกา</button>
          ${S.st.finished ? '<button class="btn gold small" id="final">ดูผลสรุปทั้งเกม</button>' : ''}
          <button class="btn ghost small" id="out">ออกจากระบบ</button>
        </div>
      </section>`);
    bindHud();
    app.querySelectorAll('.node').forEach((b) => (b.onclick = () => { sfx.click(); openLevel(+b.dataset.lv); }));
    document.getElementById('board').onclick = showLeaderboard;
    document.getElementById('how').onclick = showRules;
    document.getElementById('out').onclick = () => { S.token = null; S.st = null; store.set(TOKEN_KEY, null); viewTitle(); };
    const f = document.getElementById('final'); if (f) f.onclick = viewFinal;
  }

  // ───────── ด่าน ─────────
  function openLevel(lv) {
    S.level = lv;
    const qs = qsOf(lv);
    const first = qs.findIndex((q) => !ansOf(q.id));
    S.idx = first === -1 ? 0 : first;
    S.hintOpen = false;
    viewQuestion();
  }

  const fmt = (n) => (Math.round(n * 100) / 100).toFixed(2);
  const pNum = (s) => (/^\d+\/\d+$/.test(s) ? s.split('/')[0] / s.split('/')[1] : Number(s));

  function tableHtml(q, answered) {
    const t = q.table;
    let cum = '';
    if (q.cumFill) {
      let acc = 0;
      const cells = t.ps.map((p, i) => {
        acc += pNum(p);
        return answered
          ? `<td>${fmt(acc)}</td>`
          : `<td><input id="cum-${q.id}-${i}" class="cum-in" inputmode="decimal" aria-label="ความน่าจะเป็นสะสมเมื่อ x เท่ากับ ${esc(t.xs[i])}" data-want="${fmt(acc)}"></td>`;
      }).join('');
      cum = `<tr class="cum"><th>P(X ≤ x)</th>${cells}</tr>`;
    }
    return `<div class="table-scroll"><table class="dist">
      <tr><th>x</th>${t.xs.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>
      <tr><th>P(X = x)</th>${t.ps.map((p) => `<td>${esc(p)}</td>`).join('')}</tr>${cum}</table></div>`;
  }

  function viewQuestion() {
    const lv = S.level, L = LEVELS[lv], qs = qsOf(lv), q = qs[S.idx], a = ansOf(q.id), st = levelStat(lv);
    setScene(L.scene);
    const needCum = q.cumFill && !a && !S.cumChecked[q.id];
    const prog = qs.map((x, i) => {
      const ax = ansOf(x.id);
      return `<span class="${ax ? (ax.correct ? 'ok' : 'bad') : i === S.idx ? 'now' : ''}"></span>`;
    }).join('');
    const choices = q.choices.map((c, i) => {
      let cls = '';
      if (a) cls = i === a.answer ? 'right' : i === a.choice ? 'wrong' : 'dim';
      return `<button class="choice ${cls}" data-i="${i}" ${a || needCum ? 'disabled' : ''}>
        <span class="key">${'กขคง'[i]}</span><span>${esc(c)}</span></button>`;
    }).join('');
    const boss = lv === 3 ? `<div class="boss"><span class="face" id="bossface">${st.correct >= 5 ? '😵' : '🐲'}</span>
        <div><div style="font-family:var(--display)">มังกรผู้เฝ้าปราสาท</div>
        <div class="hp" aria-label="พลังชีวิตบอสเหลือ ${5 - st.correct} จาก 5">${'❤️'.repeat(5 - st.correct)}${'🖤'.repeat(st.correct)}</div></div></div>` : '';
    const last = S.idx === qs.length - 1;
    let feedback = '';
    if (a) {
      feedback = `<div class="feedback ${a.correct ? 'ok' : 'bad'}">
        <h3>${a.correct ? '🎉 ถูกต้อง! ได้ 20 คะแนน และ 1 เหรียญ 🪙' : '💥 ยังไม่ถูก ข้อนี้ไม่ได้คะแนน'}</h3>
        ${a.correct ? '' : `<div><b>คำใบ้:</b> ${esc(q.hint)}</div><div><b>คำตอบที่ถูกคือ</b> ${'กขคง'[a.answer]}. ${esc(q.choices[a.answer])}</div>`}
        <div class="solution"><b>เฉลยพร้อมวิธีคิด</b>\n${esc(a.solution)}</div></div>`;
    }
    show(`${hud()}
      <div class="level-head">
        <div><h2>${L.pic} ด่าน ${lv} : ${esc(L.name)}</h2><p>ภารกิจ: ${esc(L.mission)}</p></div>
        <button class="btn ghost small" id="tomap">กลับแผนที่</button>
      </div>
      <div class="row spread" style="color:#fff;font-family:var(--display)">
        <span>ข้อ ${S.idx + 1} จาก ${qs.length}</span>
        <span>ด่านนี้: ${st.score}/100 คะแนน · ถูก ${st.correct} ผิด ${st.wrong}</span>
      </div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${st.answered}" aria-label="ความคืบหน้าของด่าน">${prog}</div>
      ${boss}
      <section class="card stack">
        <div class="npc"><span class="face">${L.npc}</span><div class="bubble">${esc(q.story)}</div></div>
        ${tableHtml(q, !!a)}
        ${q.cumFill && !a ? `<div class="row" style="justify-content:center">
            <span class="muted">เติมความน่าจะเป็นสะสมในแถวล่างให้ครบ แล้วกดตรวจเพื่อปลดล็อกตัวเลือก</span>
            <button class="btn small" id="cumcheck">ตรวจตารางสะสม</button></div>
            <div id="cummsg" class="msg info" hidden></div>` : ''}
        <div><div class="qno">คำถามข้อ ${S.idx + 1}</div><div class="prompt">${esc(q.prompt)}</div></div>
        <div class="choices">${choices}</div>
        ${!a ? `<div><button class="btn ghost small" id="hintbtn">💡 ขอคำใบ้</button></div>
               <div class="hint" id="hint" ${S.hintOpen ? '' : 'hidden'}>💡 ${esc(q.hint)}</div>` : ''}
        <div id="err" class="msg" hidden></div>
        ${feedback}
        <div class="row spread">
          <button class="btn ghost" id="prev" ${S.idx === 0 ? 'disabled' : ''}>ข้อก่อนหน้า</button>
          ${a ? `<button class="btn gold" id="next">${last ? (st.done ? 'สรุปผลด่านนี้' : 'กลับไปทำข้อที่เหลือ') : 'ข้อถัดไป'}</button>` : ''}
        </div>
      </section>`);
    bindHud();
    document.getElementById('tomap').onclick = viewMap;
    document.getElementById('prev').onclick = () => { S.idx--; S.hintOpen = false; viewQuestion(); };
    const next = document.getElementById('next');
    if (next) next.onclick = () => {
      sfx.click(); S.hintOpen = false;
      if (!last) { S.idx++; return viewQuestion(); }
      if (st.done) return showLevelDone(lv);
      S.idx = qs.findIndex((x) => !ansOf(x.id)); viewQuestion();
    };
    const hb = document.getElementById('hintbtn');
    if (hb) hb.onclick = () => { S.hintOpen = true; document.getElementById('hint').hidden = false; };
    const cc = document.getElementById('cumcheck');
    if (cc) cc.onclick = () => checkCum(q);
    app.querySelectorAll('.choice').forEach((b) => (b.onclick = () => submit(q, +b.dataset.i)));
  }

  function checkCum(q) {
    const inputs = [...app.querySelectorAll('.cum-in')];
    const msg = document.getElementById('cummsg');
    if (inputs.some((i) => i.value.trim() === '')) {
      msg.textContent = 'เติมให้ครบทุกช่องก่อนนะ'; msg.hidden = false; return;
    }
    let right = 0;
    inputs.forEach((i) => {
      const ok = Math.abs(Number(i.value.trim()) - Number(i.dataset.want)) < 0.0051;
      i.classList.toggle('ok', ok); i.classList.toggle('bad', !ok); if (ok) right++;
    });
    S.cumChecked[q.id] = true;
    msg.textContent = right === inputs.length
      ? 'ตารางสะสมถูกทุกช่อง! เลือกคำตอบได้เลย'
      : `ถูก ${right} จาก ${inputs.length} ช่อง แก้ช่องสีแดงแล้วกดตรวจอีกครั้งได้ หรือเลือกคำตอบเลยก็ได้`;
    msg.hidden = false;
    right === inputs.length ? sfx.correct() : sfx.wrong();
    app.querySelectorAll('.choice').forEach((b) => (b.disabled = false));
  }

  async function submit(q, choice) {
    if (S.busy) return;
    S.busy = true;
    app.querySelectorAll('.choice').forEach((b) => (b.disabled = true));
    const err = document.getElementById('err');
    try {
      const r = await MA.rpc('ma_submit_answer', { p_token: S.token, p_question: q.id, p_choice: choice });
      S.st = r.state;
      const a = ansOf(q.id);
      viewQuestion();
      if (a.correct) {
        sfx.correct(); confetti(40);
        const bf = document.getElementById('bossface'); if (bf) bf.classList.add('hit');
      } else sfx.wrong();
      const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (ex) {
      if (ex.code === 'INVALID_TOKEN') { store.set(TOKEN_KEY, null); S.token = null; viewTitle(ex.message); }
      else {
        err.textContent = ex.message + ' (คำตอบยังไม่ถูกบันทึก กดเลือกอีกครั้งได้)'; err.hidden = false;
        app.querySelectorAll('.choice').forEach((b) => (b.disabled = false));
      }
    } finally { S.busy = false; }
  }

  function showLevelDone(lv) {
    const L = LEVELS[lv], st = levelStat(lv);
    sfx.reward(); confetti();
    const bossLine = lv === 3 ? `<p>${st.correct >= 3 ? 'มังกรยอมแพ้ต่อพลังแห่งมัธยฐานแล้ว!' : 'มังกรบินหนีไป ปราสาทเปิดให้แล้ว แต่ลองทบทวนเฉลยอีกครั้งนะ'}</p>` : '';
    overlay.hidden = false;
    overlay.innerHTML = `<div class="card modal stack">
      <h2>ผ่านด่าน ${lv} แล้ว!</h2>
      <div class="reward">${L.reward}</div>
      <div>ได้รับ <b>${esc(L.rewardName)}</b></div>
      <div class="stars-big" style="color:var(--sun-deep)">${starText(stars(st.score))}</div>
      <div class="bigscore">${st.score}<span style="font-size:1.2rem"> / 100</span></div>
      <div class="muted">ตอบถูก ${st.correct} ข้อ · ตอบผิด ${st.wrong} ข้อ</div>
      ${bossLine}
      <div class="row" style="justify-content:center">
        <button class="btn ghost" id="review">ทบทวนเฉลย</button>
        <button class="btn gold" id="cont">${lv === 3 ? 'ดูผลสรุปทั้งเกม' : 'ไปด่านถัดไป'}</button>
      </div></div>`;
    document.getElementById('review').onclick = () => { closeOverlay(); S.idx = 0; viewQuestion(); };
    document.getElementById('cont').onclick = () => { closeOverlay(); lv === 3 ? viewFinal() : viewMap(); };
  }

  // ───────── สรุปผลทั้งเกม ─────────
  async function viewFinal() {
    setScene('castle');
    const t = totals(), r = rank(t.score);
    const boxes = [1, 2, 3].map((lv) => {
      const st = levelStat(lv);
      return `<div class="box"><span>${LEVELS[lv].pic} ด่าน ${lv}</span><b>${st.score}/100</b>
        <span class="muted">ถูก ${st.correct} · ผิด ${st.wrong}</span><div style="color:var(--sun-deep)">${starText(stars(st.score))}</div></div>`;
    }).join('');
    show(`${hud()}
      <section class="card stack center">
        <div class="reward">🏆</div>
        <h2>สรุปผลการผจญภัย</h2>
        <div class="bigscore">${t.score}<span style="font-size:1.2rem"> / 300 คะแนน</span></div>
        <div><span style="font-size:2rem">${r.icon}</span>
          <div style="font-family:var(--display);font-size:1.25rem">${esc(r.name)}</div>
          <div class="muted">${esc(r.note)}</div></div>
        <div class="summary">${boxes}</div>
        <div class="muted">ตอบถูกทั้งหมด ${t.correct} ข้อ · ตอบผิด ${t.wrong} ข้อ · คะแนนถูกบันทึกในระบบของครูเรียบร้อยแล้ว</div>
        <div id="lb" class="stack"><p class="muted">กำลังโหลดอันดับคะแนน…</p></div>
        <div class="row" style="justify-content:center"><button class="btn" id="tomap">กลับแผนที่เพื่อทบทวนเฉลย</button></div>
      </section>`);
    bindHud();
    document.getElementById('tomap').onclick = viewMap;
    confetti(140);
    document.getElementById('lb').innerHTML = await leaderboardHtml();
  }

  async function leaderboardHtml() {
    try {
      const rows = await MA.rpc('ma_leaderboard');
      if (!rows.length) return '<p class="muted">ยังไม่มีผู้เล่น เป็นคนแรกเลยสิ!</p>';
      const me = S.st && S.st.player;
      return `<h3>อันดับคะแนน 30 อันดับแรก</h3><div class="table-scroll"><table class="list">
        <tr><th>อันดับ</th><th>ชื่อ</th><th>ห้อง</th><th class="n">คะแนน</th><th>สถานะ</th></tr>
        ${rows.map((r, i) => `<tr class="${me && me.name === r.name && me.room === r.room ? 'me' : ''}">
          <td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(r.name)}</td><td>${esc(r.room)}</td>
          <td class="n">${r.total}</td><td>${r.finished ? 'เล่นจบแล้ว' : 'กำลังเล่น'}</td></tr>`).join('')}
        </table></div>`;
    } catch (ex) { return `<div class="msg">${esc(ex.message)}</div>`; }
  }

  async function showLeaderboard() {
    overlay.hidden = false;
    overlay.innerHTML = `<div class="card modal stack"><div id="lbm"><p class="muted">กำลังโหลด…</p></div>
      <div><button class="btn" id="ok">ปิด</button></div></div>`;
    document.getElementById('ok').onclick = closeOverlay;
    document.getElementById('lbm').innerHTML = await leaderboardHtml();
  }

  // ───────── เริ่มต้น ─────────
  async function boot() {
    if (!window.MA.configured) {
      show(`<section class="card stack"><h2>ยังไม่ได้เชื่อมต่อฐานข้อมูล</h2>
        <p>เกมนี้บันทึกคะแนนลงฐานข้อมูลออนไลน์ (Supabase) จึงต้องตั้งค่าก่อนใช้งานครั้งแรก</p>
        <ol class="rules"><li>สร้างโปรเจกต์ที่ supabase.com แล้วรันไฟล์ <code>supabase/setup.sql</code> ใน SQL Editor</li>
        <li>นำ Project URL และ anon key มาใส่ในไฟล์ <code>config.js</code></li>
        <li>เปิดหน้านี้ใหม่อีกครั้ง</li></ol>
        <p class="muted">ดูขั้นตอนละเอียดในไฟล์ README.md</p></section>`);
      return;
    }
    show('<p class="center" style="color:#fff;font-family:var(--display);font-size:1.3rem;margin-top:30vh">กำลังเปิดประตูสู่ดินแดนมัธยฐาน…</p>');
    try {
      S.questions = await MA.rpc('ma_get_questions');
      if (!S.questions.length) throw new Error('ยังไม่มีโจทย์ในฐานข้อมูล กรุณารัน supabase/setup.sql');
    } catch (ex) {
      show(`<section class="card stack"><h2>เชื่อมต่อฐานข้อมูลไม่สำเร็จ</h2><div class="msg">${esc(ex.message)}</div>
        <p class="muted">ตรวจสอบค่าใน config.js และตรวจว่ารัน supabase/setup.sql แล้ว</p>
        <div><button class="btn" onclick="location.reload()">ลองใหม่</button></div></section>`);
      return;
    }
    S.token = store.get(TOKEN_KEY);
    viewTitle();
  }
  boot();
})();
