import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';

type Entry = {
  id: string;
  date: string;
  title: string;
  body: string;
  mood: string;
};

const PROMPTS = [
  "What's one small thing that felt gentle today?",
  'What do you need more of right now — and what do you need less of?',
  "Who made you feel seen lately, even in a small way?",
  "What's something you're carrying that you could set down for tonight?",
  'What would a kind version of tomorrow look like?',
  "What's one thing your body is asking for today?",
  'What are you proud of that nobody noticed?',
  "What's a moment from today you want to keep?",
  'What does rest actually look like for you?',
  "What's one honest sentence about how you're really doing?",
  'What are you learning about yourself in this season?',
  "What's something you can forgive yourself for today?",
  'Where did you feel most like yourself this week?',
  "What's one tiny hope you're holding for the year ahead?",
];

function todaysPrompt() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return PROMPTS[dayOfYear % PROMPTS.length];
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const [latest, setLatest] = useState<Entry | null>(null);
  const [count, setCount] = useState(0);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const existing = await AsyncStorage.getItem('journalEntries');
        const entries: Entry[] = existing ? JSON.parse(existing) : [];
        setLatest(entries[0] ?? null);
        setCount(entries.length);
      };
      load();
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>{greeting()}, love.</Text>
      <Text style={styles.subtext}>This is your safe space. No rush, no judgment.</Text>

      <View style={styles.promptCard}>
        <Text style={styles.promptLabel}>Today's prompt</Text>
        <Text style={styles.prompt}>{todaysPrompt()}</Text>
        <Pressable style={styles.writeButton} onPress={() => router.push('/journal')}>
          <Text style={styles.writeText}>Write today's entry</Text>
        </Pressable>
      </View>

      {latest ? (
        <View>
          <Text style={styles.sectionHeading}>Your latest entry</Text>
          <View style={styles.entryCard}>
            <Text style={styles.entryDate}>
              {new Date(latest.date).toLocaleDateString()}
              {latest.mood ? `  ·  ${latest.mood}` : ''}
            </Text>
            {latest.title ? <Text style={styles.entryTitle}>{latest.title}</Text> : null}
            <Text style={styles.entryBody} numberOfLines={4}>
              {latest.body}
            </Text>
          </View>
          <Text style={styles.countText}>
            {count} {count === 1 ? 'entry' : 'entries'} so far. Every one counts.
          </Text>
        </View>
      ) : (
        <Text style={styles.countText}>Your first entry is waiting whenever you're ready.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  greeting: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 28,
    marginBottom: 8,
  },
  subtext: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 15,
    marginBottom: 24,
  },
  promptCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
  },
  promptLabel: {
    color: colors.muted,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  prompt: {
    color: colors.accent,
    fontFamily: fonts.prompt,
    fontSize: 20,
    lineHeight: 28,
    marginBottom: 20,
  },
  writeButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  writeText: {
    color: colors.accentText,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  sectionHeading: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 20,
    marginBottom: 12,
  },
  entryCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  entryDate: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 12,
    marginBottom: 4,
  },
  entryTitle: {
    color: colors.text,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    marginBottom: 4,
  },
  entryBody: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  countText: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
});