/**
 * OnboardingScreen
 * Entry point for unauthenticated users.
 *
 * TODO (API Integration):
 *   - No API calls needed here; user choice routes to Auth or NonMember flow
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/common/Button';
import { useUser } from '../context/UserContext';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import type { RootStackScreenProps } from '../types';

const features = [
  { icon: 'clipboard-outline', text: '나의 근골격·스트레스·수면 건강을 설문으로 점검' },
  { icon: 'bar-chart-outline', text: 'AI 분석 기반 개인 건강 리포트 제공' },
  { icon: 'medkit-outline', text: '시화병원·중앙병원 협력 검진 및 예약 연계' },
];

export function OnboardingScreen({ navigation }: RootStackScreenProps<'Onboarding'>) {
  const { continueAsNonMember } = useUser();

  const handleMember = () => {
    navigation.navigate('Auth');
  };

  const handleNonMember = () => {
    continueAsNonMember();
    navigation.navigate('WorkProfile');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.iconWrapper}>
            <Ionicons name="heart" size={56} color={colors.primary} />
          </View>
          <Text style={styles.appName}>시흥 근로자 건강케어</Text>
          <Text style={styles.subtitle}>시화병원 · 중앙병원 협력</Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {features.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon as any} size={22} color={colors.primary} />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* CTAs */}
        <View style={styles.ctas}>
          <Button
            label="회원으로 시작하기"
            onPress={handleMember}
            variant="primary"
            size="large"
          />
          <Button
            label="비회원으로 시작하기"
            onPress={handleNonMember}
            variant="outline"
            size="large"
            style={styles.outlineButton}
          />
          <Text style={styles.privacyNote}>
            비회원 데이터는 기기에만 저장되며 앱 삭제 시 함께 삭제됩니다.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 40,
    gap: 8,
  },
  iconWrapper: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  appName: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  features: {
    gap: 16,
    paddingHorizontal: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 24,
  },
  ctas: { gap: 12 },
  outlineButton: { marginTop: 4 },
  privacyNote: {
    ...typography.small,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
