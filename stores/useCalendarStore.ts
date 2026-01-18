import { create } from 'zustand';
import { supabase } from '../lib/supabase';

interface CalendarEvent {
    id: string;
    type: 'diary';
    date: string;
    title: string;
    summary?: string;
    content?: string;
    created_at: string;
}

interface CalendarState {
    markedDates: { [date: string]: { marked: boolean; dotColor: string } };
    selectedDateEvents: CalendarEvent[];
    loading: boolean;
    fetchMonthlyData: (year: number, month: number) => Promise<void>;
    fetchDayData: (date: string) => Promise<void>;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
    markedDates: {},
    selectedDateEvents: [],
    loading: false,

    fetchMonthlyData: async (year: number, month: number) => {
        set({ loading: true });
        try {
            // Calculate start and end of month in Local Time, then convert to UTC
            const startLocal = new Date(year, month - 1, 1, 0, 0, 0);
            const endLocal = new Date(year, month, 0, 23, 59, 59); // Last day of month

            const startUtc = startLocal.toISOString();
            const endUtc = endLocal.toISOString();

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Fetch Diary Logs
            const { data: logs } = await supabase
                .from('daily_logs')
                .select('created_at')
                .eq('user_id', user.id)
                .gte('created_at', startUtc)
                .lte('created_at', endUtc);

            const newMarkedDates: any = {};

            logs?.forEach(log => {
                // Convert UTC created_at back to Local YYYY-MM-DD for display
                const utcDate = new Date(log.created_at);
                const year = utcDate.getFullYear();
                const month = String(utcDate.getMonth() + 1).padStart(2, '0');
                const day = String(utcDate.getDate()).padStart(2, '0');
                const localDateStr = `${year}-${month}-${day}`;
                
                newMarkedDates[localDateStr] = { marked: true, dotColor: '#4CAF50' };
            });

            set({ markedDates: newMarkedDates });
        } catch (error) {
            console.error('Error fetching monthly data:', error);
        } finally {
            set({ loading: false });
        }
    },

    fetchDayData: async (date: string) => {
        console.log('fetchDayData called for date:', date);
        set({ loading: true, selectedDateEvents: [] });
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                console.log('No user found');
                return;
            }

            // Parse YYYY-MM-DD string to Local Date Range -> UTC
            const [y, m, d] = date.split('-').map(Number);
            const startLocal = new Date(y, m - 1, d, 0, 0, 0);
            const endLocal = new Date(y, m - 1, d, 23, 59, 59);

            const startUtc = startLocal.toISOString();
            const endUtc = endLocal.toISOString();

            console.log('Fetching logs between:', startUtc, 'and', endUtc);

            // Fetch Diary Logs
            const { data: logs, error } = await supabase
                .from('daily_logs')
                .select('*')
                .eq('user_id', user.id)
                .gte('created_at', startUtc)
                .lte('created_at', endUtc)
                .order('created_at', { ascending: true });

            if (error) {
                console.error('Error fetching logs:', error);
                throw error;
            }

            console.log('Fetched logs count:', logs?.length || 0);
            if (logs && logs.length > 0) {
                console.log('Fetched log IDs:', logs.map(log => log.id));
            }

            const events: CalendarEvent[] = [];

            logs?.forEach(log => {
                events.push({
                    id: log.id,
                    type: 'diary',
                    date: date,
                    title: '재활 일기',
                    summary: log.content ? log.content.substring(0, 30) + '...' : '내용 없음',
                    content: log.content || '',
                    created_at: log.created_at
                });
            });

            console.log('Setting selectedDateEvents to:', events.length, 'events');
            set({ selectedDateEvents: events });
        } catch (error) {
            console.error('Error fetching day data:', error);
        } finally {
            set({ loading: false });
        }
    }
}));
