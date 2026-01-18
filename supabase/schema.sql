-- Create profiles table
create table public.profiles (
  id uuid references auth.users not null primary key,
  role text check (role in ('patient', 'admin')) default 'patient',
  full_name text,
  disability_type text,
  rehab_start_date date,
  guardian_contact text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create diary_entries table
create table public.diary_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  date date not null,
  pain_level integer check (pain_level >= 1 and pain_level <= 10),
  health_condition text,
  therapy_content text,
  new_changes text,
  diary_content text,
  diary_type text check (diary_type in ('free', 'guided')) default 'guided',
  ai_feedback text,
  is_alert boolean default false,
  unique(user_id, date)
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.diary_entries enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Diary Entries policies
create policy "Patients can view own entries."
  on diary_entries for select
  using ( auth.uid() = user_id );

create policy "Admins can view all entries."
  on diary_entries for select
  using ( 
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Patients can insert own entries."
  on diary_entries for insert
  with check ( auth.uid() = user_id );

create policy "Patients can update own entries."
  on diary_entries for update
  using ( auth.uid() = user_id );
