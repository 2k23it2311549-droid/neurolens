# Product Requirements Document (PRD)

## Product Name
NeuroLens

**Author: Mohit Yadav**

## Product Type
AI-Assisted Mental Health Risk Awareness & Support Website

## Version
v1.0 – Clinical-Safe MVP

## Tagline
Early Signals. Immediate Support. Human First.

---

## 1️⃣ Product Vision
NeuroLens is a privacy-focused, AI-assisted web platform that analyzes multimodal emotional signals (face, voice, text) to detect signs of psychological distress and guide users toward appropriate human support resources.

The platform does NOT:
- Diagnose mental illness
- Predict suicide with certainty
- Replace therapists or medical professionals

The platform DOES:
- Identify risk indicators
- Provide supportive feedback
- Escalate to human help when risk is elevated
- Offer global crisis resources

## 2️⃣ Problem Statement
Millions of people experience emotional distress but:
- Avoid reaching out due to stigma
- Lack early awareness of worsening mental state
- Do not recognize their own risk patterns
- Have limited access to immediate support

Existing platforms either:
- Offer static information (no detection)
- Or claim unrealistic predictive accuracy
- Or lack privacy transparency

There is a gap between: Silent distress → Human intervention
NeuroLens aims to bridge that gap responsibly.

## 3️⃣ Core Concept
The website uses three voluntary input channels:
1. Facial Expression Analysis
2. Voice Emotional Tone Analysis
3. Text Sentiment & Distress Keyword Analysis

Each channel produces a risk signal score.

A fusion engine combines them into:
- Low Risk
- Moderate Concern
- High Concern

If High Concern: Immediate crisis guidance is displayed.

## 4️⃣ Target Users
**Primary Users**
- Young adults (16–35)
- College students
- Individuals hesitant to seek therapy
- Users wanting private emotional check-ins

**Secondary Users**
- Universities
- Employers (wellness programs)
- Mental health organizations

## 5️⃣ Key Objectives (MVP)
- Provide real-time emotional self-assessment
- Ensure crisis hotline always visible
- Maintain strict privacy transparency
- Avoid false confidence messaging
- Enable optional counselor connection

## 6️⃣ Core Features

### 6.1 Crisis Banner (Always Visible)
- Fixed top banner
- Displays country-based emergency numbers
- “Need Immediate Help?” button
- One-click emergency contact page

### 6.2 Consent Gate
Before camera/mic access:
User must:
- Accept privacy notice
- Confirm age (18+ or guardian consent)
- Understand AI is not diagnosis

### 6.3 Face Scan Module
- **Function**: Detect facial fatigue, Micro-expression patterns, Emotional neutrality vs distress signals
- **UX Flow**: User clicks “Start Face Scan” -> Camera permission request -> 10–20 second analysis -> Display result summary

### 6.4 Voice Scan Module
- **Function**: Analyze tone variance, Speech rate, Tremor detection, Emotional prosody patterns
- **UX Flow**: User records 15-second sample -> AI analyzes audio features -> Display emotional tone summary

### 6.5 Text Sentiment Module
- **Function**: Sentiment polarity, Hopelessness keywords, Self-harm related phrases, Linguistic intensity scoring
- **UX Flow**: User types feelings -> Real-time NLP analysis -> Emotional breakdown summary

### 6.6 Multimodal Risk Fusion Engine
Weighted scoring model:
- Example: Face: 0.35, Voice: 0.30, Text: 0.35
- Risk output: Green (Low), Yellow (Moderate), Red (High)
- High risk triggers: Crisis hotline overlay, Immediate support suggestions, Option to connect to counselor

## 7️⃣ User Experience Principles
- Calm, non-alarming UI
- Neutral language (never accusatory)
- No “You are suicidal” statements
- Always offer choice
- Avoid gamification (*Note: we recently added streaks, may need to review if this conflicts with "gamification")
- No bright flashing colors
- Privacy messaging clear and upfront

## 8️⃣ Risk Response System
If High Concern detected, Display:
- “You deserve support right now.”
- Crisis hotline numbers
- Chat with live counselor (if integrated)
- Emergency call button
- Encourage reaching trusted contact

Never:
- Lock user out
- Force emergency calls
- Provide dangerous information

## 9️⃣ Privacy & Security Requirements
- HTTPS only
- No permanent storage of raw face/audio by default
- Optional encrypted session logging
- Data deletion button
- GDPR compliance
- HIPAA alignment (if clinical)

User data handling:
- Temporary session buffer
- Auto-delete after analysis
- Clear retention policy page

## 10️⃣ Technical Architecture (MVP)
- **Frontend**: React + Vite, Tailwind CSS, Lucide-React icons.
- **Backend**: Node.js + Express.js, MongoDB + Mongoose.
- **AI Service**: FastAPI + Python 3.10 microservice.
- **AI Models**: 
    - **Face**: HuggingFace `dima806/facial_emotions_image_detection`.
    - **Voice**: OpenAI `Whisper` + `Wav2Vec2`.
    - **Text**: HuggingFace `distilroberta-base`.
- **Inference**: All AI inference is performed locally; no external API calls for sensitive biosignal data.
- **Service Integration**: Services communicate over HTTP. AI service localized on port **8001**.

## 11️⃣ Non-Functional Requirements
- Page load < 3s
- Works on mobile and desktop
- Accessibility WCAG AA compliant
- Encrypted transmission
- Error handling for camera/mic denial

## 12️⃣ Ethical Safeguards
- AI output always probabilistic
- Clear disclaimer
- Clinical advisor consultation recommended
- Bias testing across demographics
- Regular model auditing

## 13️⃣ KPIs for MVP
- User completion rate
- % users clicking support links
- Session duration
- Consent acceptance rate
- Hotline click-through rate
*Not: “Prediction accuracy” marketing claims*

## 14️⃣ Future Expansion (Phase 2+)
- Daily mood tracking
- Wearable integration
- Therapist dashboard
- University deployment version
- Suicide prevention research mode
- Blockchain-based audit trail (if aligned with your CertSecure concept)

## 15️⃣ Legal Disclaimer (Must Include)
“NeuroLens is not a medical device and does not provide diagnosis. If you are in crisis, contact emergency services immediately.”

## 16️⃣ Risks & Mitigation
- **Risk: False positive** -> *Mitigation: Soft language + optional second scan*
- **Risk: False negative** -> *Mitigation: Always show crisis resources*
- **Risk: Privacy concerns** -> *Mitigation: Transparent data policy*
- **Risk: Misuse of AI claims** -> *Mitigation: Conservative language*

---
**Final Concept Summary**
NeuroLens is not a suicide prediction engine.
It is: A structured emotional awareness tool that responsibly escalates to human support when distress signals are detected.
AI assists. Humans support. Safety comes first.
