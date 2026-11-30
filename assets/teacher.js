// MEDIAN ADVENTURE — หน้าครู (Teacher Dashboard)
// ทุกคำขอส่งรหัสผ่านไปตรวจที่เซิร์ฟเวอร์ ไม่มีข้อมูลนักเรียนฝังอยู่ในหน้าเว็บ
(function () {
  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');
  const PW_KEY = 'ma_teacher_pw';
  const REFRESH_MS = 5000;
  const T = { pw: null, rows: [], search: '', room: '', sort: 'total_desc', timer: null, lastAt: null, confirmId: null };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const A = (name, cls) => ART.svg(name, cls);
  const tile = (name, tone = '') => `<span class="tile ${tone}">${A(name)}</span>`;
  const when = (s) => (s ? new Date(s).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '-');
  const session = {
    get() { try { return sessionStorage.getItem(PW_KEY); } catch { return null; } },
    set(v) { try { v === null ? sessionStorage.removeItem(PW_KEY) : sessionStorage.setItem(PW_KEY, v); } catch { /* ไม่เป็นไร */ } },
  };

  function viewLogin(note) {
    clearInterval(T.timer);
    app.innerHTML = `<section class="card stack" style="max-width:440px;margin:8vh auto 0">
      <div class="center">${A('owl', 'login-pic')}<h2>ระบบครู MEDIAN ADVENTURE</h2>
        <p class="muted" style="margin:4px 0 0">เข้าสู่ระบบเพื่อตรวจคะแนนนักเรียนทุกคน</p></div>
      <form id="login" class="stack">
        <div class="field"><label for="pw">รหัสผ่านครู</label>
          <input id="pw" type="password" autocomplete="current-password" required></div>
        <div id="err" class="msg" ${note ? '' : 'hidden'}>${esc(note || '')}</div>
        <button class="btn" id="go">เข้าสู่ระบบ</button>
      </form>
      <a class="center muted" href="index.html">กลับหน้าเกมนักเรียน</a></section>`;
    document.getElementById('login').onsubmit = async (e) => {
      e.preventDefault();
      const pw = document.getElementById('pw').value, err = document.getElementById('err'), go = document.getElementById('go');
      go.disabled = true;
      try {
        T.rows = await MA.rpc('ma_teacher_scores', { p_password: pw });
        T.pw = pw; session.set(pw); T.lastAt = new Date(); viewDash();
      } catch (ex) { err.textContent = ex.message; err.hidden = false; go.disabled = false; }
    };
  }

  function filtered() {
    const s = T.search.trim().toLowerCase();
    let rows = T.rows.filter((r) => (!T.room || r.room === T.room) &&
      (!s || r.name.toLowerCase().includes(s) || String(r.number) === s));
    const by = {
      total_desc: (a, b) => b.total - a.total || a.room.localeCompare(b.room, 'th') || a.number - b.number,
      total_asc: (a, b) => a.total - b.total || a.room.localeCompare(b.room, 'th') || a.number - b.number,
      room: (a, b) => a.room.localeCompare(b.room, 'th', { numeric: true }) || a.number - b.number,
      name: (a, b) => a.name.localeCompare(b.name, 'th'),
      recent: (a, b) => new Date(b.last_active_at) - new Date(a.last_active_at),
    }[T.sort];
    return rows.sort(by);
  }

  function viewDash() {
    app.innerHTML = `
      <div class="hud">
        <div class="who">${A('owl', 'avatar')}<div>ระบบครู MEDIAN ADVENTURE<small>การหามัธยฐานจากตารางแจกแจงความน่าจะเป็น ม.6</small></div></div>
        <div class="chips">
          <span class="live"><i></i><span id="last"></span></span>
          <button class="btn ghost small" id="chpw">${A('iKey', 'i')} เปลี่ยนรหัสผ่าน</button>
          <button class="btn ghost small" id="logout">${A('iLogout', 'i')} ออกจากระบบ</button>
        </div>
      </div>
      <div class="stack">
        <div class="stats" id="stats"></div>
        <section class="card stack">
          <div class="tools">
            <div class="field"><label for="search">ค้นหาชื่อหรือเลขที่</label><div class="with-icon">${A('iSearch', 'i')}<input id="search" placeholder="พิมพ์ชื่อนักเรียน"></div></div>
            <div class="field"><label for="room">ห้องเรียน</label><select id="room"></select></div>
            <div class="field"><label for="sort">เรียงลำดับ</label><select id="sort">
              <option value="total_desc">คะแนนรวม มากไปน้อย</option>
              <option value="total_asc">คะแนนรวม น้อยไปมาก</option>
              <option value="room">ห้องและเลขที่</option>
              <option value="name">ชื่อ</option>
              <option value="recent">เล่นล่าสุด</option></select></div>
            <button class="btn gold" id="csv">${A('iDownload', 'i')} ดาวน์โหลด CSV</button>
          </div>
          <div class="table-scroll" id="tbl"></div>
        </section>
      </div>`;
    document.getElementById('search').oninput = (e) => { T.search = e.target.value; paint(); };
    document.getElementById('room').onchange = (e) => { T.room = e.target.value; paint(); };
    document.getElementById('sort').onchange = (e) => { T.sort = e.target.value; paint(); };
    document.getElementById('csv').onclick = downloadCsv;
    document.getElementById('logout').onclick = () => { T.pw = null; session.set(null); viewLogin(); };
    document.getElementById('chpw').onclick = changePassword;
    document.getElementById('tbl').onclick = onTableClick;
    paint();
    clearInterval(T.timer);
    T.timer = setInterval(refresh, REFRESH_MS);
  }

  async function refresh() {
    if (!T.pw || document.hidden) return;
    try {
      T.rows = await MA.rpc('ma_teacher_scores', { p_password: T.pw });
      T.lastAt = new Date(); paint();
    } catch (ex) {
      if (ex.code === 'WRONG_PASSWORD') { T.pw = null; session.set(null); viewLogin('รหัสผ่านถูกเปลี่ยน กรุณาเข้าสู่ระบบใหม่'); }
      else document.getElementById('last').textContent = 'เชื่อมต่อไม่ได้ กำลังลองใหม่…';
    }
  }

  function paint() {
    const roomSel = document.getElementById('room');
    if (!roomSel) return;
    const rooms = [...new Set(T.rows.map((r) => r.room))].sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
    if (T.room && !rooms.includes(T.room)) T.room = '';
    roomSel.innerHTML = `<option value="">ทุกห้อง</option>` + rooms.map((r) => `<option value="${esc(r)}" ${r === T.room ? 'selected' : ''}>${esc(r)}</option>`).join('');
    document.getElementById('sort').value = T.sort;
    document.getElementById('last').textContent = 'อัปเดตอัตโนมัติ · ล่าสุด ' + (T.lastAt ? T.lastAt.toLocaleTimeString('th-TH') : '-');

    const rows = filtered();
    const totals = rows.map((r) => r.total);
    const avg = rows.length ? (totals.reduce((a, b) => a + b, 0) / rows.length).toFixed(1) : '-';
    const stat = (icon, tone, label, val) => `<div class="stat">${tile(icon, tone)}<div><span>${label}</span><b>${val}</b></div></div>`;
    document.getElementById('stats').innerHTML =
      stat('iUsers', 'violet', 'นักเรียนที่เข้าเล่น', rows.length + ' คน') +
      stat('iFlag', 'green', 'เล่นจบแล้ว', rows.filter((r) => r.finished).length + ' คน') +
      stat('iChart', 'blue', 'คะแนนเฉลี่ย (เต็ม 300)', avg) +
      stat('iUp', 'gold', 'คะแนนสูงสุด', rows.length ? Math.max(...totals) : '-') +
      stat('iDown', 'rose', 'คะแนนต่ำสุด', rows.length ? Math.min(...totals) : '-');

    document.getElementById('tbl').innerHTML = rows.length ? `<table class="list teacher">
      <tr><th>ลำดับ</th><th>ชื่อ-นามสกุล</th><th>ชั้น/ห้อง</th><th class="n">เลขที่</th>
        <th class="n">ด่าน 1</th><th class="n">ด่าน 2</th><th class="n">ด่าน 3</th><th class="n">รวม (300)</th>
        <th class="n">ตอบถูก</th><th>สถานะ</th><th>เล่นล่าสุด</th><th></th></tr>
      ${rows.map((r, i) => `<tr>
        <td>${T.sort === 'total_desc' && i < 3 ? `<span class="rk rk${i + 1}">${i + 1}</span>` : i + 1}</td><td class="name">${esc(r.name)}</td><td>${esc(r.room)}</td><td class="n">${r.number}</td>
        <td class="n">${r.l1}</td><td class="n">${r.l2}</td><td class="n">${r.l3}</td><td class="n"><b>${r.total}</b></td>
        <td class="n">${r.correct}/${r.answered}</td>
        <td><span class="pill ${r.finished ? 'done' : 'playing'}">${r.finished ? 'เล่นจบแล้ว' : 'กำลังเล่น'}</span></td>
        <td>${when(r.last_active_at)}</td>
        <td>${T.confirmId === r.id
          ? `<button class="btn danger small" data-act="del" data-id="${r.id}">ยืนยันลบ</button> <button class="btn ghost small" data-act="cancel">ยกเลิก</button>`
          : `<button class="btn ghost small" data-act="detail" data-id="${r.id}">${A('iHistory', 'i')} ประวัติ</button> <button class="btn ghost small" data-act="ask" data-id="${r.id}">${A('iTrash', 'i')} ลบ</button>`}</td>
      </tr>`).join('')}</table>`
      : `<p class="muted center">${T.rows.length ? 'ไม่พบนักเรียนตามเงื่อนไขที่ค้นหา' : 'ยังไม่มีนักเรียนเข้าเล่น เมื่อมีนักเรียนลงทะเบียน รายชื่อจะปรากฏที่นี่โดยอัตโนมัติ'}</p>`;
  }

  async function onTableClick(e) {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const id = b.dataset.id, act = b.dataset.act;
    if (act === 'ask') { T.confirmId = id; paint(); }
    else if (act === 'cancel') { T.confirmId = null; paint(); }
    else if (act === 'del') {
      b.disabled = true;
      try { await MA.rpc('ma_teacher_delete_player', { p_password: T.pw, p_player: id }); T.confirmId = null; await refresh(); }
      catch (ex) { b.disabled = false; b.textContent = ex.message; }
    } else if (act === 'detail') showDetail(T.rows.find((r) => r.id === id));
  }

  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ''; }

  async function showDetail(r) {
    overlay.hidden = false;
    overlay.innerHTML = `<div class="card modal stack" style="width:min(820px,100%);text-align:left">
      <div><h2>${esc(r.name)}</h2><div class="muted">${esc(r.room)} เลขที่ ${r.number} · เริ่มเล่น ${when(r.started_at)} · ${r.finished ? 'เล่นจบ ' + when(r.finished_at) : 'ยังเล่นไม่จบ'}</div></div>
      <div id="dt"><p class="muted">กำลังโหลดประวัติการตอบ…</p></div>
      <div class="center"><button class="btn" id="ok">ปิด</button></div></div>`;
    document.getElementById('ok').onclick = closeOverlay;
    try {
      const a = await MA.rpc('ma_teacher_player', { p_password: T.pw, p_player: r.id });
      document.getElementById('dt').innerHTML = a.length ? `<div class="table-scroll"><table class="list">
        <tr><th>ด่าน-ข้อ</th><th>คำถาม</th><th>คำตอบของนักเรียน</th><th>ผล</th><th class="n">คะแนน</th><th>เวลาที่ตอบ</th></tr>
        ${a.map((x) => `<tr><td>${x.level}-${x.seq}</td><td>${esc(x.prompt)}</td>
          <td>${esc(x.chosen)}${x.correct ? '' : `<div class="muted">เฉลย: ${esc(x.right)}</div>`}</td>
          <td><span class="pill ${x.correct ? 'done' : 'playing'}">${x.correct ? 'ถูก' : 'ผิด'}</span></td>
          <td class="n">${x.points}</td><td style="white-space:nowrap">${when(x.answered_at)}</td></tr>`).join('')}
        </table></div>` : '<p class="muted">ยังไม่ได้ตอบคำถามข้อใด</p>';
    } catch (ex) { document.getElementById('dt').innerHTML = `<div class="msg">${esc(ex.message)}</div>`; }
  }

  function changePassword() {
    overlay.hidden = false;
    overlay.innerHTML = `<div class="card modal stack" style="text-align:left">
      <h2 class="center">เปลี่ยนรหัสผ่านครู</h2>
      <form id="pwf" class="stack">
        <div class="field"><label for="np">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</label><input id="np" type="password" autocomplete="new-password" required></div>
        <div class="field"><label for="np2">ยืนยันรหัสผ่านใหม่</label><input id="np2" type="password" autocomplete="new-password" required></div>
        <div id="pwerr" class="msg" hidden></div>
        <div class="row spread"><button type="button" class="btn ghost" id="cancel">ยกเลิก</button><button class="btn">บันทึก</button></div>
      </form></div>`;
    document.getElementById('cancel').onclick = closeOverlay;
    document.getElementById('pwf').onsubmit = async (e) => {
      e.preventDefault();
      const np = document.getElementById('np').value, err = document.getElementById('pwerr');
      if (np !== document.getElementById('np2').value) { err.textContent = 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน'; err.hidden = false; return; }
      try {
        await MA.rpc('ma_teacher_set_password', { p_password: T.pw, p_new: np });
        T.pw = np; session.set(np);
        overlay.innerHTML = `<div class="card modal stack"><h2>เปลี่ยนรหัสผ่านแล้ว</h2><div><button class="btn" id="ok">ปิด</button></div></div>`;
        document.getElementById('ok').onclick = closeOverlay;
      } catch (ex) { err.textContent = ex.message; err.hidden = false; }
    };
  }

  function downloadCsv() {
    const head = ['ลำดับ', 'ชื่อ-นามสกุล', 'ชั้น/ห้อง', 'เลขที่', 'คะแนนด่านที่ 1', 'คะแนนด่านที่ 2', 'คะแนนด่านที่ 3',
      'คะแนนรวม (300)', 'จำนวนข้อที่ตอบถูก', 'จำนวนข้อที่ตอบแล้ว', 'สถานะ', 'เริ่มเล่น', 'เล่นล่าสุด', 'เล่นจบเมื่อ'];
    // ใส่ ' นำหน้าค่าที่ขึ้นต้นด้วยเครื่องหมายสูตร เพื่อไม่ให้ Excel ตีความชื่อที่นักเรียนพิมพ์เป็นสูตร
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const lines = [head, ...filtered().map((r, i) => [i + 1, r.name, r.room, r.number, r.l1, r.l2, r.l3, r.total, r.correct, r.answered,
      r.finished ? 'เล่นจบแล้ว' : 'กำลังเล่น', when(r.started_at), when(r.last_active_at), when(r.finished_at)])];
    const csv = '﻿' + lines.map((l) => l.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `median-adventure-คะแนน-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  (async function boot() {
    document.getElementById('scene').innerHTML = ART.scene('cave');
    if (!window.MA.configured) {
      app.innerHTML = `<section class="card stack"><h2>ยังไม่ได้เชื่อมต่อฐานข้อมูล</h2>
        <p>กรุณาตั้งค่า Supabase ในไฟล์ <code>config.js</code> ตามขั้นตอนใน README.md ก่อน</p></section>`;
      return;
    }
    const saved = session.get();
    if (saved) {
      try { T.rows = await MA.rpc('ma_teacher_scores', { p_password: saved }); T.pw = saved; T.lastAt = new Date(); return viewDash(); }
      catch { session.set(null); }
    }
    viewLogin();
  })();
})();
