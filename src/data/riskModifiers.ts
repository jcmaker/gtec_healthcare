/**
 * Risk modifier tables for the diagnostic risk calculator.
 * Multipliers are applied to base environment scores.
 */

// Age group multipliers — older workers have higher occupational disease risk
export const AGE_MULTIPLIERS: Record<string, number> = {
  '20s': 0.8,
  '30s': 1.0,
  '40s': 1.2,
  '50s+': 1.4,
};

// Gender multipliers by disease category
// Based on occupational health statistics (e.g., musculoskeletal differs by gender)
export const GENDER_MULTIPLIERS: Record<string, Record<string, number>> = {
  male: {
    musculoskeletal: 1.1,
    respiratory: 1.15,
    cardiovascular: 1.2,
    mental: 0.9,
    dermatological: 1.0,
  },
  female: {
    musculoskeletal: 1.0,
    respiratory: 0.95,
    cardiovascular: 0.85,
    mental: 1.1,
    dermatological: 1.1,
  },
};

// Years of service multipliers — longer exposure = higher risk
export const SERVICE_MULTIPLIERS: Record<string, number> = {
  '0-2': 0.7,
  '3-5': 1.0,
  '6-10': 1.3,
  '10+': 1.5,
};

// Base risk scores per work environment per disease category (0–40 base range)
export const ENVIRONMENT_BASE_SCORES: Record<string, Record<string, number>> = {
  metal: {
    musculoskeletal: 30,
    respiratory: 20,
    cardiovascular: 10,
    mental: 15,
    dermatological: 10,
  },
  plating: {
    musculoskeletal: 15,
    respiratory: 35,
    cardiovascular: 15,
    mental: 15,
    dermatological: 30,
  },
  chemical: {
    musculoskeletal: 10,
    respiratory: 35,
    cardiovascular: 15,
    mental: 15,
    dermatological: 20,
  },
  assembly: {
    musculoskeletal: 35,
    respiratory: 10,
    cardiovascular: 15,
    mental: 20,
    dermatological: 5,
  },
  electrical: {
    musculoskeletal: 20,
    respiratory: 10,
    cardiovascular: 10,
    mental: 20,
    dermatological: 5,
  },
  welding: {
    musculoskeletal: 20,
    respiratory: 35,
    cardiovascular: 15,
    mental: 15,
    dermatological: 15,
  },
  painting: {
    musculoskeletal: 15,
    respiratory: 30,
    cardiovascular: 10,
    mental: 15,
    dermatological: 25,
  },
  logistics: {
    musculoskeletal: 35,
    respiratory: 10,
    cardiovascular: 20,
    mental: 20,
    dermatological: 5,
  },
};
