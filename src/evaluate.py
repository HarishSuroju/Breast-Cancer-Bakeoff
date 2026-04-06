import os
import joblib
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score,
    confusion_matrix, roc_curve, precision_recall_curve
)

from src.data import load_data
from src.models import get_model_specs

def main():
    _, X_test, _, y_test, _ = load_data()

    os.makedirs("reports/figures", exist_ok=True)

    specs = get_model_specs()
    model_names = list(specs.keys())

    # ROC curves
    plt.figure(figsize=(8, 6))
    for name in model_names:
        model = joblib.load(f"models/{name}.joblib")
        y_proba = model.predict_proba(X_test)[:, 1]
        fpr, tpr, _ = roc_curve(y_test, y_proba)
        auc = roc_auc_score(y_test, y_proba)
        plt.plot(fpr, tpr, label=f"{name} (AUC={auc:.3f})")
    plt.plot([0, 1], [0, 1], "k--", linewidth=1)
    plt.title("ROC Curves (Breast Cancer)")
    plt.xlabel("False Positive Rate")
    plt.ylabel("True Positive Rate")
    plt.legend()
    plt.tight_layout()
    plt.savefig("reports/figures/roc_curves.png", dpi=150)
    plt.close()

    # PR curves
    plt.figure(figsize=(8, 6))
    for name in model_names:
        model = joblib.load(f"models/{name}.joblib")
        y_proba = model.predict_proba(X_test)[:, 1]
        prec, rec, _ = precision_recall_curve(y_test, y_proba)
        ap = average_precision_score(y_test, y_proba)
        plt.plot(rec, prec, label=f"{name} (AP={ap:.3f})")
    plt.title("Precision-Recall Curves (Breast Cancer)")
    plt.xlabel("Recall")
    plt.ylabel("Precision")
    plt.legend()
    plt.tight_layout()
    plt.savefig("reports/figures/pr_curves.png", dpi=150)
    plt.close()

    # Confusion matrices + metrics table
    metrics_rows = []
    for name in model_names:
        model = joblib.load(f"models/{name}.joblib")
        y_pred = model.predict(X_test)
        y_proba = model.predict_proba(X_test)[:, 1]

        row = {
            "model": name,
            "accuracy": accuracy_score(y_test, y_pred),
            "precision": precision_score(y_test, y_pred),
            "recall": recall_score(y_test, y_pred),
            "f1": f1_score(y_test, y_pred),
            "roc_auc": roc_auc_score(y_test, y_proba),
            "pr_auc": average_precision_score(y_test, y_proba),
        }
        metrics_rows.append(row)

        cm = confusion_matrix(y_test, y_pred)
        plt.figure(figsize=(4.5, 4))
        sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", cbar=False)
        plt.title(f"Confusion Matrix: {name}")
        plt.xlabel("Predicted")
        plt.ylabel("Actual")
        plt.tight_layout()
        plt.savefig(f"reports/figures/cm_{name}.png", dpi=150)
        plt.close()

    df = pd.DataFrame(metrics_rows).sort_values(by="roc_auc", ascending=False)
    df.to_csv("reports/metrics.csv", index=False)
    print("Saved: reports/metrics.csv")
    print(df)

if __name__ == "__main__":
    main()