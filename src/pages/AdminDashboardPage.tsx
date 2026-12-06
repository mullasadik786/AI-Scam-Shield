import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Lock,
  Play,
  ShieldAlert,
  XCircle,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchAdminAnalytics,
  type AdminTelemetrySummary,
} from '../services/firestoreService';
import { CategoryDistributionChart } from '../components/RiskVisuals';
import type { QaSuiteReport, SecurityAuditReport } from '../types/scamShield';

interface HealthStatus {
  status: string;
  model: string;
  geminiConfigured: boolean;
  safeBrowsingConfigured: boolean;
  uptimeSeconds: number;
  timestamp: string;
}

export function AdminDashboardPage() {
  const { user, isAdmin, navigate } = useApp();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [adminData, setAdminData] = useState<AdminTelemetrySummary | null>(null);
  const [adminError, setAdminError] = useState('');
  const [qaReport, setQaReport] = useState<QaSuiteReport | null>(null);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState('');
  const [securityAudit, setSecurityAudit] = useState<SecurityAuditReport | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  const runSecurityAudit = async () => {
    setAuditLoading(true);
    try {
      const resp = await fetch('/api/security/audit');
      if (resp.ok) {
        setSecurityAudit((await resp.json()) as SecurityAuditReport);
      }
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
    void runSecurityAudit();
  }, []);

  useEffect(() => {
    if (user && isAdmin) {
      fetchAdminAnalytics()
        .then(setAdminData)
        .catch((err) =>
          setAdminError(err instanceof Error ? err.message : 'Unable to load admin analytics.')
        );
    }
  }, [user, isAdmin]);

  const runQa = async (mode: 'heuristic_contract' | 'live_gemini') => {
    setQaLoading(true);
    setQaError('');
    try {
      const resp = await fetch('/api/qa/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'QA suite execution failed.');
      }
      setQaReport(data as QaSuiteReport);
    } catch (err) {
      setQaError(err instanceof Error ? err.message : 'QA suite error.');
    } finally {
      setQaLoading(false);
    }
  };

  const categoryBreakdown = useMemo(() => {
    if (!adminData) return [];
    const counts = new Map<string, number>();
    for (const evt of adminData.telemetryEvents) {
      counts.set(evt.threatCategory, (counts.get(evt.threatCategory) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [adminData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Admin Console &amp; QA Evaluation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Privacy-preserving aggregate analytics, AI service health, and automated quality evaluation suite.
          </p>
        </div>
      </div>

      {/* System Health Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">API Gateway Health</div>
          <div className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
            {health ? health.status.toUpperCase() : 'Checking...'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Uptime: {health ? `${health.uptimeSeconds}s` : '—'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Gemini AI Service</div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white">
            {health?.geminiConfigured ? 'Configured' : 'Key Missing'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Model: {health?.model || 'gemini-4-hydrogen'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Google Safe Browsing</div>
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white">
            {health?.safeBrowsingConfigured ? 'Enabled' : 'Optional / Off'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Clearly labeled when unavailable
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Privacy Isolation</div>
          <div className="font-mono text-lg font-bold text-blue-600 dark:text-cyan-400">
            Zero-Content
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Private user messages hidden from admins
          </div>
        </div>
      </div>

      {/* Role-Based Aggregate Telemetry */}
      {!isAdmin ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Administrator Role Required for Global Telemetry
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Firestore rules enforce RBAC on <span className="font-mono">/threat_telemetry</span>,{' '}
                <span className="font-mono">/users</span>, and <span className="font-mono">/audit_logs</span>. Sign in with a verified administrator account to inspect platform-wide anonymized counts.
              </p>
            </div>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}
        </div>
      ) : adminError ? (
        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-xs text-red-700 dark:text-red-300">
          {adminError}
        </div>
      ) : (
        adminData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Global Threat Categories
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {adminData.telemetryEvents.length} events
                </span>
              </div>
              <CategoryDistributionChart data={categoryBreakdown} />
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Registered User Profiles ({adminData.totalUsers})
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  PII isolated in private subcollection
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-4 font-medium">Display Name</th>
                      <th className="py-2 pr-4 font-medium">Role</th>
                      <th className="py-2 pr-4 font-medium">Language</th>
                      <th className="py-2 font-medium">History Consent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {adminData.usersList.slice(0, 8).map((u) => (
                      <tr key={u.uid}>
                        <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">
                          {u.displayName}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-slate-600 dark:text-slate-300">
                          {u.role}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                          {u.preferredLanguage}
                        </td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">
                          {u.saveHistoryConsent ? 'Opted In' : 'Session Only'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* Live Security Posture Self-Audit */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Runtime Security Self-Audit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verifies SSRF blocking, AI schema enforcement, homoglyph/UPI/prompt-injection guards, and header policies.
            </p>
          </div>
          <button
            type="button"
            disabled={auditLoading}
            onClick={() => void runSecurityAudit()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {auditLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            Re-run Security Audit
          </button>
        </div>

        {securityAudit && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {securityAudit.checks.map((chk) => (
              <div
                key={chk.id}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-500">{chk.id}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      chk.status === 'PASS'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : chk.status === 'WARN'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {chk.status}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {chk.name}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {chk.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Testing & Quality Assurance Runner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Activity className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              QA Evaluation Suite (Synthetic Dataset)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Tests safe messages, phishing, suspicious URLs, fake jobs, fake UPI, Digital Arrest, Hindi/Telugu, prompt injection, invalid input, and malformed AI output handling. Does not claim 100% real-world accuracy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={qaLoading}
              onClick={() => void runQa('heuristic_contract')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-50"
            >
              {qaLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              Run Contract &amp; Heuristic Suite
            </button>
            <button
              type="button"
              disabled={qaLoading}
              onClick={() => void runQa('live_gemini')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              {qaLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              Run Live Gemini Benchmark
            </button>
          </div>
        </div>

        {qaError && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
            {qaError}
          </div>
        )}

        {qaReport && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Passed', val: `${qaReport.passedCases}/${qaReport.totalCases}` },
                { label: 'Precision', val: qaReport.precision.toFixed(3) },
                { label: 'Recall', val: qaReport.recall.toFixed(3) },
                { label: 'F1 Score', val: qaReport.f1Score.toFixed(3) },
                { label: 'False Positive', val: qaReport.falsePositiveRate.toFixed(3) },
                { label: 'Avg Latency', val: `${qaReport.avgLatencyMs} ms` },
              ].map((m) => (
                <div
                  key={m.label}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {m.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-medium">ID</th>
                    <th className="py-2 pr-3 font-medium">Category</th>
                    <th className="py-2 pr-3 font-medium">Scenario</th>
                    <th className="py-2 pr-3 font-medium text-right">Score</th>
                    <th className="py-2 pr-3 font-medium text-right">Latency</th>
                    <th className="py-2 font-medium text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {qaReport.cases.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3 font-mono text-slate-500">{c.id}</td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {c.category}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {c.label}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                        {c.riskScore !== null ? c.riskScore : c.riskLevel}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-500">
                        {c.latencyMs} ms
                      </td>
                      <td className="py-2.5 text-right">
                        {c.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pass
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                            <XCircle className="w-3.5 h-3.5" />
                            Fail
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
