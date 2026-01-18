import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { Colors, Layout } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { getGeminiResponse } from '../../lib/gemini';
import { supabase } from '../../lib/supabase';
import { DailyLog, MedicalSummary } from '../../types/research';

const MEDICAL_SUMMARY_PROMPT = `환자 일기 데이터를 분석하여 진료 준비 자료를 생성하세요.

요구사항:
1. 요약: 환자의 진행 상황, 증상, 우려사항을 **한국어로** 간결하게 작성 (최대 5-6문장)
2. 위험 및 경고: 환자의 일기 내용 중 자해, 극심한 통증(9-10점), 또는 위험한 징후가 있다면 이를 **한국어로** 명시. 없다면 "특이사항 없음"이라고 작성.
3. 질문: 의사에게 꼭 여쭤봐야 할 핵심 질문 **3개**만 한국어로 작성

분석 초점: 통증 패턴, 기능 변화, 감정 상태, 약물, 주의가 필요한 증상

반드시 **한국어로** 작성하고, 아래 JSON 형식만 반환하세요:
{
  "summary": "한국어 요약 (5-6문장)",
  "risk_assessment": "위험 및 경고 내용 (없으면 '특이사항 없음')",
  "questions": ["질문1", "질문2", "질문3"]
}`;

export default function ClinicalSummaryScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    // Toggle State: 'patient' | 'doctor'
    const [viewMode, setViewMode] = useState<'patient' | 'doctor'>('patient');
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [summary, setSummary] = useState<MedicalSummary | null>(null);
    const [logs, setLogs] = useState<DailyLog[]>([]);

    useEffect(() => {
        fetchData();
    }, [user]);

    const fetchData = async () => {
        if (!user) return;
        try {
            // 1. Fetch latest Medical Summary
            const { data: summaryData, error: summaryError } = await supabase
                .from('medical_summaries')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (!summaryError && summaryData) {
                setSummary(summaryData);
            }

            // 2. Fetch last 14 days of Daily Logs for Chart
            const twoWeeksAgo = new Date();
            twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

            const { data: logsData, error: logsError } = await supabase
                .from('daily_logs')
                .select('*')
                .eq('user_id', user.id)
                .gte('created_at', twoWeeksAgo.toISOString())
                .order('created_at', { ascending: true });

            if (!logsError && logsData) {
                setLogs(logsData);
            }

        } catch (error) {
            console.error("Error fetching clinical data:", error);
        } finally {
            setLoading(false);
        }
    };

    const generateSummary = async () => {
        if (!user || logs.length === 0) {
            Alert.alert("데이터 부족", "최소 3일 이상의 일기가 필요합니다.");
            return;
        }

        setGenerating(true);
        try {
            // Prepare diary data for analysis
            const diaryContent = logs.map((log, i) =>
                `Day ${i + 1} (${new Date(log.created_at).toLocaleDateString('ko-KR')}):\n` +
                `- Pain Level: ${log.rehab_pain_level}/10\n` +
                `- Mood: ${log.mood_score}/5\n` +
                `- Content: ${log.content}\n`
            ).join('\n');

            console.log("=== CLINICAL SUMMARY GENERATION ===");
            console.log("Number of logs:", logs.length);
            console.log("Diary content length:", diaryContent.length);
            console.log("Sending to Gemini...");

            const { text, json } = await getGeminiResponse(diaryContent, MEDICAL_SUMMARY_PROMPT);

            let summaryText = "";
            let riskText = "";
            let questions: string[] = [];

            console.log("=== GEMINI RESPONSE ===");
            console.log("Text type:", typeof text);
            console.log("Text length:", text?.length);
            console.log("Text content:", text);
            console.log("JSON:", json);

            if (json && (json.summary || json.summary_text) && (json.questions || json.key_questions)) {
                summaryText = json.summary || json.summary_text;
                riskText = json.risk_assessment || "특이사항 없음";
                questions = json.questions || json.key_questions;
            } else {
                // Fallback: parse manually
                try {
                    // Remove markdown code blocks if present
                    const cleanText = text ? text.replace(/```json/g, '').replace(/```/g, '').trim() : "";

                    if (!cleanText) {
                        console.warn("Empty response from AI");
                        summaryText = "AI가 응답을 생성하지 못했습니다. 일기 데이터를 다시 확인하거나 잠시 후 다시 시도해주세요.";
                        riskText = "분석 불가";
                        questions = ["혹시 최근 통증이 심해졌나요?", "운동이나 재활 치료는 잘 받고 계신가요?", "불편한 증상이 새로 생긴 건 없나요?"];
                    } else {
                        const parsed = JSON.parse(cleanText);
                        summaryText = parsed.summary || parsed.summary_text || cleanText;
                        riskText = parsed.risk_assessment || "특이사항 없음";
                        questions = parsed.questions || parsed.key_questions || [];
                    }
                } catch (e) {
                    console.error("JSON Parse Error:", e);
                    // If parsing fails, use the raw text if available, otherwise a default message
                    summaryText = text || "요약을 생성할 수 없습니다. 잠시 후 다시 시도해주세요.";
                    riskText = "분석 불가";
                    questions = ["혹시 최근 통증이 심해졌나요?", "운동이나 재활 치료는 잘 받고 계신가요?", "불편한 증상이 새로 생긴 건 없나요?"];
                }
            }

            console.log("Parsed Summary:", summaryText);
            console.log("Parsed Questions:", questions);

            // Save to database
            const { data: newSummary, error: saveError } = await supabase
                .from('medical_summaries')
                .insert({
                    user_id: user.id,
                    summary_text: summaryText,
                    risk_assessment: riskText,
                    key_questions: questions,
                    period_start: logs[0].created_at,
                    period_end: logs[logs.length - 1].created_at
                })
                .select()
                .single();

            if (saveError) throw saveError;

            setSummary(newSummary);
            Alert.alert("생성 완료", "진료 준비 자료가 생성되었습니다!");

        } catch (error) {
            console.error("Summary generation error:", error);
            Alert.alert("생성 실패", "요약을 생성하지 못했습니다.");
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.yeondu} />
            </View>
        );
    }

    // Styles based on View Mode
    const isDoctor = viewMode === 'doctor';

    const containerStyle = { backgroundColor: theme.background };
    const cardStyle = { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF', borderRadius: 16 };
    const textStyle = { color: theme.text };

    // Chart Data Preparation - Pain metrics only
    const chartData = logs.map(log => ({
        date: new Date(log.created_at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }),
        rehabPain: log.rehab_pain_level || 0,
        dailyPain: log.daily_pain_level || 0,
    }));

    // Calculate chart dimensions
    const chartWidth = 280;
    const chartHeight = 150;
    const maxValue = 10;
    const pointSpacing = chartData.length > 1 ? chartWidth / (chartData.length - 1) : 0;

    // Helper to calculate Y position (value 0 is at bottom, value 10 is at top)
    const getY = (value: number) => (value / maxValue) * chartHeight;

    return (
        <SafeAreaView edges={['top']} style={[styles.container, containerStyle]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header with Toggle */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>진료실 노트</Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <TouchableOpacity
                        onPress={generateSummary}
                        disabled={generating || logs.length === 0}
                        style={{ opacity: generating || logs.length === 0 ? 0.5 : 1 }}
                    >
                        {generating ? (
                            <ActivityIndicator size="small" color={theme.yeondu} />
                        ) : (
                            <IconSymbol name="arrow.clockwise" size={20} color={theme.yeondu} />
                        )}
                    </TouchableOpacity>

                    <View style={[styles.toggleContainer, { backgroundColor: theme.systemGray5 }]}>
                        <TouchableOpacity
                            style={[styles.toggleButton, viewMode === 'patient' && { backgroundColor: theme.background }]}
                            onPress={() => setViewMode('patient')}
                        >
                            <Text style={[styles.toggleText, { color: viewMode === 'patient' ? theme.text : theme.systemGray }]}>나의 기록</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, viewMode === 'doctor' && { backgroundColor: theme.background }]}
                            onPress={() => setViewMode('doctor')}
                        >
                            <Text style={[styles.toggleText, { color: viewMode === 'doctor' ? theme.text : theme.systemGray }]}>선생님 보시기</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* PATIENT VIEW */}
                {!isDoctor && (
                    <>
                        <View style={[styles.section, cardStyle]}>
                            <Text style={[styles.sectionTitle, { color: theme.systemGray }]}>지난 일주일간의 변화</Text>
                            <Text style={[styles.summaryText, textStyle]}>
                                {summary?.summary_text || "아직 작성된 일기가 없어요. 연두에게 첫 번째 이야기를 들려주시겠어요? 기다리고 있을게요. 🌱"}
                            </Text>
                        </View>

                        <View style={[styles.section, cardStyle]}>
                            <Text style={[styles.sectionTitle, { color: theme.systemGray }]}>선생님, 이건 꼭 여쭤보세요!</Text>
                            <Text style={[styles.helperText, { color: theme.systemGray }]}>
                                짧은 진료 시간, 더 알차게 보낼 수 있도록 연두가 질문을 준비했어요.
                            </Text>
                            {summary?.key_questions && summary.key_questions.length > 0 ? (
                                summary.key_questions.map((q, i) => (
                                    <View key={i} style={[styles.questionCard, { backgroundColor: theme.yeonduLight }]}>
                                        <Text style={[styles.questionPriority, { color: theme.yeondu }]}>추천 질문 {i + 1}</Text>
                                        <Text style={[styles.questionText, { color: theme.text }]}>{q}</Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={[styles.noDataText, { color: theme.systemGray }]}>아직은 추천드릴 질문이 없어요.</Text>
                            )}
                        </View>
                    </>
                )}

                {/* DOCTOR VIEW */}
                {isDoctor && (
                    <>
                        <View style={[styles.section, cardStyle]}>
                            <Text style={[styles.sectionTitle, { color: theme.systemGray }]}>증상 변화 추이 (최근 2주)</Text>

                            {/* Legend */}
                            <View style={styles.legend}>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: '#FF3B30' }]} />
                                    <Text style={[styles.legendText, { color: theme.text }]}>재활 통증</Text>
                                </View>
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: '#FF9500' }]} />
                                    <Text style={[styles.legendText, { color: theme.text }]}>일상 통증</Text>
                                </View>
                            </View>

                            <View style={styles.lineChartContainer}>
                                {chartData.length > 0 ? (
                                    <>
                                        {/* Y-axis labels */}
                                        <View style={styles.yAxisLabels}>
                                            {[10, 8, 6, 4, 2, 0].map(v => (
                                                <Text key={v} style={[styles.yAxisLabel, { color: theme.systemGray }]}>{v}</Text>
                                            ))}
                                        </View>

                                        {/* Chart area */}
                                        <View style={styles.chartArea}>
                                            {/* Grid lines */}
                                            {[0, 2, 4, 6, 8, 10].map(v => (
                                                <View
                                                    key={v}
                                                    style={[
                                                        styles.gridLine,
                                                        {
                                                            bottom: getY(v),
                                                            backgroundColor: theme.systemGray5
                                                        }
                                                    ]}
                                                />
                                            ))}

                                            {/* Line: Rehab Pain */}
                                            {chartData.map((point, i) => {
                                                if (i === chartData.length - 1) return null;
                                                const nextPoint = chartData[i + 1];
                                                const x1 = i * pointSpacing;
                                                const y1 = getY(point.rehabPain);
                                                const x2 = (i + 1) * pointSpacing;
                                                const y2 = getY(nextPoint.rehabPain);

                                                return (
                                                    <View
                                                        key={`rehab-${i}`}
                                                        style={[
                                                            styles.lineSegment,
                                                            {
                                                                left: x1,
                                                                bottom: y1,
                                                                width: Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2),
                                                                transform: [
                                                                    { rotate: `${Math.atan2(y1 - y2, x2 - x1) * 180 / Math.PI}deg` }
                                                                ],
                                                                backgroundColor: '#FF3B30',
                                                            }
                                                        ]}
                                                    />
                                                );
                                            })}

                                            {/* Line: Daily Pain */}
                                            {chartData.map((point, i) => {
                                                if (i === chartData.length - 1) return null;
                                                const nextPoint = chartData[i + 1];
                                                const x1 = i * pointSpacing;
                                                const y1 = getY(point.dailyPain);
                                                const x2 = (i + 1) * pointSpacing;
                                                const y2 = getY(nextPoint.dailyPain);

                                                return (
                                                    <View
                                                        key={`daily-${i}`}
                                                        style={[
                                                            styles.lineSegment,
                                                            {
                                                                left: x1,
                                                                bottom: y1,
                                                                width: Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2),
                                                                transform: [
                                                                    { rotate: `${Math.atan2(y1 - y2, x2 - x1) * 180 / Math.PI}deg` }
                                                                ],
                                                                backgroundColor: '#FF9500',
                                                            }
                                                        ]}
                                                    />
                                                );
                                            })}

                                            {/* Data points */}
                                            {chartData.map((point, i) => (
                                                <React.Fragment key={`points-${i}`}>
                                                    <View style={[styles.dataPoint, { left: i * pointSpacing - 3, bottom: getY(point.rehabPain) - 3, backgroundColor: '#FF3B30' }]} />
                                                    <View style={[styles.dataPoint, { left: i * pointSpacing - 3, bottom: getY(point.dailyPain) - 3, backgroundColor: '#FF9500' }]} />
                                                </React.Fragment>
                                            ))}
                                        </View>

                                        {/* X-axis labels */}
                                        <View style={styles.xAxisLabels}>
                                            {chartData.map((point, i) => (
                                                <Text key={i} style={[styles.xAxisLabel, { color: theme.systemGray }]}>
                                                    {point.date}
                                                </Text>
                                            ))}
                                        </View>
                                    </>
                                ) : (
                                    <Text style={[styles.noDataText, { color: theme.systemGray }]}>데이터 없음</Text>
                                )}
                            </View>
                        </View>

                        <View style={[styles.section, cardStyle]}>
                            <Text style={[styles.sectionTitle, { color: theme.systemGray }]}>진료용 경과 요약 & 근거 자료</Text>
                            <Text style={[styles.reportText, textStyle]}>
                                {summary?.summary_text || "생성된 리포트가 없습니다."}
                            </Text>
                            {/* Future: Add specific log entries as evidence here */}
                        </View>

                        {/* Risk & Warning Section */}
                        <View style={[styles.section, cardStyle, { borderColor: '#FF3B30', borderWidth: summary?.risk_assessment && summary.risk_assessment !== '특이사항 없음' ? 1 : 0 }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Layout.spacing.m, gap: 8 }}>
                                <IconSymbol name="exclamationmark.triangle.fill" size={18} color={summary?.risk_assessment && summary.risk_assessment !== '특이사항 없음' ? '#FF3B30' : theme.systemGray} />
                                <Text style={[styles.sectionTitle, { color: summary?.risk_assessment && summary.risk_assessment !== '특이사항 없음' ? '#FF3B30' : theme.systemGray, marginBottom: 0 }]}>
                                    위험 및 경고
                                </Text>
                            </View>
                            <Text style={[styles.reportText, textStyle, { color: summary?.risk_assessment && summary.risk_assessment !== '특이사항 없음' ? theme.text : theme.systemGray }]}>
                                {summary?.risk_assessment || "특이사항 없음"}
                            </Text>
                        </View>
                    </>
                )}

            </ScrollView>
        </SafeAreaView >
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
        paddingHorizontal: Layout.spacing.l,
        paddingVertical: Layout.spacing.m,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    toggleContainer: {
        flexDirection: 'row',
        borderRadius: 8,
        padding: 2,
    },
    toggleButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    toggleText: {
        fontSize: 13,
        fontWeight: '600',
    },
    content: {
        padding: Layout.spacing.l,
        paddingBottom: 100, // Extra padding for tab bar
    },
    section: {
        padding: Layout.spacing.l,
        marginBottom: Layout.spacing.l,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: Layout.spacing.m,
        textTransform: 'uppercase',
    },
    summaryText: {
        fontSize: 16,
        lineHeight: 24,
    },
    helperText: {
        fontSize: 14,
        marginBottom: Layout.spacing.m,
    },
    questionCard: {
        padding: Layout.spacing.m,
        borderRadius: 12,
        marginBottom: Layout.spacing.s,
    },
    questionPriority: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    questionText: {
        fontSize: 16,
        fontWeight: '500',
        lineHeight: 22,
    },
    noDataText: {
        fontSize: 15,
        fontStyle: 'italic',
    },
    // Legend styles
    legend: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 16,
        paddingHorizontal: 8,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    legendText: {
        fontSize: 11,
        fontWeight: '500',
    },
    // Line Chart Styles
    lineChartContainer: {
        flexDirection: 'row',
        height: 200,
        paddingTop: 10,
    },
    yAxisLabels: {
        justifyContent: 'space-between',
        paddingRight: 8,
        height: 150,
    },
    yAxisLabel: {
        fontSize: 10,
    },
    chartArea: {
        flex: 1,
        height: 150,
        position: 'relative',
        marginBottom: 20,
    },
    gridLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        opacity: 0.3,
    },
    lineSegment: {
        position: 'absolute',
        height: 2,
        transformOrigin: 'left center',
    },
    dataPoint: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
    },
    xAxisLabels: {
        position: 'absolute',
        bottom: 0,
        left: 30,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    xAxisLabel: {
        fontSize: 9,
        textAlign: 'center',
    },
    reportText: {
        fontSize: 15,
        lineHeight: 22,
    },
});
