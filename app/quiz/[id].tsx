// Adaptive quiz — questions change difficulty based on past performance
// 5 questions per session, pulled from the module's question bank
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import type { QuizQuestion } from '../../src/data/modules';
import { getQuestionsForDifficulty } from '../../src/lib/quiz-engine';
import type { SubmitQuizResponse } from '../../src/hooks/useUserProgress';
import { useUserProgress } from '../../src/hooks/useUserProgress';

const DIFFICULTY_COLORS = {
  easy: { bg: 'rgba(5,46,22,0.8)', text: '#22c55e' },
  medium: { bg: 'rgba(66,32,6,0.8)', text: '#fbbf24' },
  hard: { bg: 'rgba(63,15,15,0.8)', text: '#ef4444' },
};

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const moduleId = Number(id);
  const { progress, submitQuiz } = useUserProgress();

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [quizResult, setQuizResult] = useState<SubmitQuizResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const module = modules.find((m) => m.id === moduleId);
  const difficulty = progress.currentDifficulty[moduleId] ?? 'easy';

  /** Load 5 questions at the user's current difficulty level */
  const loadQuestions = () => {
    if (!module) return;
    const diff = progress.currentDifficulty[moduleId] ?? 'easy';
    const qs = getQuestionsForDifficulty(module.questions, diff, 5);
    setQuestions(qs);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setCorrectCount(0);
    setShowResults(false);
    setQuizResult(null);
  };

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId]);

  /** Record the user's answer and update correct count */
  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    setIsAnswered(true);
    if (answerIndex === questions[currentIndex].correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  /** Move to next question or submit quiz results to Supabase */
  const handleNext = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setSubmitting(true);
      try {
        const result = await submitQuiz(moduleId, correctCount, questions.length);
        setQuizResult(result);
        setShowResults(true);
      } catch {
        Alert.alert('Error', 'Could not save quiz results. Please try again.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const confirmExit = () => {
    Alert.alert('Leave quiz?', 'Your progress on this quiz will be lost.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  if (!module || questions.length === 0) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: '#0D2818', alignItems: 'center', justifyContent: 'center' }}
      >
        <ActivityIndicator color="#22c55e" />
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedAnswer === currentQuestion.correctIndex;
  const diffStyle = DIFFICULTY_COLORS[difficulty];

  // Results screen after all questions answered
  if (showResults) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#0D2818' }}
        contentContainerStyle={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 }}
      >
        <Text style={{ fontSize: 64, fontWeight: 'bold', color: 'white', textAlign: 'center' }}>
          {correctCount}/{questions.length}
        </Text>
        <Text style={{ fontSize: 28, color: '#22c55e', marginTop: 4, textAlign: 'center' }}>
          {quizResult?.percentage ?? 0}%
        </Text>

        <View
          style={{
            backgroundColor: 'rgba(66,32,6,0.8)',
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingVertical: 10,
            marginTop: 20,
          }}
        >
          <Text style={{ color: '#fbbf24', fontSize: 16, fontWeight: 'bold' }}>
            +{quizResult?.pointsAwarded ?? 0} EcoPoints
          </Text>
        </View>

        <Text
          style={{
            color: '#86efac',
            textAlign: 'center',
            marginTop: 16,
            fontSize: 15,
          }}
        >
          {quizResult?.feedbackMessage}
        </Text>

        {(quizResult?.newBadges?.length ?? 0) > 0 && (
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Text style={{ color: '#fbbf24', fontWeight: 'bold', fontSize: 16 }}>
              🏆 New Badge Earned!
            </Text>
            {quizResult!.newBadges.map((b) => (
              <Text key={b} style={{ color: 'white', textAlign: 'center', marginTop: 4 }}>
                {b}
              </Text>
            ))}
          </View>
        )}

        <Text style={{ color: '#166534', fontSize: 13, marginTop: 12 }}>
          Next quiz: {quizResult?.nextDifficulty} difficulty
        </Text>

        <View style={{ paddingHorizontal: 24, gap: 12, marginTop: 32, width: '100%' }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#22c55e',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Go Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              borderWidth: 1.5,
              borderColor: '#166534',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={loadQuestions}
          >
            <Text style={{ color: '#86efac', fontWeight: '600', fontSize: 16 }}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818' }}>
      {/* Quiz header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity onPress={confirmExit}>
          <ArrowLeft size={20} color="#22c55e" />
        </TouchableOpacity>
        <Text style={{ color: '#86efac', fontSize: 14 }}>
          Question {currentIndex + 1}/{questions.length}
        </Text>
        <View
          style={{
            backgroundColor: diffStyle.bg,
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <Text style={{ color: diffStyle.text, fontSize: 10, fontWeight: 'bold' }}>
            {difficulty.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View
        style={{
          height: 4,
          backgroundColor: '#052e16',
          marginHorizontal: 16,
          borderRadius: 2,
        }}
      >
        <View
          style={{
            width: `${((currentIndex + 1) / questions.length) * 100}%`,
            height: 4,
            backgroundColor: '#22c55e',
            borderRadius: 2,
          }}
        />
      </View>

      {/* Question card */}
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
        <Text style={{ color: 'white', fontSize: 18, fontWeight: '600', lineHeight: 26 }}>
          {currentQuestion.question}
        </Text>
      </View>

      {/* Answer options */}
      <View style={{ paddingHorizontal: 16, marginTop: 16, gap: 10 }}>
        {currentQuestion.options.map((option, index) => {
          let bgColor = '#1a3a28';
          let borderColor = 'rgba(20,83,45,0.5)';

          if (isAnswered) {
            const isCorrectOption = index === currentQuestion.correctIndex;
            const isSelected = index === selectedAnswer;
            if (isCorrectOption) {
              bgColor = 'rgba(5,46,22,0.8)';
              borderColor = '#22c55e';
            }
            if (isSelected && !isCorrectOption) {
              bgColor = 'rgba(63,15,15,0.8)';
              borderColor = '#ef4444';
            }
          }

          return (
            <TouchableOpacity
              key={index}
              disabled={isAnswered}
              onPress={() => handleAnswer(index)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: bgColor,
                borderRadius: 24,
                padding: 16,
                borderWidth: 0.5,
                borderColor,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: '#0a1f10',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#22c55e', fontWeight: 'bold' }}>
                  {['A', 'B', 'C', 'D'][index]}
                </Text>
              </View>
              <Text style={{ color: 'white', fontSize: 15, flex: 1 }}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Explanation after answering */}
      {isAnswered && (
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 12,
            backgroundColor: '#0a1f10',
            borderRadius: 16,
            padding: 16,
          }}
        >
          <Text
            style={{
              color: isCorrect ? '#22c55e' : '#f87171',
              fontWeight: 'bold',
              fontSize: 15,
            }}
          >
            {isCorrect ? '✓ Correct!' : '✗ Not quite'}
          </Text>
          <Text style={{ color: '#86efac', fontSize: 13, lineHeight: 19, marginTop: 6 }}>
            {currentQuestion.explanation}
          </Text>
        </View>
      )}

      {/* Next / See Results button */}
      {isAnswered && (
        <View style={{ marginHorizontal: 16, marginTop: 16 }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#22c55e',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={handleNext}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                {currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
