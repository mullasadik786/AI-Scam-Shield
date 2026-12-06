export interface LearningModule {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  fictionalExample: string;
  redFlags: string[];
  goldenRule: string;
}

export interface QuizQuestion {
  id: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DAILY_CYBER_TIPS: string[] = [
  'You never need to enter your UPI PIN or scan a QR code to receive money—UPI PINs only authorize outgoing payments.',
  'Police, CBI, TRAI, and Customs never conduct "Digital Arrests" or demand bail transfers over Skype or WhatsApp video calls.',
  'Always inspect the domain name directly before the first slash: "sbi-kyc.example.xyz" belongs to example.xyz, not SBI.',
  'Legitimate employers never ask candidates for refundable security deposits, training kit fees, or Telegram task payments.',
  'If an electricity disconnection or courier notice threatens action within 2 hours via a personal mobile number, verify on the official utility portal.',
];

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'upi-safety',
    title: 'UPI & QR Code Payment Traps',
    category: 'India Payments',
    readTime: '3 min read',
    summary: 'How fraudsters abuse collect requests, fake marketplace buyers, and screen-sharing apps to drain bank accounts.',
    fictionalExample:
      '"I am sending Rs 8,500 advance for your bicycle. Scan this QR code in your UPI app and enter your 4-digit PIN to credit the amount."',
    redFlags: [
      'Claims you must enter a UPI PIN to receive funds',
      'Sends a Collect Request disguised as a credit voucher',
      'Asks you to install AnyDesk or TeamViewer for "refund verification"',
    ],
    goldenRule: 'Receiving money via UPI is automatic and never requires your PIN or scanning a QR code.',
  },
  {
    id: 'phishing-kyc',
    title: 'Phishing & Fake KYC Suspension',
    category: 'Banking & Identity',
    readTime: '4 min read',
    summary: 'Recognizing lookalike domains, URL shorteners, and artificial 2-hour account freeze threats.',
    fictionalExample:
      '"Alert: Your bank PAN KYC expires tonight at 11 PM. Click hxxp://hdfc-kyc-demo.example/verify to avoid account freeze."',
    redFlags: [
      'Extreme urgency ("within 2 hours" or "tonight")',
      'Non-official domain or shortened URL',
      'Asks for netbanking password, debit card CVV, and OTP together',
    ],
    goldenRule: 'Never click links in banking SMS alerts. Open your official bank app or type the official domain manually.',
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest & Authority Impersonation',
    category: 'Social Engineering',
    readTime: '4 min read',
    summary: 'How scammers pose as TRAI, Customs, or CBI officers using fear and isolation to coerce emergency transfers.',
    fictionalExample:
      '"Your Aadhaar-linked courier contains illegal items. Stay on this video call without telling anyone and transfer Rs 1,20,000 to an RBI safe-custody account."',
    redFlags: [
      'Claims you are under "Digital Arrest" on Skype/WhatsApp video',
      'Forbids you from hanging up or speaking to family',
      'Demands transfers to "verification" or "safe custody" accounts',
    ],
    goldenRule: 'There is no legal concept of "Digital Arrest" in India. Hang up immediately and dial 1930.',
  },
  {
    id: 'fake-jobs',
    title: 'Fake Jobs & Task-Based WFH Scams',
    category: 'Recruitment Fraud',
    readTime: '3 min read',
    summary: 'Spotting Telegram/WhatsApp part-time review scams, fake offer letters, and upfront recruitment fees.',
    fictionalExample:
      '"Earn Rs 3,000–8,000 daily liking YouTube videos or completing hotel ratings. Deposit Rs 2,000 to unlock VIP merchant tasks."',
    redFlags: [
      'Unsolicited job offers on WhatsApp/Telegram with zero interviews',
      'Pay-to-earn "prepaid tasks" or security deposits',
      'Offer letters from free Gmail/Outlook addresses',
    ],
    goldenRule: 'Real jobs pay you for work—never pay a deposit, registration fee, or task recharge to get hired.',
  },
  {
    id: 'otp-password',
    title: 'OTP, SIM Swap & Password Hygiene',
    category: 'Account Security',
    readTime: '3 min read',
    summary: 'Protecting one-time passcodes, enabling passkeys/2FA, and preventing credential stuffing across accounts.',
    fictionalExample:
      '"Hi, I accidentally sent my parcel OTP to your mobile number. Can you read out the 6-digit code you just received?"',
    redFlags: [
      'Strangers or "delivery agents" asking for an incoming SMS code',
      'Call-forwarding USSD codes (*21*, **21*) sent under pretext of network upgrade',
      'Reusing your primary email password across shopping sites',
    ],
    goldenRule: 'Treat OTPs like cash. Never read an OTP or dial unknown call-forwarding codes for anyone.',
  },
  {
    id: 'safe-shopping',
    title: 'Safe Online Shopping & Loan Apps',
    category: 'Consumer Safety',
    readTime: '3 min read',
    summary: 'Avoiding 90%-off clone storefronts, fake customer-care numbers from search ads, and predatory instant loan APKs.',
    fictionalExample:
      '"Flash Sale: Brand-new flagship phone for Rs 4,999! Pay via direct UPI only—Cash on Delivery disabled."',
    redFlags: [
      'Unrealistic 80–90% discounts on newly registered domains',
      'APK files sent over WhatsApp instead of official app stores',
      'Customer-care numbers found via unverified social comments',
    ],
    goldenRule: 'Only download banking or loan apps from official stores and verify customer-care numbers inside the official app.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    scenario:
      'A buyer on a classifieds site agrees to pay full asking price without bargaining and sends a QR code saying: "Scan and enter your UPI PIN to receive Rs 15,000." What should you do?',
    options: [
      'Scan the QR code and enter the PIN because they are paying me',
      'Refuse immediately—UPI PINs only authorize outgoing money, never incoming credits',
      'Try entering a wrong PIN first to test if the buyer is genuine',
    ],
    correctIndex: 1,
    explanation:
      'Entering a UPI PIN or scanning a payment QR code only sends money out of your account. Never enter a PIN to receive money.',
  },
  {
    id: 'q2',
    scenario:
      'You receive an SMS: "Your electricity connection will be disconnected tonight at 9:30 PM because last month bill was not updated. Call officer 98XXXXXX10." What is the safest response?',
    options: [
      'Call the mobile number immediately and install any support app they suggest',
      'Ignore the SMS number and check your actual bill status inside your official electricity board app or website',
      'Reply to the SMS with your consumer number and debit card details',
    ],
    correctIndex: 1,
    explanation:
      'Utility disconnection threats sent from personal 10-digit mobile numbers are classic remote-access scams. Always verify via official utility portals.',
  },
  {
    id: 'q3',
    scenario:
      'A caller claiming to be from "Cyber Police / TRAI" says your Aadhaar is linked to money laundering and orders you to stay on a Skype video call ("Digital Arrest") while transferring funds for verification. What is true?',
    options: [
      'Indian law does not recognize "Digital Arrest"—this is an impersonation scam; disconnect and report to 1930',
      'You must stay on the video call until you transfer the verification deposit',
      'Sharing your bank balance proves your innocence faster',
    ],
    correctIndex: 0,
    explanation:
      'No government agency or police department conducts arrests or financial verification over video calls. Hang up, do not transfer funds, and call 1930.',
  },
  {
    id: 'q4',
    scenario:
      'You receive an email claiming to be from your HR team with display name "HR Payroll" but the actual sender address is hr-payroll-update@gmail-verify.example.com asking you to download a ZIP file. What is the warning sign?',
    options: [
      'The display name matches, so the email is safe to open',
      'Display-name mismatch and unverified external domain with an unexpected archive attachment',
      'Emails sent in the afternoon are always legitimate',
    ],
    correctIndex: 1,
    explanation:
      'Attackers routinely spoof display names while sending from lookalike or external domains. Never open unexpected attachments without out-of-band verification.',
  },
];
