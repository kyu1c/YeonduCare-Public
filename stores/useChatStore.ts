import { create } from 'zustand';

export type ChatPhase =
    | 'PHASE_1_PROFILE'
    | 'PHASE_2_CHECKIN'
    | 'PHASE_3_DIARY'
    | 'PHASE_4_PERSONA'
    | 'PHASE_5_FEEDBACK';

export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai' | 'system';
    type?: 'text' | 'options' | 'input';
}

export interface TempData {
    pain_level?: number;
    health_condition?: string;
    therapy_content?: string;
    new_changes?: string;
    diary_content?: string;
    persona?: 'empathy' | 'coaching';
}

interface ChatState {
    currentPhase: ChatPhase;
    chatHistory: Message[];
    tempData: TempData;
    isLoading: boolean;

    // Actions
    addMessage: (message: Message) => void;
    setPhase: (phase: ChatPhase) => void;
    updateTempData: (data: Partial<TempData>) => void;
    setLoading: (loading: boolean) => void;
    resetChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
    currentPhase: 'PHASE_1_PROFILE',
    chatHistory: [],
    tempData: {},
    isLoading: false,

    addMessage: (message) => set((state) => ({
        chatHistory: [...state.chatHistory, message]
    })),

    setPhase: (phase) => set({ currentPhase: phase }),

    updateTempData: (data) => set((state) => ({
        tempData: { ...state.tempData, ...data }
    })),

    setLoading: (loading) => set({ isLoading: loading }),

    resetChat: () => set({
        currentPhase: 'PHASE_1_PROFILE',
        chatHistory: [],
        tempData: {},
        isLoading: false
    }),
}));
