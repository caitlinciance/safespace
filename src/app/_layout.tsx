import { Fraunces_500Medium_Italic, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { NunitoSans_400Regular, NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
    const [loaded] = useFonts({
        Fraunces_600SemiBold,
        Fraunces_500Medium_Italic,
        NunitoSans_400Regular,
        NunitoSans_700Bold,
    });

    if (!loaded) return null;

    return (
        <GestureHandlerRootView>
            <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style="light" />
        </GestureHandlerRootView>
    );
}