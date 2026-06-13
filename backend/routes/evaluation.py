from flask import Blueprint, request, jsonify
from database.models import db, Submission, Question
from ml_models.evaluation_engine import evaluate_answer
import json

evaluation_bp = Blueprint('evaluation', __name__)

@evaluation_bp.route('/evaluate/<int:submission_id>', methods=['POST'])
def evaluate_submission(submission_id):
    submission = Submission.query.get_or_404(submission_id)
    answers = json.loads(submission.answers)
    
    total_score = 0
    total_questions = 0
    details = {}
    
    for q_id, student_text in answers.items():
        question = Question.query.get(q_id)
        if not question:
            continue
            
        grading_config = question.get_config()
        
        result = evaluate_answer(
            student_text, 
            question.model_answer, 
            config=grading_config
        )
        
        # The result['final_score'] is a percentage out of 100, we need it as a ratio (0 to 1)
        raw_ratio = result['final_score'] / 100.0
        
        max_score = grading_config.get('max_score', 5)
        score = round(raw_ratio * max_score, 2)
        total_score += score
        total_questions += 1
        
        # Adding max_score to details for frontend display
        result['details']['max_score'] = max_score
        
        details[q_id] = {
            "score": score,
            "feedback": result['details'] 
        }
        
    submission.score = total_score
    submission.feedback = json.dumps(details)
    db.session.commit()
    
    return jsonify({
        "msg": "Evaluation complete", 
        "score": total_score, 
        "details": details
    }), 200
