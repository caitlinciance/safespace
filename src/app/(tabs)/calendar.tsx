import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
    const [entries, setEntries] = useState<Entry[]>([]);
    const [monthOffset, setMonthOffset] = useState(0);
    const [selectedDay, setSelectedDay] = useState<string | null>(null);

    useFocusEffect(
        useCallback(() => {
            (async () => {
                const existing = await AsyncStorage.getItem('journalEntries');
                setEntries(existing ? JSON.parse(existing) : []);
            })();
        }, [])
    );

    const now = new Date();
    const viewDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const monthName = viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const todayKey = dayKey(now);

    const entriesByDay = new Map<string, Entry[]>();
    for (const entry of entries) {
        const key = dayKey(new Date(entry.date));
        const list = entriesByDay.get(key) ?? [];
        list.push(entry);
        entriesByDay.set(key, list);
    }

    const cells: (number | null)[] = [
        ...Array(firstWeekday).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const selectedEntries = selectedDay ? entriesByDay.get(selectedDay) ?? [] : [];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>Your moods</Text>
            <Text style={styles.subtext}>Every day you wrote, and how it felt.</Text>

            <View style={styles.monthRow}>
                <Pressable onPress={() => { setMonthOffset(monthOffset - 1); setSelectedDay(null); }}>
                    <Text style={styles.arrow}>←</Text>
                </Pressable>
                <Text style={styles.monthName}>{monthName}</Text>
                <Pressable onPress={() => { setMonthOffset(monthOffset + 1); setSelectedDay(null); }}>
                    <Text style={styles.arrow}>→</Text>
                </Pressable>
            </View>

            <View style={styles.grid}>
                {WEEKDAYS.map((day) => (
                    <View key={day} style={styles.cell}>
                        <Text style={styles.weekday}>{day}</Text>
                    </View>
                ))}
                {cells.map((day, index) => {
                    if (day === null) return <View key={`blank-${index}`} style={styles.cell} />;
                    const key = `${year}-${month}-${day}`;
                    const dayEntries = entriesByDay.get(key) ?? [];
                    const moodEntry = dayEntries.find((e) => e.mood);
                    const emoji = moodEntry
                        ? MOODS.find((m) => m.label === moodEntry.mood)?.emoji
                        : null;
                    return (
                        <Pressable
                            key={key}
                            style={[
                                styles.cell,
                                styles.dayCell,
                                key === todayKey && styles.todayCell,
                                key === selectedDay && styles.selectedCell,
                            ]}
                            onPress={() => setSelectedDay(key === selectedDay ? null : key)}
                        >
                            <Text style={styles.dayNumber}>{day}</Text>
                            <Text style={styles.dayEmoji}>{emoji ?? (dayEntries.length ? '·' : ' ')}</Text>
                        </Pressable>
                    );
                })}
            </View>

            {selectedDay ? (
                <View style={styles.detailBox}>
                    {selectedEntries.length === 0 ? (
                        <Text style={styles.emptyText}>No entry this day. That's okay too.</Text>
                    ) : (
                        selectedEntries.map((entry) => (
                            <View key={entry.id} style={styles.detailEntry}>
                                <Text style={styles.detailMood}>
                                    {entry.mood
                                        ? `${MOODS.find((m) => m.label === entry.mood)?.emoji ?? ''} ${entry.mood}`
                                        : 'No mood picked'}
                                </Text>
                                {entry.title ? <Text style={styles.detailTitle}>{entry.title}</Text> : null}
                                <Text style={styles.detailBody} numberOfLines={3}>{entry.body}</Text>
                            </View>
                        ))
                    )}
                </View>
            ) : (
                <Text style={styles.hint}>Tap a day to see what you wrote.</Text>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
    heading: { color: colors.text, fontSize: 28, fontFamily: fonts.heading, marginBottom: 4 },
    subtext: { color: colors.muted, fontSize: 14, fontFamily: fonts.body, marginBottom: 24 },
    monthRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 16,
    },
    arrow: { color: colors.accent, fontSize: 22, fontFamily: fonts.bodyBold, paddingHorizontal: 12 },
    monthName: { color: colors.text, fontSize: 18, fontFamily: fonts.heading },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cell: { width: '14.28%', alignItems: 'center', paddingVertical: 4 },
    weekday: { color: colors.muted, fontSize: 12, fontFamily: fonts.bodyBold },
    dayCell: { borderRadius: 12, paddingVertical: 6 },
    todayCell: { borderWidth: 1, borderColor: colors.accent },
    selectedCell: { backgroundColor: colors.selectedFill },
    dayNumber: { color: colors.text, fontSize: 13, fontFamily: fonts.body },
    dayEmoji: { fontSize: 18, minHeight: 24 },
    hint: { color: colors.muted, fontSize: 14, fontFamily: fonts.body, marginTop: 20, textAlign: 'center' },
    detailBox: {
        backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
        borderRadius: 12, padding: 16, marginTop: 20,
    },
    detailEntry: { marginBottom: 12 },
    detailMood: { color: colors.accent, fontSize: 14, fontFamily: fonts.bodyBold, marginBottom: 4 },
    detailTitle: { color: colors.text, fontSize: 16, fontFamily: fonts.bodyBold, marginBottom: 4 },
    detailBody: { color: colors.text, fontSize: 14, fontFamily: fonts.body },
    emptyText: { color: colors.muted, fontFamily: fonts.body },
});