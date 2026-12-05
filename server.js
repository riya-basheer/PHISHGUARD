const express = require('express');


const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
dotenv.config();
const genAI = process.env.GEMINI_API_KEY ? new
GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const app = express();
app.use(express.static(__dirname + "/public"));
app.use(express.json());
const analyzeUrl = (url) => {
if (typeof url !== "string" || !url.trim()) {
return { error: 'URL is required' };
}
let score = 0;
let reasons = [];
let explicit_status = null;
const legitimateDomains = [
'paypal.com', 'google.com', 'apple.com', 'microsoft.com',
'netflix.com', 'amazon.com', 'bankofamerica.com', 'chase.com',
'facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com'
];
try {
const rawUrl = url.toLowerCase().startsWith('http') ? url : `http://${url}`;
const parsedUrl = new URL(rawUrl);
let hostname = parsedUrl.hostname.toLowerCase();
if (hostname.startsWith('www.')) hostname = hostname.slice(4);
if (legitimateDomains.includes(hostname)) {
explicit_status = 'Real Site';
score = 0;
reasons.push('Hostname matches a known domain; this does not verify safety.');
} else {
const suspiciousKeywords = ['login', 'secure', 'verification', 'update', 'account',
'paypal', 'apple', 'google', 'netflix', 'amazon', 'banking', 'microsoft'];
for (const keyword of suspiciousKeywords) {
if (hostname.includes(keyword)) {
explicit_status = 'Fake Site';
}
}
}
} catch (e) { return {error: "Invalid URL"}; }
if (explicit_status !== 'Real Site') {
// Check HTTP vs HTTPS
if (!url.toLowerCase().startsWith('https://')) {
score += 20;
reasons.push('No HTTPS - Data is not encrypted');
}
// URL length
if (url.length > 50) {
score += 25;
reasons.push('Very long URL length');
}
// Special characters
const specialChars = ['@', '=', '%'];
for (const char of specialChars) {
if (url.includes(char)) {
score += +15;
reasons.push(`Contains suspicious character: ${char}`);
}
}
// Suspicious domain examples
const suspiciousKeywords = ['login', 'secure', 'verification', 'update', 'account',
'paypal', 'banking', 'apple', 'google', 'netflix', 'amazon'];
for (const keyword of suspiciousKeywords) {
if (url.toLowerCase().includes(keyword)) {
score += 30;
reasons.push(`Suspicious keyword found in URL: ${keyword}`);
}
}
// IP Address Detection
const ipRegex = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;
if (ipRegex.test(url)) {
score += 50;
reasons.push('Uses an IP address instead of a domain name');
}
}
let risk_level = 'Safe';
if (score >= 61 || explicit_status === 'Fake Site') {
risk_level = 'High';
explicit_status = 'Fake Site';
if (score < 61) score = 75;
} else if (score >= 31) {
risk_level = 'Medium';
} else if (!explicit_status && score < 31) {
risk_level = 'Safe';
}
if (score > 100) score = 100;
return {
url,
risk_level,
score,
reasons,
explicit_status
};
};
// Mock URL Analysis Engine
app.post('/api/scan-url', (req, res) => {
const { url } = req.body;
const result = analyzeUrl(url);
if (result.error) {
return res.status(400).json(result);
}
res.json(result);
});
// Chatbot Knowledge Base
const intents = [
{
name: "greeting",
keywords: ["hello", "hi", "hey", "greetings", "morning", "afternoon"],
responses: [
"Hello! I'm here to help you stay safe online. Ask me about **phishing, malware, passwords**, or paste a **URL** for me to check!",
"Hi there! Need help analyzing a suspicious link or learning about cybersecurity?",
"Greetings! How can I assist you with your online security today?"
]
},
{
name: "phishing_general",
keywords: ["phishing", "phish", "scam", "fraud"],
responses: [
"**Phishing** is a cyber attack where attackers trick users into revealing sensitive information by pretending to be a trustworthy entity via email, messages, or fake websites.",
"Phishing scammers use deceptive emails or fake sites to steal credentials. Always verify the sender and URL before clicking anything!"
]
},
{
name: "spear_phishing",
keywords: ["spear", "targeted"],
responses: [
"**Spear phishing** is a highly targeted email scam. Unlike regular phishing which is sent to thousands, spear phishing is heavily researched and tailored to a specific individual or organization."
]
},
{
name: "whaling",
keywords: ["whale", "whaling", "ceo", "executive"],
responses: [
"**Whaling** is a specialized phishing attack aimed at senior executives (like a CEO). Attackers try to steal large sums of money or highly sensitive company information."
]
},
{
name: "vishing",
keywords: ["vishing", "voice", "call", "phone"],
responses: [
"**Vishing** (Voice Phishing) happens over the phone. Scammers might impersonate your bank or a tech support agent to trick you into sharing sensitive info or transferring money."
]
},
{
name: "smishing",
keywords: ["smishing", "sms", "text", "message"],
responses: [
"**Smishing** (SMS Phishing) involves malicious text messages. Scammers often send fake alerts (like a blocked package) to trick you into clicking a dangerous link on your phone."
]
},
{
name: "malware",
keywords: ["malware", "virus", "infected", "malicious"],
responses: [
"**Malware** is malicious software designed to harm or exploit computers. It's an umbrella term that includes viruses, ransomware, spyware, and trojans.",
"Malware can steal your data, slow down your device, or hold your files hostage. Good antivirus software and safe browsing habits are your best defense."
]
},
{
name: "ransomware",
keywords: ["ransomware", "ransom", "locked", "encrypt"],
responses: [
"**Ransomware** is a devastating type of malware that encrypts your files or locks you out of your device, demanding a ransom (usually in crypto) to give you access back."
]
},
{
name: "spyware",
keywords: ["spyware", "spy", "tracking", "keylogger"],
responses: [
"**Spyware** secretly monitors your activity, captures keystrokes, and steals sensitive data like passwords and credit card numbers without your knowledge."
]
},
{
name: "trojan",
keywords: ["trojan", "horse", "disguised"],
responses: [
"A **Trojan** disguises itself as legitimate software (like a free game or utility). Once installed, it opens a backdoor for attackers to steal data or install more malware."
]
},
{
name: "password_security",
keywords: ["password", "passwords", "secure", "strong"],
responses: [
"Use **strong, unique passwords**! A good password is at least 12 characters long, mixing uppercase, lowercase, numbers, and symbols. I highly recommend using a **Password Manager**."
]
},
{
name: "authentication",
keywords: ["2fa", "mfa", "factor", "auth", "authentication"],
responses: [
"**Two-Factor Authentication (2FA)** adds an extra layer of security. Even if a hacker steals your password, they can't access your account without your second factor (like a code from an authenticator app)."
]
},
{
name: "antivirus",
keywords: ["antivirus", "anti-virus", "defender", "scan", "software"],
responses: [
"**Antivirus software** helps prevent, detect, and remove malware from your devices. Keep it updated and run scheduled scans to stay safe."
]
},
{
name: "clicked_link",
keywords: ["clicked", "bad link", "accident", "mistake"],
responses: [
"**🚨 If you clicked a malicious link:**\n1. Disconnect from the internet immediately.\n2. Do NOT enter any credentials.\n3. Run a full antivirus scan.\n4. Change your passwords from a different, safe device."
]
},
{
name: "identify_fake",
keywords: ["identify", "fake", "real", "how to tell", "legitimate"],
responses: [
"**How to spot a fake site:**\n- Check the URL carefully for misspellings (e.g., `paypa1.com`).\n- Look for poor grammar or low-resolution logos.\n- Be extremely skeptical of urgent warnings demanding immediate action."
]
},
{
name: "https_myth",
keywords: ["https", "padlock", "always safe", "secure connection"],
responses: [
"**Myth busting:** Just because a site has HTTPS (the padlock icon) does NOT mean it's safe. It only means the connection is encrypted. Many phishing sites use HTTPS to look legitimate!"
]
},
{
name: "social_engineering",
keywords: ["social engineering", "manipulation", "trick", "deceive"],
responses: [
"**Social Engineering** is the art of manipulating people so they give up confidential information. Attackers use human psychology rather than technical hacking to gain access to buildings, systems, or data."
]
},
{
name: "firewall",
keywords: ["firewall", "fire wall", "network security", "block traffic"],
responses: [
"A **Firewall** is a network security device that monitors and filters incoming and outgoing network traffic based on an organization's previously established security policies. It acts as a barrier between your internal network and the public internet."
]
},
{
name: "spoofing",
keywords: ["spoofing", "spoof", "impersonate", "caller id", "fake email"],
responses: [
"**Spoofing** is when a cybercriminal masks their true identity and acts as a trusted source. This can happen through email (forging the sender address), caller ID (faking a phone number), or IP spoofing."
]
},
{
name: "ddos",
keywords: ["ddos", "dos", "denial of service", "botnet", "overload"],
responses: [
"A **DDoS (Distributed Denial-of-Service)** attack is a malicious attempt to disrupt the normal traffic of a targeted server or network by overwhelming the target with a flood of Internet traffic."
]
},
{
name: "zero_day",
keywords: ["zero day", "0 day", "0-day", "new vulnerability", "unpatched"],
responses: [
"A **Zero-Day** vulnerability is a software security flaw that is known to the software vendor but doesn't have a patch in place yet. Cybercriminals exploit these unpatched flaws before the vendor can fix them."
]
}
];
// Mock Chatbot Backend
app.post('/api/chatbot', async (req, res) => {
const { question } = req.body;
if (typeof question !== "string" || !question.trim()) return res.status(400).json({error:"Question required"});
const qStr = question ? question.toLowerCase() : '';
let answer = "I'm not sure I understand. Try asking me about **Phishing**, **Malware**, **Passwords**, or paste a **URL** to scan it!";
// 1. Check if the user's message contains a URL
const urlRegex = /(https?:\/\/[^\s]+|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
const match = question ? question.match(urlRegex) : null;
let urlAnalysisText = "";
if (match) {
let extractedUrl = match[0];
// Ensure we don't accidentally scan simple words that look like domains
if (extractedUrl.includes('.') && extractedUrl.length > 4) {
const analysis = analyzeUrl(extractedUrl);
if (analysis.error) return res.json({answer: analysis.error});
urlAnalysisText = `\nURL Analysis: The URL ${extractedUrl} has a Risk Level of ${analysis.risk_level} (Score: ${analysis.score}). Reasons: ${analysis.reasons.join(', ')}.`;
if (!genAI) {
if (analysis.risk_level === 'Safe') {
answer = `I analyzed the URL "${extractedUrl}". It looks **Safe** (Score: ${analysis.score}). ${analysis.reasons.length > 0 ? analysis.reasons.join(', ') : 'No immediate threats detected.'}`;
} else if (analysis.risk_level === 'Medium') {
answer = `Be careful! The URL "${extractedUrl}" has a **Medium Risk** (Score: ${analysis.score}). Reasons: ${analysis.reasons.join(', ')}`;
} else {
answer = `🚨 **Warning!** The URL "${extractedUrl}" is considered **High Risk** (${analysis.explicit_status || 'Unsafe'}) with a score of ${analysis.score}. Reasons: ${analysis.reasons.join(', ')}. Do not click or enter any information!`;
}
return res.json({ answer });
}
}
}
if (genAI) {
try {
const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-2.5-flash" });
const prompt = `You are PhishGuard AI, a friendly and extremely helpful cybersecurity assistant. Provide concise, clear, and professional answers about online safety, phishing, and cybersecurity. Use simple language that a non-technical person can understand. Keep your replies under 100 words.\n\nUser Question: ${question}${urlAnalysisText}`;
const result = await model.generateContent(prompt);
answer = result.response.text();
// Fix formatting of markdown if Gemini outputs headers or double asterisks in
// The frontend splits by (\*\*.*?\*\*) so bold should be formatted like: **bold
return res.json({ answer });
} catch (error) {
console.error("Gemini API Error:", error);
// Fallback to intents if the API call fails
}
}
// 2. Intent Scoring System
let bestIntent = null;
let highestScore = 0;
const words = qStr.split(/\W+/);
for (const intent of intents) {
let score = 0;
for (const keyword of intent.keywords) {
// Give higher points for exact word matches, lower for partial
if (words.includes(keyword)) {
score += 3;
} else if (qStr.includes(keyword)) {
score += 1;
}
}
if (score > highestScore) {
highestScore = score;
bestIntent = intent;
}
}
// 3. Select Response
if (bestIntent && highestScore > 0) {
// Pick a random response from the best intent array to make it feel more
const randomIndex = Math.floor(Math.random() * bestIntent.responses.length);
answer = bestIntent.responses[randomIndex];
}
res.json({ answer });
});
// Mock Awareness Content
app.get('/api/awareness', (req, res) => {
res.json([
{
topic: "Email Phishing",
description: "Attackers send fraudulent emails that appear to originate from legitimate, trusted sources.",
examples: ["Fake bank alerts", "Urgent password reset requests"]
},
{
topic: "Website Spoofing",
description: "Creating a replica of a trusted website to trick users into entering credentials.",
examples: ["Fake login pages for PayPal, Netflix, or banks"]
},
{
topic: "SMS Phishing (Smishing)",
description: "Attackers use text messages instead of emails to deceive victims.",
examples: ["'Your package could not be delivered' texts with a malicious link"]
}
]);
});
const PORT = process.env.PORT || 5000;
if (require.main === module) app.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
});
module.exports = {analyzeUrl, app};
