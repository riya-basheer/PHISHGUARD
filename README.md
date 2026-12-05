# PhishGuard | Phishing URL Detection and Awareness System

PhishGuard is a web-based cybersecurity application designed to detect potentially malicious URLs and enhance phishing awareness. It combines heuristic URL analysis, risk classification, an interactive dashboard, and a cybersecurity chatbot with optional Google Gemini integration.

Built using Node.js, Express.js, HTML, CSS, and JavaScript.

## Run locally
Install Node.js 20+ and run `npm install`, then `npm start`. Open http://localhost:5000. No API key is required for the built-in chatbot. For optional AI, copy `.env.example` to `.env` and configure a valid Gemini key and supported model. Never commit secrets.

## Features
URL heuristic scoring, three risk levels, reasons, awareness content, session dashboard, keyword-based chatbot with optional Gemini integration.

## Implementation & Limitations

PhishGuard is a cybersecurity application designed to identify potentially malicious URLs and promote phishing awareness through heuristic analysis and interactive security guidance.

- Rule-based URL analysis with risk classification.
- Identification of suspicious URL patterns and characteristics.
- Session-based dashboard for monitoring scan statistics.
- Interactive cybersecurity chatbot with optional Gemini integration.
- URL analysis without directly accessing the target website.

The current implementation uses heuristic detection, which may result in false positives or false negatives. Database persistence and user authentication are outside the current scope.

PhishGuard is intended for educational and cybersecurity awareness purposes and should not be considered a replacement for dedicated threat intelligence solutions.

## API
POST `/api/scan-url` with `{ "url": "https://example.com" }`; POST `/api/chatbot` with `{ "question": "What is phishing?" }`; GET `/api/awareness`.


---

## Application Screenshots

Screenshots from the original PhishGuard project interface.

### Home Interface
![Home Interface](homepage.png)

### Security Dashboard
![Security Dashboard](dashboard.png)

### Phishing URL Detection
![URL Detection](link-detection.png)

### Cybersecurity Awareness
![Awareness Interface](awareness.png)

### AI Security Assistant
![AI Assistant](ai-assistant.png)

### AI Assistant Interaction
![AI Assistant Interaction](ai-assistant-detail.png)
