import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { DiaryTheme } from '../types/research';

interface DiaryState {
    currentPainLevel: number;
    currentMood: number | null;
    currentTheme: DiaryTheme | null;
    currentContent: string;
    isLoading: boolean;

    // Actions
    setPainLevel: (level: number) => void;
    setMood: (score: number) => void;
    setTheme: (theme: DiaryTheme) => void;
    setContent: (text: string) => void;
    saveLog: (userId: string, duration: number, assessmentData?: any) => Promise<{ success: boolean; error?: any }>;
    reset: () => void;
}

export const useDiaryStore = create<DiaryState>((set, get) => ({
    currentPainLevel: 5,
    currentMood: null,
    currentTheme: null,
    currentContent: '',
    isLoading: false,

    setPainLevel: (level) => set({ currentPainLevel: level }),
    setMood: (score) => set({ currentMood: score }),
    setTheme: (theme) => set({ currentTheme: theme }),
    setContent: (text) => set({ currentContent: text }),

    saveLog: async (userId, duration, assessmentData) => {
        const { currentPainLevel, currentMood, currentTheme, currentContent } = get();

        if (!currentMood || !currentTheme || !currentContent.trim()) {
            return { success: false, error: "Missing required fields" };
        }

        set({ isLoading: true });

        try {
            // 1. Save to daily_logs (AI analysis will happen in Chat Screen)
            const logData = {
                user_id: userId,
                rehab_pain_level: currentPainLevel,
                daily_pain_level: assessmentData?.daily_pain_level || 0,
                mood_score: currentMood,
                selected_theme: currentTheme,
                content: currentContent,
                writing_duration: duration,
                // ai_feedback and symptom_tags will be updated later by the Chat Screen logic
                ai_feedback: null, 
                symptom_tags: []
            };

            const { data: logResult, error: logError } = await supabase
                .from('daily_logs')
                .insert(logData)
                .select()
                .single();

            if (logError) throw logError;

            // 2. Save functional assessment data if provided
            if (assessmentData && logResult) {
                // Get local date in YYYY-MM-DD format
                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const day = String(now.getDate()).padStart(2, '0');
                const localDate = `${year}-${month}-${day}`;

                const { error: assessmentError } = await supabase
                    .from('functional_assessments')
                    .insert({
                        user_id: userId,
                        log_id: logResult.id,
                        date: localDate,
                        // New fields
                        rehab_intensity: assessmentData.rehab_intensity,
                        rehab_duration: assessmentData.rehab_duration,
                        injury_incident: assessmentData.injury_incident,
                        // Common fields
                        medication_taken: assessmentData.medication_taken,
                        sleep_hours: assessmentData.sleep_hours,
                        fatigue_level: assessmentData.fatigue_level,
                    });

                if (assessmentError) {
                    console.error('Assessment save error:', assessmentError);
                }
            }

            set({ isLoading: false });
            return { success: true, logId: logResult.id }; // Return logId for navigation

        } catch (error) {
            set({ isLoading: false });
            return { success: false, error };
        }
    },

    reset: () => set({
        currentPainLevel: 5,
        currentMood: null,
        currentTheme: null,
        currentContent: '',
        isLoading: false
    })
}));
