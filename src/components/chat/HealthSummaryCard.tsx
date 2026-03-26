import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../common/Card';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { DiagnosticResult } from '../../types/diagnostic';

interface HealthSummaryCardProps {
  result: DiagnosticResult;
}

export function HealthSummaryCard({ result }: HealthSummaryCardProps) {
  const scoreColor = result.overallRiskScore >= 70
    ? colors.danger
    : result.overallRiskScore >= 40
      ? colors.warning
      : colors.success;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="document-text-outline" size={18} color={colors.primary} />
        <Text style={styles.headerText}>건강 진단 요약</Text>
      </View>
      <View style={styles.scoreRow}>
        <Text style={styles.label}>종합 위험도</Text>
        <Text style={[styles.score, { color: scoreColor }]}>{result.overallRiskScore}점</Text>
      </View>
      {result.risks.slice(0, 3).map(risk => (
        <View key={risk.diseaseId} style={styles.riskRow}>
          <Text style={styles.riskName}>{risk.diseaseName}</Text>
          <Text style={[styles.riskScore, {
            color: risk.level === 'high' ? colors.danger : risk.level === 'medium' ? colors.warning : colors.success,
          }]}>
            {risk.score}점
          </Text>
        </View>
      ))}
      <Text style={styles.date}>분석일: {result.completedAt}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8, backgroundColor: '#F0F7FF' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { ...typography.smallMedium, color: colors.primary, fontWeight: '600' },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...typography.small, color: colors.textSecondary },
  score: { ...typography.h3, fontWeight: '700' },
  riskRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  riskName: { ...typography.small, color: colors.textPrimary },
  riskScore: { ...typography.smallMedium, fontWeight: '600' },
  date: { ...typography.caption, color: colors.textLight },
});
