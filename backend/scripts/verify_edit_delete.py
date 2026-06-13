import requests
import json
import sys

BASE_URL = "http://localhost:5000"

def log(msg):
    print(msg)
    with open("backend/verification_result.txt", "a") as f:
        f.write(msg + "\n")

def run_verification():
    open("backend/verification_result.txt", "w").close() # Clear file
    log("Starting verification...")
    
    # 1. Login Teacher
    try:
        # confirmed username is 'teacher' from init_users.py
        response = requests.post(f"{BASE_URL}/api/auth/login", json={"username": "teacher", "password": "password123"})
        if response.status_code != 200:
            log(f"Login failed: {response.text}")
            return
        token = response.json()['access_token']
        headers = {"Authorization": f"Bearer {token}"}
        log("Logged in as teacher.")
    except Exception as e:
        log(f"Connection error: {e}")
        return

    # 2. Get Exams
    response = requests.get(f"{BASE_URL}/api/teacher/exams", headers=headers)
    exams = response.json()
    if not exams:
        log("No exams found. Cannot proceed.")
        return
    
    # Find an exam with questions, or just pick the first one
    exam_id = exams[0]['id']
    log(f"Using Exam ID: {exam_id}")

    # 3. Get Questions
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}", headers=headers)
    questions = response.json().get('questions', [])
    if not questions:
        log("No questions found in this exam.")
        return
    question_id = questions[0]['id']
    log(f"Using Question ID: {question_id}")

    # 4. Get Submissions
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}/submissions", headers=headers)
    submissions = response.json()
    
    submission_id = None

    # Always create/update a submission to ensure we have data
    log("Creating/Updating a test student and submission...")
    # Register/Login Student
    student_username = "verify_student_auto"
    requests.post(f"{BASE_URL}/api/auth/register", json={"username": student_username, "password": "password123", "role": "student"})
    
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"username": student_username, "password": "password123"})
    if resp.status_code != 200:
        log("Failed to login as new student")
        return
    student_token = resp.json()['access_token']
    student_headers = {"Authorization": f"Bearer {student_token}"}
    
    # Submit Answer
    submit_resp = requests.post(f"{BASE_URL}/api/student/submit", 
                              json={"exam_id": exam_id, "answers": {str(question_id): "Verification Answer Content"}}, 
                              headers=student_headers)
    log(f"Submission Created: {submit_resp.status_code}")
    
    # Refresh submissions
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}/submissions", headers=headers)
    submissions = response.json()

    submission_id = None
    if submissions:
        for sub in submissions:
            log(f"Checking sub {sub['submission_id']}: {sub.get('answers')}")
            if sub.get('answers', {}).get(str(question_id)):
                submission_id = sub['submission_id']
                break
    
    if not submission_id:
        log(f"Could not identify a valid submission ID with an answer for the question {question_id}.")
        log(f"Submissions dump: {json.dumps(submissions, indent=2)}")
        return

    log(f"Testing with Submission ID: {submission_id}")

    # 5. Edit Score
    new_score = 99
    log(f"Updating score to {new_score}...")
    response = requests.put(f"{BASE_URL}/api/teacher/submissions/{submission_id}/questions/{question_id}", 
                          json={"score": new_score}, 
                          headers=headers)
    
    if response.status_code == 200:
        log(f"Update response: {response.json()}")
    else:
        log(f"Update failed: {response.status_code} {response.text}")
        return

    # Verify Score Update
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}/submissions", headers=headers)
    updated_subs = response.json()
    target_sub = next((s for s in updated_subs if s['submission_id'] == submission_id), None)
    
    if target_sub:
        feedback = target_sub.get('feedback', {}).get(str(question_id), {})
        actual_score = feedback.get('score')
        if actual_score == new_score:
            log("SUCCESS: Score updated correctly.")
        else:
            log(f"FAILURE: Score mismatch. Expected {new_score}, got {actual_score}")
    
    # 6. Delete Answer
    log("Deleting answer...")
    response = requests.delete(f"{BASE_URL}/api/teacher/submissions/{submission_id}/questions/{question_id}", headers=headers)
    if response.status_code == 200:
        log("Delete request successful.")
    else:
        log(f"Delete failed: {response.status_code} {response.text}")

    # Verify Deletion
    response = requests.get(f"{BASE_URL}/api/teacher/exams/{exam_id}/submissions", headers=headers)
    updated_subs = response.json()
    target_sub = next((s for s in updated_subs if s['submission_id'] == submission_id), None)
    
    if target_sub:
        answers = target_sub.get('answers', {})
        if str(question_id) in answers:
            log(f"FAILURE: Answer for question {question_id} still exists.")
        else:
            log("SUCCESS: Answer deleted correctly.")
    else:
        log("Submission record not found (unexpected, should still exist just without answer).")

if __name__ == "__main__":
    run_verification()
