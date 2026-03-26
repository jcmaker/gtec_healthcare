/**
 * DiagnosticEngine — Pure TypeScript class (no React dependency).
 *
 * Manages diagnostic quiz flow: loads steps, evaluates conditional visibility,
 * tracks answers, and delegates risk calculation.
 */
import type {
  DiagnosticStep,
  DiagnosticAnswer,
  DiagnosticResult,
  DiagnosticCategory,
  QuizProgress,
  UserDemographics,
} from '../../types/diagnostic';
import { calculateRisks } from './riskCalculator';
import { sanitize } from './sanitizer';

export class DiagnosticEngine {
  private demographics: UserDemographics;
  private steps: DiagnosticStep[] = [];
  private answers: Map<string, DiagnosticAnswer> = new Map();
  private sessionId: string;

  constructor(demographics: UserDemographics, sessionId?: string) {
    this.demographics = demographics;
    this.sessionId = sessionId ?? `diag-${Date.now()}`;
  }

  loadSteps(steps: DiagnosticStep[]): void {
    this.steps = [...steps].sort((a, b) => a.order - b.order);
  }

  /**
   * Evaluate condition visibility and return only the steps the user should see.
   */
  getVisibleSteps(): DiagnosticStep[] {
    return this.steps.filter(step => {
      if (!step.condition) return true;
      const { questionId, operator, value } = step.condition;
      const ans = this.answers.get(questionId);
      if (!ans) return false;

      const ansVal = ans.value;

      switch (operator) {
        case 'equals':
          return ansVal === value;
        case 'includes':
          return Array.isArray(ansVal) ? ansVal.includes(value) : ansVal === value;
        case 'not_equals':
          return ansVal !== value;
        default:
          return true;
      }
    });
  }

  submitAnswer(questionId: string, value: string | string[]): void {
    // Sanitize text inputs
    const sanitized = typeof value === 'string'
      ? sanitize(value)
      : value; // checkbox arrays are pre-defined option values, no need to sanitize
    this.answers.set(questionId, { questionId, value: sanitized });
  }

  getAnswer(questionId: string): DiagnosticAnswer | undefined {
    return this.answers.get(questionId);
  }

  getProgress(): QuizProgress {
    const visible = this.getVisibleSteps();
    const answered = visible.filter(s => this.answers.has(s.id)).length;
    return {
      currentIndex: answered,
      totalVisible: visible.length,
      answeredCount: answered,
      percentage: visible.length > 0 ? Math.round((answered / visible.length) * 100) : 0,
    };
  }

  calculateResult(): DiagnosticResult {
    const answersArray = Array.from(this.answers.values());

    // Build questionId → category map from loaded steps
    const categoryMap: Record<string, DiagnosticCategory> = {};
    for (const step of this.steps) {
      categoryMap[step.id] = step.category;
    }

    const risks = calculateRisks(this.demographics, answersArray, categoryMap, this.steps);

    // Sort risks by score descending
    risks.sort((a, b) => b.score - a.score);

    const overallRiskScore = Math.round(
      risks.reduce((sum, r) => sum + r.score, 0) / Math.max(risks.length, 1),
    );

    // Top 3 recommendations from highest-risk categories
    const topRecommendations = risks
      .slice(0, 3)
      .flatMap(r => r.recommendations.slice(0, 1));

    return {
      sessionId: this.sessionId,
      completedAt: new Date().toISOString().split('T')[0],
      demographics: { ...this.demographics },
      overallRiskScore,
      risks,
      topRecommendations,
    };
  }

  reset(): void {
    this.answers.clear();
    this.sessionId = `diag-${Date.now()}`;
  }

  getSessionId(): string {
    return this.sessionId;
  }
}
