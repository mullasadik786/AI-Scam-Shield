import { PhoneCall, ExternalLink, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const INDIA_SCAM_PATTERNS = [
  {
    title: 'UPI Collect & QR Code Fraud',
    desc: 'Scammers pretend to send money (e.g., marketplace buyers or refund agents) and ask you to scan a QR code or approve a Collect request with your UPI PIN.',
    defense: 'Never enter a UPI PIN to receive money.',
  },
  {
    title: 'Digital Arrest Impersonation',
    desc: 'Fraudsters pose as CBI, TRAI, Customs, or Cyber Police on Skype/WhatsApp video calls claiming an illegal parcel or Aadhaar misuse and demand bail/verification transfers.',
    defense: 'No Indian authority conducts arrests on video calls. Hang up immediately.',
  },
  {
    title: 'Fake Bank KYC & PAN Update',
    desc: 'SMS alerts claiming your SBI, HDFC, ICICI, or Paytm account will be frozen in 2 hours unless you click a lookalike link.',
    defense: 'Check KYC status strictly inside your official bank mobile app.',
  },
  {
    title: 'Electricity Bill Disconnection Threats',
    desc: 'Messages warning power will be cut tonight unless you call a personal mobile number and install remote-access apps like AnyDesk or TeamViewer.',
    defense: 'Never install screen-sharing apps for unknown callers.',
  },
  {
    title: 'Fake Customer Care Numbers',
    desc: 'Paid search ads or social media replies listing fake toll-free support numbers for airlines, banks, or food delivery refunds.',
    defense: 'Use support numbers listed only inside the verified app or official website.',
  },
  {
    title: 'Courier Delivery & Customs Hold Scams',
    desc: 'Links demanding Rs 10–50 "re-delivery fee" to steal debit/credit card details and CVV/OTP.',
    defense: 'Track parcels directly on the courier official website.',
  },
  {
    title: 'Predatory Instant Loan Apps',
    desc: 'Unregistered APK loan apps demanding contacts/gallery permissions followed by extortion.',
    defense: 'Verify lenders via RBI Sachet before installing any loan application.',
  },
  {
    title: 'Fake Government Schemes & Job Portals',
    desc: 'Lookalike portals promising free laptops, PM subsidies, or government recruitment in exchange for UPI registration fees.',
    defense: 'Trust only official .gov.in / .nic.in portals.',
  },
];

export function IndiaHelpPage() {
  const { navigate } = useApp();

  return (
    <div className="space-y-8">
      {/* Emergency Reporting Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono text-cyan-400">
              India Cybercrime Help Center
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
              Report Financial &amp; Cyber Fraud Through Official Channels
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              The first 1–2 hours ("Golden Hour") are critical for freezing fraudulent bank transfers. AI Scam Shield does not file complaints automatically—use the verified Government of India channels below.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href="tel:1930"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              Call Helpline 1930
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-600 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              cybercrime.gov.in
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800 text-xs">
          <div>
            <div className="text-slate-400">Step 1</div>
            <div className="font-semibold mt-0.5">Call 1930 Immediately</div>
            <p className="text-slate-400 mt-1">Keep transaction UTR/reference ID and bank details ready.</p>
          </div>
          <div>
            <div className="text-slate-400">Step 2</div>
            <div className="font-semibold mt-0.5">Freeze Bank / UPI</div>
            <p className="text-slate-400 mt-1">Call your bank official helpline to block compromised cards or UPI IDs.</p>
          </div>
          <div>
            <div className="text-slate-400">Step 3</div>
            <div className="font-semibold mt-0.5">Submit Evidence Online</div>
            <p className="text-slate-400 mt-1">Upload SMS, screenshots, and PDF scan report on cybercrime.gov.in.</p>
          </div>
          <div>
            <div className="text-slate-400">Step 4</div>
            <div className="font-semibold mt-0.5">Report Fraud Calls (Chakshu)</div>
            <p className="text-slate-400 mt-1">Report suspected scam SMS/calls on Sanchar Saathi Chakshu portal.</p>
          </div>
        </div>
      </div>

      {/* Official Portals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            name: 'National Cyber Crime Portal',
            url: 'https://cybercrime.gov.in/',
            desc: 'Official Ministry of Home Affairs portal to file financial and social media cybercrime complaints.',
          },
          {
            name: 'Sanchar Saathi — Chakshu',
            url: 'https://sancharsaathi.gov.in/sfc/',
            desc: 'Department of Telecommunications portal to report suspected fraud calls, KYC SMS, and WhatsApp scams.',
          },
          {
            name: 'RBI Sachet Portal',
            url: 'https://sachet.rbi.org.in/',
            desc: 'Reserve Bank of India portal to verify registered NBFCs and report unauthorized deposit/loan schemes.',
          },
        ].map((portal) => (
          <a
            key={portal.name}
            href={portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-cyan-500 rounded-xl p-5 space-y-2 transition-colors block"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {portal.name}
              </span>
              <ExternalLink className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {portal.desc}
            </p>
            <div className="font-mono text-[11px] text-blue-600 dark:text-cyan-400 truncate">
              {portal.url}
            </div>
          </a>
        ))}
      </div>

      {/* India Scam Catalog */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Common India Digital Fraud Patterns
          </h2>
          <button
            type="button"
            onClick={() => navigate('scan-message')}
            className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline self-start"
          >
            Scan a Suspicious India SMS or UPI Request
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INDIA_SCAM_PATTERNS.map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.desc}
              </p>
              <div className="flex items-start gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{item.defense}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
