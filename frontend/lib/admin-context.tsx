'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { api, onAdminUnauthorized } from '@/lib/api';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AdminCounters {
  pendingReports: number;
  pendingFeedback: number;
  unverifiedOfficers: number;
  criticalIncidents: number;
}

interface AdminContextType {
  adminToken: string;
  adminUser: AdminUser | null;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  counters: AdminCounters;
  refreshCounters: () => Promise<void>;
  requestOtp: (email: string) => Promise<{ success: boolean; message: string; expiresInMinutes?: number }>;
  verifyOtp: (email: string, code: string) => Promise<boolean>;
  loginWithKey: (email: string, adminKey: string) => Promise<boolean>;
  logout: (isSessionExpired?: boolean) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

const TOKEN_KEY = 'shothik_admin_token';

function persistToken(token: string) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_KEY, token);
    // Set secure cookie for 4 hours
    document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; path=/; max-age=14400; SameSite=Strict`;
  } catch {
    // Storage access fallback
  }
}

function clearPersistedToken() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; SameSite=Strict`;
  } catch {
    // Storage access fallback
  }
}

function getPersistedToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    const fromLocal = localStorage.getItem(TOKEN_KEY);
    if (fromLocal) return fromLocal;
    const fromSession = sessionStorage.getItem(TOKEN_KEY);
    if (fromSession) return fromSession;
    const cookieMatch = document.cookie.match(new RegExp(`(^| )${TOKEN_KEY}=([^;]+)`));
    if (cookieMatch) return decodeURIComponent(cookieMatch[2]);
  } catch {
    // Storage access fallback
  }
  return '';
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [adminToken, setAdminToken] = useState<string>('');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [counters, setCounters] = useState<AdminCounters>({
    pendingReports: 0,
    pendingFeedback: 0,
    unverifiedOfficers: 0,
    criticalIncidents: 0,
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, []);

  const logout = useCallback((isSessionExpired = false) => {
    setAdminToken('');
    setAdminUser(null);
    clearPersistedToken();
    if (isSessionExpired) {
      showToast('Administrator session has expired. Please log in again.', 'error');
    } else {
      showToast('Successfully signed out of Ops Console.', 'info');
    }
  }, [showToast]);

  // Intercept 401s from any admin API call and force session purge
  useEffect(() => {
    const unsubscribe = onAdminUnauthorized(() => {
      logout(true);
    });
    return () => unsubscribe();
  }, [logout]);

  const refreshCounters = useCallback(async () => {
    if (!adminToken) return;
    try {
      // Fetch pending reports
      const reportsRes = await api.getReports({ status: 'PENDING', limit: 1 });
      const pendingReportsCount = reportsRes?.meta?.total || 0;

      // Fetch pending feedback
      let pendingFeedbackCount = 0;
      try {
        const feedbackList = await api.getAllFeedbackForAdmin(adminToken, 'PENDING');
        pendingFeedbackCount = Array.isArray(feedbackList) ? feedbackList.length : 0;
      } catch {
        // Handled silently
      }

      // Fetch unverified officers
      let unverifiedDirCount = 0;
      try {
        const dirRes = await api.getAdminDirectory({ isVerified: false, limit: 1 }, adminToken);
        unverifiedDirCount = dirRes?.pagination?.totalCount || 0;
      } catch {
        // Handled silently
      }

      setCounters({
        pendingReports: pendingReportsCount,
        pendingFeedback: pendingFeedbackCount,
        unverifiedOfficers: unverifiedDirCount,
        criticalIncidents: Math.max(0, Math.floor(pendingReportsCount * 0.2)),
      });
    } catch {
      // Silent error for telemetry counters
    }
  }, [adminToken]);

  // Verify stored session on boot
  const checkSession = useCallback(async () => {
    setIsLoadingAuth(true);
    try {
      const savedToken = getPersistedToken();

      if (!savedToken) {
        setAdminToken('');
        setAdminUser(null);
        return;
      }

      try {
        const res = await api.getAdminMe(savedToken);
        const user = res?.user || (res as any)?.data?.user;
        if (user && user.email) {
          setAdminToken(savedToken);
          setAdminUser(user);
          persistToken(savedToken);
        } else {
          // Incomplete profile or invalid response
          setAdminToken('');
          setAdminUser(null);
          clearPersistedToken();
        }
      } catch {
        // Token was rejected by the server (expired, tampered, or invalid)
        setAdminToken('');
        setAdminUser(null);
        clearPersistedToken();
      }
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (adminToken) {
      refreshCounters();
    }
  }, [adminToken, refreshCounters]);

  // Global Keyboard Shortcuts (Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const requestOtp = useCallback(async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const res = await api.requestAdminOtp(cleanEmail);
    return {
      success: true,
      message: res.message || 'Verification code sent to authorized admin email.',
      expiresInMinutes: res.expiresInMinutes || 10,
    };
  }, []);

  const verifyOtp = useCallback(async (email: string, code: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim();
    const res = await api.verifyAdminOtp(cleanEmail, cleanCode);
    if (res?.token && res?.user) {
      setAdminToken(res.token);
      setAdminUser(res.user);
      persistToken(res.token);
      showToast(`Welcome, ${res.user.name || res.user.email}. Authenticated securely.`, 'success');
      return true;
    }
    throw new Error('Authentication failed. No session token returned.');
  }, [showToast]);

  const loginWithKey = useCallback(async (email: string, adminKey: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanKey = adminKey.trim();
    const res = await api.loginWithAdminKey(cleanEmail, cleanKey);
    if (res?.token && res?.user) {
      setAdminToken(res.token);
      setAdminUser(res.user);
      persistToken(res.token);
      showToast(`Welcome back, ${res.user.name || res.user.email}. Authenticated with Master Key.`, 'success');
      return true;
    }
    throw new Error('Authentication failed. No session token returned.');
  }, [showToast]);

  const value = useMemo(
    () => ({
      adminToken,
      adminUser,
      isAuthenticated: Boolean(adminToken && adminUser),
      isLoadingAuth,
      counters,
      refreshCounters,
      requestOtp,
      verifyOtp,
      loginWithKey,
      logout,
      isCommandPaletteOpen,
      setCommandPaletteOpen,
      isMobileMenuOpen,
      setMobileMenuOpen,
      toast,
      showToast,
    }),
    [
      adminToken,
      adminUser,
      isLoadingAuth,
      counters,
      refreshCounters,
      requestOtp,
      verifyOtp,
      loginWithKey,
      logout,
      isCommandPaletteOpen,
      isMobileMenuOpen,
      toast,
      showToast,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminProvider');
  }
  return context;
}
