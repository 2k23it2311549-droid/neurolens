# 📔 NeuroLens: Technical Deep-Dive

This document provides an exhaustive explanation of the technologies, languages, and architectural decisions behind the NeuroLens system.

**Author: Mohit Yadav**

---

## 🏗 High-Level Architecture
NeuroLens is built using a **Decoupled Microservice Architecture**. This means the frontend, backend, and AI engine are separate entities that communicate over standard HTTP protocols.

### Why Microservices?
- **Scalability**: We can scale the AI engine separate from the backend as ML models are resource-heavy.
- **Language Optimization**: We use **JavaScript/Node.js** for I/O-intensive web logic and **Python** for computation-heavy AI logic.

---

## 🎨 1. Frontend (The User Interface)
**Tech Stack: React.js + Vite + Tailwind CSS + Framer Motion**

### Key Technologies:
- **React.js**: Chosen for its component-based architecture which allows us to build complex, reusable UI elements like the "Deep Synthesis Report" widget.
- **Vite**: A modern build tool that is significantly faster than traditional tools (like Create React App). It uses ESbuild for lightning-fast hot module replacement.
- **Tailwind CSS**: A utility-first CSS framework. We use this to achieve a high-end, custom "Glassmorphism" aesthetic without writing thousands of lines of manual CSS.
- **Framer Motion**: Used for the subtle micro-animations (glowing borders, expanding panels) that make the app feel premium and alive.
- **Lucide-React**: A clean icon library used for consistent visual cues (Brain, Sparkles, Activity symbols).

---

## ⚙️ 2. Backend (The Orchestrator)
**Tech Stack: Node.js + Express.js + MongoDB + JWT**

### Key Technologies:
- **Node.js & Express**: JavaScript on the server. We use this because it's non-blocking and handles multiple concurrent requests (like uploading images and audio at the same time) extremely efficiently.
- **MongoDB & Mongoose**: A NoSQL database. We chose this because emotional logs and AI reports are "document-like" and their structure might change; MongoDB handles this flexibility better than traditional SQL.
- **JWT (JSON Web Tokens)**: Used for secure, stateless authentication. Once a user logs in, they get a token stored in their browser, allowing the server to verify their identity without checking the database for every single request.
- **Multer**: A middleware for handling `multipart/form-data`. This is what allows users to upload raw `.wav` and `.jpg` files for AI analysis.

---

## 🧠 3. AI Service (The Intelligence Engine)
**Tech Stack: Python 3.10 + FastAPI + HuggingFace Transformers + PyTorch**

### Why Python 3.10?
Python is the industry standard for AI. Version **3.10** was specifically chosen because it offers the best compatibility balance with modern ML libraries like `torch` and `transformers`.

### Key Technologies:
- **FastAPI**: A high-performance Python web framework. It’s significantly faster than Django or Flask and automatically generates API documentation.
- **HuggingFace Transformers**: The core "brain" of NeuroLens. Instead of building models from scratch, we use state-of-the-art pre-trained models which are then run locally.
- **PyTorch (Torch)**: The underlying tensor library that executes the mathematical operations for the AI models.

### The Models (Individual Components):
1.  **Face (dima806/facial_emotions_image_detection)**: An Image Classification ViT (Vision Transformer) model. This is more accurate and robust than older libraries like FER or OpenCV.
2.  **Voice (OpenAI Whisper + Wav2Vec2)**: 
    *   **Whisper**: Transcribes what the user says into text.
    *   **Wav2Vec2**: Analyzes the raw audio waveforms to detect the *tone* and *emotion* of the speaker.
3.  **Text (distilroberta-base)**: A lightweight but powerful NLP model. It classifies journal entries into precise emotional categories and identifies "Cognitive Distortions" (unhelpful thinking patterns).

---

## 🔄 4. Integration & Logic
- **Local Synthesis Engine**: In `ai-service/routers/report.py`, we implemented a heuristic engine. It doesn't just return one emotion; it cross-references (fuses) the Face, Voice, and Text signals to create a weighted clinical summary.
- **Robustness (Fallbacks)**: Every AI endpoint has a "Random Guess" or "Fixed Result" fallback. This ensures that even if a model file is missing or the hardware is slow, the user still gets a result and the frontend doesn't crash.
- **Automated Cleanup**: The backend includes logic to automatically delete temporary user uploads (images/audio) after processing to protect privacy and save disk space.

---

## 🛠 5. Tooling & Automation
- **run_all.bat**: A Windows batch script that automates the starting of three different shells, environment activation, and server execution.
- **launch.json**: A VS Code configuration file that allows "One-Click Debugging", letting you start all three services simultaneously from within the editor.

---

**NeuroLens is designed to be a "Clinical-Safe" MVP—meaning it prioritizes user privacy (Local AI) and system stability while using the most modern web and AI tools available in 2024.**

---
**Made by Mohit Yadav**
