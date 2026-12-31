import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts } from '../../theme';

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
    const [selected, setSelected] = useState<Entry | null>(null);
    const [editing, setEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editBody, setEditBody] = useState('');
    const [editMood, setEditMood] = useState('');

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

    const openEntry = (entry: Entry) => {
        setSelected(entry);
        setEditing(false);
        setEditTitle(entry.title);
        setEditBody(entry.body);
        setEditMood(entry.mood);
    };

    const saveEdit = async () => {
        if (!selected) return;
        const updated = entries.map((e) =>
            e.id === selected.id ? { ...e, title: editTitle, body: editBody, mood: editMood } : e
        );
        await AsyncStorage.setItem('journalEntries', JSON.stringify(updated));
        setEntries(updated);
        setSelected({ ...selected, title: editTitle, body: editBody, mood: editMood });
        setEditing(false);
        alert('Changes saved 💛');
    };

    const deleteEntry = () => {
        if (!selected) return;
        Alert.alert('Delete this entry?', 'This cannot be undone.', [
            { text: 'Keep it', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    const remaining = entries.filter((e) => e.id !== selected.id);
                    await AsyncStorage.setItem('journalEntries', JSON.stringify(remaining));
                    setEntries(remaining);
                    setSelected(null);
                },
            },
        ]);
    };

    if (selected) {
        return (
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <Pressable onPress={() => setSelected(null)}>
                    <Text style={styles.backText}>← Back to journal</Text>
                </Pressable>

                <Text style={styles.detailDate}>
                    {new Date(selected.date).toLocaleDateString(undefined, {
                        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
                    })}
                    {selected.mood ? `  ·  ${MOODS.find((m) => m.label === selected.mood)?.emoji ?? ''} ${selected.mood}` : ''}
                </Text>

                {editing ? (
                    <View>
                        <View style={styles.moodRow}>
                            {MOODS.map((m) => (
                                <Pressable
                                    key={m.label}
                                    style={[styles.moodButton, editMood === m.label && styles.moodSelected]}
                                    onPress={() => setEditMood(editMood === m.label ? '' : m.label)}
                                >
                                    <Text style={styles.moodEmoji}>{m.emoji}</Text>
                                </Pressable>
                            ))}
                        </View>
                        <TextInput
                            style={styles.titleInput}
                            placeholder="Title (optional)"
                            placeholderTextColor={colors.muted}
                            value={editTitle}
                            onChangeText={setEditTitle}
                        />
                        <TextInput
                            style={[styles.bodyInput, styles.editBodyInput]}
                            placeholder="What's on your heart today?"
                            placeholderTextColor={colors.muted}
                            value={editBody}
                            onChangeText={setEditBody}
                            multiline
                            textAlignVertical="top"
                        />
                        <Pressable style={styles.saveButton} onPress={saveEdit}>
                            <Text style={styles.saveText}>Save changes</Text>
                        </Pressable>
                        <Pressable style={styles.ghostButton} onPress={() => setEditing(false)}>
                            <Text style={styles.ghostText}>Cancel</Text>
                        </Pressable>
                    </View>
                ) : (
                    <View>
                        {selected.title ? <Text style={styles.detailTitle}>{selected.title}</Text> : null}
                        <Text style={styles.detailBody}>{selected.body}</Text>
                        <Pressable style={styles.saveButton} onPress={() => setEditing(true)}>
                            <Text style={styles.saveText}>Edit entry</Text>
                        </Pressable>
                        <Pressable style={styles.ghostButton} onPress={deleteEntry}>
                            <Text style={styles.deleteText}>Delete entry</Text>
                        </Pressable>
                    </View>
                )}
            </ScrollView>
        );
    }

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
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
            />

            <TextInput
                style={styles.bodyInput}
                placeholder="What's on your heart today?"
                placeholderTextColor={colors.muted}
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
                <Pressable style={styles.entryCard} onPress={() => openEntry(item)}>
                    <Text style={styles.entryDate}>
                        {new Date(item.date).toLocaleDateString()}
                        {item.mood ? `  ·  ${MOODS.find((m) => m.label === item.mood)?.emoji ?? ''} ${item.mood}` : ''}
                    </Text>
                    {item.title ? <Text style={styles.entryTitle}>{item.title}</Text> : null}
                    <Text style={styles.entryBody} numberOfLines={3}>{item.body}</Text>
                </Pressable>
            )}
            ListEmptyComponent={
                <Text style={styles.emptyText}>Nothing here yet. Your first entry is waiting.</Text>
            }
        />
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
    date: { color: colors.text, fontSize: 18, marginBottom: 8, fontFamily: fonts.body },
    prompt: { color: colors.accent, fontSize: 17, marginBottom: 20, fontFamily: fonts.prompt },
    moodQuestion: { color: colors.text, fontSize: 14, marginBottom: 8, fontFamily: fonts.body },
    moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    moodButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 },
    moodSelected: { borderColor: colors.accent, backgroundColor: colors.selectedFill },
    moodEmoji: { fontSize: 22 },
    moodLabel: { color: colors.accent, fontSize: 14, marginTop: 8, fontFamily: fonts.body },
    titleInput: {
        color: colors.text, fontSize: 20, borderBottomWidth: 1, borderBottomColor: colors.border,
        paddingVertical: 8, marginBottom: 16, marginTop: 16, fontFamily: fonts.heading,
    },
    bodyInput: {
        color: colors.text, fontSize: 16, height: 140, borderWidth: 1, borderColor: colors.border,
        borderRadius: 12, padding: 12, fontFamily: fonts.body,
    },
    editBodyInput: { height: 220 },
    saveButton: {
        backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 14,
        alignItems: 'center', marginTop: 16,
    },
    saveText: { color: colors.accentText, fontSize: 16, fontFamily: fonts.bodyBold },
    ghostButton: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
    ghostText: { color: colors.muted, fontSize: 15, fontFamily: fonts.body },
    deleteText: { color: '#E88A8A', fontSize: 15, fontFamily: fonts.body },
    listHeading: { color: colors.text, fontSize: 18, marginTop: 24, marginBottom: 12, fontFamily: fonts.heading },
    entryCard: {
        backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
        borderRadius: 12, padding: 12, marginBottom: 12,
    },
    entryDate: { color: colors.muted, fontSize: 12, marginBottom: 4, fontFamily: fonts.body },
    entryTitle: { color: colors.text, fontSize: 16, marginBottom: 4, fontFamily: fonts.bodyBold },
    entryBody: { color: colors.text, fontSize: 14, fontFamily: fonts.body },
    emptyText: { color: colors.muted, fontFamily: fonts.body },
    backText: { color: colors.accent, fontSize: 15, marginBottom: 20, fontFamily: fonts.bodyBold },
    detailDate: { color: colors.muted, fontSize: 13, marginBottom: 12, fontFamily: fonts.body },
    detailTitle: { color: colors.text, fontSize: 26, marginBottom: 16, fontFamily: fonts.heading },
    detailBody: { color: colors.text, fontSize: 17, lineHeight: 26, fontFamily: fonts.body },
});