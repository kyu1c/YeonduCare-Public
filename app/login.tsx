import { Link, Stack } from 'expo-router';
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

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    async function signInWithEmail() {
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            Alert.alert(error.message);
        }
        setLoading(false);
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ headerShown: false }} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <Text style={[styles.logoText, { color: theme.yeondu }]}>연두케어</Text>
                        <Text style={[styles.catchphrase, { color: theme.text }]}>
                            매일 조금씩 나아지는 나,{'\n'}
                            연두와 함께 시작해요.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: theme.systemGray }]}>이메일</Text>
                            <TextInput
                                style={[styles.input, {
                                    color: theme.text,
                                    backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                    borderColor: theme.systemGray5
                                }]}
                                onChangeText={setEmail}
                                value={email}
                                placeholder="example@email.com"
                                autoCapitalize="none"
                                keyboardType="email-address"
                                placeholderTextColor={theme.systemGray2}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: theme.systemGray }]}>비밀번호</Text>
                            <TextInput
                                style={[styles.input, {
                                    color: theme.text,
                                    backgroundColor: colorScheme === 'dark' ? theme.systemGray6 : '#F9FAFB',
                                    borderColor: theme.systemGray5
                                }]}
                                onChangeText={setPassword}
                                value={password}
                                placeholder="비밀번호를 입력해주세요"
                                autoCapitalize="none"
                                secureTextEntry
                                placeholderTextColor={theme.systemGray2}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.yeondu }, loading && styles.buttonDisabled]}
                            onPress={signInWithEmail}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>로그인</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={[styles.footerText, { color: theme.systemGray }]}>
                                아직 계정이 없으신가요?{' '}
                            </Text>
                            <Link href="/signup" asChild>
                                <TouchableOpacity>
                                    <Text style={[styles.link, { color: theme.yeondu }]}>회원가입</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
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
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: Layout.spacing.xl,
    },
    header: {
        marginBottom: 48,
        alignItems: 'flex-start', // Left align
    },
    logoText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        letterSpacing: -0.5,
    },
    catchphrase: {
        fontSize: 28,
        fontWeight: 'bold',
        lineHeight: 38,
        letterSpacing: -0.5,
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        width: '100%',
        height: 56,
        paddingHorizontal: 16,
        fontSize: 16,
        borderRadius: 12,
        borderWidth: 1,
    },
    button: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
        marginBottom: 24,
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
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 15,
    },
    link: {
        fontSize: 15,
        fontWeight: 'bold',
    },
});
