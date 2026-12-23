-- Tutoring sessions: public read, no writes from the app
create table if not exists sessions (
  id bigint generated always as identity primary key,
  subject text not null,
  tutor text not null,
  category text not null,
  description text not null,
  day text not null,
  start_time text not null,
  end_time text not null,
  room text not null,
  lat double precision not null,
  lng double precision not null,
  seats int not null,
  color text not null
);

alter table sessions enable row level security;

create policy "Anyone can read sessions"
on sessions for select
to anon, authenticated
using (true);

-- Bookings: each user can only manage their own rows (F17)
create table if not exists bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id),
  session_id bigint not null references sessions(id),
  student_id text not null,
  topic text not null,
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

alter table bookings enable row level security;

create policy "Users read own bookings"
on bookings for select to authenticated
using (user_id = auth.uid());

create policy "Users insert own bookings"
on bookings for insert to authenticated
with check (user_id = auth.uid());

create policy "Users update own bookings"
on bookings for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users delete own bookings"
on bookings for delete to authenticated
using (user_id = auth.uid());

-- Starter sessions (Mon 15:00-16:30 and Mon 15:30-17:00 overlap for F21)
-- Tip: update one session's lat/lng to your current location when testing check-in
insert into sessions
(subject, tutor, category, day, start_time, end_time, room, lat, lng, seats, color, description)
values
('Data Structures', 'Ana Cruz, BSIT 4', 'Programming', 'Mon', '15:00', '16:30', 'ICT Building, Lab 2', 8.4859, 124.6565, 5, '#2563EB',
 'Linked lists, stacks, queues, and trees, with worked exercises.'),
('Calculus 1', 'Miguel Santos, BSCE 3', 'Math', 'Mon', '15:30', '17:00', 'Science Hall, Room 201', 8.4865, 124.6570, 8, '#7C3AED',
 'Limits, derivatives, and practice for the long exam.'),
('Web Development', 'Lea Ramos, BSIT 3', 'Programming', 'Tue', '13:00', '14:30', 'ICT Building, Lab 1', 8.4859, 124.6565, 6, '#0891B2',
 'HTML, CSS, and JavaScript basics for your first website.'),
('General Physics', 'Carlo Reyes, BSEE 4', 'Science', 'Wed', '10:00', '11:30', 'Science Hall, Room 105', 8.4865, 124.6570, 4, '#16A34A',
 'Kinematics and forces, one problem set at a time.'),
('Technical Writing', 'Bea Lim, BSEd 4', 'Languages', 'Thu', '16:00', '17:00', 'Library, Study Hall B', 8.4853, 124.6560, 10, '#EA580C',
 'Reports, citations, and clear sentences for capstone papers.'),
('Accounting Basics', 'Paolo Tan, BSBA 3', 'Business', 'Fri', '09:00', '10:30', 'Business Hall, Room 3', 8.4848, 124.6575, 6, '#CA8A04',
 'Debits, credits, and the accounting cycle with sample entries.'),
('Discrete Math', 'Nina Flores, BSCS 4', 'Math', 'Fri', '14:00', '15:30', 'Science Hall, Room 201', 8.4865, 124.6570, 5, '#DB2777',
 'Logic, sets, and proofs with step-by-step solutions.'),
('Database Systems', 'Ivan Garcia, BSIT 4', 'Programming', 'Sat', '08:00', '10:00', 'ICT Building, Lab 3', 8.4859, 124.6565, 7, '#DC2626',
 'ER diagrams, normalization, and SQL queries for your project.');


alter table bookings enable row level security;

create policy "Users read own bookings"
on bookings for select to authenticated
using (user_id = auth.uid());

create policy "Users insert own bookings"
on bookings for insert to authenticated
with check (user_id = auth.uid());

create policy "Users update own bookings"
on bookings for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users delete own bookings"
on bookings for delete to authenticated
using (user_id = auth.uid());
