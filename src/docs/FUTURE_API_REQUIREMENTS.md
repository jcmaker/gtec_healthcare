# Future Data Sources & API Integration Requirements

This document lists all real data sources and APIs that need to be integrated
after the skeleton phase is complete.

---

## 1. Occupational Health Risk Data

- **Source:** 한국산업안전보건공단 (Korea Occupational Safety & Health Agency, KOSHA)
- **URL:** https://www.kosha.or.kr
- **Currently:** Static mapping in `src/data/healthRiskData.ts`
- **API/dataset needed for:** Work environment → disease/injury risk mapping
- **Integration points:**
  - `src/screens/home/HomeScreen.tsx` — personalized risk alerts
  - `src/screens/report/ReportScreen.tsx` — filtered recommendations
  - `src/screens/hospital/HospitalScreen.tsx` — department referrals
- **TODO markers:** `// TODO: Replace with KOSHA API`

## 2. National Health Checkup Data

- **Source:** 국민건강보험공단 (National Health Insurance Service, NHIS) Open API
- **URL:** https://www.nhis.or.kr / https://data.go.kr
- **Currently:** Static `dummyCheckupPackages` in `src/data/dummy.ts`
- **API/dataset needed for:** Recommended checkup types by age group + occupation
- **Integration points:**
  - `src/screens/home/HomeScreen.tsx` — checkup recommendation banner
  - `src/screens/hospital/HospitalScreen.tsx` — checkup packages section
- **TODO markers:** `// TODO: Replace with NHIS API`

## 3. Hospital Consultation Booking

- **Source:** 시화병원 (Siwhwa Hospital) & 중앙병원 (Central Hospital) internal APIs
- **Currently:** Dummy contact info + `Linking.openURL(tel:...)` fallback
- **API needed for:** Real-time appointment booking from within the app
- **Integration points:**
  - `src/screens/hospital/HospitalScreen.tsx` — 진료 예약 button
- **TODO markers:** `// TODO: Replace with hospital booking API`

## 4. User Data Cloud Sync (Members Only)

- **Recommended:** Firebase Firestore or custom REST API backend
- **Currently:** `AsyncStorage` local persistence for members; session-only for non-members
- **API needed for:**
  - Saving user profile, work profile, survey answers, and health reports to cloud
  - Cross-device data access after login
- **Integration points:**
  - `src/context/UserContext.tsx` — session management, work profile persistence
  - `src/screens/auth/LoginScreen.tsx` — JWT token flow
  - `src/screens/auth/RegisterScreen.tsx` — account creation
  - `src/screens/profile/ProfileScreen.tsx` — cloud sync status badge
- **TODO markers:** `// TODO: Replace with API call → POST/GET /api/...`

## 5. Push Notifications

- **Recommended:** Expo Notifications (`expo-notifications`)
- **Currently:** Not implemented
- **Needed for:**
  - Health checkup reminders based on age + occupation schedule
  - Seasonal health tips (e.g., heat stroke prevention in summer)
  - Survey completion nudges
  - Risk-specific alerts (e.g., air quality warnings for chemical workers)
- **Integration points:**
  - `src/screens/profile/ProfileScreen.tsx` — notification settings
  - `src/screens/home/HomeScreen.tsx` — notification bell icon
  - `App.tsx` — notification handler registration
- **TODO markers:** `// TODO: Expo Notifications integration`

---

## Summary of TODO Comment Patterns in Codebase

| Pattern | Meaning |
|---------|---------|
| `// TODO: Replace with API call → METHOD /api/...` | Direct API replacement point |
| `// TODO: Replace with KOSHA API` | KOSHA occupational health data |
| `// TODO: Replace with NHIS API` | NHIS checkup recommendations |
| `// TODO: Replace with hospital booking API` | Hospital appointment system |
| `// TODO: Connect to real health recommendation engine` | ML/rule-based personalization |
| `// TODO: Expo Notifications integration` | Push notification system |
| `// TODO: Firebase/REST API` | Cloud backend sync |
