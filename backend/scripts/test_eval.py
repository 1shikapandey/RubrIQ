import sys
import os
sys.path.append(os.getcwd())

from ml_models.evaluation_engine import evaluate_answer

model_answer = "Machine Learning is a branch of artificial intelligence (AI) and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy."

config = {
    'rubricType': 'advanced',
    'concepts': [
        {'text': 'artificial intelligence', 'weight': 20, 'mandatory': True},
        {'text': 'data', 'weight': 20, 'mandatory': False},
        {'text': 'algorithms', 'weight': 20, 'mandatory': False}
    ],
    'keywords': ['branch', 'accuracy', 'imitate'],
    'lengthConstraints': {'minWords': 10, 'expectedWords': 30},
    'enabledFeatures': {
        'concepts': True,
        'keywords': True,
        'structure': True,
        'length': True,
        'technical': False
    }
}

test_cases = [
    {
        "name": "Perfect Match",
        "answer": "Machine Learning is a branch of artificial intelligence (AI) and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy."
    },
    {
        "name": "Partial Match (Missing technical terms)",
        "answer": "Machine Learning is a part of AI where we use data to make computers learn like humans."
    },
    {
        "name": "Brevity (Too short)",
        "answer": "ML is AI that learns from data."
    },
    {
        "name": "Off Topic",
        "answer": "The weather is very nice today and I like to eat apples."
    }
]

print(f"{'Test Case':<40} | {'Score':<10} | {'Key Feedback'}")
print("-" * 80)

for case in test_cases:
    result = evaluate_answer(case['answer'], model_answer, config)
    score = result['final_score']
    feedback = result['details']['qualitative_feedback']
    # Just show the first feedback point or a summary
    summary_feedback = feedback[0] if feedback else "No specific issues detected."
    print(f"{case['name']:<40} | {score:<10} | {summary_feedback}")

print("\nDetailed SHAP for 'Partial Match':")
partial_result = evaluate_answer(test_cases[1]['answer'], model_answer, config)
for item in partial_result['details']['shap_explanations']:
    print(f"- {item['feature']}: {item['contribution']}% contribution. {item['reason']}")
