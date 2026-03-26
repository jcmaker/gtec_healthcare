/**
 * HospitalScreen — Partner hospitals with profile-based department recommendations
 *
 * TODO (API Integration):
 *   - GET /api/hospitals                → replace dummyHospitals
 *   - GET /api/checkup-packages         → replace dummyCheckupPackages
 *   - POST /api/appointments            → 진료 예약 연계 (Siwhwa & Central Hospital booking APIs)
 *   - GET /api/recommendations/referral → replace healthRiskData specialties
 *   - NHIS API: checkup recommendations by age + occupation
 */
import React, { useState } from 'react';
import {
  Alert,
  Linking,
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
import { dummyCheckupPackages, dummyHospitals } from '../../data/dummy';
import { getHealthRisksForEnvironments } from '../../data/healthRiskData';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import type { Hospital } from '../../types';

function HospitalCard({ hospital, recommendedSpecialties }: { hospital: Hospital; recommendedSpecialties: string[] }) {
  const [expanded, setExpanded] = useState(false);

  const handleCall = () => {
    // TODO: Replace with API call → POST /api/analytics/hospital-call
    Linking.openURL(`tel:${hospital.phone}`);
  };

  const handleBooking = () => {
    // TODO: Replace with hospital booking API → POST /api/appointments
    Alert.alert('진료 예약', `${hospital.name}에 예약 연결합니다.`, [
      { text: '취소', style: 'cancel' },
      {
        text: '전화 예약',
        onPress: () => Linking.openURL(`tel:${hospital.phone}`),
      },
    ]);
  };

  return (
    <Card style={styles.hospitalCard}>
      <View style={styles.hospitalHeader}>
        <View style={styles.hospitalIconWrap}>
          <Ionicons name="business" size={24} color={colors.primary} />
        </View>
        <View style={styles.hospitalInfo}>
          <View style={styles.hospitalNameRow}>
            <Text style={styles.hospitalName}>{hospital.name}</Text>
            {hospital.isPartner && (
              <View style={styles.partnerBadge}>
                <Text style={styles.partnerBadgeText}>협력병원</Text>
              </View>
            )}
          </View>
          <Text style={styles.hospitalAddress}>{hospital.address}</Text>
        </View>
      </View>

      {/* Specialties — highlight those matching user's profile */}
      <View style={styles.chips}>
        {hospital.specialties.map(s => {
          const isRecommended = recommendedSpecialties.includes(s);
          return (
            <View key={s} style={[styles.chip, isRecommended && styles.chipHighlight]}>
              {isRecommended && <Ionicons name="star" size={10} color={colors.primary} />}
              <Text style={[styles.chipText, isRecommended && styles.chipTextHighlight]}>{s}</Text>
            </View>
          );
        })}
      </View>

      {/* Recommended Departments Banner */}
      {recommendedSpecialties.some(s => hospital.specialties.includes(s)) && (
        <View style={styles.recommendedDeptBanner}>
          <Ionicons name="person-outline" size={14} color={colors.primary} />
          <Text style={styles.recommendedDeptText}>
            나의 작업환경 기반 추천 진료과: {hospital.specialties.filter(s => recommendedSpecialties.includes(s)).join(', ')}
          </Text>
        </View>
      )}

      {/* Partner Benefits */}
      {hospital.isPartner && (
        <View style={styles.benefitBox}>
          <Ionicons name="gift-outline" size={16} color={colors.success} />
          <Text style={styles.benefitText}>{hospital.partnerBenefits}</Text>
        </View>
      )}

      {/* Collapsible Hours */}
      <TouchableOpacity style={styles.expandRow} onPress={() => setExpanded(!expanded)}>
        <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.expandText}>진료 시간</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSecondary} />
      </TouchableOpacity>
      {expanded && <Text style={styles.hoursText}>{hospital.hours}</Text>}

      {/* Action Row */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
          <Ionicons name="call-outline" size={18} color={colors.primary} />
          <Text style={styles.callButtonText}>{hospital.phone}</Text>
        </TouchableOpacity>
        <Button label="진료 예약" onPress={handleBooking} size="small" style={styles.bookButton} />
      </View>
    </Card>
  );
}

