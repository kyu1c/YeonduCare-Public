


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "public";






CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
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


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_admin_or_doctor"() RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'doctor')
  );
END;
$$;


ALTER FUNCTION "public"."is_admin_or_doctor"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trigger_analyze_diary"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  perform
    net.http_post(
      -- ⚠️ [SETTING REQUIRED] Replace the URL below with your own Supabase Project URL
      -- Format: https://[YOUR_PROJECT_ID].supabase.co/functions/v1/analyze-diary
      url := 'https://[YOUR_PROJECT_ID].supabase.co/functions/v1/analyze-diary',
      
      -- ⚠️ [SETTING REQUIRED] Replace [YOUR_ANON_KEY] below with your actual Anon Key
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer [YOUR_ANON_KEY]"}'::jsonb,
      
      -- Payload
      body := jsonb_build_object('record', new)
    );
  return new;
end;
$$;


ALTER FUNCTION "public"."trigger_analyze_diary"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."chat_messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "log_id" "uuid",
    "role" "text" NOT NULL,
    "content" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    CONSTRAINT "chat_messages_role_check" CHECK (("role" = ANY (ARRAY['user'::"text", 'assistant'::"text", 'system'::"text"])))
);


ALTER TABLE "public"."chat_messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."daily_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "rehab_pain_level" integer,
    "daily_pain_level" integer,
    "mood_score" integer,
    "selected_theme" "text",
    "content" "text",
    "writing_duration" integer,
    "ai_feedback" "text",
    "symptom_tags" "jsonb" DEFAULT '[]'::"jsonb",
    CONSTRAINT "daily_logs_daily_pain_level_check" CHECK ((("daily_pain_level" >= 0) AND ("daily_pain_level" <= 10))),
    CONSTRAINT "daily_logs_mood_score_check" CHECK ((("mood_score" >= 1) AND ("mood_score" <= 5))),
    CONSTRAINT "daily_logs_rehab_pain_level_check" CHECK ((("rehab_pain_level" >= 0) AND ("rehab_pain_level" <= 10))),
    CONSTRAINT "daily_logs_selected_theme_check" CHECK (("selected_theme" = ANY (ARRAY['achievement'::"text", 'emotion'::"text", 'observation'::"text"])))
);


ALTER TABLE "public"."daily_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."diary_entries" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "date" "date" NOT NULL,
    "pain_level" integer,
    "health_condition" "text",
    "therapy_content" "text",
    "new_changes" "text",
    "diary_content" "text",
    "diary_type" "text" DEFAULT 'guided'::"text",
    "ai_feedback" "text",
    "is_alert" boolean DEFAULT false,
    CONSTRAINT "diary_entries_diary_type_check" CHECK (("diary_type" = ANY (ARRAY['free'::"text", 'guided'::"text"]))),
    CONSTRAINT "diary_entries_pain_level_check" CHECK ((("pain_level" >= 1) AND ("pain_level" <= 10)))
);


ALTER TABLE "public"."diary_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."functional_assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "log_id" "uuid",
    "date" "date" DEFAULT CURRENT_DATE NOT NULL,
    "walking_distance" "text",
    "fall_incident" boolean DEFAULT false,
    "medication_taken" boolean,
    "medication_side_effects" "text",
    "sleep_hours" double precision,
    "fatigue_level" integer,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "rehab_intensity" "text",
    "rehab_duration" "text",
    "injury_incident" boolean DEFAULT false,
    CONSTRAINT "functional_assessments_fatigue_level_check" CHECK ((("fatigue_level" >= 1) AND ("fatigue_level" <= 5))),
    CONSTRAINT "functional_assessments_rehab_duration_check" CHECK (("rehab_duration" = ANY (ARRAY['under_30'::"text", '30_to_60'::"text", 'over_60'::"text"]))),
    CONSTRAINT "functional_assessments_rehab_intensity_check" CHECK (("rehab_intensity" = ANY (ARRAY['light'::"text", 'moderate'::"text", 'intense'::"text", 'none'::"text"]))),
    CONSTRAINT "functional_assessments_walking_distance_check" CHECK (("walking_distance" = ANY (ARRAY['indoor_only'::"text", '100m_plus'::"text", 'outdoor'::"text"])))
);


ALTER TABLE "public"."functional_assessments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."medical_summaries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "period_start" "date" NOT NULL,
    "period_end" "date" NOT NULL,
    "summary_text" "text",
    "key_questions" "jsonb" DEFAULT '[]'::"jsonb",
    "doctor_viewed" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "risk_assessment" "text"
);


