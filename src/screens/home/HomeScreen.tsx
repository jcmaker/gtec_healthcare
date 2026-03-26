/**
 * HomeScreen — Personalized dashboard based on user's work profile
 *
 * TODO (API Integration):
 *   - GET /api/health/score          → replace dummyHealthReport.overallScore
 *   - GET /api/tips/today            → replace dummyHealthTips
 *   - GET /api/surveys/status        → replace dummySurveyCategories status
 *   - GET /api/user/profile          → replace context user data
 *   - GET /api/recommendations       → replace healthRiskData-based personalization
 *   - KOSHA API: real occupational health risk data
 *   - NHIS API: recommended checkups by age + occupation
 */
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { useUser } from '../../context/UserContext';
import { useDiagnostic } from '../../context/DiagnosticContext';
import { dummyHealthReport, dummyHealthTips, dummySurveyCategories } from '../../data/dummy';
import { getHealthRisksForEnvironments, healthRiskMappings } from '../../data/healthRiskData';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { MainTabScreenProps } from '../../types';

const scoreColor = (score: number) => {
  if (score >= 80) return colors.success;
  if (score >= 60) return colors.warning;
  return colors.danger;
};

const quickActions = [
  { label: '건강설문', icon: 'clipboard-outline', tab: 'SurveyTab' },
  { label: '건강리포트', icon: 'bar-chart-outline', tab: 'Report' },
  { label: '자가진단', icon: 'fitness-outline', tab: 'SurveyTab', screen: 'DiagnosticIntro' },
  { label: '병원·검진', icon: 'medkit-outline', tab: 'Hospital' },
] as const;

// Emoji map for work environment display on dashboard
const ENV_EMOJI: Record<string, string> = {
  metal: '🔧', plating: '⚗️', chemical: '🧪', assembly: '⚙️',
  electrical: '🔌', welding: '🔥', painting: '🎨', logistics: '📦',
};