export function HospitalScreen() {
  const { workProfile } = useUser();

  // TODO: Replace with API call → GET /api/hospitals
  const hospitals = dummyHospitals;
  // TODO: Replace with API call → GET /api/checkup-packages
  const packages = dummyCheckupPackages;

  // Determine recommended specialties from user's work profile
  // TODO: Replace with server-side recommendation → GET /api/recommendations/referral
  const userEnvIds = workProfile?.workEnvironments ?? [];
  const { specialties: recommendedSpecialties } = getHealthRisksForEnvironments(userEnvIds);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topHeader}>
          <Text style={styles.pageTitle}>병원·검진</Text>
        </View>

        {/* Profile-Based Referral Summary */}
        {recommendedSpecialties.length > 0 && (
          <View style={styles.referralSummary}>
            <Ionicons name="fitness-outline" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.referralSummaryTitle}>나의 작업환경 기반 추천 진료과</Text>
              <Text style={styles.referralSummaryList}>{recommendedSpecialties.join(' · ')}</Text>
            </View>
          </View>
        )}

        {/* Checkup Packages Horizontal Scroll */}
        <View style={[styles.section, { paddingHorizontal: 0 }]}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: 20 }]}>추천 건강검진 패키지</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.packagesRow}>
            {packages.map(pkg => (
              <Card key={pkg.id} style={pkg.recommended ? [styles.packageCard, styles.packageCardHighlight] : styles.packageCard}>
                {pkg.recommended && (
                  <View style={styles.recommendedBadge}>
                    <Text style={styles.recommendedBadgeText}>추천</Text>
                  </View>
                )}
                <Text style={styles.packageName}>{pkg.name}</Text>
                <Text style={styles.packageDesc}>{pkg.description}</Text>
                {pkg.items.map(item => (
                  <View key={item} style={styles.packageItem}>
                    <Ionicons name="checkmark-circle-outline" size={14} color={colors.success} />
                    <Text style={styles.packageItemText}>{item}</Text>
                  </View>
                ))}
                <Text style={[styles.packagePrice, pkg.recommended && styles.packagePriceHighlight]}>{pkg.price}</Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        {/* Hospitals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>협력 의료기관</Text>
          {hospitals.map(h => (
            <HospitalCard
              key={h.id}
              hospital={h}
              recommendedSpecialties={recommendedSpecialties}
            />
          ))}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topHeader: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  pageTitle: { ...typography.h2, color: colors.textPrimary },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 12 },

  // Referral summary banner
  referralSummary: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  referralSummaryTitle: { ...typography.smallMedium, color: colors.primary },
  referralSummaryList: { ...typography.small, color: colors.textPrimary, marginTop: 4, lineHeight: 20 },

  packagesRow: { paddingHorizontal: 20, gap: 12 },
  packageCard: { width: 220, gap: 8 },
  packageCardHighlight: { borderWidth: 2, borderColor: colors.primary },
  recommendedBadge: {
    backgroundColor: colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  recommendedBadgeText: { ...typography.caption, color: colors.surface, fontWeight: '700' },
  packageName: { ...typography.bodyMedium, color: colors.textPrimary },
  packageDesc: { ...typography.small, color: colors.textSecondary, lineHeight: 20 },
  packageItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  packageItemText: { ...typography.small, color: colors.textPrimary, flex: 1 },
  packagePrice: { ...typography.bodyMedium, color: colors.textPrimary, marginTop: 4 },
  packagePriceHighlight: { color: colors.primary, fontWeight: '700' },
  hospitalCard: { marginBottom: 12, gap: 12 },
  hospitalHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  hospitalIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hospitalInfo: { flex: 1, gap: 4 },
  hospitalNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  hospitalName: { ...typography.bodyMedium, color: colors.textPrimary },
  partnerBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  partnerBadgeText: { ...typography.caption, color: colors.success, fontWeight: '700' },
  hospitalAddress: { ...typography.small, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipHighlight: {
    backgroundColor: '#E3F2FD',
    borderColor: colors.primary,
  },
  chipText: { ...typography.caption, color: colors.textSecondary },
  chipTextHighlight: { color: colors.primary, fontWeight: '600' },
  recommendedDeptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 8,
    gap: 8,
  },
  recommendedDeptText: { ...typography.caption, color: colors.primary, flex: 1, lineHeight: 18 },
  benefitBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  benefitText: { ...typography.small, color: colors.textPrimary, flex: 1, lineHeight: 20 },
  expandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  expandText: { ...typography.small, color: colors.textSecondary, flex: 1 },
  hoursText: { ...typography.small, color: colors.textPrimary, lineHeight: 22, paddingLeft: 22 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 10,
  },
  callButtonText: { ...typography.smallMedium, color: colors.primary },
  bookButton: { minWidth: 90 },
});
