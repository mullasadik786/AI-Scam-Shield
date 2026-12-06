import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Globe,
  Lock,
  Mail,
  MessageSquareWarning,
  Shield,
  ShieldCheck,
  Briefcase,
  UserCheck,
  Moon,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const FAQS = [
  {
    q: 'Does AI Scam Shield guarantee that a low-risk message is 100% safe?',
    a: 'No automated tool can guarantee 100% safety. AI Scam Shield provides a 0–100 explainable risk assessment, lists concrete warning signals, and highlights uncertainty. A low risk score is never proof of safety—always verify financial or credential requests independently.',
  },
  {
    q: 'Does the URL scanner open suspicious links in my browser?',
    a: 'Never. Suspicious URLs are analyzed for structural tricks, brand lookalikes, and shorteners, then probed safely on the server with strict protections against internal network access and without executing page scripts in your browser.',
  },
  {
    q: 'Which languages are supported?',
    a: 'You can submit content and receive plain-language explanations in English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, and Marathi while preserving original scam indicators.',
  },
  {
    q: 'How is my privacy protected when scanning messages?',
    a: 'All Gemini AI analysis happens securely on our backend server. Scan history is only saved to your account when you enable Save History consent, and sensitive OTP, card, or ID numbers are automatically redacted before storage when Redact Sensitive Data is active.',
  },
  {
    q: 'Can AI Scam Shield file a police or cybercrime complaint for me?',
    a: 'No. We never claim to file complaints automatically. When India-specific fraud is detected, we provide direct links to the official National Cyber Crime Reporting Portal (https://cybercrime.gov.in/) and Helpline 1930 with step-by-step instructions.',
  },
];

