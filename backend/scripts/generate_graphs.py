import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split
import random

# Use a non-interactive backend for headless environments
import matplotlib
matplotlib.use('Agg')

def generate_synthetic_data(num_samples=1000):
    X, y = [], []
    features = ['Similarity', 'Concepts', 'Keywords', 'Structure', 'L-Penalty', 'Logic', 'TechTerms', 'EdgeCase', 'Brevity']
    for _ in range(num_samples):
        sim = random.uniform(0, 1)
        conc = random.uniform(0, 1)
        keyw = random.uniform(0, 1)
        struc = random.uniform(0, 1)
        l_pen = random.choice([0, 0.2])
        log = random.choice([0, 1])
        term = random.uniform(0, 1)
        edge = random.choice([0, 1])
        brev_p = random.uniform(0, 0.5)
        
        # Approximated scoring logic
        score = (sim * 0.2) + (conc * 0.3) + (keyw * 0.1) + (struc * 0.1)
        score = (score / 0.7) - l_pen + (log * 0.2) + (term * 0.1) + (edge * 0.1) - brev_p
        
        X.append([sim, conc, keyw, struc, l_pen, log, term, edge, brev_p])
        y.append(max(0, min(1, score)))
    return np.array(X), np.array(y), features

X, y, feature_names = generate_synthetic_data(2000)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=50, random_state=42)
model.fit(X_train, y_train)
y_pred = model.predict(X_test)

# --- 1. Confusion Matrix (at 0.4 threshold) ---
threshold = 0.4
y_test_class = (y_test >= threshold).astype(int)
y_pred_class = (y_pred >= threshold).astype(int)
cm = confusion_matrix(y_test_class, y_pred_class)

plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=['Fail', 'Pass'], yticklabels=['Fail', 'Pass'])
plt.title('Confusion Matrix (Pass/Fail Classification)')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.savefig('confusion_matrix.png', dpi=300, bbox_inches='tight')
plt.close()

# --- 2. Feature Importance ---
importances = model.feature_importances_
indices = np.argsort(importances)

plt.figure(figsize=(10, 8))
plt.title('Feature Importances (Random Forest)')
plt.barh(range(len(indices)), importances[indices], color='skyblue', align='center')
plt.yticks(range(len(indices)), [feature_names[i] for i in indices])
plt.xlabel('Relative Importance')
plt.savefig('feature_importance.png', dpi=300, bbox_inches='tight')
plt.close()

# --- 3. Actual vs Predicted Scores ---
plt.figure(figsize=(8, 8))
plt.scatter(y_test, y_pred, alpha=0.5, color='green')
plt.plot([0, 1], [0, 1], 'r--', lw=2)
plt.title('Actual vs Predicted Scores')
plt.xlabel('Actual Score')
plt.ylabel('Predicted Score')
plt.grid(True)
plt.savefig('score_scatter.png', dpi=300, bbox_inches='tight')
plt.close()

print("Graphs generated: confusion_matrix.png, feature_importance.png, score_scatter.png")
