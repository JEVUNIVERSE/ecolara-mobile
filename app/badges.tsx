// Shows all 8 climate badges — earned ones are bright, unearned are faded
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { badges } from '../src/data/badges';
import { useUserProgress } from '../src/hooks/useUserProgress';

export default function BadgesScreen() {
  const router = useRouter();
  const { progress } = useUserProgress();
  const insets = useSafeAreaInsets();

  const earnedCount = progress.earnedBadges.length;

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={22} color="#34D399" />
            <Text style={{ color: '#34D399', fontSize: 15, fontWeight: 'bold' }}>Back</Text>
          </TouchableOpacity>
          <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginTop: 10 }}>
            Climate Badges
          </Text>
          <Text style={{ color: '#A7F3D0', fontSize: 14, marginTop: 2, fontWeight: '500' }}>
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
                  backgroundColor: '#16422B',
                  borderRadius: 24,
                  padding: 18,
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: earned ? 'rgba(52, 211, 153, 0.5)' : 'rgba(52, 211, 153, 0.2)',
                  opacity: earned ? 1 : 0.6,
                  shadowColor: earned ? '#10B981' : '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: earned ? 0.25 : 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                <Text style={{ fontSize: 46, marginBottom: 8 }}>{badge.icon}</Text>
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                    fontSize: 14,
                    textAlign: 'center',
                  }}
                >
                  {badge.name}
                </Text>
                <Text
                  style={{
                    color: '#A7F3D0',
                    fontSize: 11.5,
                    textAlign: 'center',
                    marginTop: 4,
                    lineHeight: 16,
                  }}
                >
                  {badge.description}
                </Text>
                {earned ? (
                  <Text style={{ color: '#34D399', fontSize: 12, marginTop: 8, fontWeight: 'bold' }}>✓ Earned</Text>
                ) : (
                  <Text
                    style={{
                      color: '#A7F3D0',
                      fontSize: 11,
                      textAlign: 'center',
                      marginTop: 6,
                      fontStyle: 'italic',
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
    </View>
  );
}
