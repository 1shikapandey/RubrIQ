import sys
import os
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score, accuracy_score, precision_score, recall_score, f1_score
from sklearn.model_selection import train_test_split
import random

# Replicating the synthetic data generation logic from evaluation_engine.py
def generate_synthetic_data(num_samples=1000):
    X, y = [], []
    for _ in range(num_samples):
        sim = random.uniform(0, 1)
        conc = random.uniform(0, 1)
        keyw = random.uniform(0, 1)
        struc = random.uniform(0, 1)
        l_pen = random.choice([0, 0.2])
        
        # Tech features
        log = random.choice([0, 1])
        term = random.uniform(0, 1)
        edge = random.choice([0, 1])
        brev_p = random.uniform(0, 0.5)
        
        # Scoring logic approximation
        base_score = (sim * 0.2) + (conc * 0.3) + (keyw * 0.1) + (struc * 0.1)
        base_score = base_score / 0.7 # Normalize
        base_score -= l_pen
        
        stem_score = (log * 0.2) + (term * 0.1) + (edge * 0.1) - brev_p
        
        score = base_score + stem_score
        
        row = [sim, conc, keyw, struc, l_pen, log, term, edge, brev_p]
        X.append(row)
        y.append(score)
    return np.array(X), np.array(y)

# 1. Generate Data
X, y = generate_synthetic_data(2000)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 2. Train Model
model = RandomForestRegressor(n_estimators=50, random_state=42)
model.fit(X_train, y_train)

# 3. Predict
y_pred = model.predict(X_test)

# 4. Regression Metrics
mse = mean_squared_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

# 5. Conversion to Classification (Pass/Fail) at 40% threshold
threshold = 0.4
y_test_class = (y_test >= threshold).astype(int)
y_pred_class = (y_pred >= threshold).astype(int)

accuracy = accuracy_score(y_test_class, y_pred_class)
precision = precision_score(y_test_class, y_pred_class)
recall = recall_score(y_test_class, y_pred_class)
f1 = f1_score(y_test_class, y_pred_class)

print("Regression Metrics:")
print(f"Mean Squared Error (MSE): {mse:.4f}")
print(f"R2 Score: {r2:.4f}")
print("\nClassification Metrics (Pass/Fail at 40%):")
print(f"Accuracy: {accuracy:.4f}")
print(f"Precision: {precision:.4f}")
print(f"Recall: {recall:.4f}")
print(f"F1 Score: {f1:.4f}")
