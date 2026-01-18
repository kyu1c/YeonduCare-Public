-- Add missing DELETE policy for daily_logs
DROP POLICY IF EXISTS "Users can delete their own daily logs" ON public.daily_logs;
CREATE POLICY "Users can delete their own daily logs"
ON public.daily_logs FOR DELETE
USING (auth.uid() = user_id);

-- Add missing DELETE policy for chat_messages
DROP POLICY IF EXISTS "Users can delete their own chat messages" ON public.chat_messages;
CREATE POLICY "Users can delete their own chat messages"
ON public.chat_messages FOR DELETE
USING (auth.uid() = user_id);

-- Add missing DELETE policy for functional_assessments
DROP POLICY IF EXISTS "Users can delete their own assessments" ON public.functional_assessments;
CREATE POLICY "Users can delete their own assessments"
ON public.functional_assessments FOR DELETE
USING (auth.uid() = user_id);

-- Add missing DELETE policy for medical_summaries
DROP POLICY IF EXISTS "Users can delete their own medical summaries" ON public.medical_summaries;
CREATE POLICY "Users can delete their own medical summaries"
ON public.medical_summaries FOR DELETE
USING (auth.uid() = user_id);
