from flask import Blueprint, request, jsonify
from database.models import db, Exam, Question, User, Submission
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
import json

teacher_bp = Blueprint('teacher', __name__)

@teacher_bp.route('/exams', methods=['POST'])
@jwt_required()
def create_exam():
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
        
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    total_marks = data.get('total_marks', 100.0)
    passing_marks = data.get('passing_marks', 40.0)
    is_passing_percentage = data.get('is_passing_percentage', False)
    
    try:
        total_marks = float(total_marks)
        passing_marks = float(passing_marks)
        is_passing_percentage = bool(is_passing_percentage)
    except ValueError:
        total_marks = 100.0
        passing_marks = 40.0
        is_passing_percentage = False
        
    # Validation logic
    if is_passing_percentage and passing_marks > 100:
        passing_marks = 100
    elif not is_passing_percentage and passing_marks > total_marks:
        passing_marks = total_marks

    exam = Exam(
        title=data['title'], 
        created_by=current_user_id, 
        total_marks=total_marks,
        passing_marks=passing_marks,
        is_passing_percentage=is_passing_percentage
    )
    db.session.add(exam)
    db.session.commit()
    return jsonify({"msg": "Exam created", "id": exam.id}), 201

@teacher_bp.route('/exams', methods=['GET'])
@jwt_required()
def get_exams():
    exams = Exam.query.all()
    results = []
    for e in exams:
        results.append({
            "id": e.id, 
            "title": e.title,
            "total_marks": e.total_marks,
            "passing_marks": e.passing_marks,
            "is_passing_percentage": e.is_passing_percentage
        })
    return jsonify(results), 200

