import { useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  ArrowUpRight,
  ShieldCheck,
  Lightbulb,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_CYBER_TIPS } from '../data/educationData';
import {
  ActivityTrendChart,
  buildWeeklyTrendFromScans,
  CategoryDistributionChart,
  getRiskMeta,
} from '../components/RiskVisuals';

export function DashboardPage() {
  const { user, profile, scans, scansLoading, navigate, setSelectedReport, language } = useApp();
  const [tipIndex, setTipIndex] = useState(0);
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');

  const stats = useMemo(() => {
    const total = scans.length;
    const threats = scans.filter((s) => s.riskScore >= 30).length;
    const highRisk = scans.filter((s) => s.riskScore >= 60).length;
    const critical = scans.filter((s) => s.riskScore >= 80).length;
    return { total, threats, highRisk, critical };
  }, [scans]);

  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of scans) {
      counts.set(s.threatCategory, (counts.get(s.threatCategory) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [scans]);

  const trendPoints = useMemo(() => {
    if (timeframe === 'weekly') {
      return buildWeeklyTrendFromScans(scans);
    }
    // Monthly 4-week buckets
    const weeks = [
      { label: 'Wk 1', total: 0, threats: 0 },
      { label: 'Wk 2', total: 0, threats: 0 },
      { label: 'Wk 3', total: 0, threats: 0 },
      { label: 'Wk 4', total: 0, threats: 0 },
    ];
    const now = Date.now();
    for (const s of scans) {
      const ageDays = Math.floor((now - new Date(s.createdAt).getTime()) / 86_400_000);
      const idx = Math.max(0, Math.min(3, 3 - Math.floor(ageDays / 7)));
      weeks[idx].total += 1;
      if (s.riskScore >= 60) weeks[idx].threats += 1;
    }
    return weeks;
  }, [scans, timeframe]);

  const firstName =
    profile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Analyst';

  return (
    <div className="space-y-6">
      {/* Welcome & Start New Scan */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {firstName}
          </h1>
          <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
            <Lightbulb className="w-4 h-4 text-blue-600 dark:text-cyan-400 mt-0.5 shrink-0" />
            <p className="leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-white">Daily Cyber Tip: </span>
              {DAILY_CYBER_TIPS[tipIndex]}
            </p>
            <button
              type="button"
              onClick={() => setTipIndex((i) => (i + 1) % DAILY_CYBER_TIPS.length)}
              title="Next cybersecurity tip"
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('assistant')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Ask ScamShield Guardian
          </button>
          <button
            type="button"
            onClick={() => navigate('scan-message')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Start New Scan
          </button>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Scans Performed</div>
          <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {stats.total}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Active language: {language}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Threats Detected (30+)</div>
          <div className="font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {stats.threats}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Medium, High, or Critical signals
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">High &amp; Critical Alerts</div>
          <div className="font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
            {stats.highRisk}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.critical} critical (80–100)
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Protected Account Status</div>
          <div className="font-mono text-xl font-bold text-slate-900 dark:text-white truncate">
            {user ? (user.emailVerified ? 'Verified Sync' : 'Verify Email') : 'Session Mode'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {user ? 'Cloud history ready' : 'Sign in to sync across devices'}
          </div>
        </div>
      </div>

      {/* Charts: Activity Trends + Threat Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Activity &amp; Risk Trends
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scans vs. high-risk detections over time
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  timeframe === 'weekly'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  timeframe === 'monthly'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <ActivityTrendChart points={trendPoints} />
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Threat Category Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown from your analyzed submissions
            </p>
          </div>
          <CategoryDistributionChart data={categoryDistribution} />
        </div>
      </div>

      {/* Recent Scan History + Security Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Scan History
            </h2>
            <button
              type="button"
              onClick={() => navigate('history')}
              className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
            >
              View All
            </button>
          </div>

          {scansLoading ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-11 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : scans.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No scans recorded yet. Submit a suspicious message, URL, email, or job offer to inspect its risk signals.
              </p>
              <button
                type="button"
                onClick={() => navigate('scan-message')}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Run First Scan
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Type</th>
                    <th className="py-2.5 pr-4 font-medium">Preview</th>
                    <th className="py-2.5 pr-4 font-medium">Category</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Score</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {scans.slice(0, 6).map((item) => {
                    const meta = getRiskMeta(item.riskLevel);
                    return (
                      <tr
                        key={item.scanId}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 pr-4 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {item.scanType}
                        </td>
                        <td className="py-3 pr-4 text-slate-800 dark:text-slate-200 max-w-[220px] truncate">
                          {item.inputPreview}
                        </td>
                        <td className={`py-3 pr-4 font-medium whitespace-nowrap ${meta.textClass}`}>
                          {item.threatCategory.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                          {item.riskScore}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReport(item);
                              navigate('report');
                            }}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline font-medium"
                          >
                            Inspect
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            Security Recommendations
          </div>
          <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <li className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-white block mb-0.5">
                Verify before entering UPI PINs
              </strong>
              Decline collect requests from buyers and never scan a QR code to receive funds.
            </li>
            <li className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <strong className="text-slate-900 dark:text-white block mb-0.5">
                Enable sensitive token redaction
              </strong>
              Keep automatic OTP and card-number redaction active in Privacy Settings before cloud saving.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white block mb-0.5">
                Use official 1930 escalation
              </strong>
              Report financial fraud rapidly at <span className="font-mono">cybercrime.gov.in</span> or Helpline <span className="font-mono">1930</span>.
            </li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('scan-url')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              Check URL
            </button>
            <button
              type="button"
              onClick={() => navigate('india-help')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              India 1930 Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
