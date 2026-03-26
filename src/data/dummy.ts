import type {
  User,
  SurveyCategory,
  SurveyQuestion,
  HealthReport,
  Hospital,
  CheckupPackage,
  HealthTip,
} from '../types';

// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------
export const dummyUser: User = {
  id: 'user-001',
  name: '김민준',
  phone: '010-1234-5678',
  email: 'minjun.kim@siheungindustry.co.kr',
  company: '시흥산업(주)',
  jobType: '제조·생산직',
  department: '생산 1팀',
  joinedAt: '2024-03-01',
};

// ---------------------------------------------------------------------------
// Survey Categories
// ---------------------------------------------------------------------------
export const dummySurveyCategories: SurveyCategory[] = [
  {
    id: 'survey-1',
    title: '근골격계 증상 설문',
    description: '허리·목·어깨 등 근골격계 불편 증상을 확인합니다.',
    icon: 'body',
    estimatedMinutes: 5,
    status: 'completed',
    completedAt: '2026-03-10',
  },
  {
    id: 'survey-2',
    title: '직무 스트레스 설문',
    description: '업무 환경과 심리적 스트레스 수준을 평가합니다.',
    icon: 'brain',
    estimatedMinutes: 7,
    status: 'not_started',
  },
  {
    id: 'survey-3',
    title: '수면·피로도 설문',
    description: '수면 품질과 만성 피로 여부를 점검합니다.',
    icon: 'moon',
    estimatedMinutes: 4,
    status: 'in_progress',
  },
  {
    id: 'survey-4',
    title: '심혈관 위험 설문',
    description: '혈압·콜레스테롤 관련 위험 요인을 분석합니다.',
    icon: 'heart',
    estimatedMinutes: 6,
    status: 'not_started',
  },
];

