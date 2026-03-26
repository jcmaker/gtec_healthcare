# Siheung Worker Health Care App
## System Overview for Clinical Subject Matter Experts

**Document Purpose:** Non-technical briefing for Medical Science faculty providing clinical expertise
**Prepared by:** Development Team
**Date:** March 2026
**Audience:** Professor / Subject Matter Expert (SME)

---

## Introduction

This document presents the clinical architecture of the *Siheung Worker Health Care App* — a mobile health screening tool designed for industrial workers. Its purpose is to help you, as our clinical expert, understand exactly *where* your medical knowledge lives inside this system, and to identify what we need from you to elevate the app from a working prototype to a clinically validated tool.

Think of this app as a **digital health intake protocol** running on a worker's smartphone. It does not replace a physician — it acts as an intelligent triage assistant that identifies which workers may need clinical attention and connects them to the right specialist.

---

## Section 1: The Clinical Data Pipeline

The app processes each user through four sequential stages, mirroring the structure of an occupational health intake assessment.

---

### Stage 1: Demographic Baseline
**Clinical Equivalent:** Patient Registration / Occupational History Form

Before any health questions are asked, the system captures the worker's foundational profile:

| Data Point | Clinical Relevance |
|---|---|
| **Age Group** (20s / 30s / 40s / 50s+) | Older workers carry higher cumulative exposure risk |
| **Biological Sex** (Male / Female) | Modifies risk for specific disease categories (e.g., cardiovascular risk is weighted higher for males; mental health risk higher for females per baseline epidemiology) |
| **Primary Work Environment** | Determines which occupational hazards are present (e.g., welding fumes, chemical solvents, physical load) |
| **Years of Service** (0–2 / 3–5 / 6–10 / 10+) | Captures cumulative exposure duration — a critical factor in occupational disease onset |

This profile is established once during the worker's first session and is referenced throughout every subsequent health assessment.

---

### Stage 2: Targeted Screening
**Clinical Equivalent:** Structured Symptom Interview (Multi-Domain)

The worker is presented with a **15-question screening instrument** organized across five occupational disease domains. Each question uses a **6-point Likert scale** (from "Strongly Disagree" to "Strongly Agree"), which allows the system to capture symptom *severity* rather than a simple yes/no.

The five domains assessed are:

| Domain | Conditions Screened |
|---|---|
| **Musculoskeletal** | Work-related back pain, repetitive strain injury, joint disorders |
| **Respiratory** | Occupational asthma, pneumoconiosis, inhalation injury |
| **Cardiovascular** | Hypertension, work-related cardiac risk factors |
| **Mental Health** | Occupational stress disorder, depression, sleep disturbance |
| **Dermatological** | Contact dermatitis, chemical sensitization |

**Adaptive Questioning:** The system is designed to ask *follow-up* questions conditionally. If a worker's responses indicate elevated concern in one domain, the protocol can surface additional targeted questions for that domain — without burdening low-risk workers with unnecessary items. This mirrors the way a clinical interview branches based on a patient's initial complaint. *(Note: The conditional logic engine is built and ready; the specific branching rules require your clinical input — see Section 4.)*

---

### Stage 3: Risk Calculation Engine
**Clinical Equivalent:** Multi-Variable Risk Stratification Model

This is the analytical core of the system. After the worker completes the screening, the engine combines their **symptom responses** with their **demographic profile** to produce a risk score between **0 and 100** for each disease domain.

The calculation follows this clinical logic:

#### Component 1 — Symptom Score (reflects what the worker *reports*)
The worker's Likert responses for each domain are summed and normalized to a 0–50 scale. A worker who answers "Strongly Agree" to all three questions in a domain achieves the maximum symptom score.

#### Component 2 — Environmental Risk Score (reflects what the worker is *exposed to*)
A baseline hazard level is assigned based on the worker's declared work environment. For example, a welding environment carries a higher baseline respiratory hazard than an office environment. This baseline is then adjusted by three demographic modifiers:

- **Age Modifier:** Risk increases with age (50s+ workers carry a 1.4× multiplier)
- **Sex Modifier:** Domain-specific adjustments (e.g., cardiovascular risk is 1.2× for males; dermatological risk is 1.1× for females)
- **Service Duration Modifier:** Long-tenured workers (10+ years) carry a 1.5× cumulative exposure multiplier

#### Final Score Formula (plain language)
> *Risk Score = (Environmental Hazard Score × 0.5) + Symptom Score*
>
> The environment accounts for approximately **45%** of the total risk index; the worker's self-reported symptoms account for approximately **55%**.

#### Risk Classification

