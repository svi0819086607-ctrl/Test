-- ════════════════════════════════════════════════════════════════════
--  MEDIAN ADVENTURE : ผจญภัยพิชิตดินแดนมัธยฐาน
--  สคริปต์ติดตั้งฐานข้อมูล Supabase (PostgreSQL)
--
--  วิธีใช้: เปิด Supabase > SQL Editor > New query > วางทั้งไฟล์นี้ > Run
--  รันซ้ำได้ ข้อมูลคะแนนเดิมไม่หาย
--
--  หลักความปลอดภัย
--   • ทุกตารางเปิด RLS และไม่มี policy ใด ๆ  → เบราว์เซอร์อ่าน/เขียนตารางตรง ๆ ไม่ได้
--   • นักเรียนทำได้อย่างเดียวคือเรียกฟังก์ชัน ma_submit_answer ซึ่ง "ตรวจคำตอบและให้คะแนนบนเซิร์ฟเวอร์"
--   • เฉลยไม่ถูกส่งไปที่เบราว์เซอร์จนกว่าจะตอบข้อนั้นแล้ว
--   • หนึ่งคนตอบหนึ่งข้อได้ครั้งเดียว (unique constraint) ส่งซ้ำคะแนนไม่เพิ่ม
--   • หน้าครูต้องส่งรหัสผ่านทุกครั้ง และตรวจรหัสบนเซิร์ฟเวอร์
-- ════════════════════════════════════════════════════════════════════

create table if not exists public.ma_settings (
  key   text primary key,
  value text not null
);

create table if not exists public.ma_questions (
  id       int primary key,
  level    int  not null,
  seq      int  not null,
  content  jsonb not null,          -- ส่วนที่นักเรียนเห็น (โจทย์ ตาราง ตัวเลือก คำใบ้)
  answer   int  not null,           -- ลำดับตัวเลือกที่ถูก (0-3)  ไม่ส่งให้เบราว์เซอร์ก่อนตอบ
  solution text not null,           -- เฉลยพร้อมวิธีทำ
  points   int  not null default 20
);

create table if not exists public.ma_players (
  id             uuid primary key default gen_random_uuid(),
  token          uuid not null unique default gen_random_uuid(),  -- กุญแจลับประจำเครื่องของนักเรียน
  full_name      text not null,
  room           text not null,
  student_no     int  not null,
  pin_hash       text not null,
  started_at     timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  finished_at    timestamptz,
  unique (room, student_no)
);

create table if not exists public.ma_answers (
  id          bigint generated always as identity primary key,
  player_id   uuid not null references public.ma_players(id) on delete cascade,
  question_id int  not null references public.ma_questions(id),
  choice      int  not null,
  is_correct  boolean not null,
  points      int  not null,
  answered_at timestamptz not null default now(),
  unique (player_id, question_id)   -- ป้องกันการส่งคำตอบ/คะแนนซ้ำ
);

alter table public.ma_settings  enable row level security;
alter table public.ma_questions enable row level security;
alter table public.ma_players   enable row level security;
alter table public.ma_answers   enable row level security;

revoke all on public.ma_settings, public.ma_questions, public.ma_players, public.ma_answers
  from anon, authenticated;

-- ───────────────────────── ฟังก์ชันภายใน ─────────────────────────

create or replace function public.ma_hash(p text) returns text
language sql immutable set search_path = public, pg_catalog as $$
  select encode(sha256(convert_to('median-adventure:' || coalesce(p, ''), 'UTF8')), 'hex')
$$;

create or replace function public.ma_check_teacher(p_password text) returns void
language plpgsql stable security definer set search_path = public, pg_catalog as $$
begin
  if not exists (select 1 from ma_settings
                 where key = 'teacher_password_hash' and value = ma_hash(p_password)) then
    raise exception 'WRONG_PASSWORD';
  end if;
end $$;

