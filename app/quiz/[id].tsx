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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import type { QuizQuestion } from '../../src/data/modules';
import { getQuestionsForDifficulty } from '../../src/lib/quiz-engine';
import type { SubmitQuizResponse } from '../../src/hooks/useUserProgress';
import { useUserProgress } from '../../src/hooks/useUserProgress';

const DIFFICULTY_COLORS = {
  easy: { bg: 'rgba(16, 185, 129, 0.2)', text: '#34D399' },
  medium: { bg: 'rgba(251, 191, 36, 0.2)', text: '#FBBF24' },
  hard: { bg: 'rgba(239, 68, 68, 0.2)', text: '#F87171' },
};

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const moduleId = Number(id);
  const { progress, submitQuiz } = useUserProgress();
  const insets = useSafeAreaInsets();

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
      <View
        style={{ flex: 1, backgroundColor: '#0B2B1B', alignItems: 'center', justifyContent: 'center', paddingTop: insets.top }}
      >
        <ActivityIndicator color="#34D399" size="large" />
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedAnswer === currentQuestion.correctIndex;
  const diffStyle = DIFFICULTY_COLORS[difficulty];

  // Results screen after all questions answered
  if (showResults) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
        <ScrollView
          style={{ flex: 1, backgroundColor: '#0B2B1B' }}
          contentContainerStyle={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 }}
        >
          <Text style={{ fontSize: 64, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center' }}>
            {correctCount}/{questions.length}
          </Text>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#34D399', marginTop: 4, textAlign: 'center' }}>
            {quizResult?.percentage ?? 0}%
          </Text>

          <View
            style={{
              backgroundColor: 'rgba(251, 191, 36, 0.15)',
              borderRadius: 20,
              paddingHorizontal: 24,
              paddingVertical: 12,
              marginTop: 20,
              borderWidth: 1,
              borderColor: 'rgba(251, 191, 36, 0.4)',
            }}
          >
            <Text style={{ color: '#FBBF24', fontSize: 18, fontWeight: 'bold' }}>
              +{quizResult?.pointsAwarded ?? 0} EcoPoints
            </Text>
          </View>

          <Text
            style={{
              color: '#A7F3D0',
              textAlign: 'center',
              marginTop: 20,
              fontSize: 16,
              lineHeight: 22,
            }}
          >
            {quizResult?.feedbackMessage}
          </Text>

          {(quizResult?.newBadges?.length ?? 0) > 0 && (
            <View style={{ alignItems: 'center', marginTop: 24 }}>
              <Text style={{ color: '#FBBF24', fontWeight: 'bold', fontSize: 18 }}>
                🏆 New Badge Earned!
              </Text>
              {quizResult!.newBadges.map((b) => (
                <Text key={b} style={{ color: '#FFFFFF', textAlign: 'center', marginTop: 4, fontSize: 15 }}>
                  {b}
                </Text>
              ))}
            </View>
          )}

          <Text style={{ color: '#A7F3D0', fontSize: 14, marginTop: 16, fontWeight: '500' }}>
            Next quiz: {quizResult?.nextDifficulty} difficulty
          </Text>

          <View style={{ paddingHorizontal: 16, gap: 12, marginTop: 36, width: '100%' }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#10B981',
                height: 52,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 3,
              }}
              onPress={() => router.replace('/(tabs)/home')}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>Go Home</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                borderWidth: 1.5,
                borderColor: 'rgba(52, 211, 153, 0.4)',
                height: 52,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#16422B',
              }}
              onPress={loadQuestions}
            >
              <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 16 }}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B', paddingTop: insets.top }}>
      {/* Quiz header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 14,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity onPress={confirmExit}>
          <ArrowLeft size={22} color="#34D399" />
        </TouchableOpacity>
        <Text style={{ color: '#A7F3D0', fontSize: 15, fontWeight: 'bold' }}>
          Question {currentIndex + 1}/{questions.length}
        </Text>
        <View
          style={{
            backgroundColor: diffStyle.bg,
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderWidth: 0.5,
            borderColor: diffStyle.text,
          }}
        >
          <Text style={{ color: diffStyle.text, fontSize: 11, fontWeight: 'bold' }}>
            {difficulty.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View
        style={{
          height: 6,
          backgroundColor: '#071E13',
          marginHorizontal: 16,
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: `${((currentIndex + 1) / questions.length) * 100}%`,
            height: 6,
            backgroundColor: '#34D399',
            borderRadius: 3,
          }}
        />
      </View>

      {/* Question card */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 18,
          backgroundColor: '#16422B',
          borderRadius: 24,
          padding: 20,
          borderWidth: 1,
          borderColor: 'rgba(52, 211, 153, 0.25)',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', lineHeight: 26 }}>
          {currentQuestion.question}
        </Text>
      </View>

      {/* Answer options */}
      <View style={{ paddingHorizontal: 16, marginTop: 18, gap: 12 }}>
        {currentQuestion.options.map((option, index) => {
          let bgColor = '#16422B';
          let borderColor = 'rgba(52, 211, 153, 0.25)';

          if (isAnswered) {
            const isCorrectOption = index === currentQuestion.correctIndex;
            const isSelected = index === selectedAnswer;
            if (isCorrectOption) {
              bgColor = 'rgba(16, 185, 129, 0.25)';
              borderColor = '#34D399';
            }
            if (isSelected && !isCorrectOption) {
              bgColor = 'rgba(239, 68, 68, 0.25)';
              borderColor = '#F87171';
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
                borderRadius: 22,
                padding: 16,
                borderWidth: 1,
                borderColor,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: '#071E13',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 14 }}>
                  {['A', 'B', 'C', 'D'][index]}
                </Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 15, flex: 1, fontWeight: '500' }}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Explanation after answering */}
      {isAnswered && (
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 14,
            backgroundColor: '#071E13',
            borderRadius: 18,
            padding: 16,
            borderWidth: 1,
            borderColor: isCorrect ? 'rgba(52, 211, 153, 0.3)' : 'rgba(239, 68, 68, 0.3)',
          }}
        >
          <Text
            style={{
              color: isCorrect ? '#34D399' : '#F87171',
              fontWeight: 'bold',
              fontSize: 16,
            }}
          >
            {isCorrect ? '✓ Correct!' : '✗ Not quite'}
          </Text>
          <Text style={{ color: '#A7F3D0', fontSize: 13.5, lineHeight: 20, marginTop: 6 }}>
            {currentQuestion.explanation}
          </Text>
        </View>
      )}

      {/* Next / See Results button */}
      {isAnswered && (
        <View style={{ marginHorizontal: 16, marginTop: 18 }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#10B981',
              height: 52,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#10B981',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleNext}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
                {currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
