# Breast Cancer Classification Bake-off (scikit-learn + FastAPI + React)

End-to-end project:
- Train & compare classic classifiers on the Breast Cancer Wisconsin dataset
- Save the best pipeline as `models/best_model.joblib`
- Serve predictions using FastAPI (`/schema`, `/predict`)
- React + Tailwind UI for entering inputs (grouped Mean / SE / Worst) and getting predictions

## 1) Train models (creates `models/` + `reports/`)
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -U pip
pip install numpy pandas scikit-learn matplotlib seaborn joblib
python -m src.train
python -m src.evaluate
```

## 2) Start backend (FastAPI)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open:
- http://localhost:8000/docs

## 3) Start frontend (React + Tailwind)
```bash
cd frontend
npm install
npm run dev
```

Open:
- http://localhost:5173

## API Endpoints
- `GET /health` -> status
- `GET /schema` -> feature names + min/max/default
- `POST /predict` -> prediction + probabilities
Payload:
```json
{
  "features": {
    "mean radius": 14.2,
    "mean texture": 20.1,
    ...
  }
}
```

> Demo only. Not medical advice.