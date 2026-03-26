import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DiagnosticEngine } from '../services/diagnostic/DiagnosticEngine';
import { diagnosticSteps } from '../data/diagnosticQuestions';
import type { DiagnosticResult, UserDemographics } from '../types/diagnostic';
import { useUser } from './UserContext';

interface DiagnosticContextType {
  engine: DiagnosticEngine | null;
  lastResult: DiagnosticResult | null;
  startSession: () => void;
  finishSession: () => DiagnosticResult | null;
  clearResult: () => void;
}

const DiagnosticCtx = createContext<DiagnosticContextType | undefined>(undefined);

export function DiagnosticProvider({ children }: { children: React.ReactNode }) {
  const { workProfile, registerLogoutCallback } = useUser();
  const engineRef = useRef<DiagnosticEngine | null>(null);
  const [lastResult, setLastResult] = useState<DiagnosticResult | null>(null);
  // Force re-render when engine changes
  const [, setTick] = useState(0);

  const startSession = useCallback(() => {
    const demographics: UserDemographics = {
      ageGroup: workProfile?.ageGroup ?? '30s',
      gender: workProfile?.gender ?? 'male',
      yearsOfService: workProfile?.yearsOfService ?? '0-2',
      workEnvironments: workProfile?.workEnvironments ?? [],
    };
    const eng = new DiagnosticEngine(demographics);
    eng.loadSteps(diagnosticSteps);
    engineRef.current = eng;
    setTick(t => t + 1);
  }, [workProfile]);

  const finishSession = useCallback((): DiagnosticResult | null => {
    if (!engineRef.current) return null;
    const result = engineRef.current.calculateResult();
    setLastResult(result);
    return result;
  }, []);

  const clearResult = useCallback(() => {
    setLastResult(null);
    engineRef.current = null;
    setTick(t => t + 1);
  }, []);

  // Clear on logout
  useEffect(() => {
    return registerLogoutCallback(clearResult);
  }, [registerLogoutCallback, clearResult]);

  return (
    <DiagnosticCtx.Provider
      value={{
        engine: engineRef.current,
        lastResult,
        startSession,
        finishSession,
        clearResult,
      }}
    >
      {children}
    </DiagnosticCtx.Provider>
  );
}

export function useDiagnostic(): DiagnosticContextType {
  const ctx = useContext(DiagnosticCtx);
  if (!ctx) throw new Error('useDiagnostic must be used within DiagnosticProvider');
  return ctx;
}
