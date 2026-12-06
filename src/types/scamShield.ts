export type ScanType =
  | 'MESSAGE'
  | 'URL'
  | 'EMAIL'
  | 'JOB_OFFER'
  | 'SOCIAL_ENGINEERING';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type SupportedLanguage =
  | 'English'
  | 'Hindi'
  | 'Telugu'
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Bengali'
  | 'Marathi';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Marathi',
];

export interface RedFlag {
  signal: string;
  evidence: string;
  explanation: string;
}

export interface UrlInspectionResult {
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  isHttps: boolean;
  isIpLiteral: boolean;
  isPunycode: boolean;
  isUrlShortener: boolean;
  suspiciousSubdomains: boolean;
  homoglyphDetected?: boolean;
  suspiciousDownloadExt?: string | null;
  dnsResolvedCount?: number;
  lookalikeBrandMatch: string | null;
  structuralWarnings: string[];
  redirectChain: string[];
  httpStatus: number | null;
  reachabilityStatus: 'REACHABLE' | 'BLOCKED_SSRF' | 'UNREACHABLE' | 'TIMEOUT' | 'NOT_RUN';
  safeBrowsingStatus: 'UNAVAILABLE_NOT_CONFIGURED' | 'CLEAN' | 'FLAGGED' | 'ERROR';
  safeBrowsingNote: string;
}

export interface SecurityAuditCheck {
  id: string;
  name: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  detail: string;
}

export interface SecurityAuditReport {
  checkedAt: string;
  passedCount: number;
  totalCount: number;
  checks: SecurityAuditCheck[];
}

export interface ScamAnalysisResult {
  risk_score: number;
  risk_level: RiskLevel;
  confidence: ConfidenceLevel;
  threat_category: string;
  summary: string;
  red_flags: RedFlag[];
  potential_consequences: string[];
  recommended_actions: string[];
  verification_required: boolean;
  uncertainty_note: string;
  india_context_flags: string[];
  url_inspection?: UrlInspectionResult | null;
  extracted_urls?: string[];
  latency_ms?: number;
  pre_scan_warnings?: string[];
}

export interface ScanRecord {
  scanId: string;
  userId: string;
  scanType: ScanType;
  language: SupportedLanguage;
  inputPreview: string;
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: ConfidenceLevel;
  threatCategory: string;
  summary: string;
  redFlags: RedFlag[];
  potentialConsequences: string[];
  recommendedActions: string[];
  verificationRequired: boolean;
  uncertaintyNote: string;
  indiaContextFlags: string[];
  urlInspectionSummary?: string;
  createdAt: string;
  source?: 'cloud' | 'session';
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  preferredLanguage: SupportedLanguage;
  theme: 'light' | 'dark';
  saveHistoryConsent: boolean;
  redactSensitiveBeforeSave: boolean;
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface QaTestCaseResult {
  id: string;
  category: string;
  label: string;
  expectedScam: boolean;
  predictedScam: boolean | null;
  riskScore: number | null;
  riskLevel: RiskLevel | 'REJECTED' | 'ERROR';
  passed: boolean;
  latencyMs: number;
  notes: string;
}

export interface QaSuiteReport {
  mode: 'heuristic_contract' | 'live_gemini';
  executedAt: string;
  totalCases: number;
  passedCases: number;
  precision: number;
  recall: number;
  f1Score: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
  avgLatencyMs: number;
  cases: QaTestCaseResult[];
}
