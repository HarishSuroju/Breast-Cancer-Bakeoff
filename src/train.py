import os
import json
import joblib
import pandas as pd

from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.metrics import roc_auc_score, average_precision_score

from src.data import load_data
from src.models import get_model_specs

def main():
    X_train, X_test, y_train, y_test, _ = load_data()

    os.makedirs("models", exist_ok=True)
    os.makedirs("reports", exist_ok=True)
    os.makedirs("reports/figures", exist_ok=True)

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    specs = get_model_specs()

    rows = []
    best_name = None
    best_test_auc = -1.0
    best_estimator = None

    for name, spec in specs.items():
        print(f"\n=== Training: {name} ===")

        gs = GridSearchCV(
            estimator=spec["pipeline"],
            param_grid=spec["param_grid"],
            scoring="roc_auc",
            cv=cv,
            n_jobs=-1,
            refit=True,
        )
        gs.fit(X_train, y_train)

        est = gs.best_estimator_
        y_proba = est.predict_proba(X_test)[:, 1]

        test_roc_auc = roc_auc_score(y_test, y_proba)
        test_pr_auc = average_precision_score(y_test, y_proba)

        rows.append({
            "model": name,
            "best_params": json.dumps(gs.best_params_),
            "cv_best_roc_auc": gs.best_score_,
            "test_roc_auc": test_roc_auc,
            "test_pr_auc": test_pr_auc,
        })

        joblib.dump(est, f"models/{name}.joblib")

        if test_roc_auc > best_test_auc:
            best_test_auc = test_roc_auc
            best_name = name
            best_estimator = est

        print(f"CV ROC-AUC: {gs.best_score_:.4f} | Test ROC-AUC: {test_roc_auc:.4f} | Test PR-AUC: {test_pr_auc:.4f}")

    df = pd.DataFrame(rows).sort_values(by="test_roc_auc", ascending=False)
    df.to_csv("reports/leaderboard.csv", index=False)
    print("\nSaved: reports/leaderboard.csv")
    print(df)

    # Save best model as stable filename for API/UI
    joblib.dump(best_estimator, "models/best_model.joblib")
    with open("reports/best_model.txt", "w", encoding="utf-8") as f:
        f.write(f"{best_name}\n")
    print(f"\nBest model: {best_name} (Test ROC-AUC={best_test_auc:.4f})")
    print("Saved: models/best_model.joblib")

if __name__ == "__main__":
    main()