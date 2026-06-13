import sys
import os
import numpy as np
from sklearn.metrics import mean_squared_error, r2_score, accuracy_score, precision_score, recall_score, f1_score
from dotenv import load_dotenv

sys.path.append(os.getcwd())
load_dotenv()

from ml_models.evaluation_engine import evaluate_answer

model_answer = "Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water. Photosynthesis in plants generally involves the green pigment chlorophyll and generates oxygen as a by-product."

# Simple rubric for both
config_ml = {
    'rubricType': 'advanced',
    'concepts': [{'text': 'sunlight', 'weight': 25}, {'text': 'carbon dioxide', 'weight': 25}, {'text': 'chlorophyll', 'weight': 25}],
    'keywords': ['process', 'oxygen', 'nutrient'],
    'enabledFeatures': {'concepts': True, 'keywords': True, 'structure': True, 'length': True}
}

config_ai = {
    'rubricType': 'ai_assisted',
    'aiPrompt': 'Grade this answer based on biological accuracy and mention of key components like sunlight, CO2, and chlorophyll.',
    'max_score': 100
}

test_data = [
    {"ans": "Plants take in sunlight and carbon dioxide to make food using chlorophyll. They also release oxygen.", "expected": 100},
    {"ans": "Photosynthesis is when plants use light to make food.", "expected": 50},
    {"ans": "I like to eat green plants because they are tasty.", "expected": 0},
    {"ans": "The process where chlorophyll absorbs light energy to convert carbon dioxide and water into glucose and oxygen.", "expected": 100}
]

def get_metrics(rubric_type, config):
    scores = []
    expected_scores = []
    for test in test_data:
        res = evaluate_answer(test['ans'], model_answer, config)
        scores.append(res['final_score'])
        expected_scores.append(test['expected'])
    
    y_test = np.array(expected_scores) / 100.0
    y_pred = np.array(scores) / 100.0
    
    threshold = 0.5
    y_test_class = (y_test >= threshold).astype(int)
    y_pred_class = (y_pred >= threshold).astype(int)
    
    return {
        "accuracy": accuracy_score(y_test_class, y_pred_class),
        "precision": precision_score(y_test_class, y_pred_class),
        "recall": recall_score(y_test_class, y_pred_class),
        "f1": f1_score(y_test_class, y_pred_class),
        "r2": r2_score(y_test, y_pred) if len(set(y_test)) > 1 else 1.0
    }

print("Calculating metrics for both engines...")
ml_metrics = get_metrics('advanced', config_ml)
ai_metrics = get_metrics('ai_assisted', config_ai)

print("\n--- Feature-based (ML) ---")
for k, v in ml_metrics.items(): print(f"{k}: {v:.4f}")

print("\n--- AI-Assisted (LLM) ---")
for k, v in ai_metrics.items(): print(f"{k}: {v:.4f}")
