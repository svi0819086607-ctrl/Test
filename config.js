// ตั้งค่าการเชื่อมต่อฐานข้อมูล Supabase
// นำค่าจาก Supabase > Project Settings > API มาวางในเครื่องหมายคำพูดด้านล่าง
// (anon / publishable key เปิดเผยได้ เพราะฐานข้อมูลอนุญาตให้เรียกได้เฉพาะฟังก์ชันที่กำหนดไว้เท่านั้น)
window.MA_CONFIG = {
  SUPABASE_URL: "",       // เช่น "https://abcdefghijkl.supabase.co"
  SUPABASE_ANON_KEY: "",  // เช่น "eyJhbGciOi..." หรือ "sb_publishable_..."
};
