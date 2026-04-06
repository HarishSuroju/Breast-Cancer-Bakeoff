from sklearn.datasets import load_breast_cancer

def get_feature_schema():
    data = load_breast_cancer(as_frame=True)
    X = data.data
    stats = X.describe().T

    features = []
    for col in X.columns:
        features.append({
            "name": col,
            "min": float(stats.loc[col, "min"]),
            "max": float(stats.loc[col, "max"]),
            "default": float(stats.loc[col, "50%"]),
        })

    return {
        "feature_count": len(features),
        "features": features,
        "target_note": "Dataset convention: 0=malignant, 1=benign."
    }