-- สถานะทั้งหมดของผู้เล่นหนึ่งคน (เฉลยจะมีเฉพาะข้อที่ตอบแล้ว)
create or replace function public.ma_state(p_player uuid) returns json
language sql stable security definer set search_path = public, pg_catalog as $$
  select json_build_object(
    'player', json_build_object('name', p.full_name, 'room', p.room, 'number', p.student_no),
    'finished', p.finished_at is not null,
    'answers', coalesce((
      select json_agg(json_build_object(
               'qid', a.question_id, 'level', q.level, 'choice', a.choice,
               'correct', a.is_correct, 'points', a.points,
               'answer', q.answer, 'solution', q.solution) order by q.level, q.seq)
      from ma_answers a join ma_questions q on q.id = a.question_id
      where a.player_id = p.id), '[]'::json)
  )
  from ma_players p where p.id = p_player
$$;

-- ───────────────────────── ฟังก์ชันสำหรับนักเรียน ─────────────────────────

create or replace function public.ma_get_questions() returns json
language sql stable security definer set search_path = public, pg_catalog as $$
  select coalesce(json_agg(
           content || jsonb_build_object('id', id, 'level', level, 'seq', seq, 'points', points)
           order by level, seq), '[]'::json)
  from ma_questions
$$;

create or replace function public.ma_register(p_name text, p_room text, p_number int, p_pin text)
returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_room text := upper(regexp_replace(coalesce(p_room, ''), '\s+', '', 'g'));
  pl ma_players;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'INVALID_NAME'; end if;
  if char_length(v_room) < 1 or char_length(v_room) > 12 then raise exception 'INVALID_ROOM'; end if;
  if p_number is null or p_number < 1 or p_number > 99 then raise exception 'INVALID_NUMBER'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'INVALID_PIN'; end if;

  select * into pl from ma_players where room = v_room and student_no = p_number;
  if found then
    if pl.pin_hash <> ma_hash(pl.id::text || p_pin) then raise exception 'PIN_MISMATCH'; end if;
    update ma_players set last_active_at = now() where id = pl.id;
  else
    insert into ma_players (full_name, room, student_no, pin_hash)
    values (v_name, v_room, p_number, '') returning * into pl;
    update ma_players set pin_hash = ma_hash(pl.id::text || p_pin) where id = pl.id;
  end if;
  return json_build_object('token', pl.token, 'state', ma_state(pl.id));
end $$;

create or replace function public.ma_get_state(p_token uuid) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_id uuid;
begin
  select id into v_id from ma_players where token = p_token;
  if not found then raise exception 'INVALID_TOKEN'; end if;
  return ma_state(v_id);
end $$;

create or replace function public.ma_submit_answer(p_token uuid, p_question int, p_choice int)
returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  pl ma_players;
  q  ma_questions;
  v_inserted int;
  v_done boolean;
begin
  select * into pl from ma_players where token = p_token;
  if not found then raise exception 'INVALID_TOKEN'; end if;
  select * into q from ma_questions where id = p_question;
  if not found then raise exception 'INVALID_QUESTION'; end if;
  if p_choice is null or p_choice < 0 or p_choice > 3 then raise exception 'INVALID_CHOICE'; end if;

  -- ต้องทำด่านก่อนหน้าให้ครบก่อน
  if (select count(*) from ma_answers a join ma_questions x on x.id = a.question_id
      where a.player_id = pl.id and x.level < q.level)
     < (select count(*) from ma_questions where level < q.level) then
    raise exception 'LEVEL_LOCKED';
  end if;

  insert into ma_answers (player_id, question_id, choice, is_correct, points)
  values (pl.id, q.id, p_choice, p_choice = q.answer,
          case when p_choice = q.answer then q.points else 0 end)
  on conflict (player_id, question_id) do nothing;
  get diagnostics v_inserted = row_count;

  v_done := (select count(*) from ma_answers where player_id = pl.id)
            >= (select count(*) from ma_questions);
  update ma_players
     set last_active_at = now(),
         finished_at = case when v_done then coalesce(finished_at, now()) else finished_at end
   where id = pl.id;

  return json_build_object('duplicate', v_inserted = 0, 'state', ma_state(pl.id));
end $$;

create or replace function public.ma_leaderboard() returns json
language sql stable security definer set search_path = public, pg_catalog as $$
  select coalesce(json_agg(t order by t.total desc, t.finished desc, t.last_at), '[]'::json)
  from (
    select p.full_name as name, p.room,
           coalesce(sum(a.points), 0)::int as total,
           (p.finished_at is not null) as finished,
           coalesce(p.finished_at, p.last_active_at) as last_at
    from ma_players p left join ma_answers a on a.player_id = p.id
    group by p.id
    order by 3 desc, 4 desc, 5
    limit 30
  ) t
