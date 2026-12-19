# ตารางอันดับรวมของ Quantum Duel (Supabase)

เกมที่เปิดจากเว็บสาธารณะจะอ่านค่าเชื่อมต่อจาก `../config.js` (ไฟล์เดียวกับที่ MEDIAN ADVENTURE ใช้)
แล้วเรียกฟังก์ชันสองตัวในฐานข้อมูล: `qd_submit` (บันทึกแถวของตัวเอง) และ `qd_top` (อ่าน 50 อันดับแรก)

ให้รัน SQL นี้ครั้งเดียวที่ Supabase > SQL Editor ของโปรเจกต์เดียวกับใน `config.js`:

```sql
create table if not exists public.qd_elo (
  id uuid primary key,
  nick text not null,
  elo int not null,
  w int not null default 0,
  l int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.qd_elo add column if not exists account boolean not null default false;
alter table public.qd_elo enable row level security;   -- ไม่มี policy = เข้าตารางตรง ๆ ไม่ได้ ต้องผ่านฟังก์ชันด้านล่างเท่านั้น

drop function if exists public.qd_top();
drop function if exists public.qd_submit(uuid, text, int, int, int);

-- ล็อกอินอยู่: แถวเป็นของบัญชี (auth.uid) · ไม่ได้ล็อกอิน: แถวเป็นของเบราว์เซอร์ (p_id) และแก้แถวของบัญชีไม่ได้
create function public.qd_submit(p_id uuid, p_nick text, p_elo int, p_w int, p_l int)
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid := coalesce(auth.uid(), p_id); v_acc boolean := auth.uid() is not null;
begin
  if v_id is null then return; end if;
  insert into qd_elo (id, nick, elo, w, l, account)
  values (v_id, left(coalesce(nullif(trim(p_nick), ''), 'ผู้เล่น'), 16),
          greatest(100, least(3000, p_elo)), greatest(0, p_w), greatest(0, p_l), v_acc)
  on conflict (id) do update
    set nick = excluded.nick, elo = excluded.elo, w = excluded.w, l = excluded.l, updated_at = now()
    where qd_elo.account = false or v_acc;
end $$;

create function public.qd_top()
returns table (nick text, elo int, w int, l int, account boolean)
language sql security definer stable set search_path = public as $$
  select nick, elo, w, l, account from qd_elo order by elo desc, updated_at asc limit 50;
$$;

create or replace function public.qd_me()
returns table (nick text, elo int, w int, l int)
language sql security definer stable set search_path = public as $$
  select nick, elo, w, l from qd_elo where id = auth.uid();
$$;

revoke all on function public.qd_submit(uuid, text, int, int, int) from public;
revoke all on function public.qd_top() from public;
revoke all on function public.qd_me() from public;
grant execute on function public.qd_submit(uuid, text, int, int, int) to anon, authenticated;
grant execute on function public.qd_top() to anon, authenticated;
grant execute on function public.qd_me() to authenticated;
```

หมายเหตุ: ELO ถูกส่งมาจากเครื่องผู้เล่นเอง จึงปลอมได้ถ้าตั้งใจ (เหมาะกับเล่นในห้องเรียน)
ลบผู้เล่นออกจากตารางได้ที่ Supabase > Table Editor > `qd_elo`

## ล็อกอินด้วย Google (ไม่บังคับ)

ปุ่มล็อกอินถูกซ่อนไว้ก่อน เมื่อทำ 3 ขั้นด้านล่างครบแล้ว ให้แก้ `on:false` เป็น `on:true` ใน `const Auth` ของ `index.html` ปุ่มจึงจะแสดง

1. Google Cloud Console > APIs & Services > Credentials > Create credentials > OAuth client ID (Web application)
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback` (คัดลอกได้จากหน้า Google provider ใน Supabase)
2. Supabase > Authentication > Providers > Google: เปิดใช้ แล้ววาง Client ID และ Client Secret
3. Supabase > Authentication > URL Configuration > Redirect URLs: เพิ่ม `https://svi0819086607-ctrl.github.io/Test/quantum-duel/`

เมื่อผู้เล่นล็อกอิน แถวในตารางจะผูกกับบัญชี (ELO ตามไปทุกเครื่อง) ถ้าไม่ล็อกอินก็ยังเล่นและขึ้นตารางได้ในฐานะเบราว์เซอร์เครื่องนั้น
