// Splash screen — first thing the user sees when opening the app
// Shows EcoLara branding and two buttons: Get Started and Log In
// Buttons fade in after 1200ms for a polished reveal effect
import { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Flame, Star, Trophy } from 'lucide-react-native';
import AnimatedReanimated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useAuth } from '../src/hooks/useAuth';

const logo = require('../assets/ecolara-logo.png');

export default function SplashScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  // Slow pulsing animation on the logo
  const scale = useSharedValue(1);
  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 1000 }), withTiming(1.0, { duration: 1000 })),
      -1,
      false,
    );
  }, [scale]);

  // Fade in action buttons after a short delay
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 1200);
    return () => clearTimeout(timer);
  }, [buttonOpacity]);

  // Skip splash if user is already logged in
  useEffect(() => {
    if (user) {
      router.replace('/(tabs)/home');
    }
  }, [user, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818' }}>
      <View
        style={{
          flex: 1,
          justifyContent: 'space-between',
          paddingHorizontal: 24,
          paddingVertical: 48,
        }}
      >
        {/* Top center — branding and gamification teasers */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <AnimatedReanimated.Image
            source={logo}
            style={[{ width: 160, height: 160, resizeMode: 'contain' }, logoAnimatedStyle]}
          />
          <Text style={{ fontSize: 28, fontWeight: 'bold', color: 'white', marginTop: 16 }}>
            EcoLara
          </Text>
          <Text style={{ fontSize: 14, color: '#86efac', marginTop: 4 }}>
            Gamified Climate Action Platform
          </Text>

          {/* Gamification teaser pills */}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 8,
              marginTop: 20,
            }}
          >
            {[
              { icon: Flame, color: '#f97316', label: 'Eco Streak' },
              { icon: Star, color: '#fbbf24', label: 'EcoPoints' },
              { icon: Trophy, color: '#22c55e', label: 'Badges' },
            ].map(({ icon: Icon, color, label }) => (
              <View
                key={label}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: 'rgba(20,83,45,0.6)',
                  borderRadius: 20,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderWidth: 0.5,
                  borderColor: '#166534',
                }}
              >
                <Icon size={12} color={color} />
                <Text style={{ fontSize: 11, color: '#86efac' }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Bottom — call-to-action buttons */}
        <Animated.View
          style={{
            width: '100%',
            maxWidth: 400,
            alignSelf: 'center',
            gap: 12,
            paddingBottom: 16,
            opacity: buttonOpacity,
          }}
        >
          <TouchableOpacity
            style={{
              backgroundColor: '#22c55e',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => router.replace('/auth?mode=signup')}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              borderWidth: 1.5,
              borderColor: '#166534',
              height: 52,
              borderRadius: 20,
              backgroundColor: 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => router.replace('/auth?mode=login')}
          >
            <Text style={{ color: '#86efac', fontWeight: '600', fontSize: 16 }}>Log In</Text>
          </TouchableOpacity>

          <Text style={{ color: '#166534', fontSize: 12, textAlign: 'center', marginTop: 4 }}>
            Learn. Earn. Protect the Planet.
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
