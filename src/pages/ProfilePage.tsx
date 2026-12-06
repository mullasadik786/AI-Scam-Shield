import React, { useState } from 'react';
import { deleteUser } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  deleteUserFirestoreData,
  updateUserPreferences,
} from '../services/firestoreService';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../types/scamShield';

export function ProfilePage() {
  const { user, profile, theme, setThemeMode, language, setLanguage, refreshProfile, navigate } =
    useApp();

  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  if (!user) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4 max-w-xl mx-auto">
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Sign In to Manage Your Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Create an account or sign in with Google to persist your preferred language, theme, and encrypted cloud scan history.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      if (user.emailVerified) {
        await updateUserPreferences(user, {
          displayName: displayName.trim() || 'Shield User',
          preferredLanguage: language,
          theme,
        });
        await refreshProfile();
        setStatusMsg('Profile preferences updated.');
      } else {
        setStatusMsg('Local session preferences updated. Verify email to save to cloud.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAccountDelete = async () => {
    setDeleteError('');
    try {
      if (user.emailVerified) {
        await deleteUserFirestoreData(user);
      }
      await deleteUser(user);
      navigate('landing');
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? `${err.message}. For security, Firebase requires recent sign-in before deleting an account.`
          : 'Unable to delete account.'
      );
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          User Profile &amp; Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your identity, output language, interface theme, and account lifecycle.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={100}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <input
              type="text"
              readOnly
              value={user.email || ''}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-500 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Preferred Analysis Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Interface Theme
            </label>
            <div className="flex items-center gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`flex-1 py-1.5 rounded-md text-xs font-medium ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`flex-1 py-1.5 rounded-md text-xs font-medium ${
                  theme === 'dark'
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Dark Mode
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          Verification Status:{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {user.emailVerified ? 'Verified Account' : 'Pending Email Verification'}
          </span>{' '}
          <span aria-hidden="true">·</span> Role:{' '}
          <span className="font-mono">{profile?.role || 'user'}</span>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Account Deletion Zone */}
      <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Delete Account &amp; Data
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Permanently deletes your profile preferences, private email record, and all saved scan reports from Cloud Firestore and Firebase Authentication.
            </p>
          </div>
        </div>

        {deleteError && (
          <p className="text-xs text-red-600 dark:text-red-400">{deleteError}</p>
        )}

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete My Account
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleAccountDelete()}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
            >
              Confirm Permanent Deletion
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
