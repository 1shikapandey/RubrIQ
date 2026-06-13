import requests
import json

base_url = 'http://127.0.0.1:5000/api/auth/login'
res = requests.post(base_url, json={'username': 'teacher', 'password': 'VIT'})
print('Login:', res.status_code, res.text)
token = res.json().get('access_token')

if token:
    exam_res = requests.post('http://127.0.0.1:5000/api/teacher/exams', json={
        'title': 'Test Exam API',
        'total_marks': 100,
        'passing_marks': 40,
        'is_passing_percentage': False
    }, headers={'Authorization': f'Bearer {token}'})
    print('Create Exam:', exam_res.status_code, exam_res.text)
    exam_id = exam_res.json().get('id')
    
    if exam_id:
        q_res = requests.post('http://127.0.0.1:5000/api/teacher/questions', json={
            'exam_id': exam_id,
            'question_text': 'Test Q?',
            'model_answer': 'Test A!',
            'grading_config': {}
        }, headers={'Authorization': f'Bearer {token}'})
        print('Create Question:', q_res.status_code, q_res.text)
