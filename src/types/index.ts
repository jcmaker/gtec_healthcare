import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

// ---------------------------------------------------------------------------
// Domain Types
// ---------------------------------------------------------------------------

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  jobType: string;
  department: string;
  joinedAt: string;
  authProvider?: 'email' | 'kakao' | 'naver' | 'google';
}

export type QuestionType = 'radio' | 'checkbox' | 'text';

export interface SurveyOption {
  id: string;
  label: string;
  value: string | number;
}

export interface SurveyQuestion {
  id: string;
  surveyId: string;
  order: number;
  text: string;
  type: QuestionType;
  options?: SurveyOption[];
}

export interface SurveyAnswer {
  questionId: string;
  value: string | string[];
}

export type SurveyStatus = 'not_started' | 'in_progress' | 'completed';

export interface SurveyCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  estimatedMinutes: number;
  status: SurveyStatus;
  completedAt?: string;
}

export interface RiskIndicator {
  id: string;
  category: string;
  score: number;       // 0–100
  level: 'low' | 'medium' | 'high';
  description: string;
}

export interface Recommendation {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  detail: string;
}

export interface DayChartData {
  day: string;   // e.g. '월', '화'
  score: number; // 0–100
}

export interface HealthReport {
  generatedAt: string;
  overallScore: number;
  riskIndicators: RiskIndicator[];
  recommendations: Recommendation[];
  weeklyChartData: DayChartData[];
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  specialties: string[];
  isPartner: boolean;
  partnerBenefits: string;
  latitude?: number;
  longitude?: number;
}

export interface CheckupPackage {
  id: string;
  name: string;
  description: string;
  items: string[];
  price: string;
  recommended: boolean;
}

export interface HealthTip {
  id: string;
  title: string;
  body: string;
  category: string;
}

// ---------------------------------------------------------------------------
// Context Types
// ---------------------------------------------------------------------------

export type UserType = 'member' | 'non-member';

export interface WorkProfile {
  ageGroup: string;              // e.g. '30s'
  workEnvironments: string[];    // e.g. ['Metal Processing', 'Chemical Handling']
  gender: 'male' | 'female';
  yearsOfService: '0-2' | '3-5' | '6-10' | '10+';
}

export interface UserContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  isMember: boolean;
  userType: UserType | null;
  user: User | null;
  workProfile: WorkProfile | null;
  hasCompletedWorkProfile: boolean;
  loginAsMember: (email: string, password: string) => Promise<void>;
  loginWithSocialSession: (accessToken: string, refreshToken: string) => Promise<void>;
  continueAsNonMember: () => void;
  setWorkProfile: (profile: WorkProfile) => void;
  logout: () => Promise<void>;
  registerLogoutCallback: (cb: () => void) => () => void;
}

// ---------------------------------------------------------------------------
// Navigation Param Lists
// ---------------------------------------------------------------------------

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  WorkProfile: { editing?: boolean } | undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  WorkProfileEdit: { editing: boolean };
  ChatList: undefined;
  Chat: { chatRoomId: string };
};

export type MainTabParamList = {
  Home: undefined;
  SurveyTab: undefined;
  Report: undefined;
  Hospital: undefined;
  Profile: undefined;
};

export type SurveyStackParamList = {
  SurveyList: undefined;
  SurveyDetail: { surveyId: string; surveyTitle: string };
  DiagnosticIntro: undefined;
  DiagnosticQuiz: undefined;
  DiagnosticResult: { sessionId: string };
};

// ---------------------------------------------------------------------------
// Screen Props Helpers
// ---------------------------------------------------------------------------

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;

export type SurveyStackScreenProps<T extends keyof SurveyStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SurveyStackParamList, T>,
    BottomTabScreenProps<MainTabParamList>
  >;
