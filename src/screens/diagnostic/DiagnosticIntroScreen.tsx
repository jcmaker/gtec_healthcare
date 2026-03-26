import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { SurveyStackScreenProps } from '../../types';

const CATEGORIES = [
  { icon: 'body-outline', label: '근골격계', color: '#2196F3' },
  { icon: 'cloud-outline', label: '호흡기', color: '#4CAF50' },
  { icon: 'heart-outline', label: '심혈관', color: '#EF4444' },
  { icon: 'happy-outline', label: '정신건강', color: '#F59E0B' },
  { icon: 'hand-left-outline', label: '피부', color: '#00BCD4' },
];

export function DiagnosticIntroScreen({ navigation }: SurveyStackScreenProps<'DiagnosticIntro'>) {
  const { startSession } = useDiagnostic();

  const handleStart = () => {
    startSession();
    navigation.navigate('DiagnosticQuiz');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title="건강 자가진단" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="fitness-outline" size={48} color={colors.primary} />
          </View>
          <Text style={styles.heroTitle}>직업성 질환 위험도 분석</Text>
          <Text style={styles.heroDesc}>
            작업환경과 증상을 기반으로 5개 영역의 건강 위험도를 분석합니다.
            약 5~7분 소요됩니다.
          </Text>
        </View>

        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>분석 영역</Text>
          <View style={styles.categoryList}>
            {CATEGORIES.map(cat => (
              <View key={cat.label} style={styles.categoryItem}>
                <View style={[styles.categoryIcon, { backgroundColor: cat.color + '15' }]}>
                  <Ionicons name={cat.icon as any} size={20} color={cat.color} />
                </View>
                <Text style={styles.categoryLabel}>{cat.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.noteRow}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
            <Text style={styles.noteText}>
              입력하신 정보는 기기에서만 처리되며 외부로 전송되지 않습니다.
            </Text>
          </View>
          <View style={styles.noteRow}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.noteText}>
              본 진단은 참고용이며 의학적 진단을 대체하지 않습니다.
            </Text>
          </View>
        </Card>

        <Button
          label="진단 시작하기"
          onPress={handleStart}
          size="large"
          style={styles.startButton}
        />
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  hero: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: { ...typography.h2, color: colors.textPrimary, textAlign: 'center' },
  heroDesc: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 26 },
  infoCard: { marginBottom: 16, gap: 14 },
  infoTitle: { ...typography.bodyMedium, color: colors.textPrimary, fontWeight: '600' },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  categoryItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: { ...typography.small, color: colors.textPrimary },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  noteText: { ...typography.small, color: colors.textSecondary, flex: 1, lineHeight: 22 },
  startButton: { marginTop: 8 },
});
