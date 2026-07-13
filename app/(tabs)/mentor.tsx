// AI chat interface powered by the deployed Supabase Edge Function
// The Edge Function calls Google Gemini to answer climate questions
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Bot, Leaf, Send } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { supabase } from '../../src/integrations/supabase/client';

const logo = require('../../assets/ecolara-logo.png');

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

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
        { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' },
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

  // Pulsing online status dot
  const dotOpacity = useSharedValue(0.3);
  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  useEffect(() => {
    dotOpacity.value = withRepeat(
      withSequence(withTiming(1, { duration: 800 }), withTiming(0.3, { duration: 800 })),
      -1,
      false,
    );
  }, [dotOpacity]);

  /** Send a message to the AI mentor Edge Function */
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
      const { data, error } = await supabase.functions.invoke('ai-mentor', {
        body: { messages: history },
      });

      if (error || !data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: "I'm having trouble connecting right now. Please try again in a moment.",
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      }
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
            backgroundColor: '#22c55e',
            borderRadius: 20,
            borderBottomRightRadius: 4,
            padding: 12,
            maxWidth: '82%',
            marginBottom: 8,
          }}
        >
          <Text style={{ color: 'white', fontSize: 14, lineHeight: 20 }}>{item.content}</Text>
        </View>
      );
    }

    return (
      <View
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          gap: 8,
          maxWidth: '82%',
          marginBottom: 8,
        }}
      >
        <Image source={logo} style={{ width: 20, height: 20, resizeMode: 'contain', marginTop: 4 }} />
        <View
          style={{
            backgroundColor: '#1a3a28',
            borderRadius: 20,
            borderBottomLeftRadius: 4,
            padding: 12,
            borderWidth: 0.5,
            borderColor: 'rgba(20,83,45,0.5)',
          }}
        >
          <Text style={{ color: '#f0fdf4', fontSize: 14, lineHeight: 20 }}>{item.content}</Text>
        </View>
      </View>
    );
  };

  const canSend = inputText.trim().length > 0 && !isLoading;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0D2818' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View
          style={{
            borderBottomWidth: 1,
            borderColor: '#1a3a28',
            paddingHorizontal: 16,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <LinearGradient
            colors={['#052e16', '#14532d']}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bot size={20} color="#22c55e" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 17 }}>AI Climate Mentor</Text>
            <Text style={{ color: '#86efac', fontSize: 12 }}>Ask anything about climate change</Text>
          </View>
          <View
            style={{
              backgroundColor: '#052e16',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 4,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Animated.View
              style={[
                { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22c55e' },
                dotStyle,
              ]}
            />
            <Text style={{ color: '#22c55e', fontSize: 11 }}>Online</Text>
          </View>
        </View>

        {/* Chat area */}
        {messages.length === 0 && !isLoading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <Leaf size={40} color="#22c55e" />
            <Text style={{ color: '#86efac', textAlign: 'center', marginTop: 12 }}>
              Ask me about climate change!
            </Text>
            <View style={{ marginTop: 20, gap: 8, width: '100%' }}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity key={s} onPress={() => sendMessage(s)}>
                  <View
                    style={{
                      backgroundColor: '#1a3a28',
                      borderRadius: 16,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderWidth: 0.5,
                      borderColor: '#166534',
                    }}
                  >
                    <Text style={{ color: '#86efac', fontSize: 13 }}>{s}</Text>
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
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
            ListFooterComponent={
              isLoading ? (
                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: '#1a3a28',
                    borderRadius: 20,
                    padding: 16,
                    marginBottom: 8,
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
            borderColor: '#1a3a28',
            padding: 12,
            flexDirection: 'row',
            gap: 8,
            backgroundColor: '#0a1f10',
          }}
        >
          <TextInput
            style={{
              flex: 1,
              backgroundColor: '#1a3a28',
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingVertical: 10,
              color: 'white',
              fontSize: 14,
              maxHeight: 100,
            }}
            placeholder="Ask about climate change..."
            placeholderTextColor="#166534"
            maxLength={500}
            multiline
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => sendMessage(inputText)}
          />
          <TouchableOpacity
            style={{
              backgroundColor: '#22c55e',
              borderRadius: 14,
              padding: 10,
              opacity: canSend ? 1 : 0.4,
            }}
            disabled={!canSend}
            onPress={() => sendMessage(inputText)}
          >
            <Send size={18} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
