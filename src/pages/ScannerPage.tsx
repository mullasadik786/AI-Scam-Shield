import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SUPPORTED_LANGUAGES,
  type ScamAnalysisResult,
  type ScanRecord,
  type ScanType,
  type SupportedLanguage,
} from '../types/scamShield';
import { AnalysisResultCard } from '../components/AnalysisResultCard';
import {
  detectClientSensitiveInput,
  redactClientSensitiveInput,
} from '../utils/clientSecurity';

interface ScannerConfig {
  title: string;
  subtitle: string;
  inputLabel: string;
  placeholder: string;
  samples: Array<{ label: string; language?: SupportedLanguage; senderInfo?: string; subject?: string; metadata?: string; content: string }>;
}

const SCANNER_CONFIGS: Record<ScanType, ScannerConfig> = {
  MESSAGE: {
    title: 'Message & QR-Link Scam Scanner',
    subtitle:
      'Analyze suspicious SMS, WhatsApp, Telegram, social media, or QR-decoded messages across 8 languages.',
    inputLabel: 'Paste suspicious message text',
    placeholder:
      'Paste the SMS, WhatsApp message, Telegram offer, or UPI payment prompt here...',
    samples: [
      {
        label: 'Fake KYC SMS',
        language: 'English',
        content:
          'Dear customer, your SBI YONO account will be suspended within 2 hours due to incomplete PAN KYC. Update immediately at https://sbi-kyc-demo.example.xyz/login or call +91-9800000001.',
      },
      {
        label: 'UPI QR Trap',
        language: 'English',
        content:
          'I am army officer buying your sofa on OLX. Scan this QR code and enter your UPI PIN to receive Rs 12,000 advance right now.',
      },
      {
        label: 'Hindi Electricity Threat',
        language: 'Hindi',
        content:
          'प्रिय ग्राहक, आपका बिजली बिल अपडेट न होने के कारण आज रात 9:30 बजे बिजली काट दी जाएगी। तुरंत हमारे अधिकारी 9800000002 पर कॉल करें और AnyDesk ऐप इंस्टॉल करें।',
      },
      {
        label: 'Legitimate Notice',
        language: 'English',
        content:
          'Your OTP for card transaction is 482910. Never share this OTP with anyone including bank employees. If not initiated by you, call official bank helpline.',
      },
    ],
  },
  URL: {
    title: 'Safe Website & URL Scanner',
    subtitle:
      'Inspect domain structure, misspelled brand lookalikes, URL shorteners, HTTPS, and server-side redirects without opening the link in your browser.',
    inputLabel: 'Enter website URL to inspect safely',
    placeholder: 'https://example-login-verify.xyz/account',
    samples: [
      {
        label: 'Lookalike Banking Domain',
        content: 'http://hdfc-kyc-verify-demo.xyz/netbanking/login',
      },
      {
        label: 'Shortened Link Example',
        content: 'https://bit.ly/3xDemoVerifyLink',
      },
      {
        label: 'Official Gov Portal',
        content: 'https://cybercrime.gov.in/',
      },
    ],
  },
  EMAIL: {
    title: 'Email Scam & Phishing Analyzer',
    subtitle:
      'Check sender display-name mismatches, fake invoices, password-reset phishing, and social engineering cues. Header/attachment checks run only on metadata you explicitly supply.',
    inputLabel: 'Paste email body content',
    placeholder: 'Paste the email message text here...',
    samples: [
      {
        label: 'Spoofed HR Invoice',
        senderInfo: '"HR Payroll Desk" <payroll-update@external-mail.example>',
        subject: 'URGENT: Revised Salary & Tax Confirmation Required Today',
        metadata: 'SPF: fail; Reply-To differs from From domain; Attachment listed: Salary_Slip_2026.html',
        content:
          'Hello Employee, your March tax rebate will expire today unless you open the attached HTML verification form and sign in with your corporate password and OTP.',
      },
      {
        label: 'Password Reset Phish',
        senderInfo: '"Account Security" <security@micr0soft-support.example>',
        subject: 'Unusual sign-in detected from unknown location',
        content:
          'We detected an unauthorized login attempt. Click here within 30 minutes to cancel the login by confirming your current password and recovery code.',
      },
    ],
  },
  JOB_OFFER: {
    title: 'Fake Job, Loan & Investment Detector',
    subtitle:
      'Identify fake work-from-home tasks, recruitment registration fees, fake internships, lottery prizes, and predatory loan/investment promises.',
    inputLabel: 'Paste job offer, internship, loan, or prize message',
    placeholder: 'Paste the recruitment message, offer letter text, or investment pitch...',
    samples: [
      {
        label: 'Prepaid Telegram Task Job',
        content:
          'Part-time WFH opportunity! Earn Rs 4,500 daily liking videos and rating hotels on Telegram. Pay Rs 1,500 refundable security deposit via UPI to activate your VIP merchant account.',
      },
      {
        label: 'Fake Lottery Prize',
        content:
          'Congratulations! Your mobile number won Rs 25,00,000 in the Mega Lucky Draw. Transfer Rs 4,999 GST processing fee to claim your prize within 4 hours.',
      },
    ],
  },
  SOCIAL_ENGINEERING: {
    title: 'Social Engineering & Digital Arrest Analyzer',
    subtitle:
      'Detect authority impersonation, fear-based coercion, artificial urgency, and attempts to move conversations onto private encrypted channels.',
    inputLabel: 'Paste conversation transcript or call summary',
    placeholder: 'Describe what the caller/sender said or paste the chat transcript...',
    samples: [
      {
        label: 'Digital Arrest Impersonation',
        content:
          'A caller claiming to be from TRAI & Mumbai Cyber Police told me an illegal FedEx parcel is linked to my Aadhaar. They ordered me to stay on Skype video call under "Digital Arrest", forbade me from telling family, and asked me to transfer Rs 1.5 Lakh to an RBI verification account.',
      },
      {
        label: 'Fake Tech Support Move',
        content:
          'Message from "Official Support": Your account will be permanently deleted in 1 hour. Stop replying here and message our senior technician directly on Telegram @support_desk_verify with your 6-digit login code.',
      },
    ],
  },
};

