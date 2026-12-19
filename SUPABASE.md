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
alter table public.qd_elo enable row level security;   -- ไม่มี policy = เข้าตารางตรง ๆ ไม่ได้ ต้องผ่านฟังก์ชันด้านล่างเท่านั้น

create or replace function public.qd_submit(p_id uuid, p_nick text, p_elo int, p_w int, p_l int)
returns void language sql security definer set search_path = public as $$
  insert into qd_elo (id, nick, elo, w, l)
  values (p_id, left(coalesce(nullif(trim(p_nick), ''), 'ผู้เล่น'), 16),
          greatest(100, least(3000, p_elo)), greatest(0, p_w), greatest(0, p_l))
  on conflict (id) do update
    set nick = excluded.nick, elo = excluded.elo, w = excluded.w, l = excluded.l, updated_at = now();
$$;

create or replace function public.qd_top()
returns table (nick text, elo int, w int, l int)
language sql security definer stable set search_path = public as $$
  select nick, elo, w, l from qd_elo order by elo desc, updated_at asc limit 50;
$$;

revoke all on function public.qd_submit(uuid, text, int, int, int) from public;
revoke all on function public.qd_top() from public;
grant execute on function public.qd_submit(uuid, text, int, int, int) to anon, authenticated;
grant execute on function public.qd_top() to anon, authenticated;
```

หมายเหตุ: ELO ถูกส่งมาจากเครื่องผู้เล่นเอง จึงปลอมได้ถ้าตั้งใจ (เหมาะกับเล่นในห้องเรียน)
ลบผู้เล่นออกจากตารางได้ที่ Supabase > Table Editor > `qd_elo`
