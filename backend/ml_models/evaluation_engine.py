import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import RandomForestRegressor
import numpy as np
import re
import shap
import random
from . import llm_service
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)

from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    tokens = word_tokenize(text)
    tokens = [lemmatizer.lemmatize(word) for word in tokens if word not in stop_words]
    return ' '.join(tokens)

def calculate_similarity(student_answer, model_answer):
    clean_student = preprocess_text(student_answer)
    clean_model = preprocess_text(model_answer)
    if not clean_student or not clean_model:
        return 0.0
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform([clean_student, clean_model])
    return float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])

def check_structure(text, requirements):
    score = 0
    max_score = len([r for r in requirements.values() if r])
    if max_score == 0: return 1.0 # No requirements
    
    hits = 0
    text_lower = text.lower()
    
    if requirements.get('definition') and any(x in text_lower for x in ['define', 'is a', 'refers to', 'definition']):
        hits += 1
    if requirements.get('example') and any(x in text_lower for x in ['example', 'instance', 'such as']):
        hits += 1
    if requirements.get('conclusion') and any(x in text_lower for x in ['conclusion', 'therefore', 'summary', 'thus']):
        hits += 1
        
    return hits / max_score

def evaluate_answer(student_answer, model_answer, config={}):
    rubric_type = config.get('rubricType', 'advanced')
    student_lower = student_answer.lower()
    base_sim = calculate_similarity(student_answer, model_answer)
    word_count = len(student_answer.split())
    
    # Initialize variables for the ML pipeline
    feature_names = []
    student_features_list = []
    qualitative_feedback = []
    expected_words = config.get('lengthConstraints', {}).get('expectedWords', 100)
    
    # ---------------------------------------------------------
    # 1. ADVANCED RUBRIC (Current default behavior)
    # ---------------------------------------------------------
    if rubric_type == 'advanced':
        concepts = config.get('concepts', [])
        keywords = config.get('keywords', [])
        length_cfg = config.get('lengthConstraints', {})
        structure_cfg = config.get('structure', {})
        
        # Read enabled features
        enabled = config.get('enabledFeatures', {})
        en_concepts = enabled.get('concepts', True)
        en_keywords = enabled.get('keywords', True)
        en_structure = enabled.get('structure', True)
        en_length = enabled.get('length', True)
        en_technical = enabled.get('technical', True)
        
        # Concept Matching
        concept_score = 0
        total_concept_weight = 0
        missing_concepts = []
        for c in concepts:
            weight = c.get('weight', 10)
            total_concept_weight += weight
            if c['text'].lower() in student_lower:
                concept_score += weight
            else:
                if c.get('mandatory'): concept_score -= (weight * 0.5)
                missing_concepts.append(c['text'])
        concept_ratio = max(0, concept_score) / total_concept_weight if total_concept_weight > 0 else base_sim
            
        # Keyword Matching
        keyword_hits = sum(1 for k in keywords if (k if isinstance(k, str) else k.get('text', '')).lower() in student_lower)
        keyword_ratio = keyword_hits / len(keywords) if keywords else base_sim

        # Structural Check
        structure_ratio = check_structure(student_answer, structure_cfg)

        # Length Penalty
        length_penalty = 0.2 if length_cfg.get('minWords') and word_count < length_cfg['minWords'] else 0
        
        # Populate Qualitative Feedback
        if missing_concepts:
            qualitative_feedback.append(f"Missing Key Concepts: {', '.join(missing_concepts)}.")
        
        missing_keywords = [k if isinstance(k, str) else k.get('text', '') for k in keywords if (k if isinstance(k, str) else k.get('text', '')).lower() not in student_lower]
        if missing_keywords:
            qualitative_feedback.append(f"Missing Keywords: You missed terms like {', '.join(missing_keywords)}.")

        if en_length:
            if word_count < expected_words * 0.5:
                qualitative_feedback.append(f"Word Count: Expected around {expected_words} words, but you wrote {word_count}. Highly penalized for brevity.")
            elif word_count < expected_words * 0.8:
                qualitative_feedback.append(f"Word Count: Expected around {expected_words} words, but you wrote {word_count}. Slightly penalized for brevity.")
            elif word_count > expected_words * 1.5:
                qualitative_feedback.append(f"Word Count: Expected around {expected_words} words, but you wrote {word_count}. Answer may be verbose.")
        
        # --- STEM/Technical additions ---
        logic_str = config.get('stemLogic', '').lower()
        terms = config.get('stemTerminology', [])
        edge_case = config.get('stemEdgeCase', False)
        brevity = config.get('stemBrevity', False)

        logic_score = 1.0
        if logic_str and logic_str not in student_lower:
            logic_score = 0.0 # Critical failure if core logic/formula is missing
            
        term_hits = sum(1 for t in terms if t.lower() in student_lower)
        term_ratio = term_hits / len(terms) if terms else 1.0
        
        edge_score = 1.0
        if edge_case:
            edge_keywords = ['except', 'unless', 'however', 'boundary', 'limit', 'edge', 'error', 'fails when']
            edge_score = 1.0 if any(ek in student_lower for ek in edge_keywords) else 0.0
            
        brevity_penalty = 0.0
        if brevity and word_count > 150:
            brevity_penalty = min(0.5, (word_count - 150) / 200.0) # Penalize heavily for long answers
            
        if logic_score == 0.0:
            qualitative_feedback.append(f"Logic / Formula Missing: Required string ({logic_str}) was missing.")
        missing_t = [t for t in terms if t.lower() not in student_lower]
        if missing_t:
            qualitative_feedback.append(f"Missing Technical Terms: {', '.join(missing_t)}.")
        if brevity_penalty > 0:
            qualitative_feedback.append(f"Brevity Penalty: Expected a concise answer, but wrote {word_count} words.")

        # Build dynamic feature arrays
        feature_names = ['Similarity']
        student_features_list = [base_sim]
        perfect_features = [1.0]
        zero_features = [0.0]
        
        if en_concepts:
            feature_names.append('Concepts')
            student_features_list.append(concept_ratio)
            perfect_features.append(1.0)
            zero_features.append(0.0)
        if en_keywords:
            feature_names.append('Keywords')
            student_features_list.append(keyword_ratio)
            perfect_features.append(1.0)
            zero_features.append(0.0)
        if en_structure:
            feature_names.append('Structure')
            student_features_list.append(structure_ratio)
            perfect_features.append(1.0)
            zero_features.append(0.0)
        if en_length:
            feature_names.append('Length Penalty')
            student_features_list.append(length_penalty)
            perfect_features.append(0.0)
            zero_features.append(0.2)
        if en_technical:
            feature_names.extend(['Core Logic', 'Tech Terms', 'Edge Cases', 'Brevity Pen'])
            student_features_list.extend([logic_score, term_ratio, edge_score, brevity_penalty])
            perfect_features.extend([1.0, 1.0, 1.0, 0.0])
            zero_features.extend([0.0, 0.0, 0.0, 0.5])
        
        def generate_synthetic_data(num_samples=400):
            X, y = [], []
            for _ in range(num_samples):
                # Always generate sim
                sim = random.uniform(0, 1)
                
                # Default feature values
                conc = random.uniform(0, 1) if en_concepts else 0
                keyw = random.uniform(0, 1) if en_keywords else 0
                struc = random.uniform(0, 1) if en_structure else 0
                l_pen = random.choice([0, 0.2]) if en_length else 0
                
                log = random.choice([0, 1]) if en_technical else 0
                term = random.uniform(0, 1) if en_technical else 0
                edge = random.choice([0, 1]) if en_technical else 0
                brev_p = random.uniform(0, 0.5) if en_technical else 0
                
                # Weighting logic for base score
                total_base_weight = 0.2 # Similarity is always 0.2
                if en_concepts: total_base_weight += 0.3
                if en_keywords: total_base_weight += 0.1
                if en_structure: total_base_weight += 0.1
                
                # Normalize base score calculation
                base_score = (sim * 0.2)
                if en_concepts: base_score += (conc * 0.3)
                if en_keywords: base_score += (keyw * 0.1)
                if en_structure: base_score += (struc * 0.1)
                
                if total_base_weight > 0:
                    base_score = base_score / total_base_weight # scale up if features are missing
                
                if en_length:
                    base_score -= l_pen
                
                # Tech weight logic
                stem_score = 0
                if en_technical:
                    stem_score = (log * 0.2) + (term * 0.1) + (edge * 0.1) - brev_p
                
                score = base_score + stem_score
                
                # Build the feature row dynamically like we do for the student
                row = [sim]
                if en_concepts: row.append(conc)
                if en_keywords: row.append(keyw)
                if en_structure: row.append(struc)
                if en_length: row.append(l_pen)
                if en_technical: row.extend([log, term, edge, brev_p])
                
                X.append(row)
                y.append(score)
            return np.array(X), np.array(y)




    # ---------------------------------------------------------
    # 6. AI ASSISTED (GEMINI LLM) RUBRIC
    # ---------------------------------------------------------
    elif rubric_type == 'ai_assisted':
        ai_prompt = config.get('aiPrompt', '')
        max_score = config.get('max_score', 5)
        
        # Bypass Random Forest completely, ask Gemini directly
        llm_result = llm_service.evaluate_with_gemini(student_answer, model_answer, ai_prompt, max_score)
        
        # llm_result['score'] is out of max_score. evaluate_answer needs to return a % out of 100 for evaluation.py
        # or we just return it out of 100 directly. 
        # Actually evaluation.py expects result['final_score'] as a percentage out of 100.
        score_percentage = (llm_result['score'] / max_score) * 100.0 if max_score > 0 else 0.0
        
        return {
            "final_score": round(score_percentage, 2),
            "details": {
                "rubric_type": "AI-Assisted Grading",
                "similarity": round(base_sim, 2),
                "shap_explanations": [], # No SHAP for LLM
                "base_score": 0,
                "qualitative_feedback": llm_result['feedback']
            }
        }


    # =========================================================
    # COMMON ML PIPELINE (Random Forest + SHAP)
    # =========================================================
    X_train, y_train = generate_synthetic_data()
    
    # Train Random Forest Regressor
    model = RandomForestRegressor(n_estimators=50, random_state=42)
    model.fit(X_train, y_train)
    
    # Predict on Student's Features
    student_features = np.array([student_features_list])
    raw_predicted_score = model.predict(student_features)[0]
    
    # Min-Max Scaling to ensure perfect answers reach exactly 1.0
    max_possible_score = model.predict([perfect_features])[0]
    min_possible_score = model.predict([zero_features])[0]
    
    m_scale = 1.0 / (max_possible_score - min_possible_score) if max_possible_score > min_possible_score else 1.0
    c_shift = -min_possible_score * m_scale if max_possible_score > min_possible_score else 0.0
    
    predicted_score = (raw_predicted_score * m_scale) + c_shift
    
    # Explain grading with SHAP
    explainer = shap.TreeExplainer(model)
    raw_shap_values = explainer.shap_values(student_features)[0]
    
    # Base value must be scaled too
    base_value = explainer.expected_value
    if isinstance(base_value, np.ndarray):
        base_value = base_value[0]
        
    base_value = (base_value * m_scale) + c_shift
    shap_values = raw_shap_values * m_scale
    
    # Final Adjustments for Difficulty
    diff_multiplier = 1.0
    if rubric_type == 'advanced':
        diff = config.get('difficulty', 'medium')
        if diff == 'hard': diff_multiplier = 0.9
        if diff == 'easy': diff_multiplier = 1.1
        
    predicted_score *= diff_multiplier
    base_value *= diff_multiplier
    shap_values *= diff_multiplier
    
    def get_human_reason(feature, contribution):
        if contribution >= 0:
            if feature == 'Similarity': return "Your answer closely matched the semantic meaning of the model answer."
            if feature == 'Concepts': return "You successfully included the required core concepts."
            if feature == 'Keywords': return "You used the expected domain-specific terminology."
            if feature == 'Structure': return "Your answer followed the requested structure."
            if 'Length' in feature: return "Your answer length was optimal and appropriately sized."
            if feature == 'Core Logic': return "You correctly identified the central algorithm or formula."
            if feature == 'Tech Terms': return "Good use of the necessary technical terminology."
            if feature == 'Edge Cases': return "You successfully covered necessary edge cases or exceptions."
            if 'Brevity' in feature: return "Your answer was concise and to the point."
        else:
            if feature == 'Similarity': return "Your answer drifted from the core meaning of the model answer."
            if feature == 'Concepts': return "You missed some of the mandatory core concepts."
            if feature == 'Keywords': return "You lacked some expected domain-specific keywords."
            if feature == 'Structure': return "Your answer was missing required structural elements."
            if 'Length' in feature: return "Your answer was either too short, too long, or failed length constraints."
            if feature == 'Core Logic': return "You missed or incorrectly stated the central logic/formula."
            if feature == 'Tech Terms': return "You missed important technical terms."
            if feature == 'Edge Cases': return "You forgot to mention important edge cases or boundary conditions."
            if 'Brevity' in feature: return "Your answer contained too much unnecessary filler or rambling."
        return ""
    
    shap_feedback = []
    for name, val in zip(feature_names, shap_values):
        contribution = round(val * 100, 2)
        reason = get_human_reason(name, contribution)
        shap_feedback.append({
            "feature": name,
            "contribution": contribution,
            "reason": reason
        })
    
    # Note: difficulty multiplier is already applied to predicted_score and shap_values
    final_score = max(0, min(1, predicted_score))

    return {
        "final_score": round(final_score * 100, 2),
        "details": {
            "rubric_type": "Feature-based Grading" if rubric_type == "advanced" else "AI-Assisted Grading",
            "similarity": round(base_sim, 2),
            "shap_explanations": shap_feedback,
            "base_score": round(base_value * 100, 2),
            "qualitative_feedback": qualitative_feedback
        }
    }

