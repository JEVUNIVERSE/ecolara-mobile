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

const logo = require('../assets/ecolara-logo.png');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { signIn, signUp, resetPassword, resendVerification } = useAuth();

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

  /** Validate form fields before submit */
  const validate = () => {
    const next = { email: '', password: '', name: '' };
    if (!EMAIL_REGEX.test(email)) next.email = 'Enter a valid email address';
    if (password.length < 6) next.password = 'Password must be at least 6 characters';
    if (!isLogin && !displayName.trim()) next.name = 'Display name is required';
    setErrors(next);
    return !next.email && !next.password && !next.name;
  };

  /** Handle login or sign-up submit */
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

  /** Send password reset email */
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

  /** Google OAuth placeholder — full OAuth requires expo-auth-session setup */
  const handleGoogleSignIn = () => {
    Alert.alert('Coming soon', 'Google sign-in will be available in a future update.');
  };

  // Email verification success state
  if (pendingEmail) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D2818', padding: 24, justifyContent: 'center' }}>
        <View
          style={{
            backgroundColor: '#1a3a28',
            borderRadius: 24,
            padding: 24,
            borderWidth: 0.5,
            borderColor: 'rgba(20,83,45,0.5)',
          }}
        >
          <MailCheck size={48} color="#22c55e" style={{ alignSelf: 'center' }} />
          <Text
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: 'white',
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Check your inbox
          </Text>
          <Text style={{ color: '#86efac', textAlign: 'center', marginTop: 12 }}>
            We sent a verification link to {pendingEmail}
          </Text>

          <TouchableOpacity
            style={{
              marginTop: 24,
              borderWidth: 1.5,
              borderColor: '#166534',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={async () => {
              setLoading(true);
              const { error } = await resendVerification(pendingEmail);
              setLoading(false);
              Alert.alert(error ? 'Error' : 'Sent', error ?? 'Verification email resent.');
            }}
          >
            <Text style={{ color: '#86efac', fontWeight: '600', fontSize: 16 }}>Resend email</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginTop: 12 }}
            onPress={() => {
              setPendingEmail(null);
              setIsLogin(true);
            }}
          >
            <Text style={{ color: '#22c55e', fontSize: 14, textAlign: 'center' }}>Back to login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Forgot password inline form
  if (showForgotPassword) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D2818', padding: 24, justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => setShowForgotPassword(false)} style={{ marginBottom: 24 }}>
          <ArrowLeft color="#22c55e" size={20} />
        </TouchableOpacity>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>Reset password</Text>
        <Text style={{ color: '#86efac', marginTop: 8 }}>
          Enter your email and we will send a reset link.
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            borderBottomWidth: 1,
            borderColor: '#166534',
            paddingVertical: 12,
            marginTop: 24,
          }}
        >
          <Mail size={18} color="#22c55e" />
          <TextInput
            style={{ flex: 1, marginLeft: 12, color: 'white', fontSize: 15 }}
            placeholder="Email address"
            placeholderTextColor="#166534"
            keyboardType="email-address"
            autoCapitalize="none"
            value={forgotEmail}
            onChangeText={setForgotEmail}
          />
        </View>
        <TouchableOpacity
          style={{
            marginTop: 24,
            backgroundColor: '#22c55e',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={handleForgotPassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Send reset link</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#0D2818' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={{ paddingTop: 48, paddingHorizontal: 20 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color="#22c55e" size={20} />
          </TouchableOpacity>
          <Image
            source={logo}
            style={{ width: 80, height: 80, resizeMode: 'contain', alignSelf: 'center', marginTop: 16 }}
          />
          <Text
            style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: 'white',
              textAlign: 'center',
              marginTop: 12,
            }}
          >
            {isLogin ? 'Welcome Back' : 'Join the Mission'}
          </Text>
          <Text style={{ fontSize: 14, color: '#86efac', textAlign: 'center', marginTop: 4 }}>
            {isLogin ? 'Continue your climate journey' : 'Start your climate education journey'}
          </Text>
        </View>

        {/* Form card */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 20,
            backgroundColor: '#1a3a28',
            borderRadius: 24,
            padding: 24,
            borderWidth: 0.5,
            borderColor: 'rgba(20,83,45,0.5)',
          }}
        >
          {!isLogin && (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderBottomWidth: 1,
                  borderColor: '#166534',
                  paddingVertical: 12,
                }}
              >
                <User size={18} color="#22c55e" />
                <TextInput
                  style={{ flex: 1, marginLeft: 12, color: 'white', fontSize: 15 }}
                  placeholder="Your name"
                  placeholderTextColor="#166534"
                  value={displayName}
                  onChangeText={setDisplayName}
                />
              </View>
              {errors.name ? (
                <Text style={{ color: '#f87171', fontSize: 12, marginTop: 4 }}>{errors.name}</Text>
              ) : null}
            </>
          )}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1,
              borderColor: '#166534',
              paddingVertical: 12,
              marginTop: isLogin ? 0 : 12,
            }}
          >
            <Mail size={18} color="#22c55e" />
            <TextInput
              style={{ flex: 1, marginLeft: 12, color: 'white', fontSize: 15 }}
              placeholder="Email address"
              placeholderTextColor="#166534"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          {errors.email ? (
            <Text style={{ color: '#f87171', fontSize: 12, marginTop: 4 }}>{errors.email}</Text>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1,
              borderColor: '#166534',
              paddingVertical: 12,
              marginTop: 12,
            }}
          >
            <Lock size={18} color="#22c55e" />
            <TextInput
              style={{ flex: 1, marginLeft: 12, color: 'white', fontSize: 15 }}
              placeholder="Password"
              placeholderTextColor="#166534"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff size={18} color="#166534" />
              ) : (
                <Eye size={18} color="#166534" />
              )}
            </TouchableOpacity>
          </View>
          {errors.password ? (
            <Text style={{ color: '#f87171', fontSize: 12, marginTop: 4 }}>{errors.password}</Text>
          ) : null}

          {isLogin && (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 8,
                alignItems: 'center',
              }}
            >
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                onPress={() => setRememberMe(!rememberMe)}
              >
                {rememberMe ? (
                  <CheckSquare size={16} color="#22c55e" />
                ) : (
                  <Square size={16} color="#86efac" />
                )}
                <Text style={{ fontSize: 12, color: '#86efac' }}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowForgotPassword(true)}>
                <Text style={{ fontSize: 12, color: '#22c55e' }}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={{
              marginTop: 24,
              backgroundColor: '#22c55e',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                {isLogin ? 'Log In' : 'Create Account'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 20 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: '#1a3a28' }} />
            <Text style={{ color: '#166534', fontSize: 12, marginHorizontal: 12 }}>or</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: '#1a3a28' }} />
          </View>

          {/* Google sign-in button */}
          <TouchableOpacity
            style={{
              height: 48,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: '#166534',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
            onPress={handleGoogleSignIn}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: '#4285F4',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>G</Text>
            </View>
            <Text style={{ color: 'white', fontSize: 14 }}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginTop: 20, marginBottom: 8 }}
            onPress={() => setIsLogin(!isLogin)}
          >
            <Text style={{ color: '#22c55e', fontSize: 14, textAlign: 'center' }}>
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
