// Shows all 5 climate learning modules with completion status
// Tapping a module opens the full lesson content
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { modules } from '../../src/data/modules';
import { useUserProgress } from '../../src/hooks/useUserProgress';

export default function LearnScreen() {
  const router = useRouter();
  const { progress } = useUserProgress();
  const insets = useSafeAreaInsets();

  const completed = progress.completedModules.length;
  const total = modules.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
      <ScrollView style={{ flex: 1, backgroundColor: '#0B2B1B' }} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}>Climate Modules</Text>
        <Text style={{ color: '#A7F3D0', fontSize: 14, marginTop: 3 }}>Your interactive learning journey</Text>
      </View>

      {/* Progress summary */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 14,
          backgroundColor: '#16422B',
          borderRadius: 24,
          padding: 20,
          borderWidth: 1,
          borderColor: 'rgba(52, 211, 153, 0.25)',
        }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
          {completed}/{total} modules completed
        </Text>
        <View style={{ height: 8, backgroundColor: '#071E13', borderRadius: 4, marginTop: 12, overflow: 'hidden' }}>
          <View
            style={{
              width: `${pct}%`,
              height: 8,
              backgroundColor: '#34D399',
              borderRadius: 4,
            }}
          />
        </View>
      </View>

      {/* Module cards */}
      <View style={{ paddingHorizontal: 16, marginTop: 18, gap: 14 }}>
        {modules.map((module) => {
          const isCompleted = progress.completedModules.includes(module.id);
          const score = progress.quizScores[module.id];

          return (
            <TouchableOpacity
              key={module.id}
              onPress={() => router.push(`/module/${module.id}`)}
              style={{
                backgroundColor: '#16422B',
                borderRadius: 24,
                padding: 20,
                borderWidth: 1,
                borderColor: isCompleted ? 'rgba(52, 211, 153, 0.4)' : 'rgba(52, 211, 153, 0.25)',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 42 }}>{module.icon}</Text>
                {isCompleted && (
                  <View
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.2)',
                      borderRadius: 14,
                      paddingHorizontal: 12,
                      paddingVertical: 5,
                      borderWidth: 0.5,
                      borderColor: '#34D399',
                    }}
                  >
                    <Text style={{ color: '#34D399', fontSize: 13, fontWeight: 'bold' }}>{score}% Score</Text>
                  </View>
                )}
              </View>

              <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginTop: 10 }}>
                {module.title}
              </Text>
              <Text style={{ color: '#A7F3D0', fontSize: 13.5, marginTop: 4, lineHeight: 20 }}>
                {module.description}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 16,
                }}
              >
                <Text style={{ color: '#34D399', fontSize: 12, fontWeight: 'bold' }}>Module {module.id}</Text>
                <View
                  style={{
                    backgroundColor: isCompleted ? '#071E13' : 'rgba(167, 243, 208, 0.1)',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                  }}
                >
                  <Text
                    style={{
                      color: isCompleted ? '#34D399' : '#A7F3D0',
                      fontSize: 12,
                      fontWeight: '600',
                    }}
                  >
                    {isCompleted ? '✓ Complete' : 'Not started'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
    </View>
  );
}
