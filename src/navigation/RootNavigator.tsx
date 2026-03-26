import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useUser } from '../context/UserContext';
import { SplashScreen } from '../screens/SplashScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { WorkProfileScreen } from '../screens/WorkProfileScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { isLoading, isAuthenticated, hasCompletedWorkProfile } = useUser();

  // While restoring AsyncStorage session show full-screen splash
  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {isAuthenticated && hasCompletedWorkProfile ? (
        <>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          {/* Auth kept in stack so Profile can push to it for non-members */}
          <Stack.Screen name="Auth" component={AuthNavigator} options={{ animation: 'slide_from_bottom' }} />
        </>
      ) : isAuthenticated && !hasCompletedWorkProfile ? (
        <>
          <Stack.Screen name="WorkProfile" component={WorkProfileScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Auth" component={AuthNavigator} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="WorkProfile" component={WorkProfileScreen} options={{ animation: 'slide_from_right' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
