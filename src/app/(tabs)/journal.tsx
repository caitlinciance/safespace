import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Entry = {
    id: string;
    date: string;
    title: string;
    body: string;
};

export default function JournalScreen() {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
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
        };

        const existing = await AsyncStorage.getItem('journalEntries');
        const all = existing ? JSON.parse(existing) : [];
        all.unshift(entry);
        await AsyncStorage.setItem('journalEntries', JSON.stringify(all));

        setTitle('');
        setBody('');
        loadEntries();
        alert('Entry saved 💛');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.date}>{today}</Text>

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
            <FlatList
                data={entries}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.entryCard}>
                        <Text style={styles.entryDate}>
                            {new Date(item.date).toLocaleDateString()}
                        </Text>
                        {item.title ? <Text style={styles.entryTitle}>{item.title}</Text> : null}
                        <Text style={styles.entryBody}>{item.body}</Text>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Nothing here yet. Your first entry is waiting.</Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#25292e',
        padding: 20,
        paddingTop: 60,
    },
    date: {
        color: '#fff',
        fontSize: 18,
        marginBottom: 16,
    },
    titleInput: {
        color: '#fff',
        fontSize: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#444',
        paddingVertical: 8,
        marginBottom: 16,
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