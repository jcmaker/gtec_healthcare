import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import type { User, UserContextType, UserType, WorkProfile } from '../types';

const WORK_PROFILE_KEY = '@siheung_work_profile';

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [workProfile, setWorkProfileState] = useState<WorkProfile | null>(null);
  const [hasCompletedWorkProfile, setHasCompletedWorkProfile] = useState(false);
  const logoutCallbacksRef = useRef<Set<() => void>>(new Set());

  // Listen to Supabase auth state changes
  useEffect(() => {
    // Restore work profile from storage
    AsyncStorage.getItem(WORK_PROFILE_KEY)
      .then(raw => {
        if (raw) {
          const parsed = JSON.parse(raw);
          // Graceful migration: fill missing fields from older profile versions
          const savedProfile: WorkProfile = {
            ageGroup: parsed.ageGroup ?? '30s',
            workEnvironments: parsed.workEnvironments ?? [],
            gender: parsed.gender ?? 'male',
            yearsOfService: parsed.yearsOfService ?? '0-2',
          };
          setWorkProfileState(savedProfile);
          setHasCompletedWorkProfile(true);
        }
      })
      .catch(() => {});

    // Check initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('getSession error:', error.message, (error as any).status);
      }
      if (session?.user) {
        const meta = session.user.user_metadata ?? {};
        setUser({
          id: session.user.id,
          name: meta.name ?? '',
          phone: meta.phone ?? '',
          email: session.user.email ?? '',
          company: meta.company ?? '',
          jobType: meta.jobType ?? '',
          department: meta.department ?? '',
          joinedAt: session.user.created_at?.split('T')[0] ?? '',
          authProvider: meta.auth_provider,
        });
        setIsMember(true);
        setUserType('member');
        setIsAuthenticated(true);
      }
      setIsLoading(false);
    }).catch(err => console.error('getSession network error:', err));

    // Subscribe to future auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const meta = session.user.user_metadata ?? {};
        setUser({
          id: session.user.id,
          name: meta.name ?? '',
          phone: meta.phone ?? '',
          email: session.user.email ?? '',
          company: meta.company ?? '',
          jobType: meta.jobType ?? '',
          department: meta.department ?? '',
          joinedAt: session.user.created_at?.split('T')[0] ?? '',
          authProvider: meta.auth_provider,
        });
        setIsMember(true);
        setUserType('member');
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsMember(false);
        setUserType(null);
        setIsAuthenticated(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loginAsMember = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    // onAuthStateChange will handle setting state
  };

  const loginWithSocialSession = async (accessToken: string, refreshToken: string) => {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
    // onAuthStateChange will handle setting state
  };

  const continueAsNonMember = () => {
    setUser(null);
    setIsMember(false);
    setUserType('non-member');
    setIsAuthenticated(true);
  };

  const setWorkProfile = (profile: WorkProfile) => {
    setWorkProfileState(profile);
    setHasCompletedWorkProfile(true);
    if (isMember) {
      AsyncStorage.setItem(WORK_PROFILE_KEY, JSON.stringify(profile)).catch(() => {});
    }
  };

  const registerLogoutCallback = useCallback((cb: () => void) => {
    logoutCallbacksRef.current.add(cb);
    return () => { logoutCallbacksRef.current.delete(cb); };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem(WORK_PROFILE_KEY);
    setUser(null);
    setIsMember(false);
    setUserType(null);
    setIsAuthenticated(false);
    setWorkProfileState(null);
    setHasCompletedWorkProfile(false);
    // Notify registered callbacks (Diagnostic, Chat contexts)
    logoutCallbacksRef.current.forEach(cb => cb());
  };

  return (
    <UserContext.Provider
      value={{
        isLoading,
        isAuthenticated,
        isMember,
        userType,
        user,
        workProfile,
        hasCompletedWorkProfile,
        loginAsMember,
        loginWithSocialSession,
        continueAsNonMember,
        setWorkProfile,
        logout,
        registerLogoutCallback,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
