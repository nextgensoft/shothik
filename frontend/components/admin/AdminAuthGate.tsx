'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  KeyRound,
  ArrowRight,
  Lock,
  RefreshCw,
  Key,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/admin-context';
import { Button } from '@/components/ui/Button';

export function AdminAuthGate() {
  const { requestOtp, verifyOtp, loginWithKey, showToast } = useAdminAuth();
  const [authMode, setAuthMode] = useState<'OTP' | 'KEY'>('KEY');

  // Form inputs
  const [email, setEmail] = useState('shahjahan.rasell@gmail.com');
  const [code, setCode] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [step, setStep] = useState<'EMAIL' | 'OTP'>('EMAIL');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid administrator email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await requestOtp(email);
      if (res.success) {
        setStep('OTP');
        showToast(res.message, 'info');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to request verification code. Please verify email authorization.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!code || code.trim().length !== 6) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email, code);
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginWithKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid administrator email address.');
      return;
    }
    if (!adminKey || adminKey.trim().length < 4) {
      setErrorMessage('Please enter the master administrator security key.');
      return;
    }

    setLoading(true);
    try {
      await loginWithKey(email, adminKey);
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please check your master security key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center p-4 selection:bg-rose-500 selection:text-white">
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-radial-at-c from-zinc-900 via-slate-950 to-slate-950 pointer-events-none" />

      <div className="w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative z-10 space-y-6">
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-950 flex items-center justify-center shadow-lg font-black text-2xl font-siliguri">
            স
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white font-mono">
              shothik.ops
            </h1>
            <p className="text-xs text-zinc-400 font-sans">
              Restricted Operations Center • Forensic Accountability
            </p>
          </div>
        </div>

        {/* Authentication Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setAuthMode('KEY');
              setErrorMessage(null);
            }}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authMode === 'KEY'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Key size={13} />
            <span>Master Key</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('OTP');
              setErrorMessage(null);
            }}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authMode === 'OTP'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Mail size={13} />
            <span>Email OTP</span>
          </button>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-sans">{errorMessage}</span>
          </div>
        )}

        {/* ─── Mode 1: Master Security Key ─── */}
        {authMode === 'KEY' && (
          <form onSubmit={handleLoginWithKey} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-300 font-mono uppercase tracking-wider">
                ADMINISTRATOR EMAIL
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@shothik.dev"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 font-sans"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-300 font-mono uppercase tracking-wider">
                MASTER SECURITY KEY
              </label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="password"
                  required
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 font-mono"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full justify-center bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs py-3 rounded-xl shadow-lg transition-all"
            >
              {loading ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <>
                  <span>Authorize Secure Session</span>
                  <ArrowRight size={15} className="ml-1.5" />
                </>
              )}
            </Button>
          </form>
        )}

        {/* ─── Mode 2: Email OTP ─── */}
        {authMode === 'OTP' && step === 'EMAIL' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-300 font-mono uppercase tracking-wider">
                ADMINISTRATOR EMAIL
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@shothik.dev"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 font-sans"
                />
              </div>
              <p className="text-[11px] text-zinc-500 font-sans">
                A 6-digit one-time passcode will be dispatched to this email.
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full justify-center bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs py-3 rounded-xl shadow-lg transition-all"
            >
              {loading ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <>
                  <span>Request One-Time Passcode</span>
                  <ArrowRight size={15} className="ml-1.5" />
                </>
              )}
            </Button>
          </form>
        )}

        {authMode === 'OTP' && step === 'OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-400 space-y-1">
              <div>Passcode dispatched to <strong className="text-zinc-200">{email}</strong></div>
              <button
                type="button"
                onClick={() => {
                  setStep('EMAIL');
                  setErrorMessage(null);
                }}
                className="text-zinc-300 hover:text-white underline font-semibold block"
              >
                Change email address
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-300 font-mono uppercase tracking-wider">
                6-DIGIT VERIFICATION PASSCODE
              </label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="849201"
                  className="w-full pl-10 pr-3.5 py-2.5 text-base font-mono tracking-widest bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-400"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full justify-center bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs py-3 rounded-xl shadow-lg transition-all"
            >
              {loading ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <>
                  <span>Authenticate & Enter</span>
                  <ArrowRight size={15} className="ml-1.5" />
                </>
              )}
            </Button>
          </form>
        )}

        {/* Footer Security Notice */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
          <div className="flex items-center gap-1.5">
            <Lock size={12} className="text-emerald-500" />
            <span>256-Bit TLS Session</span>
          </div>
          <a
            href="/"
            className="text-zinc-400 hover:text-zinc-200 flex items-center gap-1 font-sans transition-colors"
          >
            <span>Public Site</span>
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </div>
  );
}
