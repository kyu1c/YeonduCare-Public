import { LinedPaperInput } from '@/components/LinedPaperInput';
import { IconSymbol } from '@/components/ui/icon-symbol';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Layout } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { useDiaryStore } from '../../stores/useDiaryStore';
import { DiaryTheme } from '../../types/research';

type DiaryStep = 1 | 2 | 3 | 4;

export default function WriteDiaryScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    // Get user's name for personalization
    const firstName = user?.user_metadata?.first_name || user?.user_metadata?.full_name?.split(' ')[1] || '연두';

    // Store
    const {
        currentPainLevel,
        currentMood,
        currentTheme,
        currentContent,
        isLoading,
        setPainLevel,
        setMood,
        setTheme,
        setContent,
        saveLog,
        reset
    } = useDiaryStore();

    // Additional state for daily pain level (not rehab-related)
    const [dailyPainLevel, setDailyPainLevel] = useState(0);

    // Local State for Wizard Step
    const [step, setStep] = useState<DiaryStep>(1);

    // Functional Assessment State
    const [rehabIntensity, setRehabIntensity] = useState<'light' | 'moderate' | 'intense' | 'none' | null>(null);
    const [rehabDuration, setRehabDuration] = useState<'under_30' | '30_to_60' | 'over_60' | null>(null);
    const [injuryIncident, setInjuryIncident] = useState<boolean | null>(null);
    const [medicationTaken, setMedicationTaken] = useState<boolean | null>(null);
    const [sleepHours, setSleepHours] = useState(7);
    const [fatigueLevel, setFatigueLevel] = useState(3);

    // Timer for writing duration
    const startTimeRef = useRef<number>(Date.now());

    // Reset store on mount
    useEffect(() => {
        reset();
        startTimeRef.current = Date.now();
    }, []);

    const handleNextStep = () => {
        if (step === 1 && currentMood === null) {
            Alert.alert("오늘 기분이 어떠신지 알려주세요. 🌱");
            return;
        }
        setStep((prev) => (prev + 1) as DiaryStep);
    };

    const handleThemeSelect = (themeType: DiaryTheme) => {
        setTheme(themeType);
        setStep(3);
    };

    const handleStep3Next = () => {
        if (!currentContent.trim()) {
            Alert.alert("오늘의 이야기를 들려주세요. 📝");
            return;
        }
        setStep(4);
    };

    const handleSave = async () => {
        if (!user) return;

        const duration = Math.round((Date.now() - startTimeRef.current) / 1000);

        // Prepare assessment data
        const isWeekly = new Date().getDay() === 0; // Sunday
        const assessmentData = {
            rehab_intensity: rehabIntensity,
            rehab_duration: rehabDuration,
            injury_incident: injuryIncident,
            medication_taken: medicationTaken,
            sleep_hours: isWeekly ? sleepHours : null,
            fatigue_level: isWeekly ? fatigueLevel : null,
            daily_pain_level: dailyPainLevel, // Add daily pain level
        };

        const { success, error, logId } = await saveLog(user.id, duration, assessmentData);

        if (success && logId) {
            // Navigate to Chat Screen with logId to trigger AI response
            router.replace({
                pathname: '/diary/chat',
                params: { logId }
            });
        } else {
            Alert.alert("앗, 문제가 생겼어요", error?.message || "잠시 연결이 고르지 않아요. 다시 시도해주시겠어요?");
        }
    };

    const getPrompt = () => {
        switch (currentTheme) {
            case 'achievement': return "오늘 해낸 운동이나 동작이 있나요?";
            case 'emotion': return "지금 기분이 어떠신가요? 어떤 생각이 드시나요?";
            case 'observation': return "오늘 몸에서 어떤 변화를 느끼셨나요?";
            default: return "오늘 하루를 기록해보세요...";
        }
    };

    const getPlaceholder = () => {
        switch (currentTheme) {
            case 'achievement': return "예: 오늘은 보조기 없이 10분이나 걸었어요. 힘들었지만 뿌듯해요.";
            case 'emotion': return "예: 아침엔 몸이 무거워서 속상했지만, 오후엔 기분이 조금 나아졌어요.";
            case 'observation': return "예: 무릎을 굽힐 때 뻣뻣한 느낌이 어제보다 덜해요.";
            default: return "여기에 자유롭게 남겨주세요...";
        }
    };

    // Render Steps
    const renderStep1 = () => (
        <View style={styles.stepContainer}>
            <Text style={[styles.question, { color: theme.text }]}>{firstName}님, 오늘 컨디션은 어떠세요?</Text>

            {/* Daily Pain Level (Resting) */}
            <View style={[styles.card, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                <Text style={[styles.label, { color: theme.text }]}>평상시 통증 정도 (0-10): {dailyPainLevel}</Text>
                <Text style={[styles.sublabel, { color: theme.systemGray2, marginBottom: 8 }]}>쉬고 있을 때 느끼는 통증</Text>
                <Slider
                    style={{ width: '100%', height: 40 }}
                    minimumValue={0}
                    maximumValue={10}
                    step={1}
                    value={dailyPainLevel}
                    onValueChange={setDailyPainLevel}
                    minimumTrackTintColor={theme.systemBlue}
                    maximumTrackTintColor={theme.systemGray4}
                    thumbTintColor={theme.systemBlue}
                />
                <View style={styles.sliderLabels}>
                    <Text style={{ color: theme.systemGray }}>통증 없음</Text>
                    <Text style={{ color: theme.systemGray }}>매우 심함</Text>
                </View>
            </View>

            {/* Rehab Pain Level */}
            <View style={[styles.card, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                <Text style={[styles.label, { color: theme.text }]}>재활 시 통증 정도 (0-10): {currentPainLevel}</Text>
                <Text style={[styles.sublabel, { color: theme.systemGray2, marginBottom: 8 }]}>운동이나 재활할 때 느끼는 통증</Text>
                <Slider
                    style={{ width: '100%', height: 40 }}
                    minimumValue={0}
                    maximumValue={10}
                    step={1}
                    value={currentPainLevel}
                    onValueChange={setPainLevel}
                    minimumTrackTintColor={theme.yeondu}
                    maximumTrackTintColor={theme.systemGray4}
                    thumbTintColor={theme.yeondu}
                />
                <View style={styles.sliderLabels}>
                    <Text style={{ color: theme.systemGray }}>통증 없음</Text>
                    <Text style={{ color: theme.systemGray }}>매우 심함</Text>
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                <Text style={[styles.label, { color: theme.text, marginBottom: 16 }]}>오늘의 기분</Text>
                <View style={styles.emojiContainer}>
                    {[
                        { score: 1, icon: '😢' },
                        { score: 2, icon: '😡' },
                        { score: 3, icon: '😐' },
                        { score: 4, icon: '😊' },
                        { score: 5, icon: '😍' }
                    ].map((item) => (
                        <TouchableOpacity
                            key={item.score}
                            onPress={() => setMood(item.score)}
                            style={[
                                styles.emojiButton,
                                currentMood === item.score && { backgroundColor: theme.yeonduLight, borderColor: theme.yeondu, borderWidth: 2 }
                            ]}
                        >
                            <Text style={styles.emoji}>{item.icon}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.yeondu, opacity: currentMood ? 1 : 0.5 }]}
                onPress={handleNextStep}
                disabled={currentMood === null}
            >
                <Text style={styles.primaryButtonText}>다음</Text>
            </TouchableOpacity>
        </View>
    );

    const renderStep2 = () => (
        <View style={styles.stepContainer}>
            <Text style={[styles.question, { color: theme.text }]}>오늘 어떤 이야기를 들려주시겠어요?</Text>

            <TouchableOpacity
                style={[styles.themeCard, { backgroundColor: theme.systemBlue + '15' }]}
                onPress={() => handleThemeSelect('achievement')}
            >
                <Text style={styles.themeIcon}>💪</Text>
                <View style={styles.themeTextContainer}>
                    <Text style={[styles.themeTitle, { color: theme.text }]}>작은 성취</Text>
                    <Text style={[styles.themeSubtitle, { color: theme.systemGray }]}>오늘 해낸 운동이나 동작</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={theme.systemGray} />
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.themeCard, { backgroundColor: theme.systemPink + '15' }]}
                onPress={() => handleThemeSelect('emotion')}
            >
                <Text style={styles.themeIcon}>☁️</Text>
                <View style={styles.themeTextContainer}>
                    <Text style={[styles.themeTitle, { color: theme.text }]}>내면의 감정</Text>
                    <Text style={[styles.themeSubtitle, { color: theme.systemGray }]}>마음속 깊은 이야기를 털어놓아요</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={theme.systemGray} />
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.themeCard, { backgroundColor: theme.systemOrange + '15' }]}
                onPress={() => handleThemeSelect('observation')}
            >
                <Text style={styles.themeIcon}>🔍</Text>
                <View style={styles.themeTextContainer}>
                    <Text style={[styles.themeTitle, { color: theme.text }]}>신체 변화 관찰</Text>
                    <Text style={[styles.themeSubtitle, { color: theme.systemGray }]}>통증이나 감각에 변화가 있었나요?</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={theme.systemGray} />
            </TouchableOpacity>
        </View>
    );

    const renderStep3 = () => (
        <View style={[styles.stepContainer, { padding: 0, flex: 1 }]}>
            {/* Themed Prompt with Leaf Character */}
            <View style={styles.promptContainer}>
                <View style={styles.promptRow}>
                    <Text style={styles.leafCharacter}>🍃</Text>
                    <View style={styles.promptBubble}>
                        <Text style={[styles.promptText, { color: theme.text }]}>
                            {getPrompt()}
                        </Text>
                    </View>
                </View>
            </View>

            <LinedPaperInput
                style={{ flex: 1 }}
                placeholder={getPlaceholder()}
                placeholderTextColor={theme.systemGray2}
                value={currentContent}
                onChangeText={setContent}
                autoFocus
            />
            {/* Button moved to main layout for floating effect */}
        </View>
    );

    const renderStep4 = () => {
        const isWeekly = new Date().getDay() === 0; // Sunday

        return (
            <View style={styles.stepContainer}>
                <Text style={[styles.question, { color: theme.text }]}>오늘의 활동을 체크해볼까요?</Text>
                <Text style={[styles.subtitle, { color: theme.systemGray }]}>잠깐이면 돼요! 📋</Text>

                {/* 재활 강도 */}
                <View style={styles.assessmentSection}>
                    <Text style={[styles.assessmentLabel, { color: theme.text }]}>오늘 재활 치료는 어떠셨나요?</Text>
                    <View style={styles.buttonGrid}>
                        <TouchableOpacity
                            style={[styles.gridButton, rehabIntensity === 'none' && { backgroundColor: theme.systemGray4 }]}
                            onPress={() => setRehabIntensity('none')}
                        >
                            <Text style={[styles.optionText, { color: rehabIntensity === 'none' ? '#fff' : theme.text }]}>🛌 안 했어요</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.gridButton, rehabIntensity === 'light' && { backgroundColor: theme.yeondu }]}
                            onPress={() => setRehabIntensity('light')}
                        >
                            <Text style={[styles.optionText, { color: rehabIntensity === 'light' ? '#fff' : theme.text }]}>🍃 가볍게</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.gridButton, rehabIntensity === 'moderate' && { backgroundColor: theme.yeondu }]}
                            onPress={() => setRehabIntensity('moderate')}
                        >
                            <Text style={[styles.optionText, { color: rehabIntensity === 'moderate' ? '#fff' : theme.text }]}>🏃 적당히</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.gridButton, rehabIntensity === 'intense' && { backgroundColor: theme.systemOrange }]}
                            onPress={() => setRehabIntensity('intense')}
                        >
                            <Text style={[styles.optionText, { color: rehabIntensity === 'intense' ? '#fff' : theme.text }]}>🔥 힘들게</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 재활 시간 */}
                <View style={styles.assessmentSection}>
                    <Text style={[styles.assessmentLabel, { color: theme.text }]}>재활 시간은 어느 정도였나요?</Text>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.optionButton, rehabDuration === 'under_30' && { backgroundColor: theme.yeondu }]}
                            onPress={() => setRehabDuration('under_30')}
                        >
                            <Text style={[styles.optionText, { color: rehabDuration === 'under_30' ? '#fff' : theme.text }]}>30분 ↓</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.optionButton, rehabDuration === '30_to_60' && { backgroundColor: theme.yeondu }]}
                            onPress={() => setRehabDuration('30_to_60')}
                        >
                            <Text style={[styles.optionText, { color: rehabDuration === '30_to_60' ? '#fff' : theme.text }]}>30~60분</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.optionButton, rehabDuration === 'over_60' && { backgroundColor: theme.yeondu }]}
                            onPress={() => setRehabDuration('over_60')}
                        >
                            <Text style={[styles.optionText, { color: rehabDuration === 'over_60' ? '#fff' : theme.text }]}>60분 ↑</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 부상 여부 */}
                <View style={styles.assessmentSection}>
                    <Text style={[styles.assessmentLabel, { color: theme.text }]}>부상이나 통증이 있었나요?</Text>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.optionButton, injuryIncident === true && { backgroundColor: theme.systemRed }]}
                            onPress={() => setInjuryIncident(true)}
                        >
                            <Text style={[styles.optionText, { color: injuryIncident === true ? '#fff' : theme.text }]}>⚠️ 예</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.optionButton, injuryIncident === false && { backgroundColor: theme.yeondu }]}
                            onPress={() => setInjuryIncident(false)}
                        >
                            <Text style={[styles.optionText, { color: injuryIncident === false ? '#fff' : theme.text }]}>✅ 아니오</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 약 복용 */}
                <View style={styles.assessmentSection}>
                    <Text style={[styles.assessmentLabel, { color: theme.text }]}>처방받은 약은 잘 챙겨 드셨나요?</Text>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.optionButton, medicationTaken === true && { backgroundColor: theme.yeondu }]}
                            onPress={() => setMedicationTaken(true)}
                        >
                            <Text style={[styles.optionText, { color: medicationTaken === true ? '#fff' : theme.text }]}>💊 예</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.optionButton, medicationTaken === false && { backgroundColor: theme.systemOrange }]}
                            onPress={() => setMedicationTaken(false)}
                        >
                            <Text style={[styles.optionText, { color: medicationTaken === false ? '#fff' : theme.text }]}>❌ 아니오</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.optionButton, medicationTaken === null && { backgroundColor: theme.systemGray4 }]}
                            onPress={() => setMedicationTaken(null)}
                        >
                            <Text style={[styles.optionText, { color: medicationTaken === null ? '#fff' : theme.text }]}>➖ 약 없음</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 주별 질문 (일요일만) */}
                {isWeekly && (
                    <View style={[styles.weeklySection, { backgroundColor: theme.yeonduLight }]}>
                        <Text style={[styles.weeklyTitle, { color: theme.yeondu }]}>📅 주간 체크</Text>

                        <View style={styles.assessmentSection}>
                            <Text style={[styles.assessmentLabel, { color: theme.text }]}>이번 주는 하루 평균 몇 시간 주무셨나요? ({sleepHours}시간)</Text>
                            <Slider
                                style={{ width: '100%', height: 40 }}
                                minimumValue={4}
                                maximumValue={10}
                                step={0.5}
                                value={sleepHours}
                                onValueChange={setSleepHours}
                                minimumTrackTintColor={theme.yeondu}
                                maximumTrackTintColor={theme.systemGray4}
                                thumbTintColor={theme.yeondu}
                            />
                        </View>

                        <View style={styles.assessmentSection}>
                            <Text style={[styles.assessmentLabel, { color: theme.text }]}>이번 주 피로도는 어떠셨나요?</Text>
                            <View style={styles.emojiContainer}>
                                {[
                                    { score: 1, icon: '😫' },
                                    { score: 2, icon: '😴' },
                                    { score: 3, icon: '😐' },
                                    { score: 4, icon: '😊' },
                                    { score: 5, icon: '💪' }
                                ].map((item) => (
                                    <TouchableOpacity
                                        key={item.score}
                                        onPress={() => setFatigueLevel(item.score)}
                                        style={[
                                            styles.emojiButton,
                                            fatigueLevel === item.score && { backgroundColor: theme.yeonduLight, borderColor: theme.yeondu, borderWidth: 2 }
                                        ]}
                                    >
                                        <Text style={styles.emoji}>{item.icon}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.primaryButton, { backgroundColor: theme.yeondu }]}
                    onPress={handleSave}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.primaryButtonText}>기록하기</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.skipButton}
                    onPress={handleSave}
                >
                    <Text style={[styles.skipButtonText, { color: theme.systemGray }]}>나중에 하기</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => {
                        if (step > 1) setStep((prev) => (prev - 1) as DiaryStep);
                        else router.back();
                    }} style={styles.backButton}>
                        <IconSymbol name="chevron.left" size={28} color={theme.tint} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>일기 작성 (단계 {step}/4)</Text>
                    <View style={{ width: 28 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                </ScrollView>

                {/* Floating Button for Step 3 */}
                {step === 3 && (
                    <View style={[styles.floatingButtonContainer, { backgroundColor: theme.background }]}>
                        <TouchableOpacity
                            style={[styles.primaryButton, { backgroundColor: theme.yeondu, marginTop: 0 }]}
                            onPress={handleStep3Next}
                        >
                            <Text style={styles.primaryButtonText}>다 썼어요</Text>
                        </TouchableOpacity>
                    </View>
                )}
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
        paddingHorizontal: Layout.spacing.l,
        paddingVertical: Layout.spacing.m,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 100, // Extra padding for tab bar
    },
    stepContainer: {
        padding: Layout.spacing.l, // Reduced from xl
    },
    question: {
        fontSize: 24, // Reduced from 28
        fontWeight: 'bold',
        marginBottom: Layout.spacing.l, // Reduced from xl
        lineHeight: 32,
    },
    card: {
        borderRadius: 16,
        padding: Layout.spacing.m, // Reduced from l
        marginBottom: Layout.spacing.m, // Reduced from l
        // iOS Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    label: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: Layout.spacing.s,
    },
    sliderLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Layout.spacing.s,
    },
    emojiContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    emojiButton: {
        padding: 8,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    emoji: {
        fontSize: 32,
    },
    primaryButton: {
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: Layout.spacing.l,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: 'bold',
    },
    themeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Layout.spacing.l,
        borderRadius: 20,
        marginBottom: Layout.spacing.m,
    },
    themeIcon: {
        fontSize: 32,
    },
    themeTextContainer: {
        marginLeft: Layout.spacing.m,
        flex: 1,
    },
    themeTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    themeSubtitle: {
        fontSize: 15,
    },
    textArea: {
        height: 200,
        borderRadius: 16,
        padding: Layout.spacing.m,
        fontSize: 17,
        marginBottom: Layout.spacing.m,
        lineHeight: 24,
    },
    subtitle: {
        fontSize: 15,
        marginBottom: Layout.spacing.l,
    },
    assessmentSection: {
        marginBottom: Layout.spacing.l,
    },
    assessmentLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: Layout.spacing.s,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: Layout.spacing.s,
    },
    buttonGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Layout.spacing.s,
    },
    optionButton: {
        flex: 1,
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        alignItems: 'center',
    },
    gridButton: {
        width: '48%', // 2 columns
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        marginBottom: Layout.spacing.s,
    },
    optionText: {
        fontSize: 15,
        fontWeight: '600',
    },
    weeklySection: {
        padding: Layout.spacing.m,
        borderRadius: 16,
        marginBottom: Layout.spacing.l,
    },
    weeklyTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: Layout.spacing.m,
    },
    skipButton: {
        padding: 16,
        alignItems: 'center',
    },
    skipButtonText: {
        fontSize: 16,
        textDecorationLine: 'underline',
    },
    promptContainer: {
        paddingTop: Layout.spacing.l,
        paddingBottom: Layout.spacing.m,
    },
    sublabel: {
        fontSize: 13,
        fontWeight: '400',
    },
    promptRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: Layout.spacing.xl,
        gap: 12,
    },
    leafCharacter: {
        fontSize: 28,
        marginTop: 4,
    },
    promptBubble: {
        flex: 1,
        backgroundColor: 'rgba(139, 195, 74, 0.1)',
        borderRadius: 16,
        padding: Layout.spacing.m,
        borderWidth: 1,
        borderColor: 'rgba(139, 195, 74, 0.3)',
    },
    promptText: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '500',
    },
    floatingButtonContainer: {
        padding: Layout.spacing.l,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
});