| Score | Level | Clinical Action |
|---|---|---|
| 0 – 39 | **Low** | Preventive guidance, routine monitoring |
| 40 – 69 | **Medium** | Clinical consultation recommended |
| 70 – 100 | **High** | Immediate specialist referral indicated |

> **Important:** The specific score thresholds and multiplier values used in the current prototype are engineering estimates. These figures require your clinical validation before the app can be considered medically reliable. See Section 4 for the full list of data inputs we need from you.

---

### Stage 4: Intervention & Specialist Consultation
**Clinical Equivalent:** Triage → Referral → Follow-up

After the risk scores are calculated, the worker receives a personalized report containing:

1. **An overall health risk index** (0–100) representing their aggregate occupational health status
2. **A domain-by-domain breakdown**, showing their highest-risk areas with a visual chart
3. **Clinical recommendations** specific to their top risk categories (e.g., "Schedule a pulmonary function test with a respiratory specialist")
4. **A direct connection to a specialist** via the app's built-in consultation chat

The consultation module allows a registered occupational health specialist to:
- Review the worker's full risk report (scores + symptom responses + demographics)
- Communicate directly with the worker via in-app secure messaging
- Send a structured health summary as part of the clinical record

---

## Section 2: The "Logic Engine" — A Digital Clinical Protocol

The system's decision-making core (technically called `DiagnosticEngine`) functions as a **Digital Clinical Protocol**. It does not make medical diagnoses. Instead, it faithfully executes the clinical decision tree that you — as the SME — will define.

Think of it as a highly disciplined clinical research assistant who:

1. **Follows your protocol exactly** — it presents questions in the order you specify, for the populations you specify
2. **Adapts dynamically** — if a worker reports a respiratory complaint, the system can automatically queue additional respiratory sub-questions, just as a physician would follow up on a positive screen
3. **Applies your weightings** — every risk modifier in the calculation comes from a data table that you can populate with clinically sourced values
4. **Reports transparently** — the risk score is not a "black box"; every component of the calculation can be inspected and audited

### How Conditional Logic Works (Plain Language Example)

Imagine a worker answers "Strongly Agree" to: *"I experience coughing, phlegm, or shortness of breath during work."*

The system detects this as a positive respiratory screen and can automatically introduce a follow-up question such as: *"Do you work in an environment with visible dust, smoke, or chemical fumes?"*

This branching behavior means workers who are not at risk are not burdened with irrelevant questions, while high-risk workers receive more granular assessment. **The specific branching rules — which responses trigger which follow-up questions — are something we need you to define as part of Phase 2.**

---

## Section 3: Data Privacy & Patient Confidentiality

The system is designed around the principles underlying **GDPR** and **HIPAA-aligned** data handling. Here is how each principle is implemented:

### Anonymization
Workers are never identified by name within the health data system. Each screening session is assigned an anonymous session identifier (a unique alphanumeric code generated at the moment the session begins). Health risk data is stored and transmitted using only this anonymous code — never with the worker's name, employee ID, or personal contact information.

### On-Device Processing
All symptom responses and risk calculations are processed entirely on the worker's personal device. The system's own onboarding screen explicitly informs users (in Korean): *"The information you enter is processed only on this device and is not transmitted externally."* Raw symptom responses do not leave the phone.

### Secure Data Persistence
When a worker's profile and assessment history is saved for longitudinal tracking, it is stored via an encrypted cloud database service. This allows a worker to track their health progress over multiple screening sessions. Authentication tokens are automatically refreshed and session data is protected against unauthorized access.

### Input Validation
All free-text inputs entered by users are automatically sanitized before storage, preventing data corruption and ensuring the integrity of the clinical record — analogous to the validation rules applied in paper-based clinical data entry forms.

---

## Section 4: Data Requirements for Phase 2

The current system contains a working clinical framework, but several key data tables are populated with **placeholder values** that require replacement with clinically sourced figures. This is the primary contribution we are requesting from you as our SME.

The following table summarizes what we need, why it matters, and the format in which we need it:

---

### 4.1 — Work Environment Hazard Weights

**What we have:** Estimated base risk scores (0–40 scale) for each of the 8 occupational environments across 5 disease domains.

**What we need:** Clinically sourced risk weights validated against occupational medicine literature or your professional expertise.

**Format requested:**

