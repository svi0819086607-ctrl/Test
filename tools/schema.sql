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

