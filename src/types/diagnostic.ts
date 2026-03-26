// ---------------------------------------------------------------------------
// Diagnostic Engine Types
// ---------------------------------------------------------------------------

export interface UserDemographics {
  ageGroup: string;
  gender: 'male' | 'female';
  yearsOfService: '0-2' | '3-5' | '6-10' | '10+';
  workEnvironments: string[];
}

export type DiagnosticQuestionType = 'radio' | 'checkbox' | 'text' | 'scale';

export interface DiagnosticOption {
  id: string;
  label: string;
  value: string;
  score?: number; // weight for risk calculation
}

export interface StepCondition {
  questionId: string;
  operator: 'equals' | 'includes' | 'not_equals';
  value: string;
}

export type DiagnosticCategory =
  | 'musculoskeletal'
  | 'respiratory'
  | 'cardiovascular'
  | 'mental'
  | 'dermatological';

export interface DiagnosticStep {
  id: string;
  order: number;
  category: DiagnosticCategory;
  text: string;
  type: DiagnosticQuestionType;
  options?: DiagnosticOption[];
  condition?: StepCondition;
}

export interface DiagnosticAnswer {
  questionId: string;
  value: string | string[];
}

export interface DiseaseRisk {
  diseaseId: string;
  diseaseName: string;
  category: DiagnosticCategory;
  score: number;     // 0–100
  level: 'low' | 'medium' | 'high';
  description: string;
  recommendations: string[];
}

export interface DiagnosticResult {
  sessionId: string;
  completedAt: string;
  demographics: UserDemographics;
  overallRiskScore: number; // 0–100
  risks: DiseaseRisk[];
  topRecommendations: string[];
}

export interface QuizProgress {
  currentIndex: number;
  totalVisible: number;
  answeredCount: number;
  percentage: number; // 0–100
}
