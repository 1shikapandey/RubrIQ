import requests
import json
import sys

BASE_URL = "http://localhost:5000"

def run():
    print("Verifying Roll No...")
    
    # 1. Login Teacher
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json={"username": "teacher", "password": "password123"})
        if response.status_code != 200:
            print(f"Login failed: {response.text}")
            return
        token = response.json()['access_token']
        headers = {"Authorization": f"Bearer {token}"}
    except Exception as e:
        print(f"Connection error: {e}")
        return

    # 2. Get Exams
    response = requests.get(f"{BASE_URL}/api/teacher/exams", headers=headers)
    exams = response.json()
    if not exams:
        print("No exams found.")
        return
    
    exam_id = exams[0]['id']
    print(f"Using Exam ID: {exam_id}")

    # 3. Get Submissions
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}/submissions", headers=headers)
    submissions = response.json()
    
    if not submissions:
        print("No submissions found.")
        return

    print("Checking first submission for roll_no...")
    sub = submissions[0]
    print(f"Student: {sub.get('student_name')}")
    print(f"Roll No: {sub.get('roll_no')}")
    
    if 'roll_no' in sub:
        print("SUCCESS: roll_no field is present.")
    else:
        print("FAILURE: roll_no field is MISSING.")

if __name__ == "__main__":
    run()
