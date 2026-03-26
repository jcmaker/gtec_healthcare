/**
 * ProfileScreen — Shows user info, work profile, and storage status
 *
 * TODO (API Integration):
 *   - GET /api/user/profile  → replace context user data
 *   - GET /api/user/stats    → replace hard-coded stats
 *   - PUT /api/user/profile  → settings update
 *   - Firebase/REST API: cloud sync status for members
 *   - Expo Notifications: notification settings
 */
import React from 'react';
import {
  Alert,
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
import { Button } from '../../components/common/Button';
import { useUser } from '../../context/UserContext';
import { healthRiskMappings } from '../../data/healthRiskData';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

// Age group display labels
const AGE_LABELS: Record<string, string> = {
  '20s': '20대', '30s': '30대', '40s': '40대', '50s+': '50대 이상',
};

// Env emoji map
const ENV_EMOJI: Record<string, string> = {
  metal: '🔧', plating: '⚗️', chemical: '🧪', assembly: '⚙️',
  electrical: '🔌', welding: '🔥', painting: '🎨', logistics: '📦',
};

// Dummy stats — TODO: GET /api/user/stats
const STATS = [
  { label: '완료 설문', value: '1' },
  { label: '건강 점수', value: '68점' },
  { label: '연속 사용', value: '3일' },
];

const SETTINGS = [
  { icon: 'notifications-outline', label: '알림 설정', key: 'notifications' },
  { icon: 'lock-closed-outline', label: '개인정보 보호', key: 'privacy' },
  { icon: 'help-circle-outline', label: '도움말', key: 'help' },
  { icon: 'information-circle-outline', label: '앱 정보', key: 'about' },
];

function WorkProfileCard({ onEdit }: { onEdit: () => void }) {
  const { workProfile, isMember } = useUser();
  if (!workProfile) return null;

  const envLabels = workProfile.workEnvironments.map(id => {
    const mapping = healthRiskMappings.find(m => m.environmentId === id);
    return { id, label: mapping?.environmentLabel ?? id, emoji: ENV_EMOJI[id] ?? '⚙️' };
  });

  return (
    <Card style={styles.workProfileCard}>
      <View style={styles.workProfileHeader}>
        <Text style={styles.workProfileTitle}>근무 프로필</Text>
        <View style={[styles.storageBadge, isMember ? styles.storageBadgeCloud : styles.storageBadgeLocal]}>
          <Ionicons
            name={isMember ? 'cloud-done-outline' : 'phone-portrait-outline'}
            size={12}
            color={isMember ? colors.primary : colors.textSecondary}
          />
          <Text style={[styles.storageBadgeText, isMember ? styles.storageBadgeTextCloud : styles.storageBadgeTextLocal]}>
            {/* TODO: Replace with real cloud sync status check */}
            {isMember ? 'Cloud Saved' : '기기에만 저장'}
          </Text>
        </View>
      </View>

      {/* Age Group */}
      <View style={styles.workProfileRow}>
        <Text style={styles.workProfileLabel}>연령대</Text>
        <Text style={styles.workProfileValue}>{AGE_LABELS[workProfile.ageGroup] ?? workProfile.ageGroup}</Text>
      </View>

      {/* Work Environments */}
      <View style={styles.workProfileRow}>
        <Text style={styles.workProfileLabel}>작업 환경</Text>
        <View style={styles.envChips}>
          {envLabels.map(env => (
            <View key={env.id} style={styles.envChip}>
              <Text style={styles.envChipEmoji}>{env.emoji}</Text>
              <Text style={styles.envChipText}>{env.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <Button
        label="프로필 수정"
        onPress={onEdit}
        variant="outline"
        size="small"
        style={styles.editButton}
      />
    </Card>
  );
}

function MemberProfile({ onLogout, onEditProfile, onNavigateChat }: { onLogout: () => void; onEditProfile: () => void; onNavigateChat: () => void }) {
  const { user } = useUser();
  if (!user) return null;

  const initials = user.name.slice(0, 1);

  return (
    <>
      {/* Avatar + Info */}
      <Card style={styles.profileCard}>
        <View style={styles.avatarRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.name}</Text>
            <Text style={styles.profileSub}>{user.company} · {user.department}</Text>
            <Text style={styles.profileSub}>{user.email}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {STATS.map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Work Profile */}
      <WorkProfileCard onEdit={onEditProfile} />

      {/* Consultation History */}
      <Card
        style={styles.consultCard}
        onPress={onNavigateChat}
      >
        <View style={styles.consultRow}>
          <View style={styles.consultIcon}>
            <Ionicons name="chatbubbles-outline" size={20} color={colors.primary} />
          </View>
          <Text style={styles.consultLabel}>내 상담 내역</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
        </View>
      </Card>

      {/* Settings */}
      <Card style={styles.settingsCard}>
        {SETTINGS.map((item, idx) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.settingRow, idx > 0 && styles.settingBorder]}
            onPress={() => Alert.alert(item.label, '준비 중입니다.')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name={item.icon as any} size={20} color={colors.textSecondary} />
            </View>
            <Text style={styles.settingLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
          </TouchableOpacity>
        ))}
      </Card>

      {/* Logout */}
      <Button
        label="로그아웃"
        onPress={onLogout}
        variant="danger"
        size="large"
        style={styles.logoutButton}
      />
    </>
  );
}

function NonMemberProfile({ onNavigate, onEditProfile }: { onNavigate: (screen: 'Auth') => void; onEditProfile: () => void }) {
  const FEATURES = [
    { icon: 'cloud-done-outline',   label: '건강 데이터 클라우드 저장' },
    { icon: 'trending-up-outline',  label: '장기 건강 추이 분석' },
    { icon: 'calendar-outline',     label: '병원 예약 이력 관리' },
    { icon: 'shield-checkmark-outline', label: '개인 맞춤 건강 알림' },
  ];

  return (
    <>
      {/* Work Profile — non-members also see their selections */}
      <WorkProfileCard onEdit={onEditProfile} />

      <Card style={styles.nonMemberCard}>
        <View style={styles.nonMemberIcon}>
          <Ionicons name="person-circle-outline" size={72} color={colors.textLight} />
        </View>
        <Text style={styles.nonMemberTitle}>비회원으로 이용 중입니다</Text>
        <Text style={styles.nonMemberSub}>회원가입 시 아래 기능을 이용할 수 있습니다.</Text>
        <View style={styles.featureList}>
          {FEATURES.map(f => (
            <View key={f.label} style={styles.featureItem}>
              <Ionicons name={f.icon as any} size={18} color={colors.primary} />
              <Text style={styles.featureItemText}>{f.label}</Text>
            </View>
          ))}
        </View>
        <Button
          label="회원가입"
          onPress={() => onNavigate('Auth')}
          size="large"
          style={{ marginTop: 16 }}
        />
        <Button
          label="로그인"
          onPress={() => onNavigate('Auth')}
          variant="outline"
          size="large"
          style={{ marginTop: 10 }}
        />
      </Card>
    </>
  );
}

export function ProfileScreen({ navigation }: { navigation: any }) {
  const { isMember, logout } = useUser();

  const handleLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleNavigate = (screen: 'Auth') => {
    navigation.navigate(screen);
  };

  const handleEditProfile = () => {
    // Navigate to WorkProfileEdit (inside MainStack)
    navigation.navigate('WorkProfileEdit', { editing: true });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        <Text style={styles.pageTitle}>내 정보</Text>
        {isMember
          ? <MemberProfile onLogout={handleLogout} onEditProfile={handleEditProfile} onNavigateChat={() => navigation.navigate('ChatList')} />
          : <NonMemberProfile onNavigate={handleNavigate} onEditProfile={handleEditProfile} />
        }
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingBottom: 24 },
  pageTitle: { ...typography.h2, color: colors.textPrimary, paddingTop: 20, marginBottom: 16 },

  // Work Profile Card
  workProfileCard: { marginTop: 16, gap: 14 },
  workProfileHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  workProfileTitle: { ...typography.bodyMedium, color: colors.textPrimary, fontWeight: '600' },
  storageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  storageBadgeCloud: { backgroundColor: '#E3F2FD' },
  storageBadgeLocal: { backgroundColor: colors.background },
  storageBadgeText: { ...typography.caption, fontWeight: '600' },
  storageBadgeTextCloud: { color: colors.primary },
  storageBadgeTextLocal: { color: colors.textSecondary },
  workProfileRow: { gap: 6 },
  workProfileLabel: { ...typography.small, color: colors.textSecondary },
  workProfileValue: { ...typography.bodyMedium, color: colors.textPrimary },
  envChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  envChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  envChipEmoji: { fontSize: 14 },
  envChipText: { ...typography.small, color: colors.primary, fontWeight: '500' },
  editButton: { marginTop: 4, alignSelf: 'flex-start' },

  // Member profile
  profileCard: { gap: 20 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.h2, color: colors.surface },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { ...typography.h3, color: colors.textPrimary },
  profileSub: { ...typography.small, color: colors.textSecondary },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { ...typography.h3, color: colors.primary },
  statLabel: { ...typography.caption, color: colors.textSecondary },
  consultCard: { marginTop: 16 },
  consultRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  consultIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  consultLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  settingsCard: { marginTop: 16, padding: 0, overflow: 'hidden' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  settingBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  logoutButton: { marginTop: 20 },

  // Non-member
  nonMemberCard: { alignItems: 'center', gap: 8, paddingVertical: 24, marginTop: 16 },
  nonMemberIcon: { marginBottom: 8 },
  nonMemberTitle: { ...typography.h3, color: colors.textPrimary, textAlign: 'center' },
  nonMemberSub: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  featureList: { width: '100%', gap: 10, marginTop: 8 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureItemText: { ...typography.body, color: colors.textPrimary, flex: 1 },
});
