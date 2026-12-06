import { useEffect, useState } from 'react';
import { Lock, Trash2, CheckCircle2, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  deleteAllCloudScans,
  fetchUserAuditLogs,
} from '../services/firestoreService';

export function PrivacySettingsPage() {
  const {
    user,
    saveConsent,
    redactBeforeSave,
    updatePrivacyConsent,
    scans,
    refreshScans,
  } = useApp();

  const [auditLogs, setAuditLogs] = useState<
    Array<{ logId: string; action: string; resourceType: string; createdAt: string }>
  >([]);
  const [purging, setPurging] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user && user.emailVerified) {
      void fetchUserAuditLogs(user.uid).then(setAuditLogs).catch(() => {});
    }
  }, [user, scans.length]);

  const handleToggleConsent = async () => {
    await updatePrivacyConsent(!saveConsent, redactBeforeSave);
    setNotice(
      !saveConsent
        ? 'Scan history saving enabled with your chosen redaction rules.'
        : 'Scan history cloud saving paused. New scans remain session-only.'
    );
  };

  const handleToggleRedaction = async () => {
    await updatePrivacyConsent(saveConsent, !redactBeforeSave);
    setNotice(
      !redactBeforeSave
        ? 'Automatic OTP, card, and 12-digit ID redaction enabled before cloud writes.'
        : 'Automatic redaction disabled for saved scan previews.'
    );
  };

  const handlePurgeScans = async () => {
    if (!user || !user.emailVerified) return;
    setPurging(true);
    try {
      const cloudIds = scans.filter((s) => s.source === 'cloud').map((s) => s.scanId);
      await deleteAllCloudScans(user, cloudIds);
      await refreshScans();
      setNotice('All saved cloud scan records have been permanently deleted.');
    } finally {
      setPurging(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Privacy &amp; Security Center
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Control data retention, automatic redaction, server-side key isolation, and privacy-preserving audit logs.
        </p>
      </div>

      {notice && (
        <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/30 p-3 flex items-center gap-2 text-xs text-blue-800 dark:text-cyan-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Consent & Retention Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Save Scan History to Cloud Account
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              When disabled, analyzed messages stay exclusively in browser memory for your current session and are never persisted to Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleToggleConsent()}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              saveConsent
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {saveConsent ? 'Enabled' : 'Paused (Session Only)'}
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Redact OTPs, Card Numbers &amp; 12-Digit IDs Before Storage
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Automatically masks numeric OTPs, PINs, card digits, and 12-digit ID patterns and caps stored snippets at 290 characters.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleToggleRedaction()}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              redactBeforeSave
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {redactBeforeSave ? 'Redaction Active' : 'Redaction Off'}
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Clear All Stored Scan History
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Delete every persisted scan report owned by your account in Cloud Firestore.
            </p>
          </div>
          <button
            type="button"
            disabled={!user || !user.emailVerified || purging}
            onClick={() => void handlePurgeScans()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {purging ? 'Deleting...' : 'Delete Saved Scans'}
          </button>
        </div>
      </div>

      {/* Security Architecture Verification */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Lock className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          Platform Security Safeguards
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {[
            {
              title: 'Server-Side Gemini AI Execution',
              desc: 'All AI analysis requests run exclusively on the Node/Express backend. API credentials are never bundled into frontend code.',
            },
            {
              title: 'SSRF-Guarded URL Inspector',
              desc: 'URL probes block private, loopback, and metadata IP ranges and re-validate every HTTP redirect hop safely.',
            },
            {
              title: 'Prompt-Injection Sandboxing',
              desc: 'Untrusted messages are isolated in structured delimiters and validated against a strict JSON schema.',
            },
            {
              title: 'Zero-Trust Firestore Rules',
              desc: 'Enforces owner-scoped list queries, verified email checks, PII subcollection isolation, and strict payload bounds.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
            >
              <div className="font-semibold text-slate-900 dark:text-white">{item.title}</div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy-Preserving Audit Logs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Shield className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          Account Security Audit Trail (No Message Content Logged)
        </div>

        {!user || !user.emailVerified ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sign in with a verified account to view your security audit trail.
          </p>
        ) : auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No audit events recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-medium">Timestamp</th>
                  <th className="py-2 pr-4 font-medium">Action</th>
                  <th className="py-2 font-medium">Resource</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                {auditLogs.slice(0, 12).map((log) => (
                  <tr key={log.logId}>
                    <td className="py-2 pr-4 text-slate-500 dark:text-slate-400 tabular-nums">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-4 text-slate-900 dark:text-slate-100">{log.action}</td>
                    <td className="py-2 text-slate-600 dark:text-slate-300">{log.resourceType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
