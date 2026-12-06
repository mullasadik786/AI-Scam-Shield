import { useMemo, useState } from 'react';
import {
  Download,
  Search,
  Trash2,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportScanReportToPdf } from '../services/pdfExport';
import { getRiskMeta } from '../components/RiskVisuals';
import type { RiskLevel, ScanType } from '../types/scamShield';

export function ScanHistoryPage() {
  const { scans, scansLoading, removeScan, setSelectedReport, navigate, saveConsent, user } =
    useApp();
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | ScanType>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scans.filter((s) => {
      if (riskFilter !== 'ALL' && s.riskLevel !== riskFilter) return false;
      if (typeFilter !== 'ALL' && s.scanType !== typeFilter) return false;
      if (
        q &&
        !s.inputPreview.toLowerCase().includes(q) &&
        !s.summary.toLowerCase().includes(q) &&
        !s.threatCategory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scans, search, riskFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Scan History
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {user && user.emailVerified
              ? saveConsent
                ? 'Synced securely to your private Firestore vault with sensitive redaction controls.'
                : 'Cloud saving is paused in Privacy Settings. Scans shown here are session-only.'
              : 'Sign in with a verified account to persist scan history across sessions.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('scan-message')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Scan
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by keyword, threat category, or summary..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'ALL' | ScanType)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            aria-label="Filter by scan type"
          >
            <option value="ALL">All Types</option>
            <option value="MESSAGE">Message</option>
            <option value="URL">URL</option>
            <option value="EMAIL">Email</option>
            <option value="JOB_OFFER">Job Offer</option>
            <option value="SOCIAL_ENGINEERING">Social Engineering</option>
          </select>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRiskFilter(lvl)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  riskFilter === lvl
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lvl === 'ALL' ? 'All' : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {scansLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {scans.length === 0
                ? 'No scan records available yet.'
                : 'No scans match your active search or filters.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('scan-message')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              Start a New Scan
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Content Preview</th>
                  <th className="py-3 px-4 font-medium">Risk Classification</th>
                  <th className="py-3 px-4 font-medium text-right">Score</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((item) => {
                  const meta = getRiskMeta(item.riskLevel);
                  return (
                    <tr
                      key={item.scanId}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {item.scanType}
                      </td>
                      <td className="py-3 px-4 text-slate-800 dark:text-slate-200 max-w-xs truncate">
                        {item.inputPreview}
                      </td>
                      <td className={`py-3 px-4 font-medium whitespace-nowrap ${meta.textClass}`}>
                        {meta.label} · {item.threatCategory.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {item.riskScore}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReport(item);
                              navigate('report');
                            }}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline font-medium"
                          >
                            View
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportScanReportToPdf(item)}
                            title="Export PDF report"
                            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void removeScan(item.scanId)}
                            title="Delete record"
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/50 text-slate-500 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