ALTER TABLE "public"."medical_summaries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "full_name" "text",
    "first_name" "text",
    "last_name" "text",
    "disability_type" "text",
    "hospital_name" "text",
    "doctor_name" "text",
    "rehab_start_date" "date",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "role" "text" DEFAULT 'patient'::"text",
    CONSTRAINT "profiles_role_check" CHECK (("role" = ANY (ARRAY['patient'::"text", 'admin'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."daily_logs"
    ADD CONSTRAINT "daily_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."diary_entries"
    ADD CONSTRAINT "diary_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."diary_entries"
    ADD CONSTRAINT "diary_entries_user_id_date_key" UNIQUE ("user_id", "date");



ALTER TABLE ONLY "public"."functional_assessments"
    ADD CONSTRAINT "functional_assessments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."medical_summaries"
    ADD CONSTRAINT "medical_summaries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_functional_assessments_log_id" ON "public"."functional_assessments" USING "btree" ("log_id");



CREATE INDEX "idx_functional_assessments_user_date" ON "public"."functional_assessments" USING "btree" ("user_id", "date" DESC);



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_log_id_fkey" FOREIGN KEY ("log_id") REFERENCES "public"."daily_logs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."daily_logs"
    ADD CONSTRAINT "daily_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."functional_assessments"
    ADD CONSTRAINT "functional_assessments_log_id_fkey" FOREIGN KEY ("log_id") REFERENCES "public"."daily_logs"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."functional_assessments"
    ADD CONSTRAINT "functional_assessments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."medical_summaries"
    ADD CONSTRAINT "medical_summaries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id");



CREATE POLICY "Authenticated users can view all profiles" ON "public"."profiles" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Patients can insert own entries." ON "public"."diary_entries" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Patients can update own entries." ON "public"."diary_entries" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Patients can view own entries." ON "public"."diary_entries" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own assessments" ON "public"."functional_assessments" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own chat messages" ON "public"."chat_messages" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own daily logs" ON "public"."daily_logs" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can delete their own medical summaries" ON "public"."medical_summaries" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own assessments" ON "public"."functional_assessments" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own chat messages" ON "public"."chat_messages" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own daily logs" ON "public"."daily_logs" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own medical summaries" ON "public"."medical_summaries" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own assessments" ON "public"."functional_assessments" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own daily logs" ON "public"."daily_logs" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own medical summaries" ON "public"."medical_summaries" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can update their own profile" ON "public"."profiles" FOR UPDATE USING (("auth"."uid"() = "id"));



CREATE POLICY "Users can view their own assessments" ON "public"."functional_assessments" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view their own chat messages" ON "public"."chat_messages" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view their own daily logs" ON "public"."daily_logs" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view their own medical summaries" ON "public"."medical_summaries" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view their own profile" ON "public"."profiles" FOR SELECT USING (("auth"."uid"() = "id"));



ALTER TABLE "public"."chat_messages" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."daily_logs" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."diary_entries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."functional_assessments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."medical_summaries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."chat_messages";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."daily_logs";



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";




























































































































































GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_admin_or_doctor"() TO "anon";
GRANT ALL ON FUNCTION "public"."is_admin_or_doctor"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_admin_or_doctor"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trigger_analyze_diary"() TO "anon";
GRANT ALL ON FUNCTION "public"."trigger_analyze_diary"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trigger_analyze_diary"() TO "service_role";


















GRANT ALL ON TABLE "public"."chat_messages" TO "anon";
GRANT ALL ON TABLE "public"."chat_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."chat_messages" TO "service_role";



GRANT ALL ON TABLE "public"."daily_logs" TO "anon";
GRANT ALL ON TABLE "public"."daily_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."daily_logs" TO "service_role";



GRANT ALL ON TABLE "public"."diary_entries" TO "anon";
GRANT ALL ON TABLE "public"."diary_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."diary_entries" TO "service_role";



GRANT ALL ON TABLE "public"."functional_assessments" TO "anon";
GRANT ALL ON TABLE "public"."functional_assessments" TO "authenticated";
GRANT ALL ON TABLE "public"."functional_assessments" TO "service_role";



GRANT ALL ON TABLE "public"."medical_summaries" TO "anon";
GRANT ALL ON TABLE "public"."medical_summaries" TO "authenticated";
GRANT ALL ON TABLE "public"."medical_summaries" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































