import { IconSymbol } from '@/components/ui/icon-symbol';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Layout } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthProvider';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [isEditingMedical, setIsEditingMedical] = useState(false);
    const [loading, setLoading] = useState(false);

    // Profile Data
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [disabilityType, setDisabilityType] = useState('');

    // Medical Data
    const [hospitalName, setHospitalName] = useState('');
    const [doctorName, setDoctorName] = useState('');
    const [rehabStartDate, setRehabStartDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Fetch profile data on mount
    useEffect(() => {
        if (user) {
            fetchProfile();
        }
    }, [user]);

    const fetchProfile = async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) throw error;

            if (data) {
                setFirstName(data.first_name || user.user_metadata?.first_name || '');
                setLastName(data.last_name || user.user_metadata?.last_name || '');
                setDisabilityType(data.disability_type || user.user_metadata?.disability_type || '');
                setHospitalName(data.hospital_name || '');
                setDoctorName(data.doctor_name || '');
                if (data.rehab_start_date) {
                    setRehabStartDate(new Date(data.rehab_start_date));
                }
            }
        } catch (error) {
            console.log('Error fetching profile:', error);
        }
    };

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            Alert.alert('Error', error.message);
        } else {
            router.replace('/login');
        }
    };

    const handleSaveProfileInfo = async () => {
        if (!user) return;
        setLoading(true);

        try {
            const fullName = `${lastName}${firstName}`;

            // 1. Update Auth Metadata
            const { error: authError } = await supabase.auth.updateUser({
                data: {
                    first_name: firstName,
                    last_name: lastName,
                    full_name: fullName,
                    disability_type: disabilityType,
                }
            });

            if (authError) throw authError;

            // 2. Update Profiles Table
            const { error: dbError } = await supabase
                .from('profiles')
                .update({
                    first_name: firstName,
                    last_name: lastName,
                    full_name: fullName,
                    disability_type: disabilityType,
                })
                .eq('id', user.id);

            if (dbError) throw dbError;

            Alert.alert("성공", "프로필 정보가 업데이트되었습니다!");
            setIsEditingProfile(false);

        } catch (error: any) {
            Alert.alert("오류", error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveMedicalInfo = async () => {
        if (!user) return;
        setLoading(true);

        try {
            const { error: dbError } = await supabase
                .from('profiles')
                .update({
                    hospital_name: hospitalName,
                    doctor_name: doctorName,
                    rehab_start_date: rehabStartDate ? rehabStartDate.toISOString().split('T')[0] : null,
                })
                .eq('id', user.id);

            if (dbError) throw dbError;

            Alert.alert("성공", "병원 및 재활 정보가 업데이트되었습니다!");
            setIsEditingMedical(false);

        } catch (error: any) {
            Alert.alert("오류", error.message);
        } finally {
            setLoading(false);
        }
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setRehabStartDate(selectedDate);
        }
    };

    const formatDate = (date: Date | null) => {
        if (!date) return '날짜 선택';
        return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    return (
        <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <View style={[styles.avatarContainer, { backgroundColor: theme.systemGray5 }]}>
                            <IconSymbol name="person.fill" size={40} color={theme.systemGray} />
                        </View>
                        <Text style={[styles.name, { color: theme.text }]}>
                            {lastName} {firstName}
                        </Text>
                        <Text style={[styles.email, { color: theme.systemGray }]}>
                            {user?.email}
                        </Text>
                    </View>

                    {/* Basic Info Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={[styles.sectionHeader, { color: theme.text }]}>프로필 정보</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    if (isEditingProfile) {
                                        handleSaveProfileInfo();
                                    } else {
                                        setIsEditingProfile(true);
                                    }
                                }}
                                disabled={loading}
                            >
                                <Text style={[styles.editButton, { color: theme.yeondu }]}>
                                    {isEditingProfile ? "저장" : "수정"}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={[styles.sectionContent, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                            {/* Name Row - Split into Last/First */}
                            <View style={[styles.row, { borderBottomColor: theme.systemGray5 }]}>
                                <Text style={[styles.label, { color: theme.text }]}>이름</Text>
                                {isEditingProfile ? (
                                    <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
                                        <TextInput
                                            style={[styles.input, { color: theme.text, flex: 1 }]}
                                            value={lastName}
                                            onChangeText={setLastName}
                                            placeholder="성"
                                            placeholderTextColor={theme.systemGray2}
                                        />
                                        <TextInput
                                            style={[styles.input, { color: theme.text, flex: 2 }]}
                                            value={firstName}
                                            onChangeText={setFirstName}
                                            placeholder="이름"
                                            placeholderTextColor={theme.systemGray2}
                                        />
                                    </View>
                                ) : (
                                    <Text style={[styles.value, { color: theme.systemGray }]}>
                                        {lastName}{firstName}
                                    </Text>
                                )}
                            </View>

                            {/* Disability Type Row */}
                            <View style={[styles.row, { borderBottomWidth: 0 }]}>
                                <Text style={[styles.label, { color: theme.text }]}>장애 유형</Text>
                                {isEditingProfile ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text }]}
                                        value={disabilityType}
                                        onChangeText={setDisabilityType}
                                        placeholder="장애 유형 입력"
                                        placeholderTextColor={theme.systemGray2}
                                    />
                                ) : (
                                    <Text style={[styles.value, { color: theme.systemGray }]}>
                                        {disabilityType || '미설정'}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </View>

                    {/* Medical Info Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeaderContainer}>
                            <Text style={[styles.sectionHeader, { color: theme.text }]}>병원 및 재활 정보</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    if (isEditingMedical) {
                                        handleSaveMedicalInfo();
                                    } else {
                                        setIsEditingMedical(true);
                                    }
                                }}
                                disabled={loading}
                            >
                                <Text style={[styles.editButton, { color: theme.yeondu }]}>
                                    {isEditingMedical ? "저장" : "수정"}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={[styles.sectionContent, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                            {/* Hospital Name */}
                            <View style={[styles.row, { borderBottomColor: theme.systemGray5 }]}>
                                <Text style={[styles.label, { color: theme.text }]}>병원명</Text>
                                {isEditingMedical ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text }]}
                                        value={hospitalName}
                                        onChangeText={setHospitalName}
                                        placeholder="병원 이름 입력"
                                        placeholderTextColor={theme.systemGray2}
                                    />
                                ) : (
                                    <Text style={[styles.value, { color: theme.systemGray }]}>
                                        {hospitalName || '미설정'}
                                    </Text>
                                )}
                            </View>

                            {/* Doctor Name */}
                            <View style={[styles.row, { borderBottomColor: theme.systemGray5 }]}>
                                <Text style={[styles.label, { color: theme.text }]}>담당 의사</Text>
                                {isEditingMedical ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text }]}
                                        value={doctorName}
                                        onChangeText={setDoctorName}
                                        placeholder="의사 선생님 성함"
                                        placeholderTextColor={theme.systemGray2}
                                    />
                                ) : (
                                    <Text style={[styles.value, { color: theme.systemGray }]}>
                                        {doctorName || '미설정'}
                                    </Text>
                                )}
                            </View>

                            {/* Rehab Start Date */}
                            <View style={[styles.row, { borderBottomWidth: 0 }]}>
                                <Text style={[styles.label, { color: theme.text }]}>재활 시작일</Text>
                                {isEditingMedical ? (
                                    <TouchableOpacity onPress={() => setShowDatePicker(true)} style={{ flex: 1 }}>
                                        <Text style={[styles.value, { color: theme.text, textAlign: 'left' }]}>
                                            {formatDate(rehabStartDate)}
                                        </Text>
                                    </TouchableOpacity>
                                ) : (
                                    <Text style={[styles.value, { color: theme.systemGray }]}>
                                        {formatDate(rehabStartDate)}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </View>

                    {/* Date Picker Modal */}
                    {showDatePicker && (
                        Platform.OS === 'ios' ? (
                            <Modal
                                transparent={true}
                                animationType="fade"
                                visible={showDatePicker}
                                onRequestClose={() => setShowDatePicker(false)}
                            >
                                <View style={styles.modalOverlay}>
                                    <View style={[styles.modalContent, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}>
                                        <View style={styles.modalHeader}>
                                            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                                <Text style={{ color: theme.systemGray, fontSize: 16 }}>취소</Text>
                                            </TouchableOpacity>
                                            <Text style={[styles.modalTitle, { color: theme.text }]}>날짜 선택</Text>
                                            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                                <Text style={{ color: theme.yeondu, fontSize: 16, fontWeight: '600' }}>완료</Text>
                                            </TouchableOpacity>
                                        </View>
                                        <DateTimePicker
                                            value={rehabStartDate || new Date()}
                                            mode="date"
                                            display="inline"
                                            onChange={(event, date) => {
                                                if (date) setRehabStartDate(date);
                                            }}
                                            maximumDate={new Date()}
                                            style={{ height: 320 }}
                                            themeVariant={colorScheme ?? 'light'}
                                        />
                                    </View>
                                </View>
                            </Modal>
                        ) : (
                            <DateTimePicker
                                value={rehabStartDate || new Date()}
                                mode="date"
                                display="default"
                                onChange={onDateChange}
                                maximumDate={new Date()}
                            />
                        )
                    )}

                    {/* Bottom Actions - Pushed to bottom via auto margin */}
                    <View style={styles.bottomActions}>
                        <TouchableOpacity
                            style={[styles.logoutButton, { backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#FFFFFF' }]}
                            onPress={handleLogout}
                        >
                            <Text style={[styles.logoutText, { color: theme.text }]}>로그아웃</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.deleteButton]}
                            onPress={() => {
                                Alert.alert(
                                    "계정 삭제",
                                    "정말로 계정을 삭제하시겠습니까? 이 작업은 취소할 수 없으며 모든 데이터가 삭제됩니다.",
                                    [
                                        { text: "취소", style: "cancel" },
                                        {
                                            text: "삭제",
                                            style: "destructive",
                                            onPress: async () => {
                                                setLoading(true);
                                                try {
                                                    const { error } = await supabase.functions.invoke('delete-account');
                                                    if (error) throw error;

                                                    await supabase.auth.signOut();
                                                    router.replace('/login');
                                                    Alert.alert("Account Deleted", "Your account has been successfully deleted.");
                                                } catch (e: any) {
                                                    Alert.alert("Error", e.message || "Failed to delete account.");
                                                } finally {
                                                    setLoading(false);
                                                }
                                            }
                                        }
                                    ]
                                );
                            }}
                        >
                            <Text style={[styles.deleteText, { color: theme.systemRed }]}>계정 삭제</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingVertical: Layout.spacing.xl,
        paddingBottom: Layout.spacing.xl, // Reduced padding
    },
    header: {
        alignItems: 'center',
        marginBottom: Layout.spacing.l, // Reduced from xl
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Layout.spacing.s, // Reduced from m
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    email: {
        fontSize: 15,
    },
    section: {
        marginBottom: Layout.spacing.l, // Reduced from xl
    },
    sectionHeaderContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Layout.spacing.l, // Align with content
        marginBottom: Layout.spacing.s,
    },
    sectionHeader: {
        fontSize: 18, // Increased size
        fontWeight: 'bold', // Bold
    },
    editButton: {
        fontSize: 16,
        fontWeight: '600',
    },
    sectionContent: {
        borderRadius: 12,
        overflow: 'hidden',
        marginHorizontal: Layout.spacing.m,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center', // Align vertically
        padding: Layout.spacing.m,
        borderBottomWidth: StyleSheet.hairlineWidth,
        minHeight: 54,
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        width: 100, // Fixed width for labels
    },
    value: {
        fontSize: 16,
        flex: 1,
        textAlign: 'left', // Left aligned
    },
    input: {
        fontSize: 16,
        flex: 1,
        textAlign: 'left', // Left aligned
        padding: 0,
    },
    saveButton: {
        marginHorizontal: Layout.spacing.m,
        marginTop: Layout.spacing.s,
        padding: Layout.spacing.m,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Layout.spacing.xl,
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 17,
        fontWeight: '600',
    },
    bottomActions: {
        marginTop: 'auto',
        paddingHorizontal: Layout.spacing.m,
        gap: Layout.spacing.s, // Reduced gap between buttons
        paddingBottom: Layout.spacing.xl,
        paddingTop: Layout.spacing.l,
    },
    logoutButton: {
        padding: Layout.spacing.m,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
    },
    deleteButton: {
        padding: Layout.spacing.m,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#EF4444', // Red border
    },
    deleteText: {
        fontSize: 16,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
});