@teacher_bp.route('/exams/<int:exam_id>', methods=['PUT'])
@jwt_required()
def update_exam(exam_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
    
    exam = Exam.query.get_or_404(exam_id)
        
    data = request.get_json()
    if 'title' in data:
        exam.title = data['title']
    
    if 'total_marks' in data:
        try:
            exam.total_marks = float(data['total_marks'])
        except ValueError:
            pass
            
    if 'is_passing_percentage' in data:
        exam.is_passing_percentage = bool(data['is_passing_percentage'])
        
    if 'passing_marks' in data:
        try:
            exam.passing_marks = float(data['passing_marks'])
        except ValueError:
            pass
            
    # Re-validate
    if exam.is_passing_percentage and exam.passing_marks > 100:
        exam.passing_marks = 100
    elif not exam.is_passing_percentage and exam.passing_marks > exam.total_marks:
        exam.passing_marks = exam.total_marks
    
    db.session.commit()
    return jsonify({"msg": "Exam updated"}), 200

@teacher_bp.route('/exams/<int:exam_id>', methods=['DELETE'])
@jwt_required()
def delete_exam(exam_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
        
    exam = Exam.query.get_or_404(exam_id)
    # Optional: Check ownership
    
    # Delete associated questions first (if cascade not set in models)
    Question.query.filter_by(exam_id=exam.id).delete()
    
    db.session.delete(exam)
    db.session.commit()
    return jsonify({"msg": "Exam deleted"}), 200

@teacher_bp.route('/questions', methods=['POST'])
@jwt_required()
def add_question():
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
        
    data = request.get_json()
    
    question = Question(
        exam_id=data['exam_id'],
        question_text=data['question_text'],
        model_answer=data['model_answer'],
        grading_config=json.dumps(data.get('grading_config', {}))
    )
    db.session.add(question)
    db.session.commit()
    return jsonify({"msg": "Question added", "id": question.id}), 201

@teacher_bp.route('/questions/<int:question_id>', methods=['PUT'])
@jwt_required()
def update_question(question_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
        
    data = request.get_json()
    question = Question.query.get_or_404(question_id)
    
    # Optional: Check if the exam belongs to the teacher
    # exam = Exam.query.get(question.exam_id)
    # if exam.created_by != get_jwt_identity():
    #     return jsonify({"msg": "Unauthorized"}), 403

    if 'question_text' in data:
        question.question_text = data['question_text']
    if 'model_answer' in data:
        question.model_answer = data['model_answer']
    if 'grading_config' in data:
        question.grading_config = json.dumps(data['grading_config'])
        
    db.session.commit()
    db.session.commit()
    return jsonify({"msg": "Question updated"}), 200

@teacher_bp.route('/questions/<int:question_id>', methods=['DELETE'])
@jwt_required()
def delete_question(question_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403
        
    question = Question.query.get_or_404(question_id)
    
    # Optional: Check if exam belongs to teacher
    # exam = Exam.query.get(question.exam_id)
    # if exam.created_by != get_jwt_identity():
    #     return jsonify({"msg": "Unauthorized"}), 403

    db.session.delete(question)
    db.session.commit()
    return jsonify({"msg": "Question deleted"}), 200

@teacher_bp.route('/exams/<int:exam_id>', methods=['GET'])
@jwt_required()
def get_exam_details(exam_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403

    exam = Exam.query.get_or_404(exam_id)
    
    # Check if this teacher owns the exam (optional, based on requirements)
    # current_user_id = get_jwt_identity()
    # if exam.created_by != current_user_id:
    #     return jsonify({"msg": "Unauthorized"}), 403

    questions = []
    total_marks = 0
    for q in exam.questions:
        try:
            config = json.loads(q.grading_config) if q.grading_config else {}
        except:
            config = {}
            
        q_max = config.get('max_score', 5)
        total_marks += q_max
            
        questions.append({
            "id": q.id,
            "text": q.question_text,
            "model_answer": q.model_answer,
            "grading_config": config
        })
    
    return jsonify({
        "id": exam.id, 
        "title": exam.title, 
        "passing_marks": exam.passing_marks,
        "total_marks": total_marks,
        "questions": questions
    }), 200

@teacher_bp.route('/submissions/<int:submission_id>/questions/<int:question_id>', methods=['PUT'])
@jwt_required()
def update_submission_score(submission_id, question_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403

    submission = Submission.query.get_or_404(submission_id)
    data = request.get_json()
    new_score = data.get('score')

    if new_score is None:
        return jsonify({"msg": "Score is required"}), 400

    # Update Feedback
    feedback = json.loads(submission.feedback) if submission.feedback else {}
    if str(question_id) in feedback:
        feedback[str(question_id)]['score'] = float(new_score)
    else:
        # If no feedback exists yet, create it (edge case)
        feedback[str(question_id)] = {'score': float(new_score), 'feedback': {}}
    
    submission.feedback = json.dumps(feedback)

    # Recalculate Total Score (Sum of graded questions)
    total_score = sum(details['score'] for q_id, details in feedback.items())
    
    submission.score = total_score
    db.session.commit()

    return jsonify({"msg": "Score updated", "new_total_score": submission.score}), 200

@teacher_bp.route('/submissions/<int:submission_id>/questions/<int:question_id>', methods=['DELETE'])
@jwt_required()
def delete_submission_answer(submission_id, question_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403

    submission = Submission.query.get_or_404(submission_id)
    
    answers = json.loads(submission.answers) if submission.answers else {}
    feedback = json.loads(submission.feedback) if submission.feedback else {}
    
    q_str = str(question_id)
    
    # Remove Answer and Feedback
    if q_str in answers:
        del answers[q_str]
    if q_str in feedback:
        del feedback[q_str]
        
    submission.answers = json.dumps(answers)
    submission.feedback = json.dumps(feedback)

    # Recalculate Total Score (Sum of graded questions)
    total_score = sum(details['score'] for q_id, details in feedback.items())
    
    submission.score = total_score
    db.session.commit()
    
    return jsonify({"msg": "Answer deleted", "new_total_score": submission.score}), 200

@teacher_bp.route('/exams/<int:exam_id>/submissions', methods=['GET'])
@jwt_required()
def get_exam_submissions(exam_id):
    claims = get_jwt()
    if claims.get('role') != 'teacher':
        return jsonify({"msg": "Unauthorized"}), 403

    exam = Exam.query.get_or_404(exam_id)
    
    submissions = Submission.query.filter_by(exam_id=exam_id).all()
    
    results = []
    for sub in submissions:
        student = User.query.get(sub.user_id)
        # Mock Roll No generation based on User ID to ensure consistency without DB migration
        # Pattern: 12415 + 3-digit User ID (e.g., 12415001)
        mock_roll_no = f"12415{str(sub.user_id).zfill(3)}"
        results.append({
            "submission_id": sub.id,
            "student_name": student.username if student else "Unknown",
            "roll_no": mock_roll_no,
            "score": sub.score,
            "answers": json.loads(sub.answers) if sub.answers else {},
            "feedback": json.loads(sub.feedback) if sub.feedback else {}
        })
    
    return jsonify(results), 200
