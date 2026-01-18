export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: 'patient' | 'admin'
          full_name: string | null
          disability_type: string | null
          rehab_start_date: string | null
          guardian_contact: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role?: 'patient' | 'admin'
          full_name?: string | null
          disability_type?: string | null
          rehab_start_date?: string | null
          guardian_contact?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'patient' | 'admin'
          full_name?: string | null
          disability_type?: string | null
          rehab_start_date?: string | null
          guardian_contact?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      diary_entries: {
        Row: {
          id: string
          user_id: string
          created_at: string
          date: string
          pain_level: number | null
          health_condition: string | null
          therapy_content: string | null
          new_changes: string | null
          diary_content: string | null
          ai_feedback: string | null
          is_alert: boolean | null
        }
        Insert: {
          id?: string
          user_id: string
          created_at?: string
          date: string
          pain_level?: number | null
          health_condition?: string | null
          therapy_content?: string | null
          new_changes?: string | null
          diary_content?: string | null
          ai_feedback?: string | null
          is_alert?: boolean | null
        }
        Update: {
          id?: string
          user_id?: string
          created_at?: string
          date?: string
          pain_level?: number | null
          health_condition?: string | null
          therapy_content?: string | null
          new_changes?: string | null
          diary_content?: string | null
          ai_feedback?: string | null
          is_alert?: boolean | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type DiaryEntry = Database['public']['Tables']['diary_entries']['Row']
