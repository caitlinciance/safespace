import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function JournalScreen() {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');

    const today = new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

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

            <Pressable
                style={styles.saveButton}
                onPress={() => alert(`Saved: ${title || '(no title)'}\n\n${body}`)}
            >
                <Text style={styles.saveText}>Save entry</Text>
            </Pressable>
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
        flex: 1,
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
});