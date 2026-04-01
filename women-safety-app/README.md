# 🛡️ SafeWay — Women Safety Navigation System

> An AI-powered safe route navigation app designed to protect women by predicting risk, suggesting safer paths, and enabling emergency response.

---

## 🎯 Project Overview

SafeWay is a full-stack hackathon project that combines real-time navigation, AI-based risk prediction, community safety reporting, and emergency SOS functionality into a single cohesive platform.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗺️ **Safe Route System** | Calculates Safest & Fastest routes with safety scores |
| 🤖 **AI Risk Prediction** | Flask-based rule/ML engine predicts Low/Medium/High risk |
| 📊 **Safety Score Engine** | Dynamic 0–100 score based on crime data, time, lighting, crowd |
| 🚨 **SOS System** | One-tap emergency alert with simulated SMS + location sharing |
| 📍 **Live Tracking** | Simulated real-time GPS tracking with path history |
| 👥 **Community Reports** | Users report unsafe areas; stored and displayed in feed |
| 🗺️ **Map Visualization** | SVG-based route map with color-coded safety zones |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Custom CSS (no framework needed) |
| Backend | Node.js + Express |
| AI Service | Python Flask (rule-based risk predictor) |
| Database | JSON file (crimeData.json) + in-memory store |
| HTTP Client | Axios |

---

## 📁 Project Structure

```
women-safety-app/
├── frontend/              # React (Vite) app
│   ├── src/
│   │   ├── components/
│   │   │   ├── RoutePanel.jsx
│   │   │   ├── SOSButton.jsx
│   │   │   ├── SafetyScore.jsx
│   │   │   ├── RiskPredictor.jsx
│   │   │   ├── CommunityReports.jsx
│   │   │   ├── LiveTracking.jsx
│   │   │   └── MapView.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/               # Node.js + Express
│   ├── server.js
│   └── package.json
│
├── ai-service/            # Python Flask
│   ├── app.py
│   └── requirements.txt
│
├── data/
│   └── crimeData.json
│
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18+
- Python 3.9+
- npm

---

### 1️⃣ Start the AI Service (Python Flask)

```bash
cd ai-service
pip install -r requirements.txt
python app.py
```
✅ Runs on: http://localhost:5001

---

### 2️⃣ Start the Backend (Node.js Express)

```bash
cd backend
npm install
node server.js
```
✅ Runs on: http://localhost:3001

---

### 3️⃣ Start the Frontend (React Vite)

```bash
cd frontend
npm install
npm run dev
```
✅ Runs on: http://localhost:5173

---

## 🔌 API Reference

### Backend (Port 3001)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/route?source=X&destination=Y` | Get safest + fastest routes |
| GET | `/safety-score?zone=zone_a` | Get zone safety score |
| POST | `/report` | Submit community unsafe area report |
| GET | `/reports` | Fetch all community reports |
| POST | `/sos` | Trigger emergency SOS alert |
| GET | `/location` | Get simulated live location |
| GET | `/zones` | Get all zone data |

### AI Service (Port 5001)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/predict-risk` | Predict risk level using AI model |

**Request:**
```json
{
  "time": "night",
  "lighting": "low",
  "crowd": "low"
}
```

**Response:**
```json
{
  "risk": "High",
  "riskScore": 100,
  "color": "#ef4444",
  "recommendations": ["Avoid this route!", "Travel with companion."]
}
```

---

## 🧪 Sample API Test Requests

```bash
# Test route calculation
curl "http://localhost:3001/route?source=Downtown&destination=University Area"

# Test safety score
curl "http://localhost:3001/safety-score?zone=zone_b"

# Test SOS
curl -X POST http://localhost:3001/sos \
  -H "Content-Type: application/json" \
  -d '{"userId":"user1","lat":28.6139,"lng":77.209}'

# Test community report
curl -X POST http://localhost:3001/report \
  -H "Content-Type: application/json" \
  -d '{"location":"Old Market","description":"No lighting at night","reportType":"Poor Lighting"}'

# Test AI risk prediction
curl -X POST http://localhost:5001/predict-risk \
  -H "Content-Type: application/json" \
  -d '{"time":"night","lighting":"low","crowd":"low"}'
```

---

## 🎮 Demo Walkthrough (For Judges)

1. **Open** http://localhost:5173
2. **Enter** "Downtown" as source and "University Area" as destination
3. **Click** "Get Safe Routes" — see two routes with safety scores, AI risk level, and recommendations
4. **Click** "◈ Safety Score" tab — select different zones to see dynamic safety scores
5. **Click** "⬡ AI Risk" tab — change time/lighting/crowd to see real-time AI predictions
6. **Click** "◉ Community" tab — submit a report and see it appear in the feed
7. **Click** "◎ Tracking" tab — start live tracking to see simulated GPS movement
8. **Click** the red "🚨 SOS" button in the header — triggers emergency alert

---

## 🏆 Hackathon Highlights

- **AI-powered** risk prediction runs without any external API keys
- **Graceful fallback** — all features work in demo mode even if one service is offline
- **Real-time simulation** — live tracking updates every 3 seconds
- **Color-coded risk** — 🟢 Green (Low), 🟡 Yellow (Medium), 🔴 Red (High)
- **Full-stack** — React frontend + Node.js backend + Python AI service

---

## 📦 Create ZIP

```bash
zip -r women-safety-app.zip women-safety-app/
```

---

## 👩‍💻 Built With ❤️ for Women Safety
