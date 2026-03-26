/**
 * Health Risk Mapping by Work Environment
 *
 * Maps each work environment category to its associated health risks
 * and recommended hospital referral specialties.
 *
 * TODO: Connect to real health recommendation engine
 * TODO: GET /api/health-risks/{workEnvironmentId} → replace static mapping
 */

export interface HealthRiskMapping {
  environmentId: string;
  environmentLabel: string;
  risks: string[];
  referralSpecialties: string[];
}

// TODO: Connect to real health recommendation engine
export const healthRiskMappings: HealthRiskMapping[] = [
  {
    environmentId: 'metal',
    environmentLabel: '금속 가공',
    risks: [
      '절단·압착 부상 (Laceration/crush injuries)',
      '소음성 난청 (Noise-induced hearing loss)',
      '진동 증후군 (Vibration syndrome)',
    ],
    referralSpecialties: ['정형외과', '이비인후과'],
  },
  {
    environmentId: 'plating',
    environmentLabel: '도금·표면처리',
    risks: [
      '중금속 중독 — Cr, Ni (Heavy metal poisoning)',
      '호흡기 질환 (Respiratory disease)',
      '접촉성 피부염 (Skin dermatitis)',
    ],
    referralSpecialties: ['호흡기내과', '피부과', '직업환경의학과'],
  },
  {
    environmentId: 'chemical',
    environmentLabel: '화학·수지',
    risks: [
      '유기용제 중독 (Organic solvent poisoning)',
      '간독성 (Liver toxicity)',
      '폐질환 (Lung disease)',
    ],
    referralSpecialties: ['내과', '호흡기내과'],
  },
  {
    environmentId: 'assembly',
    environmentLabel: '기계·조립',
    risks: [
      '근골격계 질환 (Musculoskeletal disorders)',
      '요통 (Lower back pain)',
      '반복성 긴장 손상 (Repetitive strain)',
    ],
    referralSpecialties: ['정형외과', '재활의학과'],
  },
  {
    environmentId: 'electrical',
    environmentLabel: '전기·전자',
    risks: [
      '눈 피로·시력 저하 (Eye strain)',
      '납 흄 흡입 — 납땜 (Lead fume inhalation)',
      '전자기장 노출 (EMF exposure)',
    ],
    referralSpecialties: ['안과', '직업환경의학과'],
  },
  {
    environmentId: 'welding',
    environmentLabel: '용접·절단',
    risks: [
      '용접 흄 폐질환 (Welding fume lung disease)',
      'UV 안구 손상 (UV eye damage)',
      '화상 (Burns)',
    ],
    referralSpecialties: ['호흡기내과', '안과'],
  },
  {
    environmentId: 'painting',
    environmentLabel: '도장·코팅',
    risks: [
      '용제 흡입 (Solvent inhalation)',
      '신경독성 (Neurotoxicity)',
      '피부 염증 (Skin inflammation)',
    ],
    referralSpecialties: ['신경과', '피부과'],
  },
  {
    environmentId: 'logistics',
    environmentLabel: '물류·창고',
    risks: [
      '요추 디스크 손상 (Lumbar disc injury)',
      '추락 사고 (Fall accidents)',
      '근골격계 긴장 (Musculoskeletal strain)',
    ],
    referralSpecialties: ['정형외과', '재활의학과'],
  },
];

/**
 * Helper: given a list of selected environment IDs, return combined unique
 * risks and referral specialties.
 *
 * TODO: Replace with server-side recommendation engine → GET /api/recommendations
 */
export function getHealthRisksForEnvironments(envIds: string[]) {
  const matched = healthRiskMappings.filter(m => envIds.includes(m.environmentId));
  const risks = [...new Set(matched.flatMap(m => m.risks))];
  const specialties = [...new Set(matched.flatMap(m => m.referralSpecialties))];
  return { risks, specialties };
}
