/**
 * Risk Calculator — Pure function that computes disease risk scores.
 *
 * Formula per category (Likert scale version):
 *   categoryRawScore = sum of selected Likert values (0~5) for that category's 3 questions
 *   symptomScore     = (categoryRawScore / 15) × 50          // normalized to 0~50
 *   environmentScore = max(envBase) × ageMul × genderMul × serviceMul
 *   finalScore       = clamp( environmentScore × 0.5 + symptomScore, 0, 100 )
 *
 * Environment contributes ~45% (0~44), symptoms ~55% (0~50).
 */
import type { DiagnosticCategory, DiagnosticAnswer, DiseaseRisk, UserDemographics } from '../../types/diagnostic';
import type { DiagnosticStep } from '../../types/diagnostic';
import {
  AGE_MULTIPLIERS,
  GENDER_MULTIPLIERS,
  SERVICE_MULTIPLIERS,
  ENVIRONMENT_BASE_SCORES,
} from '../../data/riskModifiers';

const MAX_SCORE_PER_CATEGORY = 15; // 3 questions × max 5 points each

const CATEGORY_LABELS: Record<DiagnosticCategory, string> = {
  musculoskeletal: '근골격계 질환',
  respiratory: '호흡기 질환',
  cardiovascular: '심혈관 질환',
  mental: '정신건강 위험',
  dermatological: '피부 질환',
};

const CATEGORY_DESCRIPTIONS: Record<DiagnosticCategory, Record<string, string>> = {
  musculoskeletal: {
    low: '근골격계 위험이 낮습니다. 예방 스트레칭을 유지하세요.',
    medium: '근골격계 불편 증상이 관찰됩니다. 정형외과 상담을 권장합니다.',
    high: '근골격계 위험이 높습니다. 즉시 전문의 진료가 필요합니다.',
  },
  respiratory: {
    low: '호흡기 상태가 양호합니다. 마스크 착용을 유지하세요.',
    medium: '호흡기 증상이 있습니다. 폐기능 검사를 권장합니다.',
    high: '호흡기 위험이 높습니다. 호흡기내과 진료를 받으세요.',
  },
  cardiovascular: {
    low: '심혈관 위험이 낮습니다. 규칙적인 운동을 유지하세요.',
    medium: '심혈관 위험 인자가 있습니다. 혈압·혈당 관리를 권장합니다.',
    high: '심혈관 위험이 높습니다. 심장 정밀 검사를 받으세요.',
  },
  mental: {
    low: '정신건강 상태가 양호합니다.',
    medium: '스트레스 수준이 다소 높습니다. 상담을 고려하세요.',
    high: '정신건강 위험이 높습니다. 전문 상담이 필요합니다.',
  },
  dermatological: {
    low: '피부 상태가 양호합니다. 보호구 착용을 유지하세요.',
    medium: '피부 자극 증상이 있습니다. 피부과 상담을 권장합니다.',
    high: '피부 질환 위험이 높습니다. 피부과 진료를 받으세요.',
  },
};

const CATEGORY_RECOMMENDATIONS: Record<DiagnosticCategory, string[]> = {
  musculoskeletal: [
    '작업 중 매 시간 5분 스트레칭',
    '올바른 자세 유지 및 인체공학적 작업환경 점검',
    '정형외과 또는 재활의학과 정기 검진',
  ],
  respiratory: [
    '방진·방독 마스크 올바르게 착용',
    '작업장 환기 시스템 점검',
    '호흡기내과 폐기능 검사',
  ],
  cardiovascular: [
    '주 3회 이상 30분 유산소 운동',
    '금연 및 음주 절제',
    '정기적 혈압·혈당·콜레스테롤 검사',
  ],
  mental: [
    '직무 스트레스 상담 프로그램 참여',
    '퇴근 후 10분 이상 가벼운 산책',
    '수면 위생 개선 (취침 1시간 전 스마트폰 차단)',
  ],
  dermatological: [
    '화학물질 취급 시 보호장갑·보호복 착용',
    '작업 후 세정제로 꼼꼼히 세척',
    '피부과 정기 검진',
  ],
};

function getLevel(score: number): 'low' | 'medium' | 'high' {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function calculateRisks(
  demographics: UserDemographics,
  answers: DiagnosticAnswer[],
  categoryMap: Record<string, DiagnosticCategory>,
  steps?: DiagnosticStep[],
): DiseaseRisk[] {
  const ageMul = AGE_MULTIPLIERS[demographics.ageGroup] ?? 1.0;
  const serviceMul = SERVICE_MULTIPLIERS[demographics.yearsOfService] ?? 1.0;

  // Build a lookup: questionId → DiagnosticStep (for option score resolution)
  const stepMap = new Map<string, DiagnosticStep>();
  if (steps) {
    for (const s of steps) stepMap.set(s.id, s);
  }

  // Accumulate Likert scores per category using actual option scores
  const symptomRaw: Record<string, number> = {};
  for (const ans of answers) {
    const cat = categoryMap[ans.questionId];
    if (!cat) continue;

    const step = stepMap.get(ans.questionId);
    let val = 0;

    if (step?.options) {
      if (Array.isArray(ans.value)) {
        // checkbox: sum scores of selected options
        for (const v of ans.value) {
          const opt = step.options.find(o => o.value === v);
          val += opt?.score ?? 0;
        }
      } else {
        // radio / scale: score of selected option
        const opt = step.options.find(o => o.value === ans.value);
        val = opt?.score ?? 0;
      }
    }

    symptomRaw[cat] = (symptomRaw[cat] ?? 0) + val;
  }

  const categories: DiagnosticCategory[] = [
    'musculoskeletal', 'respiratory', 'cardiovascular', 'mental', 'dermatological',
  ];

  return categories.map(cat => {
    // Environment base score: highest across all user environments for this category
    const envBase = Math.max(
      ...demographics.workEnvironments.map(
        env => (ENVIRONMENT_BASE_SCORES[env]?.[cat] ?? 0),
      ),
      0,
    );

    const genderMul = GENDER_MULTIPLIERS[demographics.gender]?.[cat] ?? 1.0;

    // environmentScore = envBase × ageMul × genderMul × serviceMul
    const environmentScore = envBase * ageMul * genderMul * serviceMul;

    // symptomScore = (categoryRawScore / 15) × 50, normalized to 0~50
    const rawSymptom = symptomRaw[cat] ?? 0;
    const symptomScore = (rawSymptom / MAX_SCORE_PER_CATEGORY) * 50;

    // finalScore = environmentScore × 0.5 + symptomScore, clamped 0~100
    const raw = environmentScore * 0.5 + symptomScore;
    const score = clamp(Math.round(raw), 0, 100);
    const level = getLevel(score);

    return {
      diseaseId: `disease-${cat}`,
      diseaseName: CATEGORY_LABELS[cat],
      category: cat,
      score,
      level,
      description: CATEGORY_DESCRIPTIONS[cat][level],
      recommendations: CATEGORY_RECOMMENDATIONS[cat],
    };
  });
}
