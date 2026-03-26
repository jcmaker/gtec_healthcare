import type { DiagnosticStep } from '../types/diagnostic';

/**
 * 리커트 척도 (0~5) 공통 옵션
 * 0 = 매우 그렇지 않다, 5 = 매우 그렇다
 */
const LIKERT_OPTIONS = [
  { id: 'likert-0', label: '0', value: '0', score: 0 },
  { id: 'likert-1', label: '1', value: '1', score: 1 },
  { id: 'likert-2', label: '2', value: '2', score: 2 },
  { id: 'likert-3', label: '3', value: '3', score: 3 },
  { id: 'likert-4', label: '4', value: '4', score: 4 },
  { id: 'likert-5', label: '5', value: '5', score: 5 },
];

/**
 * Diagnostic quiz steps — 15 Likert scale statements across 5 categories (3 per category).
 * All questions use type 'scale' with 0~5 agreement rating.
 */
export const diagnosticSteps: DiagnosticStep[] = [
  // =========================================================================
  // Musculoskeletal (근골격계) — 3 questions
  // =========================================================================
  {
    id: 'ds-1',
    order: 1,
    category: 'musculoskeletal',
    text: '작업 중 허리, 목, 어깨 등에 통증을 자주 느낀다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-2',
    order: 2,
    category: 'musculoskeletal',
    text: '반복적인 동작(들기, 조립 등)으로 인해 관절이 불편하다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-3',
    order: 3,
    category: 'musculoskeletal',
    text: '통증 때문에 업무 수행에 지장을 받은 적이 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },

  // =========================================================================
  // Respiratory (호흡기) — 3 questions
  // =========================================================================
  {
    id: 'ds-4',
    order: 4,
    category: 'respiratory',
    text: '작업 중 기침, 가래, 숨이 차는 증상이 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-5',
    order: 5,
    category: 'respiratory',
    text: '분진이나 흄이 있는 환경에서 호흡이 불편하다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-6',
    order: 6,
    category: 'respiratory',
    text: '방진·방독 마스크를 착용하지 않고 작업하는 경우가 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },

  // =========================================================================
  // Cardiovascular (심혈관) — 3 questions
  // =========================================================================
  {
    id: 'ds-7',
    order: 7,
    category: 'cardiovascular',
    text: '가슴 통증, 두근거림, 어지러움을 경험한 적이 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-8',
    order: 8,
    category: 'cardiovascular',
    text: '고혈압 또는 당뇨 관련 건강 문제가 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-9',
    order: 9,
    category: 'cardiovascular',
    text: '운동 부족, 음주, 흡연 등 심혈관 위험 습관이 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },

  // =========================================================================
  // Mental Health (정신건강) — 3 questions
  // =========================================================================
  {
    id: 'ds-10',
    order: 10,
    category: 'mental',
    text: '직무 스트레스로 인해 긴장되거나 불안한 편이다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-11',
    order: 11,
    category: 'mental',
    text: '수면 장애(불면, 조기 각성)로 피로가 누적된다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-12',
    order: 12,
    category: 'mental',
    text: '우울감이나 무기력함을 느끼는 편이다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },

  // =========================================================================
  // Dermatological (피부) — 3 questions
  // =========================================================================
  {
    id: 'ds-13',
    order: 13,
    category: 'dermatological',
    text: '작업 중 피부 발진, 가려움, 염증 증상이 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-14',
    order: 14,
    category: 'dermatological',
    text: '화학물질이나 작업 환경 때문에 피부가 자극받는다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
  {
    id: 'ds-15',
    order: 15,
    category: 'dermatological',
    text: '보호장갑·보호복 없이 화학물질을 다루는 경우가 있다.',
    type: 'scale',
    options: LIKERT_OPTIONS,
  },
];
