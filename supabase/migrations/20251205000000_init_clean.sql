-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    full_name TEXT,
    first_name TEXT,
    last_name TEXT,
    disability_type TEXT,
    hospital_name TEXT,
    doctor_name TEXT,
    rehab_start_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- Create daily_logs table
CREATE TABLE IF NOT EXISTS public.daily_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    rehab_pain_level INTEGER CHECK (rehab_pain_level >= 0 AND rehab_pain_level <= 10),
    daily_pain_level INTEGER CHECK (daily_pain_level >= 0 AND daily_pain_level <= 10),
    mood_score INTEGER CHECK (mood_score >= 1 AND mood_score <= 5),
    selected_theme TEXT CHECK (selected_theme IN ('achievement', 'emotion', 'observation')),
    content TEXT,
    writing_duration INTEGER, -- in seconds
    ai_feedback TEXT,
    symptom_tags JSONB DEFAULT '[]'::jsonb
);

-- Enable RLS for daily_logs
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own daily logs" ON public.daily_logs;
CREATE POLICY "Users can view their own daily logs"
ON public.daily_logs FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own daily logs" ON public.daily_logs;
CREATE POLICY "Users can insert their own daily logs"
ON public.daily_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own daily logs" ON public.daily_logs;
CREATE POLICY "Users can update their own daily logs"
ON public.daily_logs FOR UPDATE
USING (auth.uid() = user_id);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    log_id UUID REFERENCES public.daily_logs(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('user', 'assistant', 'system')) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for chat_messages
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own chat messages" ON public.chat_messages;
CREATE POLICY "Users can view their own chat messages"
ON public.chat_messages FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own chat messages" ON public.chat_messages;
CREATE POLICY "Users can insert their own chat messages"
ON public.chat_messages FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create functional_assessments table
CREATE TABLE IF NOT EXISTS public.functional_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  log_id UUID REFERENCES public.daily_logs(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- Mobility & Safety
  walking_distance TEXT CHECK (walking_distance IN ('indoor_only', '100m_plus', 'outdoor')),
  fall_incident BOOLEAN DEFAULT FALSE,
  
  -- Medication
  medication_taken BOOLEAN,
  medication_side_effects TEXT,
  
  -- Sleep
  sleep_hours FLOAT,
  fatigue_level INT CHECK (fatigue_level >= 1 AND fatigue_level <= 5),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for functional_assessments
ALTER TABLE public.functional_assessments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own assessments" ON public.functional_assessments;
CREATE POLICY "Users can view their own assessments"
ON public.functional_assessments FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own assessments" ON public.functional_assessments;
CREATE POLICY "Users can insert their own assessments"
ON public.functional_assessments FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own assessments" ON public.functional_assessments;
CREATE POLICY "Users can update their own assessments"
ON public.functional_assessments FOR UPDATE
USING (auth.uid() = user_id);


-- Create medical_summaries table
CREATE TABLE IF NOT EXISTS public.medical_summaries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    summary_text TEXT,
    key_questions JSONB DEFAULT '[]'::jsonb,
    doctor_viewed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for medical_summaries
ALTER TABLE public.medical_summaries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own medical summaries" ON public.medical_summaries;
CREATE POLICY "Users can view their own medical summaries"
ON public.medical_summaries FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own medical summaries" ON public.medical_summaries;
CREATE POLICY "Users can insert their own medical summaries"
ON public.medical_summaries FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own medical summaries" ON public.medical_summaries;
CREATE POLICY "Users can update their own medical summaries"
ON public.medical_summaries FOR UPDATE
USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_functional_assessments_user_date 
ON public.functional_assessments(user_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_functional_assessments_log_id 
ON public.functional_assessments(log_id);

-- Handle New User Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, first_name, last_name, disability_type)
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    new.raw_user_meta_data ->> 'disability_type'
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Enable Realtime
-- Note: You might need to run this in the dashboard if SQL editor doesn't support publication modification fully
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'daily_logs') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_logs;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'chat_messages') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
  END IF;
END
$$;
