# AI Scam Shield — Detect, Explain & Prevent Digital Scams

**Tagline:** *Think Before You Click. Stay Safe with AI.*

AI Scam Shield is a full-stack cybersecurity web application that identifies, analyzes, explains, and helps prevent digital scams across SMS, WhatsApp, Telegram, emails, URLs, job offers, and social engineering attacks—with dedicated India cyber-safety guidance (UPI, Fake KYC, Digital Arrest, Helpline 1930, and `cybercrime.gov.in`).

---

## Architecture Overview

```
Browser (React 19 + TypeScript + Tailwind CSS v4)
  ├── Firebase Authentication (Google Sign-In + Email/Password + Email Verification)
  ├── Cloud Firestore (Owner-scoped /scans, /users, /users/{uid}/private/info, /threat_telemetry, /audit_logs)
  └── Express API Gateway (Port 3000)
        ├── Rate Limiter & Security Headers
        ├── Safe URL Inspector (SSRF Guard + Lookalike Check + Optional Safe Browsing v4)
        └── @google/genai (gemini-4-hydrogen, Strict JSON Schema, Prompt-Injection Sandboxing)
```

---

## Key Features
- **5 Unified AI Detection Modules:** Message Scanner, Safe URL Scanner, Email Scam Analyzer, Fake Job & Offer Detector, and Social Engineering Analyzer.
- **Explainable Risk Scoring (0–100):** Low (0–29), Medium (30–59), High (60–79), Critical (80–100) with explicit red flags, evidence quotes, uncertainty disclaimers, and actionable steps.
- **Multilingual Analysis (8 Languages):** English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, and Marathi.
- **ScamShield Guardian Assistant:** Conversational guidance assistant that never requests passwords, OTPs, or PINs.
- **India Cyber Safety Hub:** Detection and reporting guidance for UPI Collect/QR fraud, Fake KYC, Digital Arrest, and official links to Helpline **1930** and **https://cybercrime.gov.in/**.
- **Privacy & Security Center:** Consent-gated history storage, automatic OTP/card/12-digit ID redaction, individual/bulk scan deletion, and PDF forensic report export (`jsPDF`).
- **Admin Dashboard & Live QA Suite:** Privacy-safe anonymized threat telemetry (no private message content), live service health, and synthetic precision/recall/F1 evaluation runner.

---

## Local Development & Verification

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Environment variables:** Copy `.env.example` and configure `GEMINI_API_KEY` (and optionally `GOOGLE_SAFE_BROWSING_API_KEY`) in your runtime environment or AI Studio Secrets panel.
3. **Run development server:**
   ```bash
   npm run dev
   ```
4. **Run QA evaluation suite:**
   ```bash
   npm test
   ```
5. **Run TypeScript & build checks:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Google Cloud Run Deployment

Build and deploy the containerized full-stack app using the included `Dockerfile`:

```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/ai-scam-shield
gcloud run deploy ai-scam-shield \
  --image gcr.io/YOUR_PROJECT_ID/ai-scam-shield \
  --platform managed \
  --region asia-southeast1 \
  --port 3000 \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```
