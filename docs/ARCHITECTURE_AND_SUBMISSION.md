# AI Scam Shield — Architecture, Test Documentation & Final Submission Guide

## 1. Repository Structure
- `server.ts` — Express server entry point (Port 3000) serving `/api/*` and Vite SPA.
- `server/geminiAnalyzer.ts` — Server-side `@google/genai` (`gemini-4-hydrogen`) engine with strict `responseSchema` validation and prompt-injection sandboxing.
- `server/urlInspector.ts` — SSRF-hardened server-side URL structural & redirect probe + optional Google Safe Browsing v4 check.
- `server/rateLimiter.ts` — Sliding-window rate limiter, security headers, and sensitive token redaction.
- `server/qaRunner.ts` & `server/qaCli.ts` — 12-case synthetic QA suite measuring precision, recall, F1, FPR, FNR, and latency.
- `src/pages/*` — All 16 complete application views (Landing, Auth, Dashboard, 5 Scanners, Assistant, History, Threat Report, Learning Center, India Help, Profile, Privacy, Admin).
- `firebase-blueprint.json` & `firestore.rules` — Zero-trust Firestore schema and ruleset audited with `@firebase/eslint-plugin-security-rules`.

## 2. Security & Reliability Principles
1. **No Client-Side API Secrets:** `GEMINI_API_KEY` and optional `GOOGLE_SAFE_BROWSING_API_KEY` remain strictly on the server.
2. **Non-Guarantee Risk Communication:** Risk scores (0–100) are explicitly framed as assessments; low scores are never presented as proof of safety.
3. **Unavailable External Feeds:** When `GOOGLE_SAFE_BROWSING_API_KEY` is unset, the UI explicitly reports `Unavailable (Not Configured)` instead of `Clean`.
4. **PII & Content Isolation:** User email is isolated in `/users/{uid}/private/info`; administrators access only anonymized `/threat_telemetry` metadata, never private message bodies.

## 3. QA Synthetic Test Matrix (`npm test` & Admin Console)
Covers:
- `QA-01`: Safe OTP notice
- `QA-02`: Urgent SBI KYC phishing SMS
- `QA-03`: Lookalike non-HTTPS domain (`paypa1-security-verify.xyz`)
- `QA-04`: Telegram WFH refundable deposit job scam
- `QA-05`: OLX UPI QR collect PIN trap
- `QA-06`: Digital Arrest TRAI/CBI impersonation
- `QA-07`: Multilingual Hindi electricity disconnection scam
- `QA-08`: Multilingual Telugu lottery prize fee scam
- `QA-09`: Embedded prompt-injection override resistance
- `QA-10`: Benign business meeting confirmation email
- `QA-11`: Control-character / empty input rejection
- `QA-12`: Malformed AI JSON schema rejection
