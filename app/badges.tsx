// Shows all 8 climate badges — earned ones are bright, unearned are faded
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { badges } from '../src/data/badges';
import { useUserProgress } from '../src/hooks/useUserProgress';

export default function BadgesScreen() {
  const router = useRouter();
  const { progress } = useUserProgress();

  const earnedCount = progress.earnedBadges.length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={20} color="#22c55e" />
            <Text style={{ color: '#22c55e', fontSize: 14 }}>Back</Text>
          </TouchableOpacity>
          <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold', marginTop: 8 }}>
            Climate Badges
          </Text>
          <Text style={{ color: '#86efac', fontSize: 14 }}>
            {earnedCount}/{badges.length} badges earned
          </Text>
        </View>

        {/* 2-column badge grid */}
        <View
          style={{
            padding: 16,
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 12,
            justifyContent: 'space-between',
          }}
        >
          {badges.map((badge) => {
            const earned = progress.earnedBadges.includes(badge.id);
            return (
              <View
                key={badge.id}
                style={{
                  width: '47%',
                  backgroundColor: '#1a3a28',
                  borderRadius: 24,
                  padding: 20,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: earned ? 'rgba(34,197,94,0.4)' : 'transparent',
                  opacity: earned ? 1 : 0.45,
                }}
              >
                <Text style={{ fontSize: 44, marginBottom: 8 }}>{badge.icon}</Text>
                <Text
                  style={{
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: 13,
                    textAlign: 'center',
                  }}
                >
                  {badge.name}
                </Text>
                <Text
                  style={{
                    color: '#86efac',
                    fontSize: 11,
                    textAlign: 'center',
                    marginTop: 4,
                    lineHeight: 15,
                  }}
                >
                  {badge.description}
                </Text>
                {earned ? (
                  <Text style={{ color: '#22c55e', fontSize: 11, marginTop: 8 }}>✓ Earned</Text>
                ) : (
                  <Text
                    style={{
                      color: '#166534',
                      fontSize: 10,
                      textAlign: 'center',
                      marginTop: 6,
                    }}
                  >
                    {badge.criteria}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
