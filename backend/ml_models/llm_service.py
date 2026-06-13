import os
import json
import google.generativeai as genai

from dotenv import load_dotenv

load_dotenv() # Load variables from .env file

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY is not set in the environment or .env file. AI Grading will fail.")

genai.configure(api_key=GEMINI_API_KEY)

def evaluate_with_gemini(student_answer, model_answer, ai_prompt, max_score):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        system_instruction = f"""
You are an expert AI grading assistant.
Your task is to grade the student's answer based on the teacher's custom prompt and the provided model answer.

TEACHER'S GRADING PROMPT / RUBRIC:
{ai_prompt}

MODEL ANSWER (For Reference):
{model_answer}

MAXIMUM SCORE POSSIBLE: {max_score}

INSTRUCTIONS:
1. Evaluate the student's answer strictly against the teacher's grading prompt.
2. Provide a 'score' which must be a number from 0 to {max_score}. 
3. Provide 'feedback', which must be a list of strings. Each string should concisely explain a reason for the score (e.g., pointing out missing keywords, strengths, or logic errors based on the rubric). If the answer is perfect, state why.

You MUST respond in valid JSON format ONLY, exactly matching this schema:
{{
    "score": <float>,
    "feedback": ["<string>", "<string>"]
}}
"""
        
        # Combine system instruction and user prompt since GenerativeModel in this SDK version
        # sometimes prefers it in the contents if not using system_instruction constructor args directly.
        prompt = system_instruction + f"\n\nSTUDENT ANSWER TO GRADE:\n{student_answer}"

        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )

        result_text = response.text
        # Safety parse
        if result_text.startswith("```json"):
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif result_text.startswith("```"):
            result_text = result_text.split("```")[1].strip()

        parsed = json.loads(result_text)
        
        # Ensure score is within bounds
        safe_score = max(0.0, min(float(max_score), float(parsed.get('score', 0.0))))
        
        return {
            "success": True,
            "score": safe_score,
            "feedback": parsed.get('feedback', ["LLM returned a score but no detailed feedback."])
        }
        
    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        return {
            "success": False,
            "score": 0.0,
            "feedback": [f"Error occurred during AI grading: {str(e)}"]
        }
