// Shows the full lesson content for a single module
// User reads the content then taps "Take the Quiz" at the bottom
import { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import { supabase } from '../../src/integrations/supabase/client';
import { useUserProgress } from '../../src/hooks/useUserProgress';

export default function ModuleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { progress } = useUserProgress();
  const moduleId = Number(id);
  const module = modules.find((m) => m.id === moduleId);

  // Reading a module completes daily mission 3
  useEffect(() => {
    supabase.rpc('complete_mission', { p_mission_number: 3 }).then(() => { }, () => { });
  }, []);

  if (!module) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818', padding: 24 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ArrowLeft size={20} color="#22c55e" />
          <Text style={{ color: '#22c55e', fontSize: 14 }}>Back</Text>
        </TouchableOpacity>
        <View
          style={{
            marginTop: 40,
            backgroundColor: '#1a3a28',
            borderRadius: 24,
            padding: 24,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'white', fontSize: 18 }}>Module not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCompleted = progress.completedModules.includes(moduleId);
  const score = progress.quizScores[moduleId];

  /** Render markdown-like content lines (headings, bullets, paragraphs) */
  const renderContentLine = (line: string, index: number) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return (
        <Text
          key={index}
          style={{ fontSize: 16, fontWeight: 'bold', color: '#86efac', marginTop: 16, marginBottom: 4 }}
        >
          {line.replace(/\*\*/g, '')}
        </Text>
      );
    }
    if (line.startsWith('•')) {
      return (
        <View key={index} style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <Text style={{ color: '#22c55e' }}>•</Text>
          <Text style={{ color: '#f0fdf4', fontSize: 14, lineHeight: 22, flex: 1 }}>
            {line.replace('• ', '')}
          </Text>
        </View>
      );
    }
    if (line.trim() === '') {
      return <View key={index} style={{ height: 8 }} />;
    }
    return (
      <Text key={index} style={{ color: '#f0fdf4', fontSize: 14, lineHeight: 22, marginTop: 4 }}>
        {line}
      </Text>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={20} color="#22c55e" />
            <Text style={{ color: '#22c55e', fontSize: 14 }}>Back</Text>
          </TouchableOpacity>

          <Text style={{ fontSize: 48, textAlign: 'center', marginTop: 16 }}>{module.icon}</Text>
          <Text style={{ color: '#22c55e', fontSize: 12, textAlign: 'center' }}>Module {module.id}</Text>
          <Text
            style={{
              color: 'white',
              fontSize: 22,
              fontWeight: 'bold',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {module.title}
          </Text>
          <Text style={{ color: '#166534', fontSize: 11, textAlign: 'center', marginTop: 4 }}>
            Source: {module.source}
          </Text>
        </View>

        {/* Lesson content */}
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
          {module.content.split('\n').map(renderContentLine)}
        </View>

        {/* Quiz action button */}
        <View style={{ marginHorizontal: 16, marginTop: 20 }}>
          {isCompleted && (
            <Text style={{ color: '#22c55e', textAlign: 'center', marginBottom: 12 }}>
              Your best score: {score}%
            </Text>
          )}
          <TouchableOpacity
            style={{
              backgroundColor: isCompleted ? 'transparent' : '#22c55e',
              borderWidth: isCompleted ? 1.5 : 0,
              borderColor: '#166534',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => router.push(`/quiz/${id}`)}
          >
            <Text
              style={{
                color: isCompleted ? '#86efac' : 'white',
                fontWeight: 'bold',
                fontSize: 16,
              }}
            >
              {isCompleted ? 'Retake Quiz' : 'Take the Quiz →'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
