/**
 * SurveyScreen — List of survey categories
 *
 * TODO (API Integration):
 *   - GET /api/surveys/categories → replace dummySurveyCategories
 *   - GET /api/surveys/status     → replace completion status per category
 */
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { dummySurveyCategories } from '../../data/dummy';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { SurveyStackScreenProps, SurveyStatus } from '../../types';

const statusConfig: Record<SurveyStatus, { label: string; color: string; bg: string; icon: string }> = {
  completed:   { label: '완료',     color: colors.success, bg: '#E8F5E9', icon: 'checkmark-circle' },
  in_progress: { label: '진행 중',  color: colors.warning, bg: '#FEF3C7', icon: 'time' },
  not_started: { label: '미완료',   color: colors.textLight, bg: colors.border, icon: 'ellipse-outline' },
};

export function SurveyScreen({ navigation }: SurveyStackScreenProps<'SurveyList'>) {
  // TODO: Replace with API call → GET /api/surveys/categories
  const categories = dummySurveyCategories;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      {/* Diagnostic CTA */}
      <Card
        style={styles.diagnosticCta}
        onPress={() => navigation.navigate('DiagnosticIntro')}
      >
        <View style={styles.diagnosticCtaRow}>
          <View style={styles.diagnosticCtaIcon}>
            <Ionicons name="fitness-outline" size={28} color={colors.primary} />
          </View>
          <View style={styles.diagnosticCtaInfo}>
            <Text style={styles.diagnosticCtaTitle}>건강 자가진단</Text>
            <Text style={styles.diagnosticCtaDesc}>작업환경 기반 직업성 질환 위험도를 분석해 보세요</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
        </View>
      </Card>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.infoText}>
          설문 결과는 건강 리포트에 반영됩니다. 모든 설문을 완료하면 더 정확한 분석이 제공됩니다.
        </Text>
      </View>

      <FlatList
        data={categories}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.listHeader}>건강 설문 목록</Text>}
        renderItem={({ item }) => {
          const cfg = statusConfig[item.status];
          return (
            <Card
              style={styles.card}
              onPress={() =>
                navigation.navigate('SurveyDetail', {
                  surveyId: item.id,
                  surveyTitle: item.title,
                })
              }
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon as any} size={24} color={colors.primary} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDesc}>{item.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
              </View>
              <View style={styles.cardFooter}>
                <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
                  <Ionicons name={cfg.icon as any} size={14} color={cfg.color} />
                  <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
                <Text style={styles.estTime}>약 {item.estimatedMinutes}분 소요</Text>
              </View>
              {item.completedAt && (
                <Text style={styles.completedAt}>완료: {item.completedAt}</Text>
              )}
            </Card>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E3F2FD',
    margin: 16,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  infoText: { ...typography.small, color: colors.textPrimary, flex: 1, lineHeight: 20 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  listHeader: { ...typography.h3, color: colors.textPrimary, marginBottom: 12 },
  card: { marginBottom: 12, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  cardDesc: { ...typography.small, color: colors.textSecondary, marginTop: 2, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  badgeText: { ...typography.caption, fontWeight: '600' },
  estTime: { ...typography.caption, color: colors.textLight },
  completedAt: { ...typography.caption, color: colors.textLight },
  diagnosticCta: {
    margin: 16,
    marginBottom: 0,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: '#E3F2FD',
  },
  diagnosticCtaRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  diagnosticCtaIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diagnosticCtaInfo: { flex: 1 },
  diagnosticCtaTitle: { ...typography.bodyMedium, color: colors.primary, fontWeight: '600' },
  diagnosticCtaDesc: { ...typography.small, color: colors.textSecondary, marginTop: 2, lineHeight: 20 },
});
