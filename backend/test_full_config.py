import requests
import json

base_url = 'http://127.0.0.1:5000/api/auth/login'
res = requests.post(base_url, json={'username': 'teacher', 'password': 'VIT'})
token = res.json().get('access_token')

config = {
    'rubricType': 'advanced',
    'concepts': [{'id': 1234, 'text': 'test', 'weight': 10, 'mandatory': False}],
    'keywords': [],
    'strictness': 50,
    'partialCredit': {'strategy': 'linear', 'minCorrectness': 20},
    'lengthConstraints': {'minWords': 10, 'expectedWords': 100, 'maxWords': 500, 'penaltyVerbosity': False},
    'structure': {'definition': False, 'example': False, 'conclusion': False},
    'language': {'importance': 20, 'ignoreGrammar': False},
    'difficulty': 'medium',
    'stemLogic': '',
    'stemTerminology': [],
    'stemEdgeCase': False,
    'stemBrevity': False,
    'aiPrompt': ''
}

q_res = requests.post('http://127.0.0.1:5000/api/teacher/questions', json={
    'exam_id': 7,
    'question_text': 'Testing full config',
    'model_answer': 'Full config answer',
    'grading_config': config
}, headers={'Authorization': f'Bearer {token}'})
print('Create Question with full config:', q_res.status_code, q_res.text)
