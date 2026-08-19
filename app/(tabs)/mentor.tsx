// AI chat interface powered by multi-tier AI Climate Mentor Engine
// Connects to Supabase Edge Function -> Gemini API -> Smart Local Eco Mentor fallback
// Users earn 5 bonus EcoPoints the first time they chat each day
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Bot, Leaf, Send, Sparkles } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { supabase } from '../../src/integrations/supabase/client';
import { ChatMessage, getAiMentorResponse, isGeminiConfigured } from '../../src/lib/ai-mentor-engine';

const logo = require('../../assets/ecolara-logo.png');

const SUGGESTIONS = [
  'What is causing climate change in Nigeria?',
  'How does the Paris Agreement work?',
  'What can I do to reduce my carbon footprint?',
  'Explain ocean acidification simply',
];

/** Animated typing dot for the loading indicator */
function TypingDot({ delay }: { delay: number }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(1.4, { duration: 300 }), withTiming(1, { duration: 300 })),
        -1,
        false,
      ),
    );
  }, [delay, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34D399' },
        style,
      ]}
    />
  );
}

export default function MentorScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const awardedPoints = useRef(false);
  const insets = useSafeAreaInsets();

  // Pulsing online status dot
  const dotOpacity = useSharedValue(0.4);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  useEffect(() => {
    dotOpacity.value = withRepeat(
      withSequence(withTiming(1, { duration: 800 }), withTiming(0.4, { duration: 800 })),
      -1,
      false,
    );
  }, [dotOpacity]);

  /** Send a message to the AI mentor */
  const sendMessage = async (text: string) => {
    const trimmed = text.trim().slice(0, 500);
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Award 5 bonus EcoPoints once per day (server handles deduplication)
    if (!awardedPoints.current) {
      awardedPoints.current = true;
      supabase.rpc('award_mentor_points').then(() => { }, () => { });
    }

    try {
      const history = [...messages, userMessage].slice(-10);
      const reply = await getAiMentorResponse(history);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Something went wrong. Please check your connection and try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    if (item.role === 'user') {
      return (
        <View
          style={{
            alignSelf: 'flex-end',
            backgroundColor: '#10B981',
            borderRadius: 20,
            borderBottomRightRadius: 4,
            padding: 14,
            maxWidth: '82%',
            marginBottom: 10,
            shadowColor: '#10B981',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 14, lineHeight: 21, fontWeight: '500' }}>
            {item.content}
          </Text>
        </View>
      );
    }

    // Markdown simple line renderer for bot reply
    const lines = item.content.split('\n');

    return (
      <View
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          gap: 10,
          maxWidth: '86%',
          marginBottom: 12,
        }}
      >
        <LinearGradient
          colors={['#10B981', '#059669']}
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 2,
          }}
        >
          <Image source={logo} style={{ width: 16, height: 16, resizeMode: 'contain' }} />
        </LinearGradient>

        <View
          style={{
            flex: 1,
            backgroundColor: '#16422B',
            borderRadius: 20,
            borderBottomLeftRadius: 4,
            padding: 14,
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.25)',
          }}
        >
          {lines.map((line, idx) => {
            if (line.startsWith('**') && line.endsWith('**')) {
              return (
                <Text
                  key={idx}
                  style={{
                    color: '#34D399',
                    fontSize: 14,
                    fontWeight: 'bold',
                    marginTop: idx > 0 ? 8 : 0,
                    marginBottom: 2,
                  }}
                >
                  {line.replace(/\*\*/g, '')}
                </Text>
              );
            }
            if (line.startsWith('• ')) {
              return (
                <View key={idx} style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                  <Text style={{ color: '#34D399' }}>•</Text>
                  <Text style={{ color: '#E6F4EA', fontSize: 14, lineHeight: 20, flex: 1 }}>
                    {line.replace('• ', '')}
                  </Text>
                </View>
              );
            }
            if (!line.trim()) return <View key={idx} style={{ height: 6 }} />;
            return (
              <Text key={idx} style={{ color: '#E6F4EA', fontSize: 14, lineHeight: 21, marginTop: idx > 0 ? 4 : 0 }}>
                {line}
              </Text>
            );
          })}
        </View>
      </View>
    );
  };

  const canSend = inputText.trim().length > 0 && !isLoading;

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B' }}>
      <View style={{ backgroundColor: '#071E13', paddingTop: insets.top }} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header */}
        <View
          style={{
            borderBottomWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.2)',
            paddingHorizontal: 16,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: '#071E13',
          }}
        >
          <LinearGradient
            colors={['#10B981', '#047857']}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bot size={22} color="#FFFFFF" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 18 }}>AI Climate Mentor</Text>
              <Sparkles size={14} color="#FBBF24" />
            </View>
            <Text style={{ color: '#A7F3D0', fontSize: 12 }}>Earn +5 EcoPoints for chatting daily</Text>
          </View>
          <View
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 5,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              borderWidth: 0.5,
              borderColor: 'rgba(52, 211, 153, 0.3)',
            }}
          >
            <Animated.View
              style={[
                { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#34D399' },
                dotStyle,
              ]}
            />
            <Text style={{ color: '#34D399', fontSize: 11, fontWeight: '600' }}>Active</Text>
          </View>
        </View>

        {!isGeminiConfigured && (
          <View
            style={{
              backgroundColor: 'rgba(251, 191, 36, 0.12)',
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderColor: 'rgba(251, 191, 36, 0.2)',
            }}
          >
            <Text style={{ color: '#FBBF24', fontSize: 11.5, textAlign: 'center', fontWeight: '600', lineHeight: 16 }}>
              💡 Running in Local Fallback Mode. To enable live Gemini AI responses, add EXPO_PUBLIC_GEMINI_API_KEY to your .env file.
            </Text>
          </View>
        )}

        {/* Chat area */}
        {messages.length === 0 && !isLoading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: 'rgba(52, 211, 153, 0.15)',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: 'rgba(52, 211, 153, 0.3)',
              }}
            >
              <Leaf size={32} color="#34D399" />
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginTop: 16 }}>
              Eco Mentor AI
            </Text>
            <Text style={{ color: '#A7F3D0', textAlign: 'center', marginTop: 6, fontSize: 14, maxWidth: 280 }}>
              Ask anything about climate change, renewable energy, or green habits!
            </Text>
            <View style={{ marginTop: 24, gap: 10, width: '100%' }}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity key={s} onPress={() => sendMessage(s)}>
                  <View
                    style={{
                      backgroundColor: '#16422B',
                      borderRadius: 18,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderWidth: 1,
                      borderColor: 'rgba(52, 211, 153, 0.25)',
                    }}
                  >
                    <Text style={{ color: '#A7F3D0', fontSize: 13.5, fontWeight: '500' }}>{s}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(_, i) => String(i)}
            renderItem={renderMessage}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              isLoading ? (
                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: '#16422B',
                    borderRadius: 20,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: 'rgba(52, 211, 153, 0.25)',
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <TypingDot delay={0} />
                    <TypingDot delay={150} />
                    <TypingDot delay={300} />
                  </View>
                </View>
              ) : null
            }
          />
        )}

        {/* Input bar */}
        <View
          style={{
            borderTopWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.2)',
            padding: 14,
            flexDirection: 'row',
            gap: 10,
            backgroundColor: '#071E13',
            alignItems: 'center',
          }}
        >
          <TextInput
            style={{
              flex: 1,
              backgroundColor: '#16422B',
              borderRadius: 20,
              paddingHorizontal: 16,
              paddingVertical: 12,
              color: '#FFFFFF',
              fontSize: 14,
              maxHeight: 100,
              borderWidth: 1,
              borderColor: 'rgba(52, 211, 153, 0.3)',
            }}
            placeholder="Ask about climate change..."
            placeholderTextColor="#A7F3D0"
            maxLength={500}
            multiline
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => sendMessage(inputText)}
          />
          <TouchableOpacity
            style={{
              backgroundColor: canSend ? '#10B981' : 'rgba(16, 185, 129, 0.3)',
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            disabled={!canSend}
            onPress={() => sendMessage(inputText)}
          >
            <Send size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
