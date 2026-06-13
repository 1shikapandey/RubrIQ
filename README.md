# RubrIQ AI Grading System

This repository contains the complete ML-powered automatic grading system components.

## Architecture
The system consists of two primary applications:
* **`frontend/`**: Built with React and Vite. Handles the user interfaces.
* **`backend/`**: Built with Python and Flask.
  * **`backend/database/`**: Contains the SQLite database (`app.db`) schema and active instance.
  * **`backend/ml_models/`**: Contains the local Machine Learning scoring models (`evaluation_engine.py`) and integrations with Google's Gemini LLM.
  * **`backend/routes/`**: Contains the Flask API endpoints.

## Setup Instructions

### 1. Starting the Backend Server
You will need a working Python environment.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Set up a virtual environment (recommended):
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up the LLM Secret Key (if using the AI-Assisted rubric):
   - You need a Google Gemini API key.
   - Open the `backend/.env` file and replace `your_key_here` with your actual API key.
   ```env
   GEMINI_API_KEY=your_key_here
   ```
5. Run the server:
   ```bash
   python app.py
   ```
   **Note**: The backend runs on `http://127.0.0.1:5000`

### 2. Starting the Frontend Server
You will need Node.js installed.

1. Open a **new terminal tab** and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the javascript dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   **Note**: The frontend runs on `http://localhost:5173`

## Usage / Demo
Once both servers are running, visit `http://localhost:5173`. 
There are 2 default user accounts available for testing. Both share the same password:
* **Password:** `VIT`

### 1. Teacher Dashboard (`teacher`)
* Login with `teacher`
* Create exams and set up the rubrics (You can toggle between **Feature-based Grading** which uses local ML, and **AI-Assisted Grading** which uses the Gemini API).

### 2. Student Interface (`student`)
* Login with `student`
* Take exams and see your live AI grading results.
