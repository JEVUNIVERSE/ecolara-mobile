// Daily missions — 3 tasks that reset every midnight and reward EcoPoints
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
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
        backgroundColor: '#1a3a28',
        borderRadius: 20,
        height: 80,
        marginBottom: 12,
      }}
    />
  );
}

export default function MissionsScreen() {
  const router = useRouter();
  const [missions, setMissions] = useState<DailyMission | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch or create today's mission row on mount
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.rpc('get_or_create_daily_missions');
      setMissions(data);
      setLoading(false);
    };
    load();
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
    <ScrollView style={{ flex: 1, backgroundColor: '#0D2818' }} contentContainerStyle={{ paddingBottom: 40 }}>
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
          <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold' }}>Eco Missions</Text>
          <Text style={{ color: '#86efac', fontSize: 13, marginTop: 2 }}>Resets daily at midnight</Text>
        </View>
        <View
          style={{
            backgroundColor: '#052e16',
            borderRadius: 20,
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: '#22c55e', fontSize: 12, fontWeight: '600' }}>{todayLabel}</Text>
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
                  backgroundColor: '#1a3a28',
                  borderRadius: 20,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: isDone ? 'rgba(34,197,94,0.25)' : 'rgba(20,83,45,0.25)',
                }}
              >
                {isDone ? (
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: '#22c55e',
                      borderRadius: 18,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={20} color="white" />
                  </View>
                ) : (
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderWidth: 2,
                      borderColor: '#166534',
                      borderRadius: 18,
                    }}
                  />
                )}

                <View style={{ flex: 1 }}>
                  <Text style={{ color: 'white', fontWeight: '600', fontSize: 14 }}>{mission.title}</Text>
                  <Text style={{ color: '#fbbf24', fontSize: 12, marginTop: 2 }}>
                    +{mission.reward} EcoPoints
                  </Text>
                </View>

                {isDone ? (
                  <Text style={{ color: '#22c55e', fontWeight: 'bold', fontSize: 14 }}>Done ✓</Text>
                ) : mission.autoComplete ? (
                  <Text style={{ color: '#166534', fontSize: 11, textAlign: 'right' }}>
                    Auto-completes{'\n'}on quiz
                  </Text>
                ) : (
                  <TouchableOpacity onPress={() => router.push(mission.ctaRoute!)}>
                    <Text style={{ color: '#22c55e', fontSize: 13, fontWeight: '600' }}>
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
            marginTop: 20,
            backgroundColor: '#1a3a28',
            borderRadius: 24,
            padding: 20,
            borderWidth: 0.5,
            borderColor: 'rgba(20,83,45,0.5)',
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: 'white', fontWeight: '600', fontSize: 15 }}>
              {completedCount}/3 missions today
            </Text>
            <Text style={{ color: '#86efac', fontSize: 12 }}>+{ptsEarned} pts earned</Text>
          </View>
          <View style={{ height: 8, backgroundColor: '#052e16', borderRadius: 4, marginTop: 12 }}>
            <View
              style={{
                width: `${(completedCount / 3) * 100}%`,
                height: 8,
                backgroundColor: '#22c55e',
                borderRadius: 4,
              }}
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
}
