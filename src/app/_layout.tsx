import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ title: 'FarmTalk', headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Login', headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Register', headerShown: false }} />
        <Stack.Screen name="comments/[id]" options={{ title: 'Comments' }} />
        <Stack.Screen name="questions/ask" options={{ title: 'Ask Question' }} />
        <Stack.Screen name="questions/[id]" options={{ title: 'Question' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Edit Profile' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="messages" options={{ title: 'Messages' }} />
        <Stack.Screen name="messages/[id]" options={{ title: 'Chat' }} />
        <Stack.Screen name="users" options={{ title: 'People' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="trending" options={{ title: 'Trend Now' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
