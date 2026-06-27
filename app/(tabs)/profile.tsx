// User profile — shows stats, quiz history, and settings actions
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Award, Flame, Star, Zap } from 'lucide-react-native';
import { modules } from '../../src/data/modules';
import { badges } from '../../src/data/badges';
import { useAuth } from '../../src/hooks/useAuth';
import { useUserProgress } from '../../src/hooks/useUserProgress';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { progress, setName, resetProgress } = useUserProgress();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const handleSaveName = async () => {
    if (nameInput.trim()) {
      await setName(nameInput.trim());
    }
    setEditingName(false);
  };

  const handleResetProgress = () => {
    Alert.alert('Reset Progress?', 'This cannot be undone', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await resetProgress();
          router.replace('/');
        },
      },
    ]);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  const statCards = [
    { icon: Star, color: '#fbbf24', value: `Level ${progress.level}`, label: 'Current Level' },
    { icon: Flame, color: '#f97316', value: `${progress.streak} days`, label: 'Daily Streak' },
    { icon: Zap, color: '#22c55e', value: `${progress.totalPoints}`, label: 'Total Points' },
    {
      icon: Award,
      color: '#fbbf24',
      value: `${progress.earnedBadges.length}/${badges.length}`,
      label: 'Badges Earned',
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0D2818' }} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Profile header card */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 16,
          backgroundColor: '#1a3a28',
          borderRadius: 24,
          padding: 20,
          alignItems: 'center',
          borderWidth: 0.5,
          borderColor: 'rgba(20,83,45,0.5)',
        }}
      >
        <LinearGradient
          colors={['#052e16', '#14532d']}
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 32, color: 'white', fontWeight: 'bold' }}>
            {progress.name.charAt(0).toUpperCase()}
          </Text>
        </LinearGradient>

        {!editingName ? (
          <>
            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginTop: 12 }}>
              {progress.name}
            </Text>
            <Text style={{ color: '#86efac', fontSize: 13, marginTop: 2 }}>{user?.email}</Text>
            <TouchableOpacity
              onPress={() => {
                setEditingName(true);
                setNameInput(progress.name);
              }}
              style={{ marginTop: 8 }}
            >
              <Text style={{ color: '#22c55e', fontSize: 12 }}>Edit name</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={{
                color: 'white',
                borderBottomWidth: 1,
                borderColor: '#166534',
                marginTop: 12,
                width: '80%',
                paddingVertical: 8,
                textAlign: 'center',
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                onPress={handleSaveName}
                style={{
                  backgroundColor: '#22c55e',
                  paddingHorizontal: 20,
                  paddingVertical: 8,
                  borderRadius: 16,
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setEditingName(false)}
                style={{
                  borderWidth: 1.5,
                  borderColor: '#166534',
                  paddingHorizontal: 20,
                  paddingVertical: 8,
                  borderRadius: 16,
                }}
              >
                <Text style={{ color: '#86efac', fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* Stats grid */}
      <View style={{ marginHorizontal: 16, marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {statCards.map(({ icon: Icon, color, value, label }) => (
          <View
            key={label}
            style={{
              minWidth: '47%',
              flex: 1,
              backgroundColor: '#1a3a28',
              borderRadius: 20,
              padding: 16,
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Icon size={20} color={color} />
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>{value}</Text>
            <Text style={{ color: '#166534', fontSize: 11 }}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Quiz scores */}
      <View style={{ marginHorizontal: 16, marginTop: 16 }}>
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>
          Quiz Scores
        </Text>
        {modules.map((m) => (
          <View
            key={m.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1a3a28',
              borderRadius: 16,
              padding: 14,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 22 }}>{m.icon}</Text>
            <Text style={{ color: 'white', fontSize: 13, flex: 1, marginLeft: 10 }}>
              {m.title}
            </Text>
            <Text
              style={{
                color: progress.quizScores[m.id] ? '#22c55e' : '#166534',
                fontWeight: 'bold',
              }}
            >
              {progress.quizScores[m.id] ? `${progress.quizScores[m.id]}%` : '—'}
            </Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={{ marginHorizontal: 16, marginTop: 16, gap: 10 }}>
        <TouchableOpacity
          style={{
            borderWidth: 1.5,
            borderColor: '#166534',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => router.push('/badges')}
        >
          <Text style={{ color: '#86efac', fontWeight: '600', fontSize: 16 }}>View All Badges</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            borderWidth: 1.5,
            borderColor: '#7f1d1d',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={handleResetProgress}
        >
          <Text style={{ color: '#fca5a5', fontWeight: '600', fontSize: 16 }}>Reset Progress</Text>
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
          onPress={handleSignOut}
        >
          <Text style={{ color: '#86efac', fontWeight: '600', fontSize: 16 }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
