import {
  Download,
  MessageSquareText,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Globe,
  Shield,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportScanReportToPdf } from '../services/pdfExport';
import type { ScamAnalysisResult, ScanRecord, UrlInspectionResult } from '../types/scamShield';
import { getRiskMeta, RiskScoreGauge } from './RiskVisuals';

interface Props {
  report: ScanRecord;
  urlInspection?: UrlInspectionResult | null;
  extractedUrls?: string[];
  latencyMs?: number;
  preScanWarnings?: string[];
  compact?: boolean;
}

export function AnalysisResultCard({
  report,
  urlInspection,
  extractedUrls,
  latencyMs,
  preScanWarnings,
  compact = false,
}: Props) {
  const { navigate, setSelectedReport, setAssistantSeedPrompt } = useApp();
  const riskMeta = getRiskMeta(report.riskLevel);

  const handleAskGuardian = () => {
    setAssistantSeedPrompt(
      `I just scanned a ${report.scanType.toLowerCase()} classified as ${report.riskLevel} (${report.riskScore}/100, category ${report.threatCategory}). Summary: "${report.summary}". What exact verification or safety steps should I take next?`
    );
    navigate('assistant');
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <RiskScoreGauge score={report.riskScore} level={report.riskLevel} />

        <div className="flex flex-col items-start md:items-end gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {report.threatCategory.replace(/_/g, ' ')}
            </span>
            <span aria-hidden="true">·</span>
            <span>Confidence: {report.confidence}</span>
            <span aria-hidden="true">·</span>
            <span>Language: {report.language}</span>
            {typeof latencyMs === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{latencyMs} ms</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => exportScanReportToPdf(report)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={handleAskGuardian}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              Ask ScamShield Guardian
            </button>
            {compact && (
              <button
                type="button"
                onClick={() => {
                  setSelectedReport(report);
                  navigate('report');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-blue-700 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
              >
                Full Report
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Assessment summary */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Explainable Assessment
        </h3>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {report.summary}
        </p>
      </div>

      {/* Non-guarantee & uncertainty communication */}
      <div className={`rounded-lg border p-4 flex items-start gap-3 ${riskMeta.surfaceClass}`}>
        <Info className={`w-4 h-4 mt-0.5 shrink-0 ${riskMeta.textClass}`} />
        <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white">
            Risk Assessment Notice (Not a Guarantee)
          </p>
          <p>{report.uncertaintyNote}</p>
        </div>
      </div>

      {/* Deterministic Pre-Scan Forensic Warnings */}
      {preScanWarnings && preScanWarnings.length > 0 && (
        <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-800 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Deterministic Security Forensics ({preScanWarnings.length} triggered)
          </div>
          <ul className="space-y-1 text-xs text-red-700 dark:text-red-200">
            {preScanWarnings.map((w, idx) => (
              <li key={idx} className="leading-relaxed">
                • {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* URL Inspection telemetry when present */}
      {urlInspection && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Globe className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              Server-Side Safe URL Inspection
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {urlInspection.reachabilityStatus}
              {urlInspection.httpStatus ? ` (HTTP ${urlInspection.httpStatus})` : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Host</div>
              <div className="font-mono text-slate-900 dark:text-slate-100 truncate">
                {urlInspection.hostname}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">HTTPS Encryption</div>
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {urlInspection.isHttps ? 'Enabled (HTTPS)' : 'Missing (Plain HTTP)'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">URL Shortener / Punycode</div>
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {urlInspection.isUrlShortener ? 'Shortener Detected' : 'No Shortener'} ·{' '}
                {urlInspection.isPunycode ? 'Punycode (xn--)' : 'ASCII'}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Safe Browsing Feed</div>
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {urlInspection.safeBrowsingStatus === 'UNAVAILABLE_NOT_CONFIGURED'
                  ? 'Unavailable (Not Configured)'
                  : urlInspection.safeBrowsingStatus}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">{urlInspection.safeBrowsingNote}</p>

          {urlInspection.redirectChain.length > 1 && (
            <div className="text-xs space-y-1">
              <div className="font-medium text-slate-700 dark:text-slate-300">
                Redirect Chain ({urlInspection.redirectChain.length} hops):
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                {urlInspection.redirectChain.join(' -> ')}
              </div>
            </div>
          )}

          {urlInspection.structuralWarnings.length > 0 && (
            <ul className="space-y-1 text-xs text-amber-700 dark:text-amber-300">
              {urlInspection.structuralWarnings.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!urlInspection && report.urlInspectionSummary && (
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2.5">
          URL Snapshot: {report.urlInspectionSummary}
        </div>
      )}

      {extractedUrls && extractedUrls.length > 0 && !urlInspection && (
        <div className="text-xs text-slate-600 dark:text-slate-400">
          Extracted Links (not visited): <span className="font-mono">{extractedUrls.join(', ')}</span>
        </div>
      )}

      {/* Detected Red Flags */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Detected Warning Signals &amp; Evidence ({report.redFlags.length})
        </h3>
        {report.redFlags.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No strong scam patterns were extracted from the provided text. Independent verification is still recommended before sharing credentials or money.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {report.redFlags.map((flag, idx) => (
              <div key={idx} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {flag.signal}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    Signal {idx + 1}
                  </span>
                </div>
                <p className="text-xs font-mono text-blue-700 dark:text-cyan-400 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800">
                  Evidence: “{flag.evidence}”
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {flag.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Consequences + Recommended Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {report.potentialConsequences.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Potential Consequences
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {report.potentialConsequences.map((item, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2.5">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Recommended Protective Actions
          </h4>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
            {report.recommendedActions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 mt-0.5 shrink-0" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* India Cyber Safety block if triggered */}
      {report.indiaContextFlags.length > 0 && (
        <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-cyan-300">
              <Shield className="w-4 h-4" />
              India Cyber Safety Pattern Detected: {report.indiaContextFlags.join(' · ')}
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">
              If money or UPI credentials were shared, call Helpline <strong className="font-mono">1930</strong> immediately and file a report at <strong className="font-mono">cybercrime.gov.in</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('india-help')}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            India Help Center
          </button>
        </div>
      )}
    </div>
  );
}

export function buildPreviewFromResult(
  scanType: ScanRecord['scanType'],
  language: ScanRecord['language'],
  input: string,
  analysis: ScamAnalysisResult
): ScanRecord {
  return {
    scanId: `preview_${Date.now()}`,
    userId: 'preview',
    scanType,
    language,
    inputPreview: input.slice(0, 240),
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
    createdAt: new Date().toISOString(),
  };
}
