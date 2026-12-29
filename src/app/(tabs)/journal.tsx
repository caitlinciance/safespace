import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Entry = {
    id: string;
    date: string;
    title: string;
    body: string;
    mood: string;
};

const MOODS = [
    { emoji: '😊', label: 'Good' },
    { emoji: '😌', label: 'Calm' },
    { emoji: '😐', label: 'Okay' },
    { emoji: '😔', label: 'Low' },
    { emoji: '😢', label: 'Sad' },
    { emoji: '😤', label: 'Frustrated' },
    { emoji: '😰', label: 'Anxious' },
    { emoji: '🥰', label: 'Loved' },
];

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

export default function JournalScreen() {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [mood, setMood] = useState('');
    const [entries, setEntries] = useState<Entry[]>([]);

    const today = new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    const loadEntries = async () => {
        const existing = await AsyncStorage.getItem('journalEntries');
        setEntries(existing ? JSON.parse(existing) : []);
    };

    useFocusEffect(
        useCallback(() => {
            loadEntries();
        }, [])
    );

    const saveEntry = async () => {
        const entry: Entry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            title,
            body,
            mood,
        };

        const existing = await AsyncStorage.getItem('journalEntries');
        const all = existing ? JSON.parse(existing) : [];
        all.unshift(entry);
        await AsyncStorage.setItem('journalEntries', JSON.stringify(all));

        setTitle('');
        setBody('');
        setMood('');
        loadEntries();
        alert('Entry saved 💛');
    };

    const header = (
        <View>
            <Text style={styles.date}>{today}</Text>
            <Text style={styles.prompt}>{todaysPrompt()}</Text>

            <Text style={styles.moodQuestion}>How are you feeling?</Text>
            <View style={styles.moodRow}>
                {MOODS.map((m) => (
                    <Pressable
                        key={m.label}
                        style={[styles.moodButton, mood === m.label && styles.moodSelected]}
                        onPress={() => setMood(mood === m.label ? '' : m.label)}
                    >
                        <Text style={styles.moodEmoji}>{m.emoji}</Text>
                    </Pressable>
                ))}
            </View>
            {mood ? <Text style={styles.moodLabel}>{mood}</Text> : null}

            <TextInput
                style={styles.titleInput}
                placeholder="Title (optional)"
                placeholderTextColor="#888"
                value={title}
                onChangeText={setTitle}
            />

            <TextInput
                style={styles.bodyInput}
                placeholder="What's on your heart today?"
                placeholderTextColor="#888"
                value={body}
                onChangeText={setBody}
                multiline
                textAlignVertical="top"
            />

            <Pressable style={styles.saveButton} onPress={saveEntry}>
                <Text style={styles.saveText}>Save entry</Text>
            </Pressable>

            <Text style={styles.listHeading}>Your entries</Text>
        </View>
    );

    return (
        <FlatList
            style={styles.container}
            contentContainerStyle={styles.content}
            data={entries}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={header}
            renderItem={({ item }) => (
                <View style={styles.entryCard}>
                    <Text style={styles.entryDate}>
                        {new Date(item.date).toLocaleDateString()}
                        {item.mood ? `  ·  ${MOODS.find((m) => m.label === item.mood)?.emoji ?? ''} ${item.mood}` : ''}
                    </Text>
                    {item.title ? <Text style={styles.entryTitle}>{item.title}</Text> : null}
                    <Text style={styles.entryBody}>{item.body}</Text>
                </View>
            )}
            ListEmptyComponent={
                <Text style={styles.emptyText}>Nothing here yet. Your first entry is waiting.</Text>
            }
        />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#25292e',
    },
    content: {
        padding: 20,
        paddingTop: 60,
        paddingBottom: 40,
    },
    date: {
        color: '#fff',
        fontSize: 18,
        marginBottom: 8,
    },
    prompt: {
        color: '#ffd33d',
        fontSize: 16,
        fontStyle: 'italic',
        marginBottom: 20,
    },
    moodQuestion: {
        color: '#ddd',
        fontSize: 14,
        marginBottom: 8,
    },
    moodRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    moodButton: {
        borderWidth: 1,
        borderColor: '#444',
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 10,
    },
    moodSelected: {
        borderColor: '#ffd33d',
        backgroundColor: '#3a3f45',
    },
    moodEmoji: {
        fontSize: 22,
    },
    moodLabel: {
        color: '#ffd33d',
        fontSize: 14,
        marginTop: 8,
    },
    titleInput: {
        color: '#fff',
        fontSize: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#444',
        paddingVertical: 8,
        marginBottom: 16,
        marginTop: 16,
    },
    bodyInput: {
        color: '#fff',
        fontSize: 16,
        height: 140,
        borderWidth: 1,
        borderColor: '#444',
        borderRadius: 12,
        padding: 12,
    },
    saveButton: {
        backgroundColor: '#ffd33d',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 16,
    },
    saveText: {
        color: '#25292e',
        fontSize: 16,
        fontWeight: 'bold',
    },
    listHeading: {
        color: '#fff',
        fontSize: 18,
        marginTop: 24,
        marginBottom: 12,
    },
    entryCard: {
        borderWidth: 1,
        borderColor: '#444',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    entryDate: {
        color: '#aaa',
        fontSize: 12,
        marginBottom: 4,
    },
    entryTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    entryBody: {
        color: '#ddd',
        fontSize: 14,
    },
    emptyText: {
        color: '#888',
    },
});