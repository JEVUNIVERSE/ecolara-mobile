// Main dashboard — shows welcome message, streak, level, next module,
// progress stats, and a list of all modules
import { useEffect, useState } from 'react';
import { AppState, AppStateStatus, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { BookOpen, ChevronRight, Flame, Star, Zap } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import { badges } from '../../src/data/badges';
import { LEVEL_THRESHOLDS, useUserProgress } from '../../src/hooks/useUserProgress';

const logo = require('../../assets/ecolara-logo.png');

export default function HomeScreen() {
  const router = useRouter();
  const { progress, callStreak, refresh } = useUserProgress();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    await callStreak();
    setRefreshing(false);
  };

  // Update daily streak when the home screen loads or resumes from background
  useEffect(() => {
    callStreak();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        callStreak();
        refresh();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [callStreak, refresh]);

  const currentThreshold = LEVEL_THRESHOLDS[progress.level - 1] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[progress.level] ?? 999999;
  const levelPercent = Math.min(
    100,
    ((progress.totalPoints - currentThreshold) / (nextThreshold - currentThreshold)) * 100,
  );

  // First module the user has not completed yet
  const nextModule = modules.find((m) => !progress.completedModules.includes(m.id)) ?? modules[0];

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B' }}>
      {/* Seamless Top Header matching Status Bar */}
      <View style={{ backgroundColor: '#071E13', paddingTop: insets.top }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.2)',
          }}
        >
          <Image source={logo} style={{ width: 34, height: 34, resizeMode: 'contain' }} />
          <View style={{ marginLeft: 10 }}>
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 18, letterSpacing: 0.5 }}>ECOLARA</Text>
            <Text style={{ color: '#34D399', fontSize: 11, fontWeight: '600' }}>AI Climate Action</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: '#0B2B1B' }}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#34D399" colors={['#34D399']} />
        }
      >

      {/* Welcome card */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 18,
          backgroundColor: '#16422B',
          borderRadius: 24,
          padding: 20,
          borderWidth: 1,
          borderColor: 'rgba(52, 211, 153, 0.25)',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
          elevation: 3,
        }}
      >
        <Text style={{ color: '#A7F3D0', fontSize: 13, fontWeight: '500' }}>Welcome back,</Text>
        <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginTop: 2 }}>{progress.name} 👋</Text>

        {/* Gamified Stats chips */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(251, 191, 36, 0.15)',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 0.5,
              borderColor: 'rgba(251, 191, 36, 0.4)',
            }}
          >
            <Star size={14} color="#FBBF24" />
            <Text style={{ color: '#FCD34D', fontSize: 12, fontWeight: 'bold' }}>Level {progress.level}</Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(249, 115, 22, 0.15)',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 0.5,
              borderColor: 'rgba(249, 115, 22, 0.4)',
            }}
          >
            <Flame size={14} color="#F97316" />
            <Text style={{ color: '#FDBA74', fontSize: 12, fontWeight: 'bold' }}>
              {progress.streak > 0 ? `${progress.streak} Day Streak!` : 'Start Streak!'}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(52, 211, 153, 0.15)',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 0.5,
              borderColor: 'rgba(52, 211, 153, 0.4)',
            }}
          >
            <Zap size={14} color="#34D399" />
            <Text style={{ color: '#34D399', fontSize: 12, fontWeight: 'bold' }}>{progress.totalPoints} pts</Text>
          </View>
        </View>

        {/* Level progress bar */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
          <Text style={{ color: '#34D399', fontSize: 12, fontWeight: 'bold' }}>Level {progress.level}</Text>
          <Text style={{ color: '#A7F3D0', fontSize: 12, fontWeight: '500' }}>
            Level {Math.min(progress.level + 1, 10)}
          </Text>
        </View>
        <View style={{ height: 8, backgroundColor: '#071E13', borderRadius: 4, marginTop: 6, overflow: 'hidden' }}>
          <View
            style={{
              width: `${levelPercent}%`,
              height: 8,
              backgroundColor: '#34D399',
              borderRadius: 4,
            }}
          />
        </View>
      </View>

      {/* Continue learning */}
      <View style={{ marginHorizontal: 16, marginTop: 22 }}>
        <Text
          style={{
            color: '#34D399',
            fontSize: 12,
            fontWeight: 'bold',
            letterSpacing: 1.5,
            marginBottom: 10,
          }}
        >
          CONTINUE LEARNING
        </Text>
        <TouchableOpacity onPress={() => router.push(`/module/${nextModule.id}`)}>
          <LinearGradient
            colors={['#10B981', '#047857']}
            style={{
              borderRadius: 24,
              padding: 20,
              shadowColor: '#10B981',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 6,
              elevation: 4,
            }}
          >
            <Text style={{ color: '#E6F4EA', fontSize: 12, fontWeight: 'bold' }}>Module {nextModule.id}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', marginTop: 4 }}>
              {nextModule.title}
            </Text>
            <Text style={{ color: '#E6F4EA', fontSize: 13, marginTop: 6, lineHeight: 19 }}>
              {nextModule.description}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }}>
              <BookOpen size={18} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' }}>Start Learning</Text>
              <View style={{ marginLeft: 'auto' }}>
                <ChevronRight size={18} color="#FFFFFF" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Progress overview */}
      <View style={{ marginHorizontal: 16, marginTop: 22 }}>
        <Text
          style={{
            color: '#34D399',
            fontSize: 12,
            fontWeight: 'bold',
            letterSpacing: 1.5,
            marginBottom: 10,
          }}
        >
          YOUR PROGRESS
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            {
              value: `${progress.completedModules.length}/${modules.length}`,
              label: 'Modules',
              color: '#34D399',
            },
            {
              value: `${progress.earnedBadges.length}/${badges.length}`,
              label: 'Badges',
              color: '#FBBF24',
            },
            {
              value: `${Math.round((progress.completedModules.length / modules.length) * 100)}%`,
              label: 'Complete',
              color: '#38BDF8',
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: '#16422B',
                borderRadius: 20,
                padding: 16,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: 'rgba(52, 211, 153, 0.25)',
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: stat.color }}>{stat.value}</Text>
              <Text style={{ fontSize: 12, color: '#A7F3D0', fontWeight: '500', marginTop: 4 }}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* All modules list */}
      <View style={{ marginHorizontal: 16, marginTop: 22 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 }}>All Modules</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/learn')}>
            <Text style={{ color: '#34D399', fontSize: 14, fontWeight: '600' }}>View All →</Text>
          </TouchableOpacity>
        </View>

        {modules.map((m) => (
          <TouchableOpacity
            key={m.id}
            onPress={() => router.push(`/module/${m.id}`)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#16422B',
              borderRadius: 22,
              padding: 16,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: 'rgba(52, 211, 153, 0.25)',
            }}
          >
            <Text style={{ fontSize: 30 }}>{m.icon}</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>{m.title}</Text>
              <Text
                style={{
                  color: progress.completedModules.includes(m.id) ? '#34D399' : '#A7F3D0',
                  fontSize: 12,
                  fontWeight: '500',
                  marginTop: 3,
                }}
              >
                {progress.completedModules.includes(m.id)
                  ? `✅ Done • ${progress.quizScores[m.id] ?? 0}%`
                  : 'Not started'}
              </Text>
            </View>
            <ChevronRight size={18} color="#34D399" />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
    </View>
  );
}
