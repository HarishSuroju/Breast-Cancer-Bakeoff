from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

def load_data(test_size=0.2, random_state=42):
    data = load_breast_cancer(as_frame=True)
    X = data.data
    y = data.target  # 0=malignant, 1=benign
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, stratify=y, random_state=random_state
    )
    return X_train, X_test, y_train, y_test, data