export function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const { user, isMember, workProfile } = useUser();
  const { lastResult } = useDiagnostic();

  // TODO: Replace with API call → GET /api/health/score
  const report = dummyHealthReport;
  // TODO: Replace with API call → GET /api/surveys/status
  const pendingSurveys = dummySurveyCategories.filter(s => s.status !== 'completed');
  // TODO: Replace with API call → GET /api/tips/today
  const tips = dummyHealthTips;

  const greetingName = isMember && user ? `${user.name}님` : '방문자님';

  // Personalized health risks from work profile
  // TODO: Replace with real KOSHA API data → GET /api/health-risks/personalized
  const userEnvIds = workProfile?.workEnvironments ?? [];
  const { risks: topRisks, specialties } = getHealthRisksForEnvironments(userEnvIds);
  const matchedEnvs = healthRiskMappings.filter(m => userEnvIds.includes(m.environmentId));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Greeting Banner */}
        <View style={styles.banner}>
          <View>
            <Text style={styles.greeting}>안녕하세요, {greetingName} 👋</Text>
            <Text style={styles.bannerSub}>오늘도 건강한 하루 되세요.</Text>
          </View>
          <Ionicons name="notifications-outline" size={24} color={colors.textSecondary} />
        </View>

        {/* Health Status Card */}
        <View style={styles.section}>
          <Card style={styles.healthCard}>
            <Text style={styles.cardLabel}>나의 건강 점수</Text>
            <View style={styles.scoreRow}>
              <Text style={[styles.scoreText, { color: scoreColor(report.overallScore) }]}>
                {report.overallScore}점
              </Text>
              <View style={[styles.riskBadge, { backgroundColor: scoreColor(report.overallScore) + '20' }]}>
                <Text style={[styles.riskBadgeText, { color: scoreColor(report.overallScore) }]}>
                  {report.overallScore >= 80 ? '양호' : report.overallScore >= 60 ? '주의' : '위험'}
                </Text>
              </View>
            </View>
            <Text style={styles.cardMeta}>AI 분석 기준 · {report.generatedAt} 업데이트</Text>
          </Card>
        </View>

        {/* Diagnostic Result Summary */}
        {lastResult && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>자가진단 결과</Text>
            <Card
              style={styles.diagnosticSummary}
              onPress={() => (navigation as any).navigate('SurveyTab', { screen: 'DiagnosticIntro' })}
            >
              <View style={styles.scoreRow}>
                <View>
                  <Text style={styles.cardLabel}>종합 위험도</Text>
                  <Text style={[styles.scoreText, { color: scoreColor(100 - lastResult.overallRiskScore) }]}>
                    {lastResult.overallRiskScore}점
                  </Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: (lastResult.overallRiskScore >= 70 ? colors.danger : lastResult.overallRiskScore >= 40 ? colors.warning : colors.success) + '20' }]}>
                  <Text style={[styles.riskBadgeText, { color: lastResult.overallRiskScore >= 70 ? colors.danger : lastResult.overallRiskScore >= 40 ? colors.warning : colors.success }]}>
                    {lastResult.overallRiskScore >= 70 ? '위험' : lastResult.overallRiskScore >= 40 ? '주의' : '양호'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardMeta}>분석일: {lastResult.completedAt}</Text>
            </Card>
          </View>
        )}

        {/* Personalized Risk Alerts — based on workProfile */}
        {matchedEnvs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>나의 작업환경 건강 위험</Text>
            {matchedEnvs.slice(0, 3).map(env => (
              <Card key={env.environmentId} style={styles.riskAlertCard}>
                <View style={styles.riskAlertHeader}>
                  <Text style={styles.riskAlertEmoji}>{ENV_EMOJI[env.environmentId] ?? '⚠️'}</Text>
                  <Text style={styles.riskAlertTitle}>{env.environmentLabel} 근무자 주의사항</Text>
                </View>
                {env.risks.slice(0, 2).map((risk, i) => (
                  <View key={i} style={styles.riskAlertItem}>
                    <Ionicons name="warning-outline" size={14} color={colors.warning} />
                    <Text style={styles.riskAlertText}>{risk}</Text>
                  </View>
                ))}
                <View style={styles.riskAlertSpecialties}>
                  <Text style={styles.riskAlertSpecLabel}>권장 진료과:</Text>
                  <Text style={styles.riskAlertSpecValue}>{env.referralSpecialties.join(', ')}</Text>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Recommended Checkups based on profile */}
        {/* TODO: Replace with NHIS API → GET /api/checkups/recommended?age={ageGroup}&envs={workEnvironments} */}
        {workProfile && (
          <TouchableOpacity
            style={styles.checkupBanner}
            onPress={() => navigation.navigate('Hospital')}
          >
            <Ionicons name="medkit" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.checkupBannerTitle}>
                {workProfile.ageGroup === '50s+' ? '종합 프리미엄 검진' : '근로자 특화 검진'} 추천
              </Text>
              <Text style={styles.checkupBannerSub}>
                {workProfile.ageGroup} 연령대 · {userEnvIds.length}개 작업환경 기반
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Incomplete Survey Alert */}
        {pendingSurveys.length > 0 && (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => navigation.navigate('SurveyTab')}
          >
            <Ionicons name="alert-circle-outline" size={20} color={colors.warning} />
            <Text style={styles.alertText}>
              미완료 설문 {pendingSurveys.length}개가 있습니다. 지금 완료하면 리포트 정확도가 높아집니다.
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Quick Actions 2×2 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>빠른 메뉴</Text>
          <View style={styles.grid}>
            {quickActions.map(action => (
              <TouchableOpacity
                key={action.label}
                style={styles.gridItem}
                onPress={() => {
                  if ('screen' in action && action.screen) {
                    (navigation as any).navigate(action.tab, { screen: action.screen });
                  } else {
                    navigation.navigate(action.tab);
                  }
                }}
              >
                <View style={styles.gridIcon}>
                  <Ionicons name={action.icon} size={28} color={colors.primary} />
                </View>
                <Text style={styles.gridLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Health Tips Horizontal Scroll */}
        <View style={[styles.section, { paddingHorizontal: 0 }]}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: 20 }]}>오늘의 건강 팁</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tipsRow}>
            {tips.map(tip => (
              <Card key={tip.id} style={styles.tipCard}>
                <View style={styles.tipCategory}>
                  <Text style={styles.tipCategoryText}>{tip.category}</Text>
                </View>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipBody} numberOfLines={3}>{tip.body}</Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  greeting: { ...typography.h3, color: colors.textPrimary },
  bannerSub: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 12 },
  diagnosticSummary: { gap: 8 },
  healthCard: { gap: 8 },
  cardLabel: { ...typography.small, color: colors.textSecondary },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scoreText: { ...typography.h1, fontWeight: '700' },
  riskBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  riskBadgeText: { ...typography.smallMedium, fontWeight: '700' },
  cardMeta: { ...typography.caption, color: colors.textLight },

  // Personalized risk alerts
  riskAlertCard: { marginBottom: 10, gap: 10 },
  riskAlertHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  riskAlertEmoji: { fontSize: 22 },
  riskAlertTitle: { ...typography.bodyMedium, color: colors.textPrimary, flex: 1 },
  riskAlertItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingLeft: 4 },
  riskAlertText: { ...typography.small, color: colors.textSecondary, flex: 1, lineHeight: 20 },
  riskAlertSpecialties: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  riskAlertSpecLabel: { ...typography.caption, color: colors.textLight },
  riskAlertSpecValue: { ...typography.caption, color: colors.primary, fontWeight: '600' },

  // Checkup banner
  checkupBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  checkupBannerTitle: { ...typography.smallMedium, color: colors.primary },
  checkupBannerSub: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },

  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  alertText: { ...typography.small, color: colors.textPrimary, flex: 1, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridItem: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  gridIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: { ...typography.bodyMedium, color: colors.textPrimary },
  tipsRow: { paddingHorizontal: 20, gap: 12 },
  tipCard: { width: 220, gap: 8 },
  tipCategory: {
    backgroundColor: '#E3F2FD',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tipCategoryText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  tipTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  tipBody: { ...typography.small, color: colors.textSecondary, lineHeight: 20 },
});