$$;

-- ───────────────────────── ฟังก์ชันสำหรับครู ─────────────────────────

create or replace function public.ma_teacher_scores(p_password text) returns json
language plpgsql stable security definer set search_path = public, pg_catalog as $$
begin
  perform ma_check_teacher(p_password);
  return (
    select coalesce(json_agg(t order by t.room, t.number), '[]'::json)
    from (
      select p.id, p.full_name as name, p.room, p.student_no as number,
             coalesce(sum(a.points) filter (where q.level = 1), 0)::int as l1,
             coalesce(sum(a.points) filter (where q.level = 2), 0)::int as l2,
             coalesce(sum(a.points) filter (where q.level = 3), 0)::int as l3,
             coalesce(sum(a.points), 0)::int as total,
             count(a.id) filter (where a.is_correct)::int as correct,
             count(a.id)::int as answered,
             (p.finished_at is not null) as finished,
             p.started_at, p.last_active_at, p.finished_at
      from ma_players p
      left join ma_answers a on a.player_id = p.id
      left join ma_questions q on q.id = a.question_id
      group by p.id
    ) t
  );
end $$;

create or replace function public.ma_teacher_player(p_password text, p_player uuid) returns json
language plpgsql stable security definer set search_path = public, pg_catalog as $$
begin
  perform ma_check_teacher(p_password);
  return (
    select coalesce(json_agg(json_build_object(
             'level', q.level, 'seq', q.seq, 'prompt', q.content->>'prompt',
             'chosen', q.content->'choices'->>a.choice,
             'right', q.content->'choices'->>q.answer,
             'correct', a.is_correct, 'points', a.points, 'answered_at', a.answered_at)
             order by q.level, q.seq), '[]'::json)
    from ma_answers a join ma_questions q on q.id = a.question_id
    where a.player_id = p_player
  );
end $$;

create or replace function public.ma_teacher_delete_player(p_password text, p_player uuid) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  perform ma_check_teacher(p_password);
  delete from ma_players where id = p_player;
  return json_build_object('ok', true);
end $$;

create or replace function public.ma_teacher_set_password(p_password text, p_new text) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  perform ma_check_teacher(p_password);
  if p_new is null or char_length(p_new) < 6 then raise exception 'PASSWORD_TOO_SHORT'; end if;
  update ma_settings set value = ma_hash(p_new) where key = 'teacher_password_hash';
  return json_build_object('ok', true);
end $$;

-- ───────────────────────── สิทธิ์การเรียกใช้ ─────────────────────────

revoke execute on function
  public.ma_hash(text), public.ma_check_teacher(text), public.ma_state(uuid)
  from public, anon, authenticated;

grant execute on function
  public.ma_get_questions(),
  public.ma_register(text, text, int, text),
  public.ma_get_state(uuid),
  public.ma_submit_answer(uuid, int, int),
  public.ma_leaderboard(),
  public.ma_teacher_scores(text),
  public.ma_teacher_player(text, uuid),
  public.ma_teacher_delete_player(text, uuid),
  public.ma_teacher_set_password(text, text)
  to anon, authenticated;

-- รหัสผ่านครูเริ่มต้น: teacher1234  (เปลี่ยนได้ที่หน้าครู > เปลี่ยนรหัสผ่าน)
-- การรันไฟล์นี้ซ้ำจะไม่รีเซ็ตรหัสผ่านที่เปลี่ยนไปแล้ว
insert into public.ma_settings (key, value)
values ('teacher_password_hash', public.ma_hash('teacher1234'))
on conflict (key) do nothing;

