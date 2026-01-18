import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useCalendarStore } from '../../stores/useCalendarStore';

// Configure Korean Locale
LocaleConfig.locales['kr'] = {
    monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    monthNamesShort: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    dayNamesShort: ['일', '월', '화', '수', '목', '금', '토'],
    today: '오늘'
};
LocaleConfig.defaultLocale = 'kr';

export default function CalendarScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const router = useRouter();
    const { markedDates, selectedDateEvents, loading, fetchMonthlyData, fetchDayData } = useCalendarStore();
    const [selectedDate, setSelectedDate] = useState(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [selectedEvent, setSelectedEvent] = useState<any>(null);

    useEffect(() => {
        const now = new Date();
        fetchMonthlyData(now.getFullYear(), now.getMonth() + 1);
        fetchDayData(selectedDate);
    }, []);

    const onDayPress = (day: any) => {
        setSelectedDate(day.dateString);
        fetchDayData(day.dateString);
    };

    const handleEventPress = (item: any) => {
        if (item.type === 'diary') {
            setSelectedEvent(item);
        }
    };

    const handleDeleteDiary = async (diaryId: string) => {
        Alert.alert(
            "일기 삭제",
            "이 일기를 삭제하시겠습니까? 관련된 채팅 내역도 모두 삭제됩니다.",
            [
                { text: "취소", style: "cancel" },
                {
                    text: "삭제",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            console.log('Starting deletion for diaryId:', diaryId);

                            // Delete chat messages first (foreign key constraint)
                            console.log('Deleting chat messages...');
                            const { error: chatError } = await supabase
                                .from('chat_messages')
                                .delete()
                                .eq('log_id', diaryId);

                            if (chatError) {
                                console.error('Chat messages deletion error:', chatError);
                                throw chatError;
                            }
                            console.log('Chat messages deleted successfully');

                            // Delete diary entry
                            console.log('Deleting daily log...');
                            const { data: deletedData, error: logError, count } = await supabase
                                .from('daily_logs')
                                .delete()
                                .eq('id', diaryId)
                                .select();

                            if (logError) {
                                console.error('Daily log deletion error:', logError);
                                throw logError;
                            }
                            console.log('Daily log deleted successfully. Rows affected:', deletedData?.length || 0);
                            console.log('Deleted log data:', deletedData);

                            // Refresh calendar
                            console.log('Refreshing calendar data...');
                            await fetchDayData(selectedDate);
                            const date = new Date(selectedDate);
                            await fetchMonthlyData(date.getFullYear(), date.getMonth() + 1);
                            console.log('Calendar refreshed, closing overlay');
                            setSelectedEvent(null);

                            Alert.alert("삭제 완료", "일기가 삭제되었습니다.");
                        } catch (error) {
                            console.error('Delete error:', error);
                            Alert.alert("삭제 실패", "일기를 삭제하지 못했습니다.");
                        }
                    }
                }
            ]
        );
    };

    const renderEventItem = ({ item, index }: { item: any, index: number }) => {
        const formatTimestamp = (dateStr: string) => {
            const date = new Date(dateStr);
            const day = date.getDate();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${day}일 ${hours}:${minutes}`;
        };

        return (
            <View>
                <TouchableOpacity
                    style={[styles.eventCard, { backgroundColor: theme.background, borderColor: theme.systemGray5 }]}
                    onPress={() => handleEventPress(item)}
                >
                    <View style={[styles.iconContainer, { backgroundColor: '#E8F5E9' }]}>
                        <IconSymbol
                            name="book.fill"
                            size={20}
                            color="#4CAF50"
                        />
                    </View>
                    <View style={styles.eventContent}>
                        <Text style={[styles.eventTitle, { color: theme.text }]}>
                            [{index + 1}] {formatTimestamp(item.created_at)}
                        </Text>
                        <Text style={[styles.eventSummary, { color: theme.systemGray }]}>{item.summary}</Text>
                        {item.pain_level !== undefined && (
                            <View style={{ flexDirection: 'row', marginTop: 4, gap: 12 }}>
                                <Text style={[styles.statsText, { color: theme.systemGray }]}>통증: {item.pain_level}/10</Text>
                                <Text style={[styles.statsText, { color: theme.systemGray }]}>기분: {item.mood_score}/5</Text>
                            </View>
                        )}
                    </View>
                    <IconSymbol name="chevron.right" size={16} color={theme.systemGray2} />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.calendarContainer}>
                <Calendar
                    current={selectedDate}
                    onDayPress={onDayPress}
                    monthFormat={'yyyy년 MM월'}
                    markedDates={{
                        ...markedDates,
                        [selectedDate]: {
                            selected: true,
                            selectedColor: theme.yeondu,
                            ...(markedDates[selectedDate] || {})
                        }
                    }}
                    theme={{
                        backgroundColor: theme.background,
                        calendarBackground: theme.background,
                        textSectionTitleColor: theme.systemGray,
                        selectedDayBackgroundColor: theme.yeondu,
                        selectedDayTextColor: '#ffffff',
                        todayTextColor: theme.yeondu,
                        dayTextColor: theme.text,
                        textDisabledColor: theme.systemGray2,
                        dotColor: '#4CAF50',
                        selectedDotColor: '#ffffff',
                        arrowColor: theme.yeondu,
                        monthTextColor: theme.text,
                        indicatorColor: theme.yeondu,
                        textDayFontWeight: '400',
                        textMonthFontWeight: 'bold',
                        textDayHeaderFontWeight: '600',
                        textDayFontSize: 16,
                        textMonthFontSize: 18,
                        textDayHeaderFontSize: 14
                    }}
                />
            </View>

            <View style={[styles.eventsContainer, { backgroundColor: colorScheme === 'dark' ? '#000' : '#F9FAFB' }]}>
                <View style={styles.dateHeaderContainer}>
                    <Text style={[styles.dateHeader, { color: theme.text }]}>
                        {selectedDate.split('-')[1]}월 {selectedDate.split('-')[2]}일의 기록
                    </Text>
                    {selectedDateEvents.length > 0 && (
                        <Text style={[styles.dateHeaderCount, { color: theme.yeondu }]}>
                            총 {selectedDateEvents.length}개
                        </Text>
                    )}
                </View>

                {loading ? (
                    <ActivityIndicator style={{ marginTop: 20 }} color={theme.yeondu} />
                ) : selectedDateEvents.length > 0 ? (
                    <FlatList
                        data={selectedDateEvents}
                        renderItem={({ item, index }) => renderEventItem({ item, index })}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                    />
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={[styles.emptyText, { color: theme.systemGray }]}>
                            기록된 활동이 없습니다.
                        </Text>
                    </View>
                )}
            </View>

            {/* Diary Detail Overlay */}
            {selectedEvent && (
                <View style={styles.overlayContainer}>
                    <TouchableOpacity
                        style={styles.overlayBackdrop}
                        activeOpacity={1}
                        onPress={() => setSelectedEvent(null)}
                    />
                    <View style={[styles.overlayContent, { backgroundColor: theme.background }]}>
                        <View style={styles.overlayHeader}>
                            <Text style={[styles.overlayTitle, { color: theme.text }]}>재활 일기</Text>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <TouchableOpacity onPress={() => handleDeleteDiary(selectedEvent.id)}>
                                    <IconSymbol name="trash" size={20} color="#FF3B30" />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setSelectedEvent(null)}>
                                    <IconSymbol name="xmark.circle.fill" size={24} color={theme.systemGray} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.overlayBody}>
                            <Text style={[styles.overlayDate, { color: theme.systemGray }]}>
                                {selectedDate}
                            </Text>
                            {selectedEvent.pain_level !== undefined && (
                                <View style={{ flexDirection: 'row', marginBottom: 12, gap: 16 }}>
                                    <Text style={[styles.overlayStats, { color: theme.text }]}>통증: {selectedEvent.pain_level}/10</Text>
                                    <Text style={[styles.overlayStats, { color: theme.text }]}>기분: {selectedEvent.mood_score}/5</Text>
                                </View>
                            )}
                            <ScrollView style={{ maxHeight: 200 }}>
                                <Text style={[styles.overlayText, { color: theme.text }]}>
                                    {selectedEvent.content}
                                </Text>
                            </ScrollView>
                        </View>

                        <TouchableOpacity
                            style={[styles.continueChatButton, { backgroundColor: theme.yeondu }]}
                            onPress={() => {
                                setSelectedEvent(null);
                                // Pass logId to chat to load context if needed, or just open chat
                                router.push({
                                    pathname: '/diary/chat',
                                    params: { logId: selectedEvent.id }
                                });
                            }}
                        >
                            <Text style={styles.continueChatButtonText}>이어 대화하기</Text>
                            <IconSymbol name="bubble.right.fill" size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    calendarContainer: {
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    eventsContainer: {
        flex: 1,
        padding: 20,
    },
    dateHeaderContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    dateHeader: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    dateHeaderCount: {
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        gap: 12,
    },
    eventCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 8,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    eventContent: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    eventSummary: {
        fontSize: 14,
        marginTop: 2,
    },
    statsText: {
        fontSize: 12,
    },
    deleteButton: {
        position: 'absolute',
        right: 12,
        top: '50%',
        transform: [{ translateY: -12 }],
        padding: 8,
        zIndex: 10,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 60,
    },
    emptyText: {
        fontSize: 16,
    },
    // Overlay Styles
    overlayContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    overlayBackdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    overlayContent: {
        width: '85%',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 5,
    },
    overlayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    overlayTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    overlayBody: {
        marginBottom: 20,
    },
    overlayDate: {
        fontSize: 14,
        marginBottom: 8,
    },
    overlayStats: {
        fontSize: 14,
        fontWeight: '600',
    },
    overlayText: {
        fontSize: 15,
        lineHeight: 22,
    },
    continueChatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 10,
        gap: 8,
    },
    continueChatButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
