# AnatomyXR — Enterprise WebXR Clinical Anatomy Dashboard

AnatomyXR is a premium, futuristic hospital-grade **Interactive 3D Human Anatomy Viewer and Clinical WebXR Dashboard** inspired by Apple Vision Pro, Siemens Healthineers, and GE Healthcare visual design systems. 

Designed for clinical education, patient counseling, and hands-free diagnostic recording in hospital environments, the portal includes native regional language support (English, Hindi, Kannada), real-time speech dictation, vital signs telemetry, an AI medical assistant, and a fully functional WebXR simulation sandbox.

---

## 🌟 Key Features

### 🥽 1. Immersive WebXR & Desktop Simulation
*   **Dual Mode Capability**: Operates in fully immersive XR on headsets (e.g., Apple Vision Pro, Meta Quest 3) and compatible mobiles, and runs a high-fidelity **3D XR Viewport Simulator** on standard desktop browsers.
*   **XR Simulator HUD**: Overlays real-time 6-DOF tracking telemetry, scanlines, instructions, and refresh rate monitors on desktop views.
*   **Stereoscopic Auto-Orbit**: Simulates spatial inspection rotations dynamically when active in simulator mode.

### 🗣️ 2. Comprehensive Hindi & Kannada Accessibility
*   **Intelligent Bilingual Voice Guides**: Dynamically narrates complex medical terms, diagnostics, and descriptions.
*   **Robust TTS Fallbacks**: Utilizes native browser speech voices where available, falling back to a cloud-based chunked Google Translation TTS engine to avoid browser freeze and guarantee clear pronunciation.
*   **Playback Controls**: Fine-grained adjustability (Play, Pause, Resume, Stop, and volume sliders) matching medical monitor layouts.

### 📝 3. Hands-Free Clinical Documentation & Translations
*   **Speech-to-Text Dictation**: Dictate patient observation logs hands-free in English, Hindi (हिन्दी), or Kannada (ಕನ್ನಡ).
*   **Observation Translations**: Instantly translate clinical notes on the fly between English, Hindi, and Kannada for direct patient sharing.
*   **DICOM/Notes Export**: Export logs as PDF-compatible text clinical sheets instantly.

### 🤖 4. Contextual AI Medical Assistant
*   **Multi-lingual Conversations**: Ask diagnostic or translation questions in all three languages.
*   **Quick Suggestion Chips**: Language-aware prompt chips (*Explain organ function*, *List common diseases*, *हिंदी में बताएं*, *ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ*) that automatically configure dashboard settings and request target logs.

### 🫁 5. High-Resolution Visual Anatomy & Live Vitals
*   **High-Resolution 3D Skeleton**: Native rendering of the `skeleton.glb` model on a glowing holographic grid base.
*   **Biological Animations**: Heart pulse contraction, lung expansions, and neural cognitive glows.
*   **Animated ECG Waveform**: Dynamically morphs waveforms (sinus rhythm, tachycardia, bradycardia) based on which organ is active.

---

## 📂 Project Architecture

```
├── .certs/                  # HTTPS SSL Self-signed certificates
├── models/                  # High-fidelity 3D Asset files (skeleton.glb, organ.fbx, etc.)
├── public/
│   ├── index.html           # Main dashboard structure & overlays
│   ├── styles/
│   │   └── main.css         # Glassmorphism, grid systems, and EKG animations
│   └── scripts/
│       └── main.js          # Client entrypoint and modular bootstrap
├── src/
│   ├── config/
│   │   └── app-config.js    # Bounding metrics, scales, and model settings
│   └── core/
│       ├── AssetLibrary.js  # Loader scripts & non-enumerable userData helpers
│       ├── SceneManager.js  # Camera matrices, reticle guides, and render loops
│       └── XRExperience.js  # Core WebXR sessions, speech, and AI handlers
├── app.js                   # Entrypoint launcher
└── server/
    └── index.js             # HTTPS static server and translation routing
```

---

## 🚀 How to Run Locally

### 1. Install Node.js Dependencies
Ensure you have [Node.js](https://nodejs.org/) installed, then clone and run:
```bash
# Install package dependencies
npm install
```

### 2. Launch Development Server
Launch the development server on HTTPS port `3002`:
```bash
npm run dev
```

### 3. Open in Browser
Open **`https://localhost:3002`** on Google Chrome, Edge, or Safari. 
> ⚠️ **Note**: Since the app runs on HTTPS using self-signed development certificates (required for WebXR camera/pass-through APIs), select **"Advanced"** and click **"Proceed to localhost (unsafe)"** on first launch.

---

## 🛠️ Diagnostics & Verification
*   **Desktop Validation**: Run code syntax verification checks:
    ```bash
    node -c src/core/XRExperience.js
    ```
*   **DICOM Integration**: Observations typed or dictated are saved locally to `patient_notes.json` to mock database syncs.

---

## 📜 License
This project is licensed under the MIT License.