-- ───────────────────────── โจทย์ 15 ข้อ (สร้างจาก tools/questions.mjs) ─────────────────────────
insert into public.ma_questions (id, level, seq, content, answer, solution, points) values
  (101, 1, 1, '{"story":"ภูตป่าโยนเหรียญวิเศษ 2 ครั้ง แล้วให้ X แทนจำนวนครั้งที่เหรียญออกหัว","table":{"xs":[0,1,2],"ps":["0.25","0.50","0.25"]},"prompt":"ข้อใดกล่าวถึงตัวแปรสุ่ม X ได้ถูกต้อง","choices":["X คือความน่าจะเป็นของเหตุการณ์ มีค่าเป็น 0.25, 0.50 และ 0.25","X คือปริภูมิตัวอย่าง {HH, HT, TH, TT}","X คือฟังก์ชันที่กำหนดจำนวนจริงให้กับผลลัพธ์แต่ละตัวของการทดลองสุ่ม ค่าที่เป็นไปได้คือ 0, 1, 2","X มีค่าที่แน่นอนเพียงค่าเดียวซึ่งรู้ได้ก่อนโยนเหรียญ"],"hint":"ตัวแปรสุ่มไม่ใช่ความน่าจะเป็น และไม่ใช่ปริภูมิตัวอย่าง ลองดูแถวบนของตารางว่า X มีค่าอะไรได้บ้าง","cumFill":false}'::jsonb, 2, 'ตัวแปรสุ่มคือฟังก์ชันจากปริภูมิตัวอย่างไปยังเซตของจำนวนจริง
HH → 2, HT → 1, TH → 1, TT → 0
ดังนั้นค่าที่เป็นไปได้ของ X คือ 0, 1, 2 ส่วน 0.25, 0.50, 0.25 เป็นค่าของ P(X = x) ไม่ใช่ค่าของ X', 20),
  (102, 1, 2, '{"story":"ให้ X แทนจำนวนผลไม้วิเศษที่นักเดินทางเก็บได้จากต้นไม้หนึ่งต้น","table":{"xs":[1,2,3,4],"ps":["0.1","0.3","0.4","0.2"]},"prompt":"P(X = 3) มีค่าเท่าใด","choices":["0.1","0.3","0.4","0.2"],"hint":"หาช่อง x = 3 ในแถวบน แล้วอ่านค่าที่อยู่ใต้ช่องนั้น","cumFill":false}'::jsonb, 2, 'อ่านจากตารางตรงคอลัมน์ x = 3 จะได้ P(X = 3) = 0.4', 20),
  (103, 1, 3, '{"story":"ตารางบนแผ่นหินโบราณมีตัวเลขเลือนหายไปหนึ่งช่อง เขียนแทนด้วย k","table":{"xs":[0,1,2,3],"ps":["0.15","0.35","k","0.20"]},"prompt":"ถ้าตารางนี้เป็นตารางแจกแจงความน่าจะเป็นของ X แล้ว k มีค่าเท่าใด","choices":["0.25","0.30","0.35","0.40"],"hint":"ผลรวมของความน่าจะเป็นทุกค่าของตัวแปรสุ่มต้องเท่ากับ 1","cumFill":false}'::jsonb, 1, 'ผลรวมของความน่าจะเป็นต้องเท่ากับ 1
0.15 + 0.35 + k + 0.20 = 1
0.70 + k = 1
k = 0.30', 20),
  (104, 1, 4, '{"story":"ให้ X แทนจำนวนกุญแจที่พบในหีบสมบัติหนึ่งใบ","table":{"xs":[1,2,3,4,5],"ps":["0.10","0.20","0.30","0.25","0.15"]},"prompt":"ความน่าจะเป็นสะสม P(X ≤ 3) มีค่าเท่าใด","choices":["0.30","0.50","0.60","0.85"],"hint":"P(X ≤ 3) คือผลบวกของความน่าจะเป็นตั้งแต่ค่าน้อยสุดจนถึง x = 3","cumFill":false}'::jsonb, 2, 'P(X ≤ 3) = P(X = 1) + P(X = 2) + P(X = 3)
= 0.10 + 0.20 + 0.30
= 0.60', 20),
  (105, 1, 5, '{"story":"ให้ X แทนจำนวนเหรียญทองที่ได้จากการเปิดกล่องสุ่มหนึ่งกล่อง","table":{"xs":[0,1,2,3,4],"ps":["0.05","0.25","0.30","0.25","0.15"]},"prompt":"P(X ≤ 2) และ P(X > 2) มีค่าเท่าใดตามลำดับ","choices":["0.30 และ 0.70","0.55 และ 0.45","0.60 และ 0.60","0.60 และ 0.40"],"hint":"หา P(X ≤ 2) โดยบวกสะสมสามช่องแรก แล้วใช้ P(X > 2) = 1 − P(X ≤ 2)","cumFill":false}'::jsonb, 3, 'P(X ≤ 2) = 0.05 + 0.25 + 0.30 = 0.60
P(X > 2) = 1 − P(X ≤ 2) = 1 − 0.60 = 0.40', 20),
  (201, 2, 1, '{"story":"ผนังถ้ำสลักตารางของ X ซึ่งแทนจำนวนคริสตัลที่ขุดพบในหนึ่งชั่วโมง","table":{"xs":[1,2,3,4],"ps":["0.1","0.3","0.4","0.2"]},"prompt":"มัธยฐานของตัวแปรสุ่ม X คือค่าใด","choices":["1","2","3","4"],"hint":"บวกสะสมจากซ้ายไปขวา แล้วหาช่องแรกที่ค่าสะสมไม่น้อยกว่า 0.5","cumFill":true}'::jsonb, 2, 'ความน่าจะเป็นสะสม
P(X ≤ 1) = 0.1
P(X ≤ 2) = 0.4
P(X ≤ 3) = 0.8  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
P(X ≤ 4) = 1.0
ดังนั้นมัธยฐานของ X คือ 3', 20),
  (202, 2, 2, '{"story":"ให้ X แทนจำนวนค้างคาวที่บินผ่านปากถ้ำในหนึ่งนาที","table":{"xs":[0,1,2,3,4],"ps":["0.10","0.30","0.15","0.20","0.25"]},"prompt":"มัธยฐานของตัวแปรสุ่ม X คือค่าใด","choices":["1","2","3","4"],"hint":"ระวัง! ค่าที่มีความน่าจะเป็นมากที่สุด (ฐานนิยม) ไม่จำเป็นต้องเป็นมัธยฐาน ให้ดูที่ค่าสะสม","cumFill":true}'::jsonb, 1, 'ความน่าจะเป็นสะสม
P(X ≤ 0) = 0.10
P(X ≤ 1) = 0.40
P(X ≤ 2) = 0.55  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
P(X ≤ 3) = 0.75
P(X ≤ 4) = 1.00
ดังนั้นมัธยฐานของ X คือ 2 (ส่วน x = 1 เป็นค่าที่มีความน่าจะเป็นมากที่สุด ไม่ใช่มัธยฐาน)', 20),
  (203, 2, 3, '{"story":"ให้ X แทนแต้มที่ได้จากการหมุนวงล้อหินหนึ่งครั้ง","table":{"xs":[2,4,6,8,10],"ps":["0.30","0.25","0.20","0.15","0.10"]},"prompt":"มัธยฐานของตัวแปรสุ่ม X คือค่าใด","choices":["2","4","6","8"],"hint":"มัธยฐานคือ \"ค่าของ X\" ในแถวบน ไม่ใช่ลำดับที่ของช่อง","cumFill":true}'::jsonb, 1, 'ความน่าจะเป็นสะสม
P(X ≤ 2) = 0.30
P(X ≤ 4) = 0.55  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
P(X ≤ 6) = 0.75
P(X ≤ 8) = 0.90
P(X ≤ 10) = 1.00
ดังนั้นมัธยฐานของ X คือ 4', 20),
  (204, 2, 4, '{"story":"ให้ X แทนน้ำหนัก (กรัม) ของก้อนแร่ที่สุ่มหยิบจากรถเข็น","table":{"xs":[10,20,30,40,50],"ps":["0.05","0.20","0.20","0.35","0.20"]},"prompt":"ค่าความน่าจะเป็นสะสมที่ไม่น้อยกว่า 0.5 เป็นครั้งแรกคือค่าใด และมัธยฐานของ X คือค่าใด","choices":["P(X ≤ 30) = 0.45 มัธยฐานคือ 30","P(X ≤ 40) = 0.80 มัธยฐานคือ 40","P(X ≤ 40) = 0.35 มัธยฐานคือ 40","P(X ≤ 50) = 1.00 มัธยฐานคือ 50"],"hint":"0.45 ยังน้อยกว่า 0.5 จึงต้องบวกสะสมต่อไปอีกหนึ่งช่อง","cumFill":true}'::jsonb, 1, 'ความน่าจะเป็นสะสม
P(X ≤ 10) = 0.05
P(X ≤ 20) = 0.25
P(X ≤ 30) = 0.45  (ยังน้อยกว่า 0.5)
P(X ≤ 40) = 0.80  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
P(X ≤ 50) = 1.00
ดังนั้นมัธยฐานของ X คือ 40', 20),
  (205, 2, 5, '{"story":"ประตูถ้ำบานสุดท้ายมีลูกเต๋าหินถ่วงน้ำหนัก ให้ X แทนแต้มที่ออก","table":{"xs":[1,2,3,4,5,6],"ps":["0.25","0.05","0.15","0.20","0.20","0.15"]},"prompt":"มัธยฐานของตัวแปรสุ่ม X คือค่าใด","choices":["1","3","3.5","4"],"hint":"ลูกเต๋าลูกนี้ไม่เที่ยงตรง จึงใช้ค่ากึ่งกลาง 3.5 ไม่ได้ ต้องดูค่าสะสมจากตาราง","cumFill":true}'::jsonb, 3, 'ความน่าจะเป็นสะสม
P(X ≤ 1) = 0.25
P(X ≤ 2) = 0.30
P(X ≤ 3) = 0.45
P(X ≤ 4) = 0.65  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
P(X ≤ 5) = 0.85
P(X ≤ 6) = 1.00
ดังนั้นมัธยฐานของ X คือ 4', 20),
  (301, 3, 1, '{"story":"ร้านกาแฟหน้าปราสาทบันทึกข้อมูลการขาย ให้ X แทนจำนวนแก้วที่ลูกค้าหนึ่งคนสั่ง","table":{"xs":[1,2,3,4,5],"ps":["0.35","0.30","0.20","0.10","0.05"]},"prompt":"มัธยฐานของจำนวนแก้วที่ลูกค้าหนึ่งคนสั่งคือเท่าใด","choices":["1 แก้ว","2 แก้ว","3 แก้ว","2.5 แก้ว"],"hint":"แม้ลูกค้าสั่ง 1 แก้วบ่อยที่สุด แต่ค่าสะสมที่ x = 1 ยังไม่ถึง 0.5","cumFill":false}'::jsonb, 1, 'ความน่าจะเป็นสะสม
P(X ≤ 1) = 0.35
P(X ≤ 2) = 0.65  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
ดังนั้นมัธยฐานคือ 2 แก้ว
หมายความว่าลูกค้าอย่างน้อยครึ่งหนึ่งสั่งไม่เกิน 2 แก้ว', 20),
  (302, 3, 2, '{"story":"โรงงานทำโล่ตรวจคุณภาพสินค้า ให้ X แทนจำนวนโล่ที่ชำรุดในหนึ่งลัง โดย k เป็นค่าคงตัว","table":{"xs":[0,1,2,3,4],"ps":["0.20","k","0.25","2k","0.10"]},"prompt":"มัธยฐานของจำนวนโล่ที่ชำรุดในหนึ่งลังคือเท่าใด","choices":["1 ชิ้น","2 ชิ้น","3 ชิ้น","4 ชิ้น"],"hint":"หาค่า k ก่อน โดยใช้สมบัติที่ว่าผลรวมของความน่าจะเป็นเท่ากับ 1 แล้วจึงบวกสะสม","cumFill":false}'::jsonb, 1, 'ขั้นที่ 1 หา k
0.20 + k + 0.25 + 2k + 0.10 = 1
0.55 + 3k = 1 จะได้ k = 0.15
ดังนั้น P(X = 1) = 0.15 และ P(X = 3) = 0.30

ขั้นที่ 2 หาความน่าจะเป็นสะสม
P(X ≤ 0) = 0.20
P(X ≤ 1) = 0.35
P(X ≤ 2) = 0.60  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
ดังนั้นมัธยฐานคือ 2 ชิ้น', 20),
  (303, 3, 3, '{"story":"สำรวจนักเรียน 200 คน เรื่องจำนวนชั่วโมงที่อ่านหนังสือต่อวัน ให้ X แทนจำนวนชั่วโมงของนักเรียนที่สุ่มมาหนึ่งคน","table":{"xs":[0,1,2,3,4],"ps":["30/200","40/200","20/200","60/200","50/200"]},"prompt":"มัธยฐานของจำนวนชั่วโมงที่อ่านหนังสือต่อวันคือเท่าใด","choices":["1 ชั่วโมง","2 ชั่วโมง","3 ชั่วโมง","4 ชั่วโมง"],"hint":"แปลงเศษส่วนเป็นทศนิยมก่อน เช่น 30/200 = 0.15 แล้วบวกสะสม (หรือบวกตัวเศษสะสมแล้วเทียบกับ 100)","cumFill":false}'::jsonb, 2, 'แปลงเป็นทศนิยม: 0.15, 0.20, 0.10, 0.30, 0.25
ความน่าจะเป็นสะสม
P(X ≤ 0) = 0.15
P(X ≤ 1) = 0.35
P(X ≤ 2) = 0.45  (ยังน้อยกว่า 0.5)
P(X ≤ 3) = 0.75  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
ดังนั้นมัธยฐานคือ 3 ชั่วโมง', 20),
  (304, 3, 4, '{"story":"ซุ้มสุ่มรางวัลในงานเทศกาลของปราสาท ให้ X แทนเงินรางวัล (บาท) ที่ได้จากการสุ่มหนึ่งครั้ง","table":{"xs":[0,10,20,50,100],"ps":["0.30","0.20","0.25","0.15","0.10"]},"prompt":"มัธยฐานของเงินรางวัลคือเท่าใด (ใช้บทนิยาม: ค่าแรกที่ความน่าจะเป็นสะสมถึงหรือมากกว่า 0.5)","choices":["0 บาท","10 บาท","15 บาท","20 บาท"],"hint":"ค่าสะสมที่ \"เท่ากับ 0.5 พอดี\" ก็นับว่าถึง 0.5 แล้ว","cumFill":false}'::jsonb, 1, 'ความน่าจะเป็นสะสม
P(X ≤ 0) = 0.30
P(X ≤ 10) = 0.50  ← ถึง 0.5 เป็นครั้งแรก (เท่ากับ 0.5 พอดีก็นับ)
P(X ≤ 20) = 0.75
ตามบทนิยามที่ใช้ในบทเรียนนี้ มัธยฐานคือค่าแรกที่ความน่าจะเป็นสะสมถึงหรือมากกว่า 0.5
ดังนั้นมัธยฐานคือ 10 บาท', 20),
  (305, 3, 5, '{"story":"ศึกสุดท้าย! มังกรท้าด้วยสถิติการแข่งขัน ให้ X แทนจำนวนประตูที่ทีมอัศวินยิงได้ต่อนัด โดยทราบว่า P(X ≥ 3) = 0.30","table":{"xs":[0,1,2,3,4],"ps":["a","0.30","0.25","b","0.05"]},"prompt":"มัธยฐานของ X คือค่าใด และ P(X > มัธยฐาน) มีค่าเท่าใด","choices":["มัธยฐานคือ 1 และ P(X > 1) = 0.55","มัธยฐานคือ 2 และ P(X > 2) = 0.30","มัธยฐานคือ 2 และ P(X > 2) = 0.55","มัธยฐานคือ 3 และ P(X > 3) = 0.05"],"hint":"ใช้ P(X ≥ 3) = b + 0.05 = 0.30 หา b ก่อน แล้วใช้ผลรวมเท่ากับ 1 หา a","cumFill":false}'::jsonb, 1, 'ขั้นที่ 1 หา b: P(X ≥ 3) = b + 0.05 = 0.30 จะได้ b = 0.25
ขั้นที่ 2 หา a: a + 0.30 + 0.25 + 0.25 + 0.05 = 1 จะได้ a = 0.15

ขั้นที่ 3 หาความน่าจะเป็นสะสม
P(X ≤ 0) = 0.15
P(X ≤ 1) = 0.45  (ยังน้อยกว่า 0.5)
P(X ≤ 2) = 0.70  ← ไม่น้อยกว่า 0.5 เป็นครั้งแรก
ดังนั้นมัธยฐานคือ 2

ขั้นที่ 4 P(X > 2) = 1 − P(X ≤ 2) = 1 − 0.70 = 0.30', 20)
on conflict (id) do update set
  level = excluded.level, seq = excluded.seq, content = excluded.content,
  answer = excluded.answer, solution = excluded.solution, points = excluded.points;
