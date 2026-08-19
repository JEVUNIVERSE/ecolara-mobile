// Global leaderboard — top 20 users by total EcoPoints
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Award, Trophy } from 'lucide-react-native';
import { useAuth } from '../../src/hooks/useAuth';
import { supabase } from '../../src/integrations/supabase/client';

interface LeaderboardEntry {
  user_id: string;
  total_points: number;
  level: number;
  display_name: string;
}

/** Animated skeleton row while leaderboard loads */
function SkeletonRow() {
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
        borderRadius: 18,
        height: 74,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(52, 211, 153, 0.2)',
      }}
    />
  );
}

export default function RankingsScreen() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState(0);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const { data, error: fetchError } = await supabase
        .rpc('get_leaderboard');

      if (!isMounted) return;

      if (fetchError) {
        setError(true);
        setLoading(false);
        return;
      }

      const entries = (data ?? []) as LeaderboardEntry[];
      setLeaderboard(entries);

      const rank = entries.findIndex((row) => row.user_id === user?.id) + 1;
      setMyRank(rank);
      setLoading(false);
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
      <ScrollView style={{ flex: 1, backgroundColor: '#0B2B1B' }} contentContainerStyle={{ paddingBottom: 40 }}>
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
          <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}>Climate Champions</Text>
          <Text style={{ color: '#A7F3D0', fontSize: 13, marginTop: 3 }}>🌍 Global Rankings</Text>
        </View>
        {myRank > 0 && (
          <View
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              borderRadius: 20,
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderWidth: 0.5,
              borderColor: '#34D399',
            }}
          >
            <Text style={{ color: '#34D399', fontSize: 12, fontWeight: 'bold' }}>
              #{myRank} — Your Rank
            </Text>
          </View>
        )}
      </View>

      {/* Rank list */}
      <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
        {loading &&
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

        {!loading && error && (
          <Text style={{ color: '#F87171', textAlign: 'center', marginTop: 40, fontSize: 14 }}>
            Could not load rankings. Check your connection.
          </Text>
        )}

        {!loading && !error && leaderboard.length === 0 && (
          <Text style={{ color: '#A7F3D0', textAlign: 'center', marginTop: 40, fontSize: 14 }}>
            No data yet. Be the first to earn EcoPoints!
          </Text>
        )}

        {!loading &&
          !error &&
          leaderboard.map((entry, i) => {
            const rank = i + 1;
            const isMe = entry.user_id === user?.id;

            const displayName = entry.display_name;

            return (
              <View
                key={entry.user_id}
                style={{
                  backgroundColor: isMe ? 'rgba(16, 185, 129, 0.25)' : '#16422B',
                  borderRadius: 18,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: isMe ? '#34D399' : 'rgba(52, 211, 153, 0.25)',
                }}
              >
                {/* Rank indicator */}
                <View style={{ width: 36, alignItems: 'center' }}>
                  {rank === 1 && <Trophy size={26} color="#FBBF24" />}
                  {rank === 2 && <Award size={26} color="#E2E8F0" />}
                  {rank === 3 && <Award size={26} color="#F97316" />}
                  {rank >= 4 && (
                    <Text style={{ color: '#34D399', fontSize: 16, fontWeight: 'bold' }}>#{rank}</Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 }}>
                    {displayName || 'Eco Hero'}
                  </Text>
                  <Text style={{ color: '#A7F3D0', fontSize: 12, marginTop: 2, fontWeight: '500' }}>
                    Level {entry.level}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 17 }}>
                    {entry.total_points}
                  </Text>
                  <Text style={{ color: '#A7F3D0', fontSize: 11, fontWeight: '500' }}>pts</Text>
                </View>
              </View>
            );
          })}
      </View>
    </ScrollView>
    </View>
  );
}