| Work Environment | Musculoskeletal Risk (0–40) | Respiratory Risk (0–40) | Cardiovascular Risk (0–40) | Mental Health Risk (0–40) | Dermatological Risk (0–40) |
|---|---|---|---|---|---|
| Metal Processing | ? | ? | ? | ? | ? |
| Plating & Surface Treatment | ? | ? | ? | ? | ? |
| Chemical/Resin Handling | ? | ? | ? | ? | ? |
| Machine Assembly | ? | ? | ? | ? | ? |
| Electrical/Electronics | ? | ? | ? | ? | ? |
| Welding & Cutting | ? | ? | ? | ? | ? |
| Painting & Coating | ? | ? | ? | ? | ? |
| Logistics & Warehousing | ? | ? | ? | ? | ? |

**Key question for you:** For example — compared to office work as a baseline, how much does a welding environment increase a worker's respiratory disease risk? Is our current assumption (welding carries 2.5× the respiratory baseline of a logistics environment) clinically defensible?

---

### 4.2 — Symptom-to-Disease Mapping Tables

**What we have:** 15 Likert-scale questions (3 per disease domain), written in Korean by the development team.

**What we need:**
- Validation that the existing 15 questions are clinically appropriate screening items for each domain
- Any additions or replacements you recommend based on validated occupational health screening tools (e.g., Nordic Musculoskeletal Questionnaire, GHQ-12)
- For each question: the **minimum Likert threshold** at which a response should be clinically significant (e.g., "A score of 3 or above on Question 4 should trigger respiratory follow-up")

**Format requested:** An annotated version of the question list with your clinical notes on each item.

---

### 4.3 — Demographic Risk Multipliers

**What we have:** The following multipliers (development team estimates):

| Age Group | Multiplier |
|---|---|
| 20s | 0.8× |
| 30s | 1.0× (baseline) |
| 40s | 1.2× |
| 50s+ | 1.4× |

| Years of Service | Multiplier |
|---|---|
| 0–2 years | 0.7× |
| 3–5 years | 1.0× (baseline) |
| 6–10 years | 1.3× |
| 10+ years | 1.5× |

**What we need:** Your professional assessment of whether these multipliers reflect established occupational epidemiology. If you are aware of published data (e.g., NIOSH, KOSHA, or peer-reviewed cohort studies) that suggests different values, please share those references.

**Key question for you:** Is a 1.5× cumulative risk multiplier for workers with 10+ years of service appropriate across *all* disease domains? Or should it be higher for respiratory conditions (where cumulative dust exposure is a known disease driver) and lower for mental health conditions?

---

### 4.4 — Professional Recommendation Strings

**What we have:** A set of initial clinical recommendations (in Korean) associated with each risk level in each domain — authored by the development team.

**What we need:** Your review and revision of these recommendations. They will be presented directly to workers as actionable health guidance, so they must be clinically accurate and appropriately phrased.

**Current examples (pending your review):**

| Domain | Current Recommendation (Medium Risk) |
|---|---|
| Musculoskeletal | "무거운 물건을 들 때 올바른 자세 유지 및 정형외과 상담 권장" |
| Respiratory | "방진마스크 착용 상태 점검 및 호흡기내과 폐기능 검사 권장" |
| Cardiovascular | "혈압·혈당 정기 검사 및 유산소 운동 주 3회 실시 권장" |
| Mental Health | "직무 스트레스 상담 프로그램 참여 및 수면 위생 개선 권장" |
| Dermatological | "보호장갑 착용 및 피부과 정기 검진 권장" |

**Format requested:** A revised recommendation for each domain at each risk level (Low / Medium / High), written or approved by you.

---

### 4.5 — Risk Score Classification Thresholds

**What we have:** The current risk levels are classified as:
- **Low:** Score 0–39
- **Medium:** Score 40–69
- **High:** Score 70–100

**What we need:** Your clinical judgement on whether these boundaries are appropriate. For example:
- Is a score of 40 the right threshold to recommend a clinical consultation?
- Should thresholds differ by domain (e.g., any cardiovascular score above 55 warrants immediate referral)?

---

## Summary: What We Are Asking of You

| # | Deliverable | Priority |
|---|---|---|
| 1 | Work Environment Hazard Weight Table (8 environments × 5 domains) | High |
| 2 | Symptom Question Validation + Severity Thresholds | High |
| 3 | Demographic Multiplier Review (Age / Service Duration) | Medium |
| 4 | Revised Professional Recommendation Strings (all 5 domains, 3 risk levels) | High |
| 5 | Risk Level Threshold Validation (Low / Medium / High cutoffs) | Medium |

We are available to schedule a working session to walk through the current prototype with you, demonstrate how each data input affects the output, and answer any questions about the system's design. Your clinical expertise is the foundation on which this tool's validity rests.

---

*Document prepared by the Siheung Worker Health Care Development Team · March 2026*
