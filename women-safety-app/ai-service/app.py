from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import uuid

app = Flask(__name__)
CORS(app)

# ── In-memory prediction log ──────────────────────────────────────────────────
prediction_log = []

# ── Rule-based risk engine (simulates logistic regression) ────────────────────
def predict_risk(time_of_day, lighting, crowd):
    score = 0

    # Time factor (weight: 40)
    time_weights = {"night": 40, "evening": 25, "morning": 10, "day": 5}
    score += time_weights.get(time_of_day.lower(), 5)

    # Lighting factor (weight: 35)
    light_weights = {"low": 35, "medium": 15, "high": 5}
    score += light_weights.get(lighting.lower(), 15)

    # Crowd factor (weight: 25)
    crowd_weights = {"low": 25, "medium": 10, "high": 2}
    score += crowd_weights.get(crowd.lower(), 10)

    # Risk level
    if score >= 70:
        risk = "High"
    elif score >= 40:
        risk = "Medium"
    else:
        risk = "Low"

    return risk, score


def build_response(time_of_day, lighting, crowd, risk, score):
    colors     = {"Low": "#22c55e", "Medium": "#f59e0b", "High": "#ef4444"}
    recs = {
        "Low": [
            "Route appears generally safe.",
            "Stay alert and aware of surroundings.",
            "Keep your phone charged.",
            "Share your route with a trusted contact.",
        ],
        "Medium": [
            "Stay on well-lit and populated roads.",
            "Inform someone about your journey.",
            "Avoid isolated areas and shortcuts.",
            "Keep emergency contacts ready.",
            "Trust your instincts — if something feels off, leave.",
        ],
        "High": [
            "Avoid this route if possible!",
            "Take the safest alternative route.",
            "Travel with a companion.",
            "Keep SOS button ready at all times.",
            "Notify police/family of your exact route.",
            "Consider postponing travel until daytime.",
        ],
    }
    return {
        "risk":            risk,
        "riskScore":       score,
        "color":           colors[risk],
        "recommendations": recs[risk],
        "factors": {
            "time":     time_of_day,
            "lighting": lighting,
            "crowd":    crowd,
        },
        "modelInfo": {
            "type":       "Rule-Based Logistic Regression Simulator",
            "version":    "2.0",
            "weights":    {"time": 40, "lighting": 35, "crowd": 25},
            "threshold":  {"High": 70, "Medium": 40, "Low": 0},
        },
    }


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.route("/predict-risk", methods=["POST"])
def predict():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    time_of_day = data.get("time", "day").lower()
    lighting    = data.get("lighting", "high").lower()
    crowd       = data.get("crowd", "high").lower()

    risk, score = predict_risk(time_of_day, lighting, crowd)
    response    = build_response(time_of_day, lighting, crowd, risk, score)

    # Log to history
    entry = {
        "id":        str(uuid.uuid4())[:8],
        "time":      time_of_day,
        "lighting":  lighting,
        "crowd":     crowd,
        "result":    risk,
        "score":     score,
        "timestamp": datetime.now().isoformat(),
        "source":    data.get("source", "api"),
    }
    prediction_log.insert(0, entry)
    if len(prediction_log) > 100:
        prediction_log.pop()

    print(f"🤖 Prediction: time={time_of_day}, lighting={lighting}, crowd={crowd} → {risk} ({score})")
    return jsonify(response)


@app.route("/predict-batch", methods=["POST"])
def predict_batch():
    """Run multiple predictions at once — useful for demo/judges"""
    data = request.get_json()
    items = data.get("items", [])
    results = []
    for item in items:
        t = item.get("time", "day")
        l = item.get("lighting", "high")
        c = item.get("crowd", "high")
        risk, score = predict_risk(t, l, c)
        results.append({"input": item, "risk": risk, "score": score, "color": {"Low":"#22c55e","Medium":"#f59e0b","High":"#ef4444"}[risk]})
    return jsonify({"success": True, "results": results, "total": len(results)})


@app.route("/prediction-log", methods=["GET"])
def get_log():
    return jsonify({"success": True, "predictions": prediction_log, "total": len(prediction_log)})


@app.route("/demo", methods=["GET"])
def demo():
    """Returns a set of demo predictions for judging panels"""
    scenarios = [
        {"time": "night",   "lighting": "low",    "crowd": "low"   },
        {"time": "night",   "lighting": "medium",  "crowd": "low"   },
        {"time": "evening", "lighting": "low",    "crowd": "medium" },
        {"time": "evening", "lighting": "high",   "crowd": "high"   },
        {"time": "day",     "lighting": "high",   "crowd": "high"   },
        {"time": "morning", "lighting": "medium", "crowd": "medium" },
    ]
    results = []
    for s in scenarios:
        risk, score = predict_risk(s["time"], s["lighting"], s["crowd"])
        results.append({**s, "risk": risk, "score": score})
    return jsonify({"success": True, "demoScenarios": results})


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status":      "AI Service running ✅",
        "model":       "Rule-Based Risk Predictor v2.0",
        "port":        5001,
        "predictions": len(prediction_log),
        "endpoints":   ["/predict-risk", "/predict-batch", "/prediction-log", "/demo"],
    })


if __name__ == "__main__":
    print("\n🤖  SafeWay AI Service  →  http://localhost:5001")
    print("📌  POST /predict-risk  |  GET /demo  |  GET /prediction-log\n")
    app.run(debug=True, port=5001, host="0.0.0.0")
