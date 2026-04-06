from typing import Dict, Any
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .schema import get_feature_schema

MODEL_PATH = "../models/best_model.joblib"

app = FastAPI(title="Breast Cancer Predictor API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = None
feature_schema = None

@app.on_event("startup")
def startup():
    global model, feature_schema
    model = joblib.load(MODEL_PATH)
    feature_schema = get_feature_schema()

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/schema")
def schema():
    return feature_schema

@app.post("/predict")
def predict(payload: Dict[str, Any]):
    feats = payload.get("features", {})
    feature_names = [f["name"] for f in feature_schema["features"]]

    X = pd.DataFrame([[feats.get(name) for name in feature_names]], columns=feature_names)

    if X.isna().any(axis=None):
        missing = X.columns[X.isna().iloc[0]].tolist()
        return {"error": "Missing feature values", "missing": missing}

    proba = model.predict_proba(X)[0]
    pred = int(model.predict(X)[0])

    label = "benign" if pred == 1 else "malignant"

    return {
        "prediction": pred,
        "label": label,
        "probabilities": {
            "malignant": float(proba[0]),
            "benign": float(proba[1]),
        }
    }