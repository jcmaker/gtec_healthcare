/**
 * SplashScreen
 * Shown while isLoading: true (AsyncStorage session read in progress).
 * This is rendered as a component (not a route) inside RootNavigator.
 *
 * TODO (API Integration):
 *   - Validate JWT token → GET /api/auth/me before hiding splash
 */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.logoContainer}>
        <View style={styles.iconWrapper}>
          <Ionicons name="heart" size={64} color={colors.surface} />
        </View>
        <Text style={styles.appName}>시흥 근로자 건강케어</Text>
        <Text style={styles.tagline}>시화병원 · 중앙병원 협력</Text>
      </View>
      <ActivityIndicator size="large" color={colors.surface} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  appName: {
    ...typography.h1,
    color: colors.surface,
    textAlign: 'center',
  },
  tagline: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
  },
  spinner: {
    marginTop: 60,
  },
});