// ---------------------------------------------------------------------------
// Survey Questions (keyed by surveyId)
// ---------------------------------------------------------------------------
export const dummySurveyQuestions: Record<string, SurveyQuestion[]> = {
  'survey-1': [
    {
      id: 'sq1-1',
      surveyId: 'survey-1',
      order: 1,
      text: '최근 3개월 동안 허리 통증을 경험하셨나요?',
      type: 'radio',
      options: [
        { id: 'o1', label: '없음', value: 0 },
        { id: 'o2', label: '가끔 (월 1~3회)', value: 1 },
        { id: 'o3', label: '자주 (주 1회 이상)', value: 2 },
        { id: 'o4', label: '거의 매일', value: 3 },
      ],
    },
    {
      id: 'sq1-2',
      surveyId: 'survey-1',
      order: 2,
      text: '불편함을 느끼는 부위를 모두 선택해 주세요.',
      type: 'checkbox',
      options: [
        { id: 'o1', label: '목', value: 'neck' },
        { id: 'o2', label: '어깨', value: 'shoulder' },
        { id: 'o3', label: '허리', value: 'waist' },
        { id: 'o4', label: '손목·손가락', value: 'wrist' },
        { id: 'o5', label: '무릎', value: 'knee' },
      ],
    },
    {
      id: 'sq1-3',
      surveyId: 'survey-1',
      order: 3,
      text: '통증이 업무에 영향을 미친다고 느끼시면 자세히 알려주세요.',
      type: 'text',
    },
  ],
  'survey-2': [
    {
      id: 'sq2-1',
      surveyId: 'survey-2',
      order: 1,
      text: '업무량이 감당할 수 있는 수준입니까?',
      type: 'radio',
      options: [
        { id: 'o1', label: '매우 적절함', value: 0 },
        { id: 'o2', label: '적절함', value: 1 },
        { id: 'o3', label: '약간 많음', value: 2 },
        { id: 'o4', label: '매우 많음', value: 3 },
      ],
    },
    {
      id: 'sq2-2',
      surveyId: 'survey-2',
      order: 2,
      text: '최근 한 달 동안 직무 스트레스 원인을 선택해 주세요.',
      type: 'checkbox',
      options: [
        { id: 'o1', label: '과도한 업무량', value: 'overload' },
        { id: 'o2', label: '인간관계 갈등', value: 'relationship' },
        { id: 'o3', label: '고용 불안', value: 'insecurity' },
        { id: 'o4', label: '야간·교대 근무', value: 'shift' },
        { id: 'o5', label: '소음·진동 환경', value: 'noise' },
      ],
    },
    {
      id: 'sq2-3',
      surveyId: 'survey-2',
      order: 3,
      text: '스트레스 해소 방법이나 어려운 점을 자유롭게 작성해 주세요.',
      type: 'text',
    },
  ],
  'survey-3': [
    {
      id: 'sq3-1',
      surveyId: 'survey-3',
      order: 1,
      text: '평균 수면 시간은 얼마나 되나요?',
      type: 'radio',
      options: [
        { id: 'o1', label: '4시간 미만', value: 0 },
        { id: 'o2', label: '4~6시간', value: 1 },
        { id: 'o3', label: '6~8시간', value: 2 },
        { id: 'o4', label: '8시간 이상', value: 3 },
      ],
    },
    {
      id: 'sq3-2',
      surveyId: 'survey-3',
      order: 2,
      text: '수면에 방해가 되는 요소를 선택해 주세요.',
      type: 'checkbox',
      options: [
        { id: 'o1', label: '야간·교대 근무', value: 'shift' },
        { id: 'o2', label: '스트레스·불안', value: 'stress' },
        { id: 'o3', label: '통증', value: 'pain' },
        { id: 'o4', label: '음주', value: 'alcohol' },
      ],
    },
    {
      id: 'sq3-3',
      surveyId: 'survey-3',
      order: 3,
      text: '피로 회복에 대한 의견이 있으시면 작성해 주세요.',
      type: 'text',
    },
  ],
  'survey-4': [
    {
      id: 'sq4-1',
      surveyId: 'survey-4',
      order: 1,
      text: '고혈압 진단을 받은 적이 있으신가요?',
      type: 'radio',
      options: [
        { id: 'o1', label: '없음', value: 0 },
        { id: 'o2', label: '과거에 있었음', value: 1 },
        { id: 'o3', label: '현재 치료 중', value: 2 },
      ],
    },
    {
      id: 'sq4-2',
      surveyId: 'survey-4',
      order: 2,
      text: '해당되는 생활 습관을 모두 선택해 주세요.',
      type: 'checkbox',
      options: [
        { id: 'o1', label: '흡연', value: 'smoking' },
        { id: 'o2', label: '음주 (주 3회 이상)', value: 'alcohol' },
        { id: 'o3', label: '운동 부족', value: 'sedentary' },
        { id: 'o4', label: '고염식·고지방식', value: 'diet' },
      ],
    },
    {
      id: 'sq4-3',
      surveyId: 'survey-4',
      order: 3,
      text: '가족 중 심혈관 질환 이력이 있다면 알려주세요.',
      type: 'text',
    },
  ],
};

// ---------------------------------------------------------------------------
// Health Report
// ---------------------------------------------------------------------------
export const dummyHealthReport: HealthReport = {
  generatedAt: '2026-03-12',
  overallScore: 68,
  riskIndicators: [
    {
      id: 'ri-1',
      category: '근골격계',
      score: 55,
      level: 'medium',
      description: '허리 및 어깨 통증 위험이 중간 수준입니다. 스트레칭 권장.',
    },
    {
      id: 'ri-2',
      category: '직무 스트레스',
      score: 72,
      level: 'high',
      description: '직무 스트레스 지수가 높습니다. 상담 또는 휴식 필요.',
    },
    {
      id: 'ri-3',
      category: '수면·피로',
      score: 61,
      level: 'medium',
      description: '수면 부족이 누적되고 있습니다. 수면 환경 개선을 권장합니다.',
    },
    {
      id: 'ri-4',
      category: '심혈관',
      score: 82,
      level: 'low',
      description: '현재 심혈관 위험도는 양호합니다. 정기 검진을 유지하세요.',
    },
  ],
  recommendations: [
    {
      id: 'rec-1',
      priority: 'high',
      title: '직무 스트레스 상담 받기',
      detail: '시화병원 산업보건센터에 스트레스 상담을 신청하세요.',
    },
    {
      id: 'rec-2',
      priority: 'medium',
      title: '근골격계 스트레칭 루틴',
      detail: '매일 오전·오후 각 5분씩 어깨·허리 스트레칭을 실시하세요.',
    },
    {
      id: 'rec-3',
      priority: 'medium',
      title: '수면 개선 계획',
      detail: '취침 1시간 전 스마트폰 사용을 줄이고 규칙적인 취침 시간을 설정하세요.',
    },
  ],
  weeklyChartData: [
    { day: '월', score: 62 },
    { day: '화', score: 65 },
    { day: '수', score: 70 },
    { day: '목', score: 68 },
    { day: '금', score: 60 },
    { day: '토', score: 74 },
    { day: '일', score: 68 },
  ],
};

