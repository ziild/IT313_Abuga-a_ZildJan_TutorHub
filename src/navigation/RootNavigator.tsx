import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/context/AuthContext';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { useFilterStore } from '@/store/useFilterStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function RootNavigator() {
  const { session, loading } = useAuth();
  const hydrated = useFilterStore((s) => s.hydrated);

  if (loading || !hydrated) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {session ? (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#1A1751' },
            headerTintColor: '#FFFFFF',
          }}
        >
          <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
          <Stack.Screen name="SessionDetails" component={SessionDetailsScreen}
          options={{ headerBackTitle: 'Sessions' }} />
          <Stack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{ presentation: 'modal' }}
          />
        </Stack.Navigator>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
