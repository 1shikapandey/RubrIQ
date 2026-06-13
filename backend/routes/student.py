from flask import Blueprint, request, jsonify
from database.models import db, Exam, Question, Submission
from flask_jwt_extended import jwt_required, get_jwt_identity
import json

student_bp = Blueprint('student', __name__)

@student_bp.route('/exams', methods=['GET'])
@jwt_required()
def get_available_exams():
    exams = Exam.query.all()
    results = []
    for e in exams:
        results.append({
            "id": e.id, 
            "title": e.title, 
            "question_count": len(e.questions),
            "passing_marks": e.passing_marks,
            "total_marks": e.total_marks,
            "is_passing_percentage": e.is_passing_percentage
        })
    return jsonify(results), 200

@student_bp.route('/exams/<int:exam_id>', methods=['GET'])
@jwt_required()
def get_exam_details(exam_id):
    exam = Exam.query.get_or_404(exam_id)
    questions = []
    for q in exam.questions:
        try:
            config = json.loads(q.grading_config) if q.grading_config else {}
        except:
            config = {}
        q_max = config.get('max_score', 5)
        
        expected_words = config.get('lengthConstraints', {}).get('expectedWords', 100)
        
        questions.append({
            "id": q.id,
            "text": q.question_text,
            "max_score": q_max,
            "expected_words": expected_words
        })
        
    return jsonify({
        "id": exam.id, 
        "title": exam.title, 
        "passing_marks": exam.passing_marks,
        "total_marks": exam.total_marks,
        "is_passing_percentage": exam.is_passing_percentage,
        "questions": questions
    }), 200

@student_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_exam():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    submission = Submission(
        user_id=current_user_id,
        exam_id=data['exam_id'],
        answers=json.dumps(data['answers']), # {question_id: answer_text}
        score=0.0 # Will be updated after evaluation
    )
    db.session.add(submission)
    db.session.commit()
    
    return jsonify({"msg": "Submission received", "submission_id": submission.id}), 201
