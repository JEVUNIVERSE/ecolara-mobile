// Splash screen — first thing the user sees when opening the app
// Shows EcoLara branding and two buttons: Get Started and Log In
// Buttons fade in after 1200ms for a polished reveal effect
import { useEffect, useRef } from 'react';
import {
  Animated,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B2B1B' }}>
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
            style={[{ width: 170, height: 170, resizeMode: 'contain' }, logoAnimatedStyle]}
          />
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', marginTop: 18, letterSpacing: 0.5 }}>
            EcoLara
          </Text>
          <Text style={{ fontSize: 15, color: '#A7F3D0', marginTop: 4, fontWeight: '500' }}>
            Gamified Climate Action Platform
          </Text>

          {/* Gamification teaser pills */}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 10,
              marginTop: 24,
            }}
          >
            {[
              { icon: Flame, color: '#F97316', bg: 'rgba(249, 115, 22, 0.15)', border: 'rgba(249, 115, 22, 0.4)', label: 'Eco Streak' },
              { icon: Star, color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.15)', border: 'rgba(251, 191, 36, 0.4)', label: 'EcoPoints' },
              { icon: Trophy, color: '#34D399', bg: 'rgba(52, 211, 153, 0.15)', border: 'rgba(52, 211, 153, 0.4)', label: 'Badges' },
            ].map(({ icon: Icon, color, bg, border, label }) => (
              <View
                key={label}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: bg,
                  borderRadius: 20,
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderWidth: 1,
                  borderColor: border,
                }}
              >
                <Icon size={14} color={color} />
                <Text style={{ fontSize: 12, color: '#FFFFFF', fontWeight: 'bold' }}>{label}</Text>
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
              backgroundColor: '#10B981',
              height: 54,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#10B981',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 5,
              elevation: 4,
            }}
            onPress={() => router.replace('/auth?mode=signup')}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 }}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              borderWidth: 1.5,
              borderColor: 'rgba(52, 211, 153, 0.4)',
              height: 54,
              borderRadius: 20,
              backgroundColor: '#16422B',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => router.replace('/auth?mode=login')}
          >
            <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 17 }}>Log In</Text>
          </TouchableOpacity>

          <Text style={{ color: '#A7F3D0', fontSize: 13, textAlign: 'center', marginTop: 6, fontWeight: '500' }}>
            Learn. Earn. Protect the Planet.
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
