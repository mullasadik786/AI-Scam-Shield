import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Shield, MailCheck, AlertCircle, ArrowLeft } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const { navigate, user, refreshProfile } = useApp();
  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice('Password reset instructions sent to your email address.');
        setMode('signin');
      } else if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 80) });
        }
        await sendEmailVerification(cred.user);
        setNotice(
          'Account created. Please check your inbox and verify your email to enable cloud scan syncing.'
        );
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        navigate('dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await auth.currentUser.reload();
      await refreshProfile();
      if (auth.currentUser.emailVerified) {
        setNotice('Email verified. Cloud history syncing is now active.');
        navigate('dashboard');
      } else {
        setNotice('Email is not verified yet. Please click the verification link in your inbox.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070D19] flex flex-col justify-center px-6 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to AI Scam Shield
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-600 dark:text-cyan-400">
              <Shield className="w-5 h-5" />
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
                AI Scam Shield
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {mode === 'signin'
                ? 'Sign in to your protection workspace'
                : mode === 'register'
                  ? 'Create your protection account'
                  : 'Reset your password'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sync scan reports, manage privacy consent, and access multilingual threat history.
            </p>
          </div>

          {user && !user.emailVerified && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                <MailCheck className="w-4 h-4 shrink-0" />
                Email verification required for cloud storage
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Signed in as <span className="font-mono">{user.email}</span>. Verify your email or sign in with Google for instant cloud sync.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => sendEmailVerification(user).then(() => setNotice('Verification email resent.'))}
                  className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-medium"
                >
                  Resend Email
                </button>
                <button
                  type="button"
                  onClick={handleRefreshVerification}
                  className="px-3 py-1.5 rounded border border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-medium"
                >
                  I Have Verified
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 p-3 text-xs text-blue-800 dark:text-cyan-300">
              {notice}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center text-xs text-slate-400">
            <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
            <span className="px-3">or with email</span>
            <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {mode !== 'reset' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {loading
                ? 'Processing...'
                : mode === 'signin'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            {mode === 'signin' ? (
              <>
                <button type="button" onClick={() => setMode('register')} className="hover:underline font-medium">
                  Create new account
                </button>
                <button type="button" onClick={() => setMode('reset')} className="hover:underline">
                  Forgot password?
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setMode('signin')} className="hover:underline font-medium">
                Already have an account? Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
