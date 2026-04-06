from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler

from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

def make_preprocessor(scale: bool):
    steps = [("imputer", SimpleImputer(strategy="median"))]
    if scale:
        steps.append(("scaler", StandardScaler()))
    return Pipeline(steps)

def get_model_specs():
    specs = {}

    specs["logreg"] = {
        "pipeline": Pipeline([
            ("prep", make_preprocessor(scale=True)),
            ("model", LogisticRegression(max_iter=1000, solver="liblinear", random_state=42))
        ]),
        "param_grid": {"model__C": [0.01, 0.1, 1, 10]}
    }

    specs["gnb"] = {
        "pipeline": Pipeline([
            ("prep", make_preprocessor(scale=False)),
            ("model", GaussianNB())
        ]),
        "param_grid": {"model__var_smoothing": [1e-12, 1e-11, 1e-10, 1e-9]}
    }

    specs["knn"] = {
        "pipeline": Pipeline([
            ("prep", make_preprocessor(scale=True)),
            ("model", KNeighborsClassifier())
        ]),
        "param_grid": {
            "model__n_neighbors": [3, 5, 7, 11, 15],
            "model__weights": ["uniform", "distance"],
        }
    }

    specs["svm_rbf"] = {
        "pipeline": Pipeline([
            ("prep", make_preprocessor(scale=True)),
            ("model", SVC(probability=True, random_state=42))
        ]),
        "param_grid": {
            "model__C": [0.1, 1, 10],
            "model__gamma": ["scale", 0.01, 0.1],
        }
    }

    specs["tree"] = {
        "pipeline": Pipeline([
            ("prep", make_preprocessor(scale=False)),
            ("model", DecisionTreeClassifier(random_state=42))
        ]),
        "param_grid": {
            "model__max_depth": [None, 3, 5, 10],
            "model__min_samples_split": [2, 5, 10],
            "model__min_samples_leaf": [1, 2, 5],
            "model__criterion": ["gini", "entropy"],
        }
    }

    return specs