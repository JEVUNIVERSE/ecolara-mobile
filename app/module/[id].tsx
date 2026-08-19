// Shows the full lesson content for a single module
// User reads the content then taps "Take the Quiz" at the bottom
import { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import { supabase } from '../../src/integrations/supabase/client';
import { useUserProgress } from '../../src/hooks/useUserProgress';

export default function ModuleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { progress } = useUserProgress();
  const insets = useSafeAreaInsets();
  const moduleId = Number(id);
  const module = modules.find((m) => m.id === moduleId);

  // Reading a module completes daily mission 3
  useEffect(() => {
    supabase.rpc('complete_mission', { p_mission_number: 3 }).then(() => { }, () => { });
  }, []);

  if (!module) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B2B1B', padding: 24, paddingTop: insets.top + 24 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ArrowLeft size={20} color="#34D399" />
          <Text style={{ color: '#34D399', fontSize: 15, fontWeight: 'bold' }}>Back</Text>
        </TouchableOpacity>
        <View
          style={{
            marginTop: 40,
            backgroundColor: '#16422B',
            borderRadius: 24,
            padding: 24,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' }}>Module not found</Text>
        </View>
      </View>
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
          style={{ fontSize: 16, fontWeight: 'bold', color: '#34D399', marginTop: 18, marginBottom: 4 }}
        >
          {line.replace(/\*\*/g, '')}
        </Text>
      );
    }
    if (line.startsWith('•')) {
      return (
        <View key={index} style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Text style={{ color: '#34D399', fontWeight: 'bold' }}>•</Text>
          <Text style={{ color: '#E6F4EA', fontSize: 14.5, lineHeight: 22, flex: 1 }}>
            {line.replace('• ', '')}
          </Text>
        </View>
      );
    }
    if (line.trim() === '') {
      return <View key={index} style={{ height: 8 }} />;
    }
    return (
      <Text key={index} style={{ color: '#E6F4EA', fontSize: 14.5, lineHeight: 22, marginTop: 4 }}>
        {line}
      </Text>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={22} color="#34D399" />
            <Text style={{ color: '#34D399', fontSize: 15, fontWeight: 'bold' }}>Back</Text>
          </TouchableOpacity>

          <Text style={{ fontSize: 48, textAlign: 'center', marginTop: 14 }}>{module.icon}</Text>
          <Text style={{ color: '#34D399', fontSize: 13, textAlign: 'center', fontWeight: 'bold' }}>
            Module {module.id}
          </Text>
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 24,
              fontWeight: 'bold',
              textAlign: 'center',
              marginTop: 6,
            }}
          >
            {module.title}
          </Text>
          <Text style={{ color: '#A7F3D0', fontSize: 12, textAlign: 'center', marginTop: 4, fontWeight: '500' }}>
            Source: {module.source}
          </Text>
        </View>

        {/* Lesson content */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 20,
            backgroundColor: '#16422B',
            borderRadius: 24,
            padding: 22,
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          {module.content.split('\n').map(renderContentLine)}
        </View>

        {/* Quiz action button */}
        <View style={{ marginHorizontal: 16, marginTop: 22 }}>
          {isCompleted && (
            <Text style={{ color: '#34D399', textAlign: 'center', marginBottom: 12, fontWeight: 'bold', fontSize: 15 }}>
              Your best score: {score}%
            </Text>
          )}
          <TouchableOpacity
            style={{
              backgroundColor: isCompleted ? '#16422B' : '#10B981',
              borderWidth: isCompleted ? 1.5 : 0,
              borderColor: 'rgba(52, 211, 153, 0.4)',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: isCompleted ? 'transparent' : '#10B981',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={() => router.push(`/quiz/${id}`)}
          >
            <Text
              style={{
                color: isCompleted ? '#34D399' : '#FFFFFF',
                fontWeight: 'bold',
                fontSize: 16,
              }}
            >
              {isCompleted ? 'Retake Quiz' : 'Take the Quiz →'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
