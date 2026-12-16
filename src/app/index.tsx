import { Redirect, router } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '../business/hooks/use-auth';

export default function Index() {
  const { session, loading } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (session) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/login');
    }
  }, [session, loading]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7EBF8D" />
      </View>
    );
  }

  if (session) {
    return null;
  }

  return <Redirect href="/login" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