// ---------------------------------------------------------------------------
// Hospitals
// ---------------------------------------------------------------------------
export const dummyHospitals: Hospital[] = [
  {
    id: 'hosp-1',
    name: '시화병원',
    address: '경기도 시흥시 마유로 237',
    phone: '031-310-1000',
    hours: '평일 08:30–17:30  |  토 08:30–12:30  |  일·공휴일 휴진',
    specialties: ['내과', '정형외과', '산업의학과', '직업환경의학과'],
    isPartner: true,
    partnerBenefits: '근로자 건강케어 앱 제시 시 초진 진찰료 30% 할인, 산업보건 상담 무료',
  },
  {
    id: 'hosp-2',
    name: '중앙병원',
    address: '경기도 시흥시 은행로 121',
    phone: '031-430-2000',
    hours: '평일 09:00–18:00  |  토 09:00–13:00  |  일·공휴일 휴진',
    specialties: ['내과', '신경과', '정신건강의학과', '재활의학과'],
    isPartner: true,
    partnerBenefits: '앱 예약 시 대기 우선 배정, 건강검진 패키지 15% 할인',
  },
];

// ---------------------------------------------------------------------------
// Checkup Packages
// ---------------------------------------------------------------------------
export const dummyCheckupPackages: CheckupPackage[] = [
  {
    id: 'pkg-1',
    name: '기본 건강검진',
    description: '국가건강검진 기본 항목 + 혈액검사',
    items: ['혈압·혈당 측정', '흉부 X-ray', '혈액 기본 6종', '소변 검사'],
    price: '무료 (국가지원)',
    recommended: false,
  },
  {
    id: 'pkg-2',
    name: '근로자 특화 검진',
    description: '제조업 근로자에게 권장되는 근골격계·소음 포함 검진',
    items: ['기본 검진 전체', '근골격계 초음파', '청력 검사', '폐 기능 검사'],
    price: '50,000원',
    recommended: true,
  },
  {
    id: 'pkg-3',
    name: '심혈관 정밀 검진',
    description: '심전도·경동맥 초음파 포함 심혈관 집중 검사',
    items: ['기본 검진 전체', '심전도(ECG)', '경동맥 초음파', '심장 효소 검사'],
    price: '80,000원',
    recommended: false,
  },
  {
    id: 'pkg-4',
    name: '종합 프리미엄 검진',
    description: '전신 정밀 검진으로 잠재 질환을 조기 발견',
    items: ['근로자 특화 + 심혈관 검진 전체', '위·대장 내시경', '복부 초음파', '암 표지자 검사'],
    price: '200,000원',
    recommended: false,
  },
];

// ---------------------------------------------------------------------------
// Health Tips
// ---------------------------------------------------------------------------
export const dummyHealthTips: HealthTip[] = [
  {
    id: 'tip-1',
    title: '허리 건강 지키기',
    body: '장시간 서 있는 작업 시 30분마다 잠깐 앉아 허리 근육을 이완시키세요.',
    category: '근골격계',
  },
  {
    id: 'tip-2',
    title: '소음성 난청 예방',
    body: '85dB 이상 소음 환경에서는 반드시 귀마개를 착용하세요. 하루 8시간 이상 노출은 위험합니다.',
    category: '직업 안전',
  },
  {
    id: 'tip-3',
    title: '수분 보충의 중요성',
    body: '고온·다습 작업 환경에서는 매 20분마다 200ml 이상 물을 마시는 것이 좋습니다.',
    category: '일반 건강',
  },
  {
    id: 'tip-4',
    title: '스트레스 해소법',
    body: '퇴근 후 10분 걷기는 직무 스트레스 호르몬(코르티솔) 수치를 효과적으로 낮춰줍니다.',
    category: '정신 건강',
  },
  {
    id: 'tip-5',
    title: '눈 피로 완화',
    body: '정밀 작업 중 매 1시간마다 20초 동안 20피트(6m) 이상 먼 곳을 바라보세요 (20-20-20 법칙).',
    category: '눈 건강',
  },
];
