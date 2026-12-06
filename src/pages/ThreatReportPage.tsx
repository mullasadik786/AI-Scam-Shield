import { ArrowLeft, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnalysisResultCard } from '../components/AnalysisResultCard';

export function ThreatReportPage() {
  const { selectedReport, scans, navigate } = useApp();
  const report = selectedReport || scans[0] || null;

  if (!report) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          No Threat Report Selected
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Run a scan on a suspicious message, URL, email, or offer to generate a detailed, exportable forensic report.
        </p>
        <button
          type="button"
          onClick={() => navigate('scan-message')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Start New Scan
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('history')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Scan History
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Detailed Threat Report
          </h1>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            ID: {report.scanId} · {new Date(report.createdAt).toLocaleString()} · {report.scanType}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Analyzed Input Preview
        </div>
        <div className="font-mono text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 break-words">
          {report.inputPreview}
        </div>
      </div>

      <AnalysisResultCard report={report} />
    </div>
  );
}
