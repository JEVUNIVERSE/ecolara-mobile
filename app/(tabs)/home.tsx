// Main dashboard — shows welcome message, streak, level, next module,
// progress stats, and a list of all modules
import { useEffect } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { BookOpen, ChevronRight, Flame, Star } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import { badges } from '../../src/data/badges';
import { LEVEL_THRESHOLDS, useUserProgress } from '../../src/hooks/useUserProgress';

const logo = require('../../assets/ecolara-logo.png');

export default function HomeScreen() {
  const router = useRouter();
  const { progress, callStreak } = useUserProgress();

  // Update daily streak when the home screen loads
  useEffect(() => {
    callStreak();
  }, [callStreak]);

  const currentThreshold = LEVEL_THRESHOLDS[progress.level - 1] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[progress.level] ?? 999999;
  const levelPercent = Math.min(
    100,
    ((progress.totalPoints - currentThreshold) / (nextThreshold - currentThreshold)) * 100,
  );

  // First module the user has not completed yet
  const nextModule = modules.find((m) => !progress.completedModules.includes(m.id)) ?? modules[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0D2818' }} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Header bar */}
      <View
        style={{
          backgroundColor: '#0a1f10',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Image source={logo} style={{ width: 30, height: 30, resizeMode: 'contain' }} />
        <View style={{ marginLeft: 10 }}>
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>ECOLARA</Text>
          <Text style={{ color: '#22c55e', fontSize: 11 }}>AI Climate Education</Text>
        </View>
      </View>

      {/* Welcome card */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 16,
          backgroundColor: '#3a261aff',
          borderRadius: 24,
          padding: 20,
          borderWidth: 0.5,
          borderColor: 'rgba(20,83,45,0.5)',
        }}
      >
        <Text style={{ color: '#86efac', fontSize: 13 }}>Welcome back,</Text>
        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{progress.name} 👋</Text>

        {/* Stats chips */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(66,32,6,0.8)',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Star size={14} color="#fbbf24" />
            <Text style={{ color: '#fcd34d', fontSize: 12 }}>Level {progress.level}</Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(67,20,7,0.8)',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Flame size={14} color="#f97316" />
            <Text style={{ color: '#fdba74', fontSize: 12 }}>
              {progress.streak > 0 ? `${progress.streak} day streak` : 'Start your streak!'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: 'rgba(5,46,22,0.8)',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: '#86efac', fontSize: 12 }}>💚 {progress.totalPoints} pts</Text>
          </View>
        </View>

        {/* Level progress bar */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          <Text style={{ color: '#22c55e', fontSize: 11 }}>Level {progress.level}</Text>
          <Text style={{ color: '#166534', fontSize: 11 }}>Level {Math.min(progress.level + 1, 10)}</Text>
        </View>
        <View style={{ height: 6, backgroundColor: '#052e16', borderRadius: 3, marginTop: 6 }}>
          <View
            style={{
              width: `${levelPercent}%`,
              height: 6,
              backgroundColor: '#22c55e',
              borderRadius: 3,
            }}
          />
        </View>
      </View>

      {/* Continue learning */}
      <View style={{ marginHorizontal: 16, marginTop: 20 }}>
        <Text
          style={{
            color: '#22c55e',
            fontSize: 11,
            fontWeight: 'bold',
            letterSpacing: 1.5,
            marginBottom: 10,
          }}
        >
          CONTINUE LEARNING
        </Text>
        <TouchableOpacity onPress={() => router.push(`/module/${nextModule.id}`)}>
          <LinearGradient
            colors={['#0f4c2a', '#1a6b3a']}
            style={{ borderRadius: 24, padding: 20 }}
          >
            <Text style={{ color: '#86efac', fontSize: 11 }}>Module {nextModule.id}</Text>
            <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginTop: 4 }}>
              {nextModule.title}
            </Text>
            <Text style={{ color: '#86efac', fontSize: 13, marginTop: 6, lineHeight: 18 }}>
              {nextModule.description}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }}>
              <BookOpen size={16} color="#22c55e" />
              <Text style={{ color: '#22c55e', fontSize: 14, fontWeight: '600' }}>Start Learning</Text>
              <View style={{ marginLeft: 'auto' }}>
                <ChevronRight size={14} color="#22c55e" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Progress overview */}
      <View style={{ marginHorizontal: 16, marginTop: 20 }}>
        <Text
          style={{
            color: '#22c55e',
            fontSize: 11,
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
              color: '#22c55e',
            },
            {
              value: `${progress.earnedBadges.length}/${badges.length}`,
              label: 'Badges',
              color: '#fbbf24',
            },
            {
              value: `${Math.round((progress.completedModules.length / modules.length) * 100)}%`,
              label: 'Complete',
              color: '#38bdf8',
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: '#1a3a28',
                borderRadius: 16,
                padding: 16,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: stat.color }}>{stat.value}</Text>
              <Text style={{ fontSize: 11, color: '#166534', marginTop: 4 }}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* All modules list */}
      <View style={{ marginHorizontal: 16, marginTop: 20 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>All Modules</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/learn')}>
            <Text style={{ color: '#22c55e', fontSize: 13 }}>View All →</Text>
          </TouchableOpacity>
        </View>

        {modules.map((m) => (
          <TouchableOpacity
            key={m.id}
            onPress={() => router.push(`/module/${m.id}`)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1a3a28',
              borderRadius: 24,
              padding: 16,
              marginBottom: 8,
              borderWidth: 0.5,
              borderColor: 'rgba(20,83,45,0.5)',
            }}
          >
            <Text style={{ fontSize: 28 }}>{m.icon}</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 14 }}>{m.title}</Text>
              <Text style={{ color: '#166534', fontSize: 12, marginTop: 2 }}>
                {progress.completedModules.includes(m.id)
                  ? `✅ Done • ${progress.quizScores[m.id] ?? 0}%`
                  : 'Not started'}
              </Text>
            </View>
            <ChevronRight size={16} color="#166534" />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
