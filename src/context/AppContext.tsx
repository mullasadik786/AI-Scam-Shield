import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../firebase';
import {
  checkIsAdmin,
  deleteCloudScan,
  ensureUserProfile,
  fetchUserScanHistory,
  saveScanRecordToCloud,
  updateUserPreferences,
} from '../services/firestoreService';
import type {
  ScamAnalysisResult,
  ScanRecord,
  ScanType,
  SupportedLanguage,
  UserProfile,
} from '../types/scamShield';

export type AppPage =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'scan-message'
  | 'scan-url'
  | 'scan-email'
  | 'scan-job'
  | 'scan-social'
  | 'assistant'
  | 'history'
  | 'report'
  | 'learn'
  | 'india-help'
  | 'profile'
  | 'privacy'
  | 'admin';

interface AppContextValue {
  page: AppPage;
  navigate: (nextPage: AppPage) => void;
  user: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark') => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  scans: ScanRecord[];
  scansLoading: boolean;
  selectedReport: ScanRecord | null;
  setSelectedReport: (report: ScanRecord | null) => void;
  saveConsent: boolean;
  redactBeforeSave: boolean;
  updatePrivacyConsent: (saveHistory: boolean, redactSensitive: boolean) => Promise<void>;
  recordScanResult: (
    scanType: ScanType,
    language: SupportedLanguage,
    rawInput: string,
    analysis: ScamAnalysisResult
  ) => Promise<ScanRecord>;
  removeScan: (scanId: string) => Promise<void>;
  refreshScans: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
  assistantSeedPrompt: string;
  setAssistantSeedPrompt: (prompt: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<AppPage>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('scamshield_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [language, setLanguageState] = useState<SupportedLanguage>('English');
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [scansLoading, setScansLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ScanRecord | null>(null);
  const [saveConsent, setSaveConsent] = useState(true);
  const [redactBeforeSave, setRedactBeforeSave] = useState(true);
  const [assistantSeedPrompt, setAssistantSeedPrompt] = useState('');

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('scamshield_theme', theme);
    } catch {
      // Ignore storage error in restricted iframes
    }
  }, [theme]);

  const navigate = useCallback((nextPage: AppPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadUserContext = useCallback(async (firebaseUser: User) => {
    setScansLoading(true);
    try {
      const [loadedProfile, adminFlag] = await Promise.all([
        ensureUserProfile(firebaseUser),
        checkIsAdmin(firebaseUser),
      ]);
      setProfile(loadedProfile);
      setIsAdmin(adminFlag);
      setLanguageState(loadedProfile.preferredLanguage);
      setSaveConsent(loadedProfile.saveHistoryConsent);
      setRedactBeforeSave(loadedProfile.redactSensitiveBeforeSave);
      if (loadedProfile.theme === 'light' || loadedProfile.theme === 'dark') {
        setTheme(loadedProfile.theme);
      }

      if (firebaseUser.emailVerified) {
        const cloudScans = await fetchUserScanHistory(firebaseUser.uid);
        setScans(cloudScans);
      }
    } catch (err) {
      console.error('Error hydrating user profile/scans:', err);
    } finally {
      setScansLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserContext(firebaseUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setScans([]);
      }
    });
    return unsubscribe;
  }, [loadUserContext]);

  const setThemeMode = useCallback(
    (mode: 'light' | 'dark') => {
      setTheme(mode);
      if (user && user.emailVerified) {
        void updateUserPreferences(user, { theme: mode });
      }
    },
    [user]
  );

  const toggleTheme = useCallback(() => {
    setThemeMode(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setThemeMode]);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      if (user && user.emailVerified) {
        void updateUserPreferences(user, { preferredLanguage: lang });
      }
    },
    [user]
  );

  const updatePrivacyConsent = useCallback(
    async (saveHistory: boolean, redactSensitive: boolean) => {
      setSaveConsent(saveHistory);
      setRedactBeforeSave(redactSensitive);
      if (user && user.emailVerified) {
        await updateUserPreferences(user, {
          saveHistoryConsent: saveHistory,
          redactSensitiveBeforeSave: redactSensitive,
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                saveHistoryConsent: saveHistory,
                redactSensitiveBeforeSave: redactSensitive,
              }
            : prev
        );
      }
    },
    [user]
  );

  const recordScanResult = useCallback(
    async (
      scanType: ScanType,
      scanLang: SupportedLanguage,
      rawInput: string,
      analysis: ScamAnalysisResult
    ): Promise<ScanRecord> => {
      if (user && user.emailVerified && saveConsent) {
        const saved = await saveScanRecordToCloud({
          user,
          scanType,
          language: scanLang,
          rawInput,
          analysis,
          redactSensitive: redactBeforeSave,
        });
        setScans((prev) => [saved, ...prev]);
        setSelectedReport(saved);
        return saved;
      }

      const sessionRecord: ScanRecord = {
        scanId: `session_${Date.now()}`,
        userId: user?.uid || 'guest',
        scanType,
        language: scanLang,
        inputPreview: rawInput.trim().slice(0, 220),
        riskScore: analysis.risk_score,
        riskLevel: analysis.risk_level,
        confidence: analysis.confidence,
        threatCategory: analysis.threat_category,
        summary: analysis.summary,
        redFlags: analysis.red_flags,
        potentialConsequences: analysis.potential_consequences,
        recommendedActions: analysis.recommended_actions,
        verificationRequired: analysis.verification_required,
        uncertaintyNote: analysis.uncertainty_note,
        indiaContextFlags: analysis.india_context_flags,
        urlInspectionSummary: analysis.url_inspection
          ? `${analysis.url_inspection.hostname} · HTTPS:${analysis.url_inspection.isHttps ? 'Yes' : 'No'} · Probe:${analysis.url_inspection.reachabilityStatus} · SafeBrowsing:${analysis.url_inspection.safeBrowsingStatus}`
          : undefined,
        createdAt: new Date().toISOString(),
        source: 'session',
      };
      setScans((prev) => [sessionRecord, ...prev]);
      setSelectedReport(sessionRecord);
      return sessionRecord;
    },
    [user, saveConsent, redactBeforeSave]
  );

  const removeScan = useCallback(
    async (scanId: string) => {
      const target = scans.find((s) => s.scanId === scanId);
      setScans((prev) => prev.filter((s) => s.scanId !== scanId));
      if (selectedReport?.scanId === scanId) {
        setSelectedReport(null);
      }
      if (user && user.emailVerified && target?.source === 'cloud') {
        await deleteCloudScan(user, scanId);
      }
    },
    [scans, selectedReport, user]
  );

  const refreshScans = useCallback(async () => {
    if (!user || !user.emailVerified) return;
    setScansLoading(true);
    try {
      const items = await fetchUserScanHistory(user.uid);
      setScans(items);
    } finally {
      setScansLoading(false);
    }
  }, [user]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadUserContext(user);
  }, [user, loadUserContext]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setPage('landing');
  }, []);

  return (
    <AppContext.Provider
      value={{
        page,
        navigate,
        user,
        authReady,
        profile,
        isAdmin,
        theme,
        toggleTheme,
        setThemeMode,
        language,
        setLanguage,
        scans,
        scansLoading,
        selectedReport,
        setSelectedReport,
        saveConsent,
        redactBeforeSave,
        updatePrivacyConsent,
        recordScanResult,
        removeScan,
        refreshScans,
        refreshProfile,
        logout,
        assistantSeedPrompt,
        setAssistantSeedPrompt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
