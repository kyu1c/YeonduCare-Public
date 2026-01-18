import DisabilityWizard, { DisabilitySelection } from '@/components/DisabilityWizard';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Layout } from '../constants/theme';
import { supabase } from '../lib/supabase';

export default function SignUp() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    // Disability State
    const [disabilityType, setDisabilityType] = useState('');
    const [disabilityData, setDisabilityData] = useState<DisabilitySelection | null>(null);
    const [showWizard, setShowWizard] = useState(false);

    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    async function signUpWithEmail() {
        setLoading(true);

        // 1. Sign up user with metadata
        const { data: { session, user }, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: `${lastName}${firstName}`, // Combine for backward compatibility
                    first_name: firstName,
                    last_name: lastName,
                    disability_type: disabilityType,
                    disability_data: disabilityData, // Store detailed object if needed
                }
            }
        });

        if (signUpError) {
            console.log('Sign up error:', signUpError);
            Alert.alert('Sign Up Error', signUpError.message);
            setLoading(false);
            return;
        }

        if (user) {
            // Profile is created automatically by database trigger
            // 회원가입 성공 후 로그아웃하고 완료 화면으로
            await supabase.auth.signOut();
            router.replace('/signup-complete');
        }

        setLoading(false);
    }

    const handleDisabilitySelect = (selection: DisabilitySelection | null) => {
        setDisabilityData(selection);
        if (selection) {
            // Format: [Category] Detail
            // Remove English parts in parentheses for cleaner display
            const shortCategory = selection.category.split('(')[0].trim();
            const shortDetail = selection.detail.split('(')[0].trim();
            setDisabilityType(`[${shortCategory}] ${shortDetail}`);
        } else {
            setDisabilityType('');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ headerShown: false, presentation: 'modal' }} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <IconSymbol name="chevron.left" size={28} color={theme.text} />
                        </TouchableOpacity>
                        <Text style={[styles.title, { color: theme.text }]}>회원가입</Text>
                        <View style={{ width: 28 }} />
                    </View>

                    <View style={styles.welcomeSection}>
                        <Text style={[styles.welcomeTitle, { color: theme.text }]}>
                            연두와 함께{'\n'}건강한 변화를 시작해요
                        </Text>
                    </View>

                    <View style={styles.form}>
                        {/* Email */}
                        <View style={styles.inputContainer}>
                            <Text style={[styles.inputLabel, { color: theme.systemGray }]}>이메일</Text>
                            <TextInput
                                style={[styles.input, {
                                    backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                    color: theme.text,
                                    borderColor: theme.systemGray5
                                }]}
                                placeholder="example@email.com"
                                placeholderTextColor={theme.systemGray2}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        {/* Password */}
                        <View style={styles.inputContainer}>
                            <Text style={[styles.inputLabel, { color: theme.systemGray }]}>비밀번호</Text>
                            <TextInput
                                style={[styles.input, {
                                    backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                    color: theme.text,
                                    borderColor: theme.systemGray5
                                }]}
                                placeholder="비밀번호를 입력해주세요"
                                placeholderTextColor={theme.systemGray2}
                                value={password}
                                onChangeText={setPassword}
                                autoCapitalize="none"
                                secureTextEntry
                            />
                        </View>

                        {/* Name (Split into Last Name and First Name) */}
                        <View style={styles.nameRow}>
                            <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                                <Text style={[styles.inputLabel, { color: theme.systemGray }]}>성</Text>
                                <TextInput
                                    style={[styles.input, {
                                        backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                        color: theme.text,
                                        borderColor: theme.systemGray5
                                    }]}
                                    placeholder="홍"
                                    placeholderTextColor={theme.systemGray2}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    autoCapitalize="words"
                                />
                            </View>
                            <View style={[styles.inputContainer, { flex: 2 }]}>
                                <Text style={[styles.inputLabel, { color: theme.systemGray }]}>이름</Text>
                                <TextInput
                                    style={[styles.input, {
                                        backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                        color: theme.text,
                                        borderColor: theme.systemGray5
                                    }]}
                                    placeholder="길동"
                                    placeholderTextColor={theme.systemGray2}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        {/* Disability Type */}
                        <View style={styles.inputContainer}>
                            <Text style={[styles.inputLabel, { color: theme.systemGray }]}>장애 유형</Text>
                            <TouchableOpacity
                                style={[styles.disabilityButton, {
                                    backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                    borderColor: theme.systemGray5
                                }]}
                                onPress={() => setShowWizard(true)}
                            >
                                <View style={styles.disabilityContent}>
                                    {disabilityData ? (
                                        <Text
                                            style={[styles.disabilityLabel, { color: theme.text, fontWeight: '600' }]}
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {disabilityType}
                                        </Text>
                                    ) : (
                                        <Text style={[styles.disabilityLabel, { color: theme.systemGray2 }]}>
                                            장애 유형을 선택해주세요
                                        </Text>
                                    )}
                                    <IconSymbol name="chevron.right" size={20} color={theme.systemGray} />
                                </View>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.yeondu }, loading && styles.buttonDisabled]}
                            onPress={signUpWithEmail}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>가입 완료</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Disability Wizard Modal */}
            <DisabilityWizard
                visible={showWizard}
                onClose={() => setShowWizard(false)}
                onSelect={handleDisabilitySelect}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: Layout.spacing.l,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 32,
        marginTop: 10,
    },
    backButton: {
        padding: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
    },
    welcomeSection: {
        marginBottom: 40,
    },
    welcomeTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        lineHeight: 38,
        letterSpacing: -0.5,
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        borderWidth: 1,
    },
    nameRow: {
        flexDirection: 'row',
        marginBottom: 0, // inputContainer has margin, so we don't need extra here
    },
    disabilityButton: {
        height: 56, // Match input height
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        justifyContent: 'center',
    },
    disabilityContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
    },
    disabilityLabel: {
        fontSize: 16,
        flex: 1,
        marginRight: 8,
    },
    // Removed disabilityDetail style as it's no longer used
    button: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 32,
        // iOS Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
});
