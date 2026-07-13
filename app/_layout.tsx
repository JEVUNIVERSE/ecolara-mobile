import "../global.css";
// Root layout — wraps entire app in AuthProvider and handles login/logout redirects
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../src/hooks/useAuth';
import { UserProgressProvider } from '../src/hooks/useUserProgress';
import { ToastProvider } from '../src/components/Toast';

// This inner component watches auth state and redirects as needed
function AuthRedirectGuard() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const firstSegment = segments[0];
    const isOnAuthScreen =
      firstSegment === 'auth' || firstSegment === 'index' || firstSegment === undefined;

    if (user && isOnAuthScreen) {
      // User is logged in but on splash/auth — send them to the home tab
      router.replace('/(tabs)/home');
    } else if (!user && !isOnAuthScreen) {
      // User is not logged in but on a protected screen — send them to splash
      router.replace('/');
    }
  }, [user, loading, segments, router]);

  if (loading) {
    // Show a simple loading screen while auth state is being determined
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#0D2818',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color="#22c55e" size="large" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <UserProgressProvider>
          <ToastProvider>
            <AuthRedirectGuard />
          </ToastProvider>
        </UserProgressProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}


