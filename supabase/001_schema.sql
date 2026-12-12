-- منصة فهمي التعليمية — مخطط قاعدة البيانات (المرحلة 1)
create table if not exists grades (
  id bigint generated always as identity primary key,
  name text not null,
  stage text not null,
  sort int not null
);
create table if not exists subjects (
  id bigint generated always as identity primary key,
  grade_id bigint references grades(id) on delete cascade,
  name text not null
);
create table if not exists lessons (
  id bigint generated always as identity primary key,
  subject_id bigint references subjects(id) on delete cascade,
  semester int not null check (semester in (1,2)),
  unit text,
  title text not null
);
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  school text,
  created_at timestamptz default now()
);
create table if not exists worksheets (
  id bigint generated always as identity primary key,
  teacher_id uuid references profiles(id) on delete cascade,
  lesson_id bigint references lessons(id),
  level text not null check (level in ('basic','mid','advanced')),
  content jsonb not null,
  status text not null default 'draft' check (status in ('draft','approved')),
  created_at timestamptz default now()
);
create table if not exists games (
  id bigint generated always as identity primary key,
  teacher_id uuid references profiles(id) on delete cascade,
  lesson_id bigint references lessons(id),
  template text not null,
  questions jsonb not null,
  status text not null default 'draft' check (status in ('draft','approved')),
  share_code text unique,
  created_at timestamptz default now()
);
create table if not exists sessions (
  id bigint generated always as identity primary key,
  game_id bigint references games(id) on delete cascade,
  join_code text not null unique,
  state text not null default 'lobby' check (state in ('lobby','question','done')),
  current_question int default 0,
  created_at timestamptz default now()
);
create table if not exists session_players (
  id bigint generated always as identity primary key,
  session_id bigint references sessions(id) on delete cascade,
  name text not null,
  score int default 0,
  answers jsonb default '[]'::jsonb,
  joined_at timestamptz default now()
);
create table if not exists revision_papers (
  id bigint generated always as identity primary key,
  teacher_id uuid references profiles(id) on delete cascade,
  school_name text,
  lesson_id bigint references lessons(id),
  file_url text,
  interactive_questions jsonb,
  status text not null default 'draft' check (status in ('draft','approved')),
  created_at timestamptz default now()
);
create table if not exists solo_results (
  id bigint generated always as identity primary key,
  game_id bigint references games(id) on delete cascade,
  player_name text not null,
  score int not null,
  wrong_lessons jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table grades enable row level security;
alter table subjects enable row level security;
alter table lessons enable row level security;
alter table profiles enable row level security;
alter table worksheets enable row level security;
alter table games enable row level security;
alter table sessions enable row level security;
alter table session_players enable row level security;
alter table revision_papers enable row level security;
alter table solo_results enable row level security;

drop policy if exists "public read grades" on grades;
create policy "public read grades" on grades 
  for select using (true);
drop policy if exists "public read subjects" on subjects;
create policy "public read subjects" on subjects 
  for select using (true);
drop policy if exists "public read lessons" on lessons;
create policy "public read lessons" on lessons 
  for select using (true);
drop policy if exists "owner read own profile" on profiles;
create policy "owner read own profile" on profiles 
  for select using (auth.uid() = id);
drop policy if exists "owner update own profile" on profiles;
create policy "owner update own profile" on profiles for update using (auth.uid() = id);
drop policy if exists "owner insert own profile" on profiles;
create policy "owner insert own profile" on profiles for insert with check (auth.uid() = id);
drop policy if exists "public read approved worksheets" on worksheets;
create policy "public read approved worksheets" on worksheets 
  for select using (status = 'approved' or auth.uid() = teacher_id);
drop policy if exists "teacher manage worksheets" on worksheets;
create policy "teacher manage worksheets" on worksheets for all using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);
drop policy if exists "public read approved games" on games;
create policy "public read approved games" on games 
  for select using (status = 'approved' or auth.uid() = teacher_id);
drop policy if exists "teacher manage games" on games;
create policy "teacher manage games" on games for all using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);
drop policy if exists "public read sessions" on sessions;
create policy "public read sessions" on sessions 
  for select using (true);
drop policy if exists "teacher manage sessions" on sessions;
create policy "teacher manage sessions" on sessions for all using (auth.uid() = (select teacher_id from games where id = game_id)) with check (auth.uid() = (select teacher_id from games where id = game_id));
drop policy if exists "public join sessions" on session_players;
create policy "public join sessions" on session_players for insert with check (true);
drop policy if exists "public read players" on session_players;
create policy "public read players" on session_players 
  for select using (true);
drop policy if exists "players update own score" on session_players;
create policy "players update own score" on session_players for update using (true);
drop policy if exists "public read approved papers" on revision_papers;
create policy "public read approved papers" on revision_papers 
  for select using (status = 'approved' or auth.uid() = teacher_id);
drop policy if exists "teacher manage papers" on revision_papers;
create policy "teacher manage papers" on revision_papers for all using (auth.uid() = teacher_id) with check (auth.uid() = teacher_id);
drop policy if exists "public insert results" on solo_results;
create policy "public insert results" on solo_results for insert with check (true);
drop policy if exists "public read results" on solo_results;
create policy "public read results" on solo_results 
  for select using (true);

alter publication supabase_realtime add table sessions;
alter publication supabase_realtime add table session_players;

insert into grades (name, stage, sort) values
 ('الأول','ابتدائي',1),('الثاني','ابتدائي',2),('الثالث','ابتدائي',3),('الرابع','ابتدائي',4),('الخامس','ابتدائي',5),('السادس','ابتدائي',6),
 ('السابع','إعدادي',7),('الثامن','إعدادي',8),('التاسع','إعدادي',9),
 ('العاشر','ثانوي',10),('الحادي عشر','ثانوي',11),('الثاني عشر','ثانوي',12)
on conflict do nothing;

insert into subjects (grade_id, name)
select g.id, s.name from grades g cross join (values
 ('اللغة العربية'),('التربية الإسلامية'),('الرياضيات'),('العلوم'),('اللغة الإنجليزية'),('الدراسات الاجتماعية')
) as s(name)
on conflict do nothing;

insert into lessons (subject_id, semester, unit, title)
select s.id, 1, 'الوحدة الأولى', 'الإيمان: تعريفه وأركانه'
from subjects s join grades g on g.id = s.grade_id
where g.name = 'التاسع' and s.name = 'التربية الإسلامية'
on conflict do nothing;
