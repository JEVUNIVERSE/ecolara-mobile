// Global leaderboard — top 20 users by total EcoPoints
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { Award, Trophy } from 'lucide-react-native';
import { useAuth } from '../../src/hooks/useAuth';
import { supabase } from '../../src/integrations/supabase/client';

interface LeaderboardEntry {
  user_id: string;
  total_points: number;
  level: number;
  profiles: { display_name: string } | { display_name: string }[];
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
        backgroundColor: '#1a3a28',
        borderRadius: 16,
        height: 72,
        marginBottom: 8,
      }}
    />
  );
}

export default function RankingsScreen() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error: fetchError } = await supabase
        .from('user_progress')
        .select('total_points, level, user_id, profiles!inner(display_name)')
        .order('total_points', { ascending: false })
        .limit(20);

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
  }, [user?.id]);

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
          <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold' }}>Climate Champions</Text>
          <Text style={{ color: '#86efac', fontSize: 13 }}>🌍 Global Rankings</Text>
        </View>
        {myRank > 0 && (
          <View
            style={{
              backgroundColor: 'rgba(34,197,94,0.2)',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: '#22c55e', fontSize: 12, fontWeight: '600' }}>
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
          <Text style={{ color: '#f87171', textAlign: 'center', marginTop: 40 }}>
            Could not load rankings. Check your connection.
          </Text>
        )}

        {!loading && !error && leaderboard.length === 0 && (
          <Text style={{ color: '#86efac', textAlign: 'center', marginTop: 40 }}>
            No data yet. Be the first to earn EcoPoints!
          </Text>
        )}

        {!loading &&
          !error &&
          leaderboard.map((entry, i) => {
            const rank = i + 1;
            const isMe = entry.user_id === user?.id;

            const displayName = Array.isArray(entry.profiles)
              ? entry.profiles[0]?.display_name
              : entry.profiles?.display_name;

            return (
              <View
                key={entry.user_id}
                style={{
                  backgroundColor: isMe ? 'rgba(5,46,22,0.6)' : '#1a3a28',
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: isMe ? 'rgba(34,197,94,0.4)' : 'transparent',
                }}
              >
                {/* Rank indicator */}
                <View style={{ width: 36, alignItems: 'center' }}>
                  {rank === 1 && <Trophy size={24} color="#fbbf24" />}
                  {rank === 2 && <Award size={24} color="#9ca3af" />}
                  {rank === 3 && <Award size={24} color="#d97706" />}
                  {rank >= 4 && (
                    <Text style={{ color: '#166534', fontSize: 16, fontWeight: 'bold' }}>#{rank}</Text>
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ color: 'white', fontWeight: '600', fontSize: 15 }}>
                    {displayName}
                  </Text>
                  <Text style={{ color: '#166534', fontSize: 12, marginTop: 2 }}>
                    Level {entry.level}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: '#22c55e', fontWeight: 'bold', fontSize: 16 }}>
                    {entry.total_points}
                  </Text>
                  <Text style={{ color: '#166534', fontSize: 11 }}>pts</Text>
                </View>
              </View>
            );
          })}
      </View>
    </ScrollView>
  );
}
