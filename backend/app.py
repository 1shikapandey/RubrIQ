import json
from flask import Flask, jsonify, send_from_directory, request

from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database.models import db
from routes.auth import auth_bp
from routes.teacher import teacher_bp
from routes.student import student_bp
from routes.evaluation import evaluation_bp

def create_app():
    # Serve static files from React build
    app = Flask(__name__, static_folder='../frontend/dist', static_url_path='/')
    app.config.from_object(Config)
    
    # Enable CORS for all routes (allow frontend origins)
    CORS(app, resources={r"/*": {"origins": "*"}}) # Replaced the original CORS(app)
    db.init_app(app)
    JWTManager(app)
    
    # Request logging middleware
    @app.before_request
    def log_request_info():
        print(f"\n[REQUEST] {request.method} {request.path}")
        if request.is_json:
            print(f"[BODY] {json.dumps(request.json, indent=2)}")
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(teacher_bp, url_prefix='/api/teacher')
    app.register_blueprint(student_bp, url_prefix='/api/student')
    app.register_blueprint(evaluation_bp, url_prefix='/api/eval')
    
    @app.route('/')
    def index():
        return app.send_static_file('index.html')

    @app.errorhandler(404)
    def not_found(e):
        return app.send_static_file('index.html')
    
    with app.app_context():
        db.create_all()
        
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
