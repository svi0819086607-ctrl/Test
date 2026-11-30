// ตัวเชื่อมต่อฐานข้อมูล: เรียกฟังก์ชัน (RPC) บน Supabase เท่านั้น ไม่มีการอ่าน/เขียนตารางโดยตรง
(function () {
  const cfg = window.MA_CONFIG || {};
  const url = (cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (cfg.SUPABASE_ANON_KEY || '').trim();

  const MESSAGES = {
    INVALID_NAME: 'กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง',
    INVALID_ROOM: 'กรุณากรอกชั้น/ห้องให้ถูกต้อง เช่น ม.6/1',
    INVALID_NUMBER: 'เลขที่ต้องเป็นตัวเลข 1-99',
    INVALID_PIN: 'รหัส PIN ต้องเป็นตัวเลข 4 หลัก',
    PIN_MISMATCH: 'เลขที่นี้ของห้องนี้ลงทะเบียนไว้แล้ว และรหัส PIN ไม่ตรงกัน ถ้าลืมรหัสให้แจ้งครู',
    INVALID_TOKEN: 'ไม่พบข้อมูลผู้เล่น กรุณาลงทะเบียนใหม่',
    LEVEL_LOCKED: 'ต้องผ่านด่านก่อนหน้าให้ครบก่อน',
    WRONG_PASSWORD: 'รหัสผ่านไม่ถูกต้อง',
    PASSWORD_TOO_SHORT: 'รหัสผ่านใหม่ต้องยาวอย่างน้อย 6 ตัวอักษร',
  };

  async function rpc(fn, args) {
    const headers = { 'Content-Type': 'application/json', apikey: key };
    if (!key.startsWith('sb_')) headers.Authorization = 'Bearer ' + key;
    let res;
    try {
      res = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(args || {}) });
    } catch (e) {
      const err = new Error('เชื่อมต่ออินเทอร์เน็ตไม่ได้ กรุณาลองใหม่อีกครั้ง');
      err.code = 'NETWORK';
      throw err;
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const code = (body && body.message) || 'ERROR';
      const err = new Error(MESSAGES[code] || 'เกิดข้อผิดพลาดจากฐานข้อมูล: ' + code);
      err.code = code;
      throw err;
    }
    return body;
  }

  window.MA = { rpc, configured: !!(url && key) };
})();
