import { IconSymbol } from '@/components/ui/icon-symbol';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { supabase } from '../../lib/supabase';

type DiaryEntry = {
    id: string;
    content: string;
    created_at: string;
    mood_score?: number;
    selected_theme?: string;
};

export default function RecentChatScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                fetchRecentDiaries();
            }
        }, [user])
    );

    const fetchRecentDiaries = async () => {
        try {
            setLoading(true);
            console.log('Fetching recent diaries...');
            const today = new Date();
            const sevenDaysAgo = new Date(today);
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            sevenDaysAgo.setHours(0, 0, 0, 0);

            const { data, error } = await supabase
                .from('daily_logs')
                .select('*')
                .eq('user_id', user?.id)
                .gte('created_at', sevenDaysAgo.toISOString())
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (data) {
                setDiaries(data);
            }
        } catch (error) {
            console.log('Error fetching diaries:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
    };

    return (
        <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
            {loading ? (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color={theme.yeondu} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {diaries.length === 0 ? (
                        <View style={styles.emptyState}>
                            <IconSymbol name="doc.text" size={48} color={theme.systemGray2} />
                            <Text style={[styles.emptyText, { color: theme.systemGray }]}>
                                최근 작성한 일기가 없습니다.
                            </Text>
                        </View>
                    ) : (
                        diaries.map((diary) => (
                            <TouchableOpacity
                                key={diary.id}
                                style={[styles.diaryCard, { backgroundColor: theme.systemGray6 }]}
                                onPress={() => router.push({ pathname: '/diary/chat', params: { logId: diary.id } })}
                                activeOpacity={0.7}
                            >
                                <View style={styles.cardHeader}>
                                    <Text style={[styles.dateText, { color: theme.text }]}>
                                        {formatDate(diary.created_at)}
                                    </Text>
                                    {diary.mood_score && (
                                        <Text style={styles.moodText}>
                                            기분 {diary.mood_score}/5
                                        </Text>
                                    )}
                                </View>
                                <Text style={[styles.contentPreview, { color: theme.systemGray }]} numberOfLines={2}>
                                    {diary.content}
                                </Text>
                                <View style={styles.cardFooter}>
                                    <View style={styles.chatIndicator}>
                                        <IconSymbol name="bubble.left.fill" size={14} color={theme.yeondu} />
                                        <Text style={[styles.chatLinkText, { color: theme.yeondu }]}>
                                            대화 보기
                                        </Text>
                                    </View>
                                    <IconSymbol name="chevron.right" size={14} color={theme.systemGray} />
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
    },
    diaryCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    dateText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    moodText: {
        fontSize: 12,
        color: '#888',
    },
    contentPreview: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    chatIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    chatLinkText: {
        fontSize: 13,
        fontWeight: '600',
    },
});
