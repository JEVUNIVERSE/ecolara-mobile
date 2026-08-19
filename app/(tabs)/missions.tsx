import { useEffect, useRef, useState } from 'react';
import { Animated, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, Flame } from 'lucide-react-native';
import type { Tables } from '../../src/integrations/supabase/types';
import { supabase } from '../../src/integrations/supabase/client';

type DailyMission = Tables<'daily_missions'>;

const MISSION_CONFIG = [
  { number: 1, title: 'Complete a quiz today', reward: 15, autoComplete: true },
  { number: 2, title: 'Score above 70% on a quiz', reward: 20, autoComplete: true },
  {
    number: 3,
    title: 'Read any learning module',
    reward: 10,
    autoComplete: false,
    ctaRoute: '/(tabs)/learn' as const,
  },
];

/** Animated skeleton placeholder while missions load */
function SkeletonCard() {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        opacity,
        backgroundColor: '#16422B',
        borderRadius: 20,
        height: 84,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(52, 211, 153, 0.2)',
      }}
    />
  );
}

export default function MissionsScreen() {
  const router = useRouter();
  const [missions, setMissions] = useState<DailyMission | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const loadMissions = async () => {
    const { data } = await supabase.rpc('get_or_create_daily_missions');
    setMissions(data);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMissions();
    setRefreshing(false);
  };

  // Fetch or create today's mission row on mount
  useEffect(() => {
    loadMissions();
  }, []);

  const completedCount = [
    missions?.mission_1_done,
    missions?.mission_2_done,
    missions?.mission_3_done,
  ].filter(Boolean).length;

  const ptsEarned = [
    missions?.mission_1_done ? 15 : 0,
    missions?.mission_2_done ? 20 : 0,
    missions?.mission_3_done ? 10 : 0,
  ].reduce((a, b) => a + b, 0);

  const todayLabel = new Date().toLocaleDateString('en-NG', { month: 'long', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B' }}>
      <View style={{ backgroundColor: '#071E13', paddingTop: insets.top }} />
      <ScrollView
        style={{ flex: 1, backgroundColor: '#0B2B1B' }}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#34D399" colors={['#34D399']} />
        }
      >
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 24,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <View>
          <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}>Eco Missions</Text>
          <Text style={{ color: '#A7F3D0', fontSize: 13, marginTop: 3 }}>Resets daily at midnight</Text>
        </View>
        <View
          style={{
            backgroundColor: '#071E13',
            borderRadius: 20,
            paddingHorizontal: 14,
            paddingVertical: 7,
            borderWidth: 0.5,
            borderColor: 'rgba(52, 211, 153, 0.3)',
          }}
        >
          <Text style={{ color: '#34D399', fontSize: 12, fontWeight: 'bold' }}>{todayLabel}</Text>
        </View>
      </View>

      {/* Mission cards */}
      <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          MISSION_CONFIG.map((mission) => {
            const isDone =
              mission.number === 1
                ? Boolean(missions?.mission_1_done)
                : mission.number === 2
                  ? Boolean(missions?.mission_2_done)
                  : Boolean(missions?.mission_3_done);

            return (
              <View
                key={mission.number}
                style={{
                  backgroundColor: '#16422B',
                  borderRadius: 22,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: isDone ? 'rgba(52, 211, 153, 0.4)' : 'rgba(52, 211, 153, 0.2)',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                {isDone ? (
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: '#10B981',
                      borderRadius: 20,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={22} color="#FFFFFF" />
                  </View>
                ) : (
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderWidth: 2,
                      borderColor: 'rgba(52, 211, 153, 0.4)',
                      borderRadius: 20,
                      backgroundColor: '#071E13',
                    }}
                  />
                )}

                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>{mission.title}</Text>
                  <Text style={{ color: '#FBBF24', fontSize: 13, fontWeight: 'bold', marginTop: 3 }}>
                    +{mission.reward} EcoPoints
                  </Text>
                </View>

                {isDone ? (
                  <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 14 }}>Done ✓</Text>
                ) : mission.autoComplete ? (
                  <Text style={{ color: '#A7F3D0', fontSize: 12, textAlign: 'right' }}>
                    Auto-completes{'\n'}on quiz
                  </Text>
                ) : (
                  <TouchableOpacity onPress={() => router.push(mission.ctaRoute!)}>
                    <Text style={{ color: '#34D399', fontSize: 14, fontWeight: 'bold' }}>
                      Go to Learn →
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Progress summary */}
      {!loading && (
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 18,
            backgroundColor: '#16422B',
            borderRadius: 24,
            padding: 20,
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
              {completedCount}/3 missions completed today
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Flame size={16} color="#F97316" />
              <Text style={{ color: '#A7F3D0', fontSize: 13, fontWeight: 'bold' }}>+{ptsEarned} pts</Text>
            </View>
          </View>
          <View style={{ height: 8, backgroundColor: '#071E13', borderRadius: 4, marginTop: 14, overflow: 'hidden' }}>
            <View
              style={{
                width: `${(completedCount / 3) * 100}%`,
                height: 8,
                backgroundColor: '#34D399',
                borderRadius: 4,
              }}
            />
          </View>
        </View>
      )}
    </ScrollView>
    </View>
  );
}
