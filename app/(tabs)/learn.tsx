// Shows all 5 climate learning modules with completion status
// Tapping a module opens the full lesson content
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { modules } from '../../src/data/modules';
import { useUserProgress } from '../../src/hooks/useUserProgress';

export default function LearnScreen() {
  const router = useRouter();
  const { progress } = useUserProgress();

  const completed = progress.completedModules.length;
  const total = modules.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0D2818' }} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8 }}>
        <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold' }}>Climate Modules</Text>
        <Text style={{ color: '#86efac', fontSize: 13, marginTop: 2 }}>Your learning journey</Text>
      </View>

      {/* Progress summary */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 16,
          backgroundColor: '#1a3a28',
          borderRadius: 24,
          padding: 20,
          borderWidth: 0.5,
          borderColor: 'rgba(20,83,45,0.5)',
        }}
      >
        <Text style={{ color: 'white', fontWeight: '600', fontSize: 15 }}>
          {completed}/{total} modules completed
        </Text>
        <View style={{ height: 8, backgroundColor: '#052e16', borderRadius: 4, marginTop: 10 }}>
          <View
            style={{
              width: `${pct}%`,
              height: 8,
              backgroundColor: '#22c55e',
              borderRadius: 4,
            }}
          />
        </View>
      </View>

      {/* Module cards */}
      <View style={{ paddingHorizontal: 16, marginTop: 16, gap: 12 }}>
        {modules.map((module) => {
          const isCompleted = progress.completedModules.includes(module.id);
          const score = progress.quizScores[module.id];

          return (
            <TouchableOpacity
              key={module.id}
              onPress={() => router.push(`/module/${module.id}`)}
              style={{
                backgroundColor: '#1a3a28',
                borderRadius: 24,
                padding: 20,
                borderWidth: 0.5,
                borderColor: 'rgba(20,83,45,0.5)',
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 40 }}>{module.icon}</Text>
                {isCompleted && (
                  <View
                    style={{
                      backgroundColor: '#052e16',
                      borderRadius: 12,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={{ color: '#22c55e', fontSize: 12, fontWeight: 'bold' }}>{score}%</Text>
                  </View>
                )}
              </View>

              <Text style={{ color: 'white', fontSize: 17, fontWeight: 'bold', marginTop: 8 }}>
                {module.title}
              </Text>
              <Text style={{ color: '#86efac', fontSize: 13, marginTop: 4, lineHeight: 18 }}>
                {module.description}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 14,
                }}
              >
                <Text style={{ color: '#166534', fontSize: 11 }}>Module {module.id}</Text>
                <View
                  style={{
                    backgroundColor: isCompleted ? '#052e16' : '#0a1f10',
                    borderRadius: 12,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                  }}
                >
                  <Text
                    style={{
                      color: isCompleted ? '#22c55e' : '#166534',
                      fontSize: 11,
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
  );
}
