# PhishGuard | Phishing URL Detection and Awareness System

Academic team mini project, reconstructed from the March 2026 report. Node.js/Express backend, HTML/CSS/JavaScript frontend, optional Gemini assistant.

## Run locally
Install Node.js 20+ and run `npm install`, then `npm start`. Open http://localhost:5000. No API key is required for the built-in chatbot. For optional AI, copy `.env.example` to `.env` and configure a valid Gemini key and supported model. Never commit secrets.

## Features
URL heuristic scoring, three risk levels, reasons, awareness content, session dashboard, keyword-based chatbot with optional Gemini integration.

## Reconstruction notes
Appendix A supplied the backend logic and chatbot knowledge base. PDF line wraps and duplicate validation were repaired; unused database and CORS imports removed. Gemini model is configurable. Appendix B inspired the newly written frontend. Dashboard counts are actual session scans, not the screenshot's sample figures. Database persistence and authentication are not implemented in the supplied backend and are not claimed here. The scanner does not visit URLs. Its allowlist, keyword rules and thresholds are educational heuristics, not verified threat intelligence; false positives and negatives are possible. The original API uses `Safe` and `Fake Site` labels, which are heuristic labels only. AI requests may send submitted text to Google. Do not enter sensitive information.

## API
POST `/api/scan-url` with `{ "url": "https://example.com" }`; POST `/api/chatbot` with `{ "question": "What is phishing?" }`; GET `/api/awareness`.
