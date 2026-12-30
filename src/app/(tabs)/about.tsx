import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';

export default function AboutScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.heading}>About this space</Text>
            <Text style={styles.text}>
                A quiet place to put your thoughts down, name how you're feeling,
                and be met with gentleness instead of judgment.
            </Text>
            <Text style={styles.text}>
                Your entries live on your phone. They're yours.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 20,
        paddingTop: 60,
    },
    heading: {
        color: colors.text,
        fontFamily: fonts.heading,
        fontSize: 26,
        marginBottom: 16,
    },
    text: {
        color: colors.muted,
        fontFamily: fonts.body,
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 16,
    },
});