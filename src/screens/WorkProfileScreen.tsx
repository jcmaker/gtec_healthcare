/**
 * WorkProfileScreen
 * Collects age group and work environment after onboarding (both member & non-member).
 *
 * TODO (API Integration):
 *   - PUT /api/user/work-profile { ageGroup, workEnvironments }
 *   - On success: persist to server; currently saved to context only
 */
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { useUser } from '../context/UserContext';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
// Used as both RootStack 'WorkProfile' (first-time) and MainStack 'WorkProfileEdit' (editing)
// Accept generic props to support both navigation contexts

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const AGE_GROUPS = [
  { id: '20s', label: '20대' },
  { id: '30s', label: '30대' },
  { id: '40s', label: '40대' },
  { id: '50s+', label: '50대 이상' },
];

const GENDERS = [
  { id: 'male' as const, label: '남성' },
  { id: 'female' as const, label: '여성' },
];

const YEARS_OF_SERVICE = [
  { id: '0-2' as const, label: '0~2년' },
  { id: '3-5' as const, label: '3~5년' },
  { id: '6-10' as const, label: '6~10년' },
  { id: '10+' as const, label: '10년 이상' },
];

const WORK_ENVIRONMENTS = [
  { id: 'metal',      label: '금속 가공',       subtitle: '절삭, 연마, 프레스',           emoji: '🔧' },
  { id: 'plating',    label: '도금·표면처리',    subtitle: '크롬, 니켈, 화학조',           emoji: '⚗️' },
  { id: 'chemical',   label: '화학·수지',        subtitle: '용제, 접착제, 코팅',           emoji: '🧪' },
  { id: 'assembly',   label: '기계·조립',        subtitle: '반복 동작, 중량물',            emoji: '⚙️' },
  { id: 'electrical', label: '전기·전자',        subtitle: '납땜, 배선, 정밀 작업',         emoji: '🔌' },
  { id: 'welding',    label: '용접·절단',        subtitle: '흄, UV 노출, 불꽃',           emoji: '🔥' },
  { id: 'painting',   label: '도장·코팅',        subtitle: '스프레이, 래커, VOC',          emoji: '🎨' },
  { id: 'logistics',  label: '물류·창고',        subtitle: '중량물 운반, 장시간 근무',      emoji: '📦' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function WorkProfileScreen({ navigation, route }: { navigation: any; route: any }) {
  const { setWorkProfile, workProfile } = useUser();
  const isEditing = route.params?.editing === true;

  // Pre-fill from existing workProfile when editing
  const [ageGroup, setAgeGroup] = useState<string | null>(isEditing && workProfile ? workProfile.ageGroup : null);
  const [gender, setGender] = useState<'male' | 'female' | null>(isEditing && workProfile ? workProfile.gender ?? null : null);
  const [yearsOfService, setYearsOfService] = useState<'0-2' | '3-5' | '6-10' | '10+' | null>(isEditing && workProfile ? workProfile.yearsOfService ?? null : null);
  const [selectedEnvs, setSelectedEnvs] = useState<string[]>(isEditing && workProfile ? workProfile.workEnvironments : []);

  const toggleEnv = (id: string) =>
    setSelectedEnvs(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id],
    );

  const canContinue = ageGroup !== null && gender !== null && yearsOfService !== null && selectedEnvs.length > 0;

  const handleContinue = () => {
    if (!canContinue) return;

    // TODO: Replace with API call → PUT /api/user/work-profile
    setWorkProfile({
      ageGroup: ageGroup!,
      workEnvironments: selectedEnvs,
      gender: gender!,
      yearsOfService: yearsOfService!,
    });

    // If editing, go back; otherwise RootNavigator reacts to hasCompletedWorkProfile → shows Main
    if (isEditing) {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={isEditing ? ['bottom'] : undefined}>
      <StatusBar style="dark" />
      {isEditing && <Header title="프로필 수정" onBack={() => navigation.goBack()} />}
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={isEditing ? styles.headerCompact : styles.header}>
          {!isEditing && <Text style={styles.title}>근무 프로필 설정</Text>}
          <Text style={styles.subtitle}>
            더 정확한 건강 분석을 위해 몇 가지 정보를 선택해 주세요.
          </Text>
        </View>

        {/* Age Group */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>연령대</Text>
          <View style={styles.grid}>
            {AGE_GROUPS.map(ag => {
              const selected = ageGroup === ag.id;
              return (
                <TouchableOpacity
                  key={ag.id}
                  style={[styles.card, selected && styles.cardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setAgeGroup(ag.id)}
                >
                  <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                    {ag.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Gender */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>성별</Text>
          <View style={styles.grid}>
            {GENDERS.map(g => {
              const selected = gender === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.card, selected && styles.cardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setGender(g.id)}
                >
                  <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Years of Service */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>근속연수</Text>
          <View style={styles.grid}>
            {YEARS_OF_SERVICE.map(ys => {
              const selected = yearsOfService === ys.id;
              return (
                <TouchableOpacity
                  key={ys.id}
                  style={[styles.card, selected && styles.cardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setYearsOfService(ys.id)}
                >
                  <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                    {ys.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Work Environment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>작업 환경 (복수 선택 가능)</Text>
          <View style={styles.grid}>
            {WORK_ENVIRONMENTS.map(env => {
              const selected = selectedEnvs.includes(env.id);
              return (
                <TouchableOpacity
                  key={env.id}
                  style={[styles.card, styles.envCard, selected && styles.cardSelected]}
                  activeOpacity={0.8}
                  onPress={() => toggleEnv(env.id)}
                >
                  <Text style={styles.envEmoji}>{env.emoji}</Text>
                  <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                    {env.label}
                  </Text>
                  <Text style={[styles.envSubtitle, selected && styles.envSubtitleSelected]}>
                    {env.subtitle}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Continue */}
        <Button
          label={isEditing ? '저장하기' : '계속하기'}
          onPress={handleContinue}
          size="large"
          disabled={!canContinue}
          style={styles.continueButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 28,
    gap: 8,
  },
  headerCompact: {
    paddingTop: 16,
    paddingBottom: 16,
    gap: 8,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary, lineHeight: 26 },
  section: { marginBottom: 28 },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  envCard: {
    paddingVertical: 18,
    gap: 8,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#E3F2FD',
  },
  cardLabel: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  cardLabelSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  envEmoji: {
    fontSize: 28,
  },
  envSubtitle: {
    ...typography.caption,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
  },
  envSubtitleSelected: {
    color: colors.primary,
  },
  continueButton: {
    marginTop: 8,
  },
});
