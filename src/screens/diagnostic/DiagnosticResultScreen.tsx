import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { RiskBarChart } from '../../components/charts/RiskBarChart';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { useUser } from '../../context/UserContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { SurveyStackScreenProps } from '../../types';

const scoreColor = (score: number) => {
  if (score >= 70) return colors.danger;
  if (score >= 40) return colors.warning;
  return colors.success;
};

const scoreLabel = (score: number) => {
  if (score >= 70) return '위험';
  if (score >= 40) return '주의';
  return '양호';
};

export function DiagnosticResultScreen({ navigation }: SurveyStackScreenProps<'DiagnosticResult'>) {
  const { lastResult } = useDiagnostic();
  const { isMember } = useUser();

  if (!lastResult) {
    return (
      <SafeAreaView style={styles.safe}>
        <Header title="진단 결과" onBack={() => navigation.popToTop()} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>진단 결과가 없습니다.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const c = scoreColor(lastResult.overallRiskScore);

  const handleConsultation = () => {
    if (isMember) {
      // Navigate to chat — goes up to MainStack
      (navigation as any).navigate('ChatList');
    } else {
      // Show signup prompt
      const { Alert } = require('react-native');
      Alert.alert(
        '회원 전용 서비스',
        '전문가 상담은 회원만 이용할 수 있습니다. 회원가입 하시겠습니까?',
        [
          { text: '취소', style: 'cancel' },
          { text: '회원가입', onPress: () => (navigation as any).navigate('Auth') },
        ],
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar style="dark" />
      <Header title="진단 결과" onBack={() => navigation.popToTop()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Overall Score */}
        <Card style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>종합 위험도 점수</Text>
          <Text style={[styles.bigScore, { color: c }]}>{lastResult.overallRiskScore}점</Text>
          <View style={[styles.badge, { backgroundColor: c + '20' }]}>
            <Text style={[styles.badgeText, { color: c }]}>{scoreLabel(lastResult.overallRiskScore)}</Text>
          </View>
          <View style={styles.scoreBg}>
            <View style={[styles.scoreFill, { width: `${lastResult.overallRiskScore}%`, backgroundColor: c }]} />
          </View>
          <Text style={styles.dateText}>분석일: {lastResult.completedAt}</Text>
        </Card>

        {/* Risk Bar Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>영역별 위험도</Text>
          <Card>
            <RiskBarChart risks={lastResult.risks} />
          </Card>
        </View>

        {/* Detailed Risks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>상세 분석</Text>
          {lastResult.risks.map(risk => {
            const rc = scoreColor(risk.score);
            return (
              <Card key={risk.diseaseId} style={styles.riskCard}>
                <View style={styles.riskHeader}>
                  <View style={[styles.riskBadge, { backgroundColor: rc + '20' }]}>
                    <Text style={[styles.riskBadgeText, { color: rc }]}>
                      {risk.level === 'low' ? '양호' : risk.level === 'medium' ? '주의' : '위험'}
                    </Text>
                  </View>
                  <Text style={styles.riskName}>{risk.diseaseName}</Text>
                  <Text style={[styles.riskScore, { color: rc }]}>{risk.score}점</Text>
                </View>
                <Text style={styles.riskDesc}>{risk.description}</Text>
                <View style={styles.recList}>
                  {risk.recommendations.map((rec, i) => (
                    <View key={i} style={styles.recItem}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} />
                      <Text style={styles.recText}>{rec}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            );
          })}
        </View>

        {/* CTA */}
        <View style={styles.ctaSection}>
          <Button
            label="전문가 상담 연결"
            onPress={handleConsultation}
            size="large"
            style={styles.ctaButton}
          />
          <Button
            label="홈으로 돌아가기"
            onPress={() => navigation.popToTop()}
            variant="outline"
            size="large"
          />
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
  content: { padding: 20 },
  scoreCard: { alignItems: 'center', gap: 10, marginBottom: 24 },
  scoreLabel: { ...typography.body, color: colors.textSecondary },
  bigScore: { ...typography.h1, fontWeight: '700', fontSize: 48 },
  badge: { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 20 },
  badgeText: { ...typography.smallMedium, fontWeight: '700' },
  scoreBg: { width: '100%', height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  scoreFill: { height: '100%', borderRadius: 4 },
  dateText: { ...typography.caption, color: colors.textLight },
  section: { marginBottom: 24 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 12 },
  riskCard: { marginBottom: 12, gap: 10 },
  riskHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  riskBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  riskBadgeText: { ...typography.caption, fontWeight: '700' },
  riskName: { ...typography.bodyMedium, color: colors.textPrimary, flex: 1 },
  riskScore: { ...typography.h3, fontWeight: '700' },
  riskDesc: { ...typography.small, color: colors.textSecondary, lineHeight: 22 },
  recList: { gap: 8 },
  recItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  recText: { ...typography.small, color: colors.textPrimary, flex: 1, lineHeight: 22 },
  ctaSection: { gap: 12, marginBottom: 8 },
  ctaButton: {},
});