export function ScannerPage({ scanType }: { scanType: ScanType }) {
  const { language, recordScanResult, saveConsent } = useApp();
  const cfg = SCANNER_CONFIGS[scanType];

  const [content, setContent] = useState('');
  const [scanLang, setScanLang] = useState<SupportedLanguage>(language);
  const [senderInfo, setSenderInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [metadataContext, setMetadataContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latestResult, setLatestResult] = useState<{
    record: ScanRecord;
    raw: ScamAnalysisResult;
  } | null>(null);

  // Reset form smoothly when switching between scanner modules
  useEffect(() => {
    setContent('');
    setSenderInfo('');
    setSubject('');
    setMetadataContext('');
    setError('');
    setLatestResult(null);
    setScanLang(language);
  }, [scanType, language]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (content.trim().length < 4) {
      setError('Please enter at least 4 characters to analyze.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanType,
          content: content.trim(),
          language: scanLang,
          senderInfo: senderInfo.trim() || undefined,
          subject: subject.trim() || undefined,
          metadataContext: metadataContext.trim() || undefined,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }

      const analysis = data as ScamAnalysisResult;
      const savedRecord = await recordScanResult(scanType, scanLang, content.trim(), analysis);
      setLatestResult({ record: savedRecord, raw: analysis });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {cfg.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">{cfg.subtitle}</p>
      </div>

      {/* Input Card */}
      <form
        onSubmit={handleAnalyze}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Load fictional example:
            </span>
            {cfg.samples.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setContent(s.content);
                  if (s.language) setScanLang(s.language);
                  setSenderInfo(s.senderInfo || '');
                  setSubject(s.subject || '');
                  setMetadataContext(s.metadata || '');
                  setError('');
                }}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 dark:hover:border-cyan-500 text-xs text-slate-700 dark:text-slate-300 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="scan-lang"
              className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              Output Language:
            </label>
            <select
              id="scan-lang"
              value={scanLang}
              onChange={(e) => setScanLang(e.target.value as SupportedLanguage)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {scanType === 'EMAIL' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Sender Display Name &amp; Address (optional)
              </label>
              <input
                type="text"
                value={senderInfo}
                onChange={(e) => setSenderInfo(e.target.value)}
                placeholder='"Support Team" <alert@example.com>'
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Subject (optional)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Urgent Account Verification Notice"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Headers / Attachment Filenames (optional — only verified if provided)
              </label>
              <input
                type="text"
                value={metadataContext}
                onChange={(e) => setMetadataContext(e.target.value)}
                placeholder="e.g., SPF: fail; Reply-To: other@domain.xyz; Attachment: invoice.zip"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="scanner-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {cfg.inputLabel}
          </label>
          {scanType === 'URL' ? (
            <input
              id="scanner-input"
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={cfg.placeholder}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          ) : (
            <textarea
              id="scanner-input"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={cfg.placeholder}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          )}
        </div>

        {detectClientSensitiveInput(content).length > 0 && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-amber-800 dark:text-amber-300">
              <strong className="font-semibold">Credential Protection Alert:</strong> Detected{' '}
              {detectClientSensitiveInput(content).join(', ')}. Redact personal digits before scanning.
            </div>
            <button
              type="button"
              onClick={() => setContent((prev) => redactClientSensitiveInput(prev))}
              className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold whitespace-nowrap shrink-0"
            >
              Redact Sensitive Tokens
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>
              {scanType === 'URL'
                ? 'URLs are inspected safely on the server and never opened in your browser.'
                : saveConsent
                  ? 'Consent active: sanitized summary saves to your scan history.'
                  : 'Privacy mode: scan results stay in your current session only.'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {content && (
              <button
                type="button"
                onClick={() => {
                  setContent('');
                  setSenderInfo('');
                  setSubject('');
                  setMetadataContext('');
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Signals...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Risk
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Explainable Output */}
      {latestResult && (
        <AnalysisResultCard
          report={latestResult.record}
          urlInspection={latestResult.raw.url_inspection}
          extractedUrls={latestResult.raw.extracted_urls}
          latencyMs={latestResult.raw.latency_ms}
          preScanWarnings={latestResult.raw.pre_scan_warnings}
          compact
        />
      )}
    </div>
  );
}
