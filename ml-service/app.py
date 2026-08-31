import pickle
import json
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator

try:
    with open('model.pkl', 'rb') as f:
        model = pickle.load(f)
    with open('encoders.pkl', 'rb') as f:
        encoders = pickle.load(f)
    with open('valid_values.json', 'r') as f:
        valid_values = json.load(f)
    print("✅ Model and encoders loaded successfully")
except FileNotFoundError:
    print("❌ model.pkl not found — run python train_model.py first")
    model = None
    encoders = {}
    valid_values = {'cities': [], 'bhkConfigs': [], 'furnishings': []}

app = FastAPI(title="RentWise ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Models ────────────────────────────────────────────────────────────
class PredictRequest(BaseModel):
    city: str
    bhkConfig: str
    areaSqft: float
    furnishing: str
    floorNumber: float = 0
    monthlyRent: float = 0  # for fraud detection

    @validator('city')
    def normalize_city(cls, v):
        return v.strip().lower()

    @validator('areaSqft')
    def validate_area(cls, v):
        if v < 100 or v > 10000:
            raise ValueError('Area must be between 100 and 10000 sqft')
        return v

class PredictResponse(BaseModel):
    min: int
    max: int
    suggested: int
    confidence: str
    city: str
    bhkConfig: str

# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}

# ── Rent Prediction ───────────────────────────────────────────────────────────
@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if model is None:
        raise HTTPException(503, "Model not loaded — run train_model.py first")

    if req.city not in valid_values['cities']:
        raise HTTPException(400, f"Unsupported city: '{req.city}'")
    if req.bhkConfig not in valid_values['bhkConfigs']:
        raise HTTPException(400, f"Unsupported BHK: '{req.bhkConfig}'")
    if req.furnishing not in valid_values['furnishings']:
        raise HTTPException(400, f"Unsupported furnishing: '{req.furnishing}'")

    city_enc    = encoders['city'].transform([req.city])[0]
    bhk_enc     = encoders['bhkConfig'].transform([req.bhkConfig])[0]
    furnish_enc = encoders['furnishing'].transform([req.furnishing])[0]

    features = np.array([[city_enc, bhk_enc, req.areaSqft, furnish_enc, req.floorNumber]])

    tree_preds = np.array([tree.predict(features)[0] for tree in model.estimators_])
    suggested  = int(model.predict(features)[0])
    std_dev    = int(tree_preds.std())

    suggested = round(suggested / 500) * 500
    low       = round(max(3000, suggested - std_dev) / 500) * 500
    high      = round((suggested + std_dev) / 500) * 500

    cv = (std_dev / suggested) * 100 if suggested > 0 else 100
    if cv < 10:
        confidence = "High (>90%)"
    elif cv < 20:
        confidence = "Medium (75-90%)"
    else:
        confidence = "Low (<75%)"

    return PredictResponse(
        min=low, max=high, suggested=suggested,
        confidence=confidence, city=req.city, bhkConfig=req.bhkConfig
    )

# ── Fraud Detection ───────────────────────────────────────────────────────────
@app.post("/detect-fraud")
def detect_fraud(req: PredictRequest):
    if model is None:
        raise HTTPException(503, "Model not loaded — run train_model.py first")

    if req.city not in valid_values['cities']:
        raise HTTPException(400, f"Unsupported city: '{req.city}'")
    if req.bhkConfig not in valid_values['bhkConfigs']:
        raise HTTPException(400, f"Unsupported BHK: '{req.bhkConfig}'")
    if req.furnishing not in valid_values['furnishings']:
        raise HTTPException(400, f"Unsupported furnishing: '{req.furnishing}'")

    # Step 1: Predict fair rent
    city_enc    = encoders['city'].transform([req.city])[0]
    bhk_enc     = encoders['bhkConfig'].transform([req.bhkConfig])[0]
    furnish_enc = encoders['furnishing'].transform([req.furnishing])[0]

    features  = np.array([[city_enc, bhk_enc, req.areaSqft, furnish_enc, req.floorNumber]])
    predicted = float(model.predict(features)[0])

    # Step 2: Compare actual vs predicted rent
    actual    = req.monthlyRent if req.monthlyRent > 0 else predicted
    deviation = abs(actual - predicted) / predicted * 100

    # Step 3: Build fraud signals
    signals    = []
    risk_score = 0

    if deviation > 40:
        signals.append(f"Rent ₹{int(actual):,} is {round(deviation)}% away from market rate ₹{int(predicted):,}")
        risk_score += 40
    elif deviation > 25:
        signals.append(f"Rent is {round(deviation)}% below market rate — verify property details")
        risk_score += 20

    if req.areaSqft < 150:
        signals.append("Area is unusually small for a rental property")
        risk_score += 15

    if req.areaSqft > 8000:
        signals.append("Area seems unusually large — verify dimensions")
        risk_score += 10

    if actual < 3000:
        signals.append("Rent below ₹3,000 is extremely rare in urban India")
        risk_score += 30

    if actual > predicted * 3:
        signals.append("Rent is more than 3x market rate — possible scam")
        risk_score += 35

    # Step 4: Risk level
    if risk_score >= 40:
        risk_level = "HIGH"
        badge      = "⚠️ Suspicious Listing"
        color      = "red"
    elif risk_score >= 20:
        risk_level = "MEDIUM"
        badge      = "🔍 Needs Review"
        color      = "orange"
    else:
        risk_level = "LOW"
        badge      = "✅ Looks Genuine"
        color      = "green"

    return {
        "riskScore":     risk_score,
        "riskLevel":     risk_level,
        "badge":         badge,
        "color":         color,
        "signals":       signals,
        "predictedRent": round(predicted),
        "actualRent":    int(actual),
        "deviation":     round(deviation, 1)
    }