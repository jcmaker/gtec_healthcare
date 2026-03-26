/**
 * ReportScreen — Personal health report + personalized recommendations
 *
 * TODO (API Integration):
 *   - GET /api/health/report          → replace dummyHealthReport
 *   - GET /api/health/weekly-chart    → replace weeklyChartData
 *   - GET /api/recommendations        → replace healthRiskData-based filtering
 *   - KOSHA API: occupational health risk data by environment
 *   - NHIS API: recommended checkups by age + occupation
 */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { RiskBarChart } from '../../components/charts/RiskBarChart';
import { useUser } from '../../context/UserContext';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { dummyHealthReport } from '../../data/dummy';
import { getHealthRisksForEnvironments, healthRiskMappings } from '../../data/healthRiskData';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { RiskIndicator } from '../../types';

const riskColor = (level: RiskIndicator['level']) => {
  if (level === 'low') return colors.success;
  if (level === 'medium') return colors.warning;
  return colors.danger;
};

const priorityIcon = (priority: 'high' | 'medium' | 'low'): string => {
  if (priority === 'high') return 'alert-circle';
  if (priority === 'medium') return 'warning';
  return 'information-circle';
};

const CHART_MAX_HEIGHT = 80;

export function ReportScreen() {
  const { isMember, workProfile } = useUser();
  const { lastResult: diagnosticResult } = useDiagnostic();

  // TODO: Replace with API call → GET /api/health/report
  const report = dummyHealthReport;

  // Personalized risks filtered by work profile
  // TODO: Replace with KOSHA API → GET /api/health-risks/personalized
  const userEnvIds = workProfile?.workEnvironments ?? [];
  const { risks: personalRisks, specialties: personalSpecialties } =
    getHealthRisksForEnvironments(userEnvIds);
  const matchedEnvs = healthRiskMappings.filter(m => userEnvIds.includes(m.environmentId));

  const overallColor =
    report.overallScore >= 80 ? colors.success :
    report.overallScore >= 60 ? colors.warning : colors.danger;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.topHeader}>
          <Text style={styles.pageTitle}>건강 리포트</Text>
          <Text style={styles.pageSubtitle}>AI 분석 기준 · {report.generatedAt}</Text>
        </View>

        {/* Overall Score */}
        <View style={styles.section}>
          <Card style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>종합 건강 점수</Text>
            <Text style={[styles.bigScore, { color: overallColor }]}>{report.overallScore}점</Text>
            <View style={styles.scoreBg}>
              <View style={[styles.scoreFill, { width: `${report.overallScore}%`, backgroundColor: overallColor }]} />
            </View>
          </Card>
        </View>

        {/* Risk Indicators */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>영역별 위험도</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.riskRow}>
            {report.riskIndicators.map(ri => {
              const c = riskColor(ri.level);
              return (
                <Card key={ri.id} style={styles.riskCard}>
                  <View style={[styles.riskBadge, { backgroundColor: c + '20' }]}>
                    <Text style={[styles.riskBadgeText, { color: c }]}>{ri.level === 'low' ? '양호' : ri.level === 'medium' ? '주의' : '위험'}</Text>
                  </View>
                  <Text style={styles.riskCategory}>{ri.category}</Text>
                  <Text style={[styles.riskScore, { color: c }]}>{ri.score}점</Text>
                  <View style={styles.riskBar}>
                    <View style={[styles.riskBarFill, { width: `${ri.score}%`, backgroundColor: c }]} />
                  </View>
                  <Text style={styles.riskDesc} numberOfLines={2}>{ri.description}</Text>
                </Card>
              );
            })}
          </ScrollView>
        </View>

        {/* Diagnostic Result Integration */}
        {diagnosticResult && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>자가진단 결과</Text>
            <Text style={styles.sectionSubtitle}>
              {diagnosticResult.completedAt} 진단 기준
            </Text>
            <Card style={{ gap: 12 }}>
              <RiskBarChart risks={diagnosticResult.risks} />
            </Card>
          </View>
        )}

        {/* Personalized Recommendations — filtered by work environments */}
        {matchedEnvs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>나의 작업환경 맞춤 권고</Text>
            <Text style={styles.sectionSubtitle}>
              선택한 작업환경 기반 예방 권고사항입니다.
            </Text>
            {matchedEnvs.map(env => (
              <Card key={env.environmentId} style={styles.personalRecCard}>
                <Text style={styles.personalRecEnv}>{env.environmentLabel}</Text>
                {env.risks.map((risk, i) => (
                  <View key={i} style={styles.personalRecItem}>
                    <Ionicons name="warning-outline" size={16} color={colors.warning} />
                    <View style={styles.personalRecContent}>
                      <Text style={styles.personalRecRisk}>{risk}</Text>
                      <Text style={styles.personalRecAction}>
                        권장 진료과: {env.referralSpecialties.join(', ')}
                      </Text>
                    </View>
                  </View>
                ))}
              </Card>
            ))}
          </View>
        )}

        {/* 7-Day Chart (manual bar chart) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7일 건강 점수 추이</Text>
          <Card>
            <View style={styles.chartContainer}>
              {report.weeklyChartData.map(d => {
                const barH = Math.round((d.score / 100) * CHART_MAX_HEIGHT);
                const c = d.score >= 80 ? colors.success : d.score >= 60 ? colors.warning : colors.danger;
                return (
                  <View key={d.day} style={styles.barColumn}>
                    <Text style={styles.barValue}>{d.score}</Text>
                    <View style={[styles.barFill, { height: barH, backgroundColor: c }]} />
                    <Text style={styles.barLabel}>{d.day}</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        </View>

        {/* General Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>건강 개선 권고사항</Text>
          <View style={styles.recList}>
            {report.recommendations.map(rec => {
              const c = riskColor(rec.priority === 'high' ? 'high' : rec.priority === 'medium' ? 'medium' : 'low');
              return (
                <Card key={rec.id} style={styles.recCard}>
                  <View style={styles.recHeader}>
                    <Ionicons name={priorityIcon(rec.priority) as any} size={20} color={c} />
                    <Text style={styles.recTitle}>{rec.title}</Text>
                  </View>
                  <Text style={styles.recDetail}>{rec.detail}</Text>
                </Card>
              );
            })}
          </View>
        </View>

        {/* Non-member note */}
        {!isMember && (
          <View style={styles.nonMemberNote}>
            <Ionicons name="cloud-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.nonMemberText}>
              회원 가입 시 리포트가 클라우드에 저장되어 기기 교체 후에도 이력을 확인할 수 있습니다.
            </Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  pageTitle: { ...typography.h2, color: colors.textPrimary },
  pageSubtitle: { ...typography.small, color: colors.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 12 },
  sectionSubtitle: { ...typography.small, color: colors.textSecondary, marginBottom: 12, marginTop: -4 },
  scoreCard: { alignItems: 'center', gap: 12 },
  scoreLabel: { ...typography.body, color: colors.textSecondary },
  bigScore: { ...typography.h1, fontWeight: '700', fontSize: 48 },
  scoreBg: { width: '100%', height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  scoreFill: { height: '100%', borderRadius: 4 },
  riskRow: { gap: 12 },
  riskCard: { width: 170, gap: 8 },
  riskBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  riskBadgeText: { ...typography.caption, fontWeight: '700' },
  riskCategory: { ...typography.bodyMedium, color: colors.textPrimary },
  riskScore: { ...typography.h3, fontWeight: '700' },
  riskBar: { height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  riskBarFill: { height: '100%', borderRadius: 3 },
  riskDesc: { ...typography.small, color: colors.textSecondary, lineHeight: 20 },

  // Personalized recommendations
  personalRecCard: { marginBottom: 12, gap: 10 },
  personalRecEnv: { ...typography.bodyMedium, color: colors.primary, fontWeight: '600' },
  personalRecItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  personalRecContent: { flex: 1, gap: 4 },
  personalRecRisk: { ...typography.body, color: colors.textPrimary, lineHeight: 24 },
  personalRecAction: { ...typography.small, color: colors.accent, lineHeight: 20 },

  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: CHART_MAX_HEIGHT + 50,
    paddingTop: 8,
  },
  barColumn: { alignItems: 'center', gap: 4, flex: 1 },
  barValue: { ...typography.caption, color: colors.textSecondary, fontSize: 10 },
  barFill: { width: 20, borderRadius: 4, minHeight: 4 },
  barLabel: { ...typography.caption, color: colors.textSecondary },
  recList: { gap: 12 },
  recCard: { gap: 10 },
  recHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  recTitle: { ...typography.bodyMedium, color: colors.textPrimary, flex: 1 },
  recDetail: { ...typography.small, color: colors.textSecondary, lineHeight: 22 },
  nonMemberNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.border,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  nonMemberText: { ...typography.small, color: colors.textSecondary, flex: 1, lineHeight: 20 },
});