export function LandingPage() {
  const { navigate, user, theme, toggleTheme } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070D19] text-slate-900 dark:text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#070D19]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            AI Scam Shield
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#how-it-works"
              className="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#protection"
              className="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
            >
              Protection
            </a>
            <a
              href="#india-safety"
              className="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
            >
              India Safety
            </a>
            <a
              href="#faq"
              className="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate(user ? 'dashboard' : 'scan-message')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Dashboard' : 'Scan Now'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-12 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-blue-700 dark:text-cyan-400">
              Think Before You Click. Stay Safe with AI.
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
            >
              Your Digital World Deserves Intelligent Protection.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Detect digital scams before they become costly mistakes. AI Scam Shield analyzes
              suspicious messages, emails, websites and offers, then explains the risks in simple
              language.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('scan-message')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Scan Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Explore Protection
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 relative">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_cyber_shield_1796541693768.jpg"
                  alt="AI Scam Shield cryptographic protection vault architecture"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-center p-8 text-center">
                  <Shield className="w-12 h-12 text-cyan-400 mb-3" />
                  <p className="text-sm font-medium text-slate-200">
                    Explainable Scam Threat Analysis
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                <p className="text-xs font-mono text-cyan-300">Detect · Explain · Prevent · Protect</p>
                <p className="text-sm font-medium mt-1">
                  Evidence-backed 0–100 risk scoring with multilingual guidance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column summary strip below hero split */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Explainable Scoring</div>
            <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              0–100 Scale
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Signals, evidence, and uncertainty clearly separated
            </p>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Multilingual Engine</div>
            <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              8 Languages
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi
            </p>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">URL Sandbox Probe</div>
            <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              Server-Side
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Inspects redirects &amp; lookalike domains safely
            </p>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">India Cyber Help</div>
            <div className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              1930 · Gov.in
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              UPI, KYC, and Digital Arrest detection + reporting links
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl space-y-3 mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How AI Scam Shield Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Four transparent steps from suspicious message submission to practical, verifiable action.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: '01.',
              title: 'Submit Suspicious Content',
              desc: 'Paste an SMS, WhatsApp forward, email, job offer, or website URL in any supported language.',
            },
            {
              num: '02.',
              title: 'Safe Server Inspection',
              desc: 'URLs are structurally parsed for lookalike brands and shorteners without opening them in your browser.',
            },
            {
              num: '03.',
              title: 'Explainable AI Scoring',
              desc: 'Google Gemini evaluates psychological pressure, impersonation, and payment traps against a strict JSON schema.',
            },
            {
              num: '04.',
              title: 'Actionable Guidance',
              desc: 'Review exact red-flag quotes, export a PDF report, consult ScamShield Guardian, or report via 1930.',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
            >
              <div className="font-mono text-sm font-semibold text-blue-600 dark:text-cyan-400">
                {step.num}
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* AI-Powered Detection & Why AI Scam Shield (Asymmetric Bento) */}
      <section id="protection" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI-Powered Detection &amp; Supported Threat Modules
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Purpose-built scanners rather than a generic safe/unsafe label. Every module identifies specific manipulation tactics and communicates uncertainty honestly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
          >
            Open Cyber Safety Learning Center
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => navigate('scan-message')}
            className="md:col-span-2 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-6 space-y-3 transition-colors"
          >
            <div className="flex items-center justify-between">
              <MessageSquareWarning className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                SMS · WhatsApp · Telegram · QR Text
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Message &amp; Multilingual Scam Scanner
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Detects urgency traps, OTP/password harvesting, courier/electricity disconnection threats, and lottery lures across 8 languages while preserving original scam indicators.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('scan-url')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-6 space-y-3 transition-colors"
          >
            <div className="flex items-center justify-between">
              <Globe className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">SSRF-Guarded</span>
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Website &amp; URL Scanner
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Checks domain structure, misspelled banking/payment brands, Punycode, URL shorteners, HTTPS, and server-side redirects safely.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('scan-email')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-6 space-y-3 transition-colors"
          >
            <Mail className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Email Scam Analyzer
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Evaluates sender display-name mismatches, fake invoices, password-reset phishing, and attachment pretexts honestly based only on provided metadata.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('scan-job')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-6 space-y-3 transition-colors"
          >
            <Briefcase className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Fake Job &amp; Offer Detector
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Exposes prepaid Telegram task schemes, upfront security deposits, fake internships, and unrealistic loan or investment guarantees.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('scan-social')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-6 space-y-3 transition-colors"
          >
            <UserCheck className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Social Engineering Analyzer
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Uncovers authority impersonation, fear-based coercion, isolation tactics, and requests to shift conversations onto private channels.
            </p>
          </button>
        </div>
      </section>

      {/* India Cyber Safety & Privacy First */}
      <section id="india-safety" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-cyan-400">
              <ShieldCheck className="w-4 h-4" />
              India Cyber Safety Module
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Built for UPI, Fake KYC &amp; Digital Arrest Defense
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tailored threat intelligence recognizes Indian fraud playbooks—including UPI Collect/QR PIN traps, TRAI/CBI Digital Arrest calls, electricity disconnection threats, and fake government schemes—and connects citizens directly with official reporting channels.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">National Helpline</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white">1930</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Official Portal</div>
                <div className="font-mono font-semibold text-sm text-blue-600 dark:text-cyan-400">
                  cybercrime.gov.in
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('india-help')}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
            >
              Open India Help Center
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-cyan-400">
              <Lock className="w-4 h-4" />
              Privacy-First Architecture
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Your Messages Stay Under Your Control
            </h2>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <strong className="text-slate-900 dark:text-white">Consent-gated history:</strong>{' '}
                Choose whether scans are saved to your account or kept ephemeral in your browser session.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Automatic sensitive redaction:</strong>{' '}
                Optional redaction masks OTPs, card numbers, and 12-digit IDs before cloud storage.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Admin privacy isolation:</strong>{' '}
                Administrators see aggregate threat categories and health metrics—never your private scanned messages.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => navigate('privacy')}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors"
            >
              Inspect Privacy Center
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-6 py-16 border-t border-slate-200 dark:border-slate-800">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-8">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#060B15]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-800 dark:text-slate-200">AI Scam Shield</span>
            <span aria-hidden="true">·</span>
            <span>Detect. Explain. Prevent. Protect.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => navigate('dashboard')} className="hover:text-slate-900 dark:hover:text-white">
              Dashboard
            </button>
            <button type="button" onClick={() => navigate('assistant')} className="hover:text-slate-900 dark:hover:text-white">
              ScamShield Guardian
            </button>
            <button type="button" onClick={() => navigate('learn')} className="hover:text-slate-900 dark:hover:text-white">
              Learning Center
            </button>
            <button type="button" onClick={() => navigate('auth')} className="hover:text-slate-900 dark:hover:text-white">
              {user ? 'Account' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
