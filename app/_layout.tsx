import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../contexts/AuthProvider';
import '../global.css';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup'; // Adjusted for clarity
    // Actually, login and signup are at app/login.tsx and app/signup.tsx
    // So segments would be ['login'] or ['signup']

    const inAuthRoute = segments[0] === 'login' || segments[0] === 'signup' || segments[0] === 'signup-complete';

    if (!session && !inAuthRoute) {
      // Redirect to login if not authenticated and not on an auth route
      router.replace('/login');
    } else if (session && inAuthRoute) {
      // Redirect to home if authenticated and on an auth route
      // Exception: Don't redirect from signup, as we want to show the success alert first
      if (segments[0] !== 'signup' && segments[0] !== 'signup-complete') {
        router.replace('/(tabs)');
      }
    }
  }, [session, loading, segments]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="signup-complete" options={{ headerShown: false }} />
        <Stack.Screen name="diary/write" options={{ headerShown: false }} />
        <Stack.Screen name="diary/chat" options={{ headerShown: false }} />
        <Stack.Screen
          name="diary/recent"
          options={{
            title: '최근 대화',
            headerBackTitle: '홈',
            headerBackTitleVisible: true,
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
