export type DiaryTheme = 'achievement' | 'emotion' | 'observation';

export interface DailyLog {
    id: string;
    user_id: string;
    created_at: string;
    rehab_pain_level: number;
    daily_pain_level: number;
    mood_score: number;
    selected_theme: DiaryTheme;
    content: string;
    writing_duration: number;
    ai_feedback: string | null;
    symptom_tags: string[]; // JSONB in DB, mapped to string[]
}

export interface MedicalSummary {
    id: string;
    user_id: string;
    period_start: string;
    period_end: string;
    summary_text: string;
    risk_assessment?: string; // New field for risk analysis
    key_questions: string[];
    doctor_viewed: boolean;
    created_at: string;
}

export interface FunctionalAssessment {
    id: string;
    user_id: string;
    log_id: string | null;
    date: string;

    // Mobility
    walking_distance: 'indoor_only' | '100m_plus' | 'outdoor' | null;
    fall_incident: boolean;

    // Medication
    medication_taken: boolean | null;
    medication_side_effects: string | null;

    // Sleep (주 1회만)
    sleep_hours: number | null;
    fatigue_level: number | null; // 1-5

    created_at: string;
}
