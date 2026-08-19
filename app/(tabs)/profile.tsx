// User profile — shows stats, quiz history, and settings actions
import { useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const { progress, setName, resetProgress, refresh } = useUserProgress();
  const insets = useSafeAreaInsets();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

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
    { icon: Star, color: '#FBBF24', value: `Level ${progress.level}`, label: 'Current Level' },
    { icon: Flame, color: '#F97316', value: `${progress.streak} days`, label: 'Daily Streak' },
    { icon: Zap, color: '#34D399', value: `${progress.totalPoints}`, label: 'Total Points' },
    {
      icon: Award,
      color: '#A7F3D0',
      value: `${progress.earnedBadges.length} unlocked`,
      label: 'Badges',
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#0B2B1B' }}>
      <View style={{ backgroundColor: '#071E13', paddingTop: insets.top }} />
      <ScrollView
        style={{ flex: 1, backgroundColor: '#0B2B1B' }}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#34D399" colors={['#34D399']} />
        }
      >
      {/* Profile header card */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 18,
          backgroundColor: '#16422B',
          borderRadius: 24,
          padding: 22,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: 'rgba(52, 211, 153, 0.25)',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <LinearGradient
          colors={['#10B981', '#047857']}
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#10B981',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.3,
            shadowRadius: 5,
            elevation: 3,
          }}
        >
          <Text style={{ fontSize: 34, color: '#FFFFFF', fontWeight: 'bold' }}>
            {progress.name.charAt(0).toUpperCase()}
          </Text>
        </LinearGradient>

        {!editingName ? (
          <>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginTop: 14 }}>
              {progress.name}
            </Text>
            <Text style={{ color: '#A7F3D0', fontSize: 13, marginTop: 3 }}>{user?.email}</Text>
            <TouchableOpacity
              onPress={() => {
                setEditingName(true);
                setNameInput(progress.name);
              }}
              style={{ marginTop: 10 }}
            >
              <Text style={{ color: '#34D399', fontSize: 13, fontWeight: '600' }}>Edit name</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={{
                color: '#FFFFFF',
                borderBottomWidth: 1.5,
                borderColor: '#34D399',
                marginTop: 14,
                width: '80%',
                paddingVertical: 8,
                textAlign: 'center',
                fontSize: 16,
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <TouchableOpacity
                onPress={handleSaveName}
                style={{
                  backgroundColor: '#10B981',
                  paddingHorizontal: 22,
                  paddingVertical: 9,
                  borderRadius: 16,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 }}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setEditingName(false)}
                style={{
                  borderWidth: 1.5,
                  borderColor: 'rgba(52, 211, 153, 0.4)',
                  paddingHorizontal: 20,
                  paddingVertical: 9,
                  borderRadius: 16,
                }}
              >
                <Text style={{ color: '#A7F3D0', fontWeight: 'bold', fontSize: 14 }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* Stats grid */}
      <View style={{ marginHorizontal: 16, marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {statCards.map(({ icon: Icon, color, value, label }) => (
          <View
            key={label}
            style={{
              minWidth: '47%',
              flex: 1,
              backgroundColor: '#16422B',
              borderRadius: 20,
              padding: 16,
              alignItems: 'center',
              gap: 6,
              borderWidth: 1,
              borderColor: 'rgba(52, 211, 153, 0.25)',
            }}
          >
            <Icon size={22} color={color} />
            <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 }}>{value}</Text>
            <Text style={{ color: '#A7F3D0', fontSize: 12, fontWeight: '500' }}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Quiz scores */}
      <View style={{ marginHorizontal: 16, marginTop: 20 }}>
        <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 17, marginBottom: 12 }}>
          Quiz Performance
        </Text>
        {modules.map((m) => (
          <View
            key={m.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#16422B',
              borderRadius: 18,
              padding: 14,
              marginBottom: 8,
              borderWidth: 1,
              borderColor: 'rgba(52, 211, 153, 0.2)',
            }}
          >
            <Text style={{ fontSize: 24 }}>{m.icon}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600', flex: 1, marginLeft: 12 }}>
              {m.title}
            </Text>
            <Text
              style={{
                color: progress.quizScores[m.id] ? '#34D399' : '#A7F3D0',
                fontWeight: 'bold',
                fontSize: 15,
              }}
            >
              {progress.quizScores[m.id] ? `${progress.quizScores[m.id]}%` : '—'}
            </Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={{ marginHorizontal: 16, marginTop: 20, gap: 10 }}>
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
          onPress={() => router.push('/badges')}
        >
          <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 16 }}>View All Badges</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            borderWidth: 1.5,
            borderColor: 'rgba(239, 68, 68, 0.5)',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
          }}
          onPress={handleResetProgress}
        >
          <Text style={{ color: '#FCA5A5', fontWeight: 'bold', fontSize: 16 }}>Reset Progress</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            borderWidth: 1.5,
            borderColor: 'rgba(52, 211, 153, 0.3)',
            height: 52,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#071E13',
          }}
          onPress={handleSignOut}
        >
          <Text style={{ color: '#A7F3D0', fontWeight: 'bold', fontSize: 16 }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </View>
  );
}
