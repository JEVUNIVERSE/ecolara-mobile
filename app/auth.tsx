// Authentication screen — toggles between Login and Sign Up mode
// Reads URL param 'mode' to decide initial state
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MailCheck,
  Square,
  CheckSquare,
  User,
} from 'lucide-react-native';
import { useAuth } from '../src/hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const logo = require('../assets/ecolara-logo.png');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { signIn, signUp, resetPassword, resendVerification, signInWithGoogle } = useAuth();
  const insets = useSafeAreaInsets();

  const [isLogin, setIsLogin] = useState(mode !== 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '', name: '' });
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const validate = () => {
    const next = { email: '', password: '', name: '' };
    if (!EMAIL_REGEX.test(email)) next.email = 'Enter a valid email address';
    if (password.length < 6) next.password = 'Password must be at least 6 characters';
    if (!isLogin && !displayName.trim()) next.name = 'Display name is required';
    setErrors(next);
    return !next.email && !next.password && !next.name;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (!error) {
        router.replace('/(tabs)/home');
      } else if (error.toLowerCase().includes('email not confirmed')) {
        setPendingEmail(email);
      } else {
        setErrors((prev) => ({ ...prev, password: error }));
      }
    } else {
      const { error } = await signUp(email, password, displayName.trim());
      setLoading(false);
      if (!error) {
        setPendingEmail(email);
      } else {
        setErrors((prev) => ({ ...prev, email: error }));
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!EMAIL_REGEX.test(forgotEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    setLoading(true);
    const { error } = await resetPassword(forgotEmail);
    setLoading(false);
    if (error) {
      Alert.alert('Error', error);
    } else {
      Alert.alert('Check your inbox', 'We sent a password reset link to your email.');
      setShowForgotPassword(false);
    }
  };

  /** Handle Google sign-in */
  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    setLoading(false);
    if (error) {
      Alert.alert('Google sign-in failed', error);
    } else {
      router.replace('/(tabs)/home');
    }
  };

  if (pendingEmail) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B2B1B', padding: 24, justifyContent: 'center' }}>
        <View
          style={{
            backgroundColor: '#16422B',
            borderRadius: 24,
            padding: 24,
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
          }}
        >
          <MailCheck size={52} color="#34D399" style={{ alignSelf: 'center' }} />
          <Text
            style={{
              fontSize: 22,
              fontWeight: 'bold',
              color: '#FFFFFF',
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Check your inbox
          </Text>
          <Text style={{ color: '#A7F3D0', textAlign: 'center', marginTop: 10, fontSize: 14 }}>
            We sent a verification link to {pendingEmail}
          </Text>

          <TouchableOpacity
            style={{
              marginTop: 24,
              borderWidth: 1.5,
              borderColor: 'rgba(52, 211, 153, 0.4)',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#071E13',
            }}
            onPress={async () => {
              setLoading(true);
              const { error } = await resendVerification(pendingEmail);
              setLoading(false);
              Alert.alert(error ? 'Error' : 'Sent', error ?? 'Verification email resent.');
            }}
          >
            <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 16 }}>Resend email</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginTop: 14 }}
            onPress={() => {
              setPendingEmail(null);
              setIsLogin(true);
            }}
          >
            <Text style={{ color: '#34D399', fontSize: 14, textAlign: 'center', fontWeight: '600' }}>Back to login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showForgotPassword) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B2B1B', padding: 24, justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => setShowForgotPassword(false)} style={{ marginBottom: 24 }}>
          <ArrowLeft color="#34D399" size={22} />
        </TouchableOpacity>
        <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#FFFFFF' }}>Reset password</Text>
        <Text style={{ color: '#A7F3D0', marginTop: 8, fontSize: 14 }}>
          Enter your email and we will send a reset link.
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            borderBottomWidth: 1.5,
            borderColor: 'rgba(52, 211, 153, 0.4)',
            paddingVertical: 12,
            marginTop: 24,
          }}
        >
          <Mail size={20} color="#34D399" />
          <TextInput
            style={{ flex: 1, marginLeft: 12, color: '#FFFFFF', fontSize: 15 }}
            placeholder="Email address"
            placeholderTextColor="#A7F3D0"
            keyboardType="email-address"
            autoCapitalize="none"
            value={forgotEmail}
            onChangeText={setForgotEmail}
          />
        </View>
        <TouchableOpacity
          style={{
            marginTop: 28,
            backgroundColor: '#10B981',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#10B981',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 3,
          }}
          onPress={handleForgotPassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>Send reset link</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#0B2B1B' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ paddingTop: insets.top > 0 ? insets.top + 16 : 48, paddingHorizontal: 20 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color="#34D399" size={22} />
          </TouchableOpacity>
          <Image
            source={logo}
            style={{ width: 84, height: 84, resizeMode: 'contain', alignSelf: 'center', marginTop: 12 }}
          />
          <Text
            style={{
              fontSize: 26,
              fontWeight: 'bold',
              color: '#FFFFFF',
              textAlign: 'center',
              marginTop: 12,
            }}
          >
            {isLogin ? 'Welcome Back' : 'Join the Mission'}
          </Text>
          <Text style={{ fontSize: 14, color: '#A7F3D0', textAlign: 'center', marginTop: 4, fontWeight: '500' }}>
            {isLogin ? 'Continue your climate journey' : 'Start your climate education journey'}
          </Text>
        </View>

        <View
          style={{
            marginHorizontal: 16,
            marginTop: 22,
            backgroundColor: '#16422B',
            borderRadius: 24,
            padding: 24,
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
            elevation: 4,
          }}
        >
          {!isLogin && (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderBottomWidth: 1.5,
                  borderColor: 'rgba(52, 211, 153, 0.3)',
                  paddingVertical: 12,
                }}
              >
                <User size={20} color="#34D399" />
                <TextInput
                  style={{ flex: 1, marginLeft: 12, color: '#FFFFFF', fontSize: 15 }}
                  placeholder="Your name"
                  placeholderTextColor="#A7F3D0"
                  value={displayName}
                  onChangeText={setDisplayName}
                />
              </View>
              {errors.name ? (
                <Text style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.name}</Text>
              ) : null}
            </>
          )}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1.5,
              borderColor: 'rgba(52, 211, 153, 0.3)',
              paddingVertical: 12,
              marginTop: isLogin ? 0 : 12,
            }}
          >
            <Mail size={20} color="#34D399" />
            <TextInput
              style={{ flex: 1, marginLeft: 12, color: '#FFFFFF', fontSize: 15 }}
              placeholder="Email address"
              placeholderTextColor="#A7F3D0"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          {errors.email ? (
            <Text style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.email}</Text>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1.5,
              borderColor: 'rgba(52, 211, 153, 0.3)',
              paddingVertical: 12,
              marginTop: 12,
            }}
          >
            <Lock size={20} color="#34D399" />
            <TextInput
              style={{ flex: 1, marginLeft: 12, color: '#FFFFFF', fontSize: 15 }}
              placeholder="Password"
              placeholderTextColor="#A7F3D0"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff size={20} color="#A7F3D0" />
              ) : (
                <Eye size={20} color="#A7F3D0" />
              )}
            </TouchableOpacity>
          </View>
          {!isLogin && (
            <Text
              style={{
                fontSize: 11,
                marginTop: 4,
                color: password.length >= 6 ? '#34D399' : 'rgba(167, 243, 208, 0.6)',
              }}
            >
              {password.length >= 6 ? '✓ Password meets 6-character requirement' : '• Password must be at least 6 characters'}
            </Text>
          )}
          {errors.password ? (
            <Text style={{ color: '#F87171', fontSize: 12, marginTop: 4 }}>{errors.password}</Text>
          ) : null}

          {isLogin && (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 12,
                alignItems: 'center',
              }}
            >
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                onPress={() => setRememberMe(!rememberMe)}
              >
                {rememberMe ? (
                  <CheckSquare size={18} color="#34D399" />
                ) : (
                  <Square size={18} color="#A7F3D0" />
                )}
                <Text style={{ fontSize: 13, color: '#A7F3D0', fontWeight: '500' }}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowForgotPassword(true)}>
                <Text style={{ fontSize: 13, color: '#34D399', fontWeight: 'bold' }}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={{
              marginTop: 26,
              backgroundColor: '#10B981',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#10B981',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
                {isLogin ? 'Log In' : 'Create Account'}
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 22 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(52, 211, 153, 0.2)' }} />
            <Text style={{ color: '#A7F3D0', fontSize: 13, marginHorizontal: 12, fontWeight: '500' }}>or</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(52, 211, 153, 0.2)' }} />
          </View>

          <TouchableOpacity
            style={{
              height: 50,
              borderRadius: 20,
              borderWidth: 1.5,
              borderColor: 'rgba(52, 211, 153, 0.3)',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              backgroundColor: '#071E13',
            }}
            onPress={handleGoogleSignIn}
            disabled={loading}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Sign in with Google"
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: '#4285F4',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>G</Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' }}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginTop: 22, marginBottom: 8 }}
            onPress={() => setIsLogin(!isLogin)}
          >
            <Text style={{ color: '#34D399', fontSize: 14, textAlign: 'center', fontWeight: 'bold' }}>
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
