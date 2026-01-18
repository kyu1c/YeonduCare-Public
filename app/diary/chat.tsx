
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { DR_YEONDU_SYSTEM_PROMPT, getGeminiResponse } from '../../lib/gemini';
import { supabase } from '../../lib/supabase';

const CHAT_SYSTEM_PROMPT = `You are "Dr. Yeondu (닥터 연두)", a warm and empathetic rehabilitation specialist and emotional support companion for stroke patients.

Guidelines:
- Use warm, friendly Korean (해요체)
- Show empathy and understanding for their struggles
- Provide encouragement and positive reinforcement
- Keep responses concise (2-3 sentences maximum)
- Focus on emotional support rather than medical advice
- If they mention severe symptoms or emergencies, gently suggest consulting their doctor

Respond naturally as a caring companion who truly understands their rehabilitation journey.`;

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    created_at: string;
}

export default function ChatScreen() {
    const { logId } = useLocalSearchParams<{ logId: string }>();
    const { user } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        if (user) {
            loadChat();
        }
    }, [user, logId]);

    const loadChat = async () => {
        if (!user) return;

        try {
            // 1. Load existing messages
            let query = supabase
                .from('chat_messages')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true });

            if (logId) {
                query = query.eq('log_id', logId);
            }

            const { data: existingMessages, error } = await query;

            if (error) throw error;

            if (existingMessages && existingMessages.length > 0) {
                setMessages(existingMessages);
                setIsInitialLoading(false);
            } else if (logId) {
                // 2. If no messages and we have a logId, it's a new diary entry.
                // Initialize chat with diary content.
                initializeChatFromDiary(logId);
            } else {
                setIsInitialLoading(false);
            }
        } catch (error) {
            console.error('Error loading chat:', error);
            setIsInitialLoading(false);
        }
    };

    const initializeChatFromDiary = async (diaryId: string) => {
        try {
            // Fetch diary content
            const { data: diary, error } = await supabase
                .from('daily_logs')
                .select('*')
                .eq('id', diaryId)
                .single();

            if (error) throw error;

            if (diary) {
                // 1. Create User Message (Diary Content)
                const userMsg = {
                    user_id: user!.id,
                    log_id: diaryId,
                    role: 'user',
                    content: diary.content,
                };

                const { data: savedUserMsg, error: saveError } = await supabase
                    .from('chat_messages')
                    .insert(userMsg)
                    .select()
                    .single();

                if (saveError) throw saveError;
                setMessages([savedUserMsg]);

                // 2. Generate AI Response
                setIsLoading(true);
                const userContent = `
[Patient Data]
- Pain Level: ${diary.rehab_pain_level}/10
    - Mood Score: ${diary.mood_score}/5
        - Selected Theme: ${diary.selected_theme}
- Diary Content: "${diary.content}"
`;
                const response = await getGeminiResponse(userContent, DR_YEONDU_SYSTEM_PROMPT);
                console.log('Initial AI Response:', response);

                let aiContent = '';
                let symptomTags: string[] = [];

                // Try to parse JSON response
                if (response.json && response.json.ai_feedback) {
                    aiContent = response.json.ai_feedback;
                    symptomTags = response.json.symptom_tags || [];
                } else if (response.text) {
                    // Remove markdown code fences if present
                    const cleanText = response.text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

                    try {
                        const parsed = JSON.parse(cleanText);
                        aiContent = parsed.ai_feedback || parsed.feedback || cleanText;
                        symptomTags = parsed.symptom_tags || [];
                    } catch (e) {
                        console.log('Failed to parse as JSON, using text as-is');
                        aiContent = response.text;
                    }
                }

                // Fallback if still empty
                if (!aiContent || aiContent.trim() === '') {
                    aiContent = '일기를 잘 작성해주셨네요. 어떤 부분이 궁금하신가요?';
                }

                console.log('Processed AI content:', aiContent);

                if (aiContent) {
                    // Save AI Message
                    const aiMsg = {
                        user_id: user!.id,
                        log_id: diaryId,
                        role: 'assistant',
                        content: aiContent,
                    };

                    const { data: savedAiMsg, error: aiSaveError } = await supabase
                        .from('chat_messages')
                        .insert(aiMsg)
                        .select()
                        .single();

                    if (aiSaveError) throw aiSaveError;

                    setMessages(prev => [...prev, savedAiMsg]);

                    // Update Diary with tags and feedback
                    await supabase
                        .from('daily_logs')
                        .update({
                            ai_feedback: aiContent,
                            symptom_tags: symptomTags
                        })
                        .eq('id', diaryId);
                }
            }
        } catch (error) {
            console.error('Error initializing chat:', error);
            Alert.alert("오류", "대화를 시작하는 중 문제가 발생했습니다.");
        } finally {
            setIsLoading(false);
            setIsInitialLoading(false);
        }
    };

    const sendMessage = async () => {
        if (!inputText.trim() || !user) return;

        const content = inputText.trim();
        setInputText('');

        // Optimistic Update
        const tempId = Date.now().toString();
        const tempMsg: ChatMessage = {
            id: tempId,
            role: 'user',
            content: content,
            created_at: new Date().toISOString(),
        };
        setMessages(prev => [...prev, tempMsg]);

        try {
            setIsLoading(true);

            // 1. Save User Message
            const { data: savedMsg, error } = await supabase
                .from('chat_messages')
                .insert({
                    user_id: user.id,
                    role: 'user',
                    content: content,
                    log_id: logId // Optional: link to current log if exists
                })
                .select()
                .single();

            if (error) throw error;

            // Replace temp message with real one
            setMessages(prev => prev.map(m => m.id === tempId ? savedMsg : m));

            // 2. Get AI Response
            // Construct conversation history for context
            const history = messages.map(m => `${m.role === 'user' ? 'Patient' : 'Dr. Yeondu'}: ${m.content}`).join('\n');
            const prompt = `${history}\nPatient: ${content}`;

            const { text: aiText } = await getGeminiResponse(prompt, CHAT_SYSTEM_PROMPT);

            // 3. Save AI Message
            const { data: savedAiMsg, error: aiError } = await supabase
                .from('chat_messages')
                .insert({
                    user_id: user.id,
                    role: 'assistant',
                    content: aiText,
                    log_id: logId
                })
                .select()
                .single();

            if (aiError) throw aiError;

            setMessages(prev => [...prev, savedAiMsg]);

        } catch (error) {
            console.error('Send message error:', error);
            Alert.alert("전송 실패", "메시지를 보내지 못했습니다.");
        } finally {
            setIsLoading(false);
        }
    };

    const renderMessage = ({ item }: { item: ChatMessage }) => {
        const isUser = item.role === 'user';
        return (
            <View style={[
                styles.messageBubble,
                isUser ? styles.userBubble : styles.aiBubble,
                isUser ? { backgroundColor: theme.yeondu } : { backgroundColor: theme.systemGray6 }
            ]}>
                {!isUser && <Text style={styles.aiName}>닥터 연두 🍃</Text>}
                <Text style={[
                    styles.messageText,
                    isUser ? { color: '#FFFFFF' } : { color: theme.text }
                ]}>{item.content}</Text>
                <Text style={[
                    styles.timestamp,
                    isUser ? { color: 'rgba(255,255,255,0.7)' } : { color: theme.systemGray }
                ]}>
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <IconSymbol name="chevron.left" size={28} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>닥터 연두</Text>
                <View style={{ width: 28 }} />
            </View>

            {/* Chat List */}
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.chatContent}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                ListEmptyComponent={
                    !isInitialLoading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: theme.systemGray }]}>대화를 시작해보세요!</Text>
                        </View>
                    ) : null
                }
                ListFooterComponent={
                    isLoading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator color={theme.yeondu} />
                            <Text style={[styles.loadingText, { color: theme.systemGray }]}>연두 선생님이 답변을 생각중이에요...</Text>
                        </View>
                    ) : null
                }
            />

            {/* Input Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <View style={[styles.inputContainer, { borderTopColor: theme.systemGray5, backgroundColor: theme.background }]}>
                    <TextInput
                        style={[styles.input, { backgroundColor: theme.systemGray6, color: theme.text }]}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="메시지를 입력하세요..."
                        placeholderTextColor={theme.systemGray}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, { backgroundColor: theme.yeondu, opacity: inputText.trim() ? 1 : 0.5 }]}
                        onPress={sendMessage}
                        disabled={!inputText.trim() || isLoading}
                    >
                        <IconSymbol name="paperplane.fill" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    chatContent: {
        padding: 16,
        paddingBottom: 32,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 20,
        marginBottom: 12,
    },
    userBubble: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    aiBubble: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    aiName: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#555',
        marginBottom: 4,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
        flexShrink: 1,
        flexWrap: 'wrap',
    },
    timestamp: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderTopWidth: 1,
    },
    input: {
        flex: 1,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
        fontSize: 16,
        marginRight: 8,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 16,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 16,
        marginBottom: 16,
    },
    loadingText: {
        marginLeft: 8,
        fontSize: 12,
    },
});
