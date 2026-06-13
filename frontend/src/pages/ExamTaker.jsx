import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';


const ExamTaker = ({ examId, onBack }) => {
    const { user } = useContext(AuthContext);
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await axios.get(`/api/student/exams/${examId}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setExam(res.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchExam();
    }, [examId, user.token]);

    const handleAnswerChange = (qId, text) => {
        setAnswers(prev => ({ ...prev, [qId]: text }));
    };

    const submitExam = async () => {
        if (!confirm("Are you sure you want to submit?")) return;
        try {
            const res = await axios.post('/api/student/submit', {
                exam_id: examId,
                answers: answers
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            // Auto-trigger evaluation for demo purposes
            const submissionId = res.data.submission_id;
            const evalRes = await axios.post(`/api/eval/evaluate/${submissionId}`);
            setResult(evalRes.data);
            setSubmitted(true);
        } catch (error) {
            console.error(error);
            alert("Submission failed");
        }
    };

    if (!exam) return <div className="p-8">Loading Exam...</div>;

    if (submitted && result) {
        return (
            <div className="p-8 max-w-4xl mx-auto">
                <button onClick={onBack} className="mb-4 text-brand-900 underline">← Back to Dashboard</button>
                <div className="bg-white p-8 rounded-lg shadow border-t-4 border-brand-900">
                    <div className="flex justify-between items-start mb-4">
                        <h1 className="text-3xl font-bold">Results: {exam.title}</h1>
                        <div className="text-right flex flex-col items-end gap-2">
                            <span className="text-sm font-semibold text-brand-500">Passing: {exam.passing_marks}{exam.is_passing_percentage ? '%' : ''} / {exam.total_marks}</span>
                            <span className={`px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-widest ${(result.score >= (exam.is_passing_percentage ? (exam.total_marks * (exam.passing_marks / 100)) : exam.passing_marks)) ? 'bg-green-100 text-green-700 border-2 border-green-200' : 'bg-red-100 text-red-700 border-2 border-red-200'}`}>
                                {(result.score >= (exam.is_passing_percentage ? (exam.total_marks * (exam.passing_marks / 100)) : exam.passing_marks)) ? 'PASS' : 'FAIL'}
                            </span>
                        </div>
                    </div>

                    <div className="text-center mb-8 bg-brand-50 py-6 rounded-2xl border border-brand-100">
                        <span className="text-5xl font-black text-brand-900">{result.score.toFixed(1)} <span className="text-2xl text-brand-400">/ {exam.total_marks}</span></span>
                        <p className="text-brand-600 mt-2 font-bold uppercase tracking-widest text-xs">Final Score Achieved</p>
                    </div>

                    <div className="space-y-6">
                        {exam.questions.map(q => {
                            const qResult = result.details[q.id];
                            if (!qResult) {
                                return (
                                    <div key={q.id} className="border-b pb-4">
                                        <h3 className="font-medium text-lg mb-2">{q.text}</h3>
                                        <div className="bg-brand-50 p-3 rounded mb-2 text-sm">
                                            <span className="font-bold text-brand-700">Your Answer:</span>
                                            <p className="italic text-brand-500">No answer provided.</p>
                                        </div>
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="font-semibold text-brand-900">Score: 0.0</span>
                                            <span className="text-brand-500 italic">Not graded.</span>
                                        </div>
                                    </div>
                                )
                            }
                            return (
                                <div key={q.id} className="border-b pb-6 mb-4">
                                    <h3 className="font-medium text-lg mb-2">{q.text}</h3>
                                    <div className="bg-brand-50 p-4 rounded-xl mb-4 text-sm border border-brand-100">
                                        <span className="font-bold text-brand-800 block mb-1">Your Answer:</span>
                                        <p className="whitespace-pre-wrap text-brand-700">{answers[q.id]}</p>
                                    </div>
                                    <div className="flex justify-between items-center text-sm mb-4 bg-brand-50 px-4 py-3 rounded-xl border border-brand-100">
                                        <span className="font-bold text-lg text-brand-900">Score: {qResult.score.toFixed(1)} / {qResult.feedback.max_score || 5}</span>
                                        <span className="text-brand-500 italic font-medium">Base Similarity: {qResult.feedback.similarity}</span>
                                    </div>

                                    {qResult.feedback.shap_explanations && (
                                        <div className="mt-4 bg-white border border-brand-200 rounded-xl p-4 shadow-sm">
                                            <h4 className="font-bold text-brand-800 flex items-center gap-2 mb-3">
                                                <span className="w-2 h-2 rounded-full bg-brand-500"></span>
                                                AI Grading Explanation (SHAP)
                                            </h4>
                                            <p className="text-xs text-brand-500 mb-3">
                                                The following breakdown explains how your specific answer influenced the final score.
                                            </p>
                                            <div className="space-y-3">
                                                {qResult.feedback.shap_explanations.map((exp, idx) => {
                                                    const isPositive = exp.contribution >= 0;
                                                    return (
                                                        <div key={idx} className="flex flex-col text-sm border-b border-brand-50 pb-2 last:border-0 last:pb-0">
                                                            <div className="flex justify-between items-center mb-1">
                                                                <span className="text-brand-800 font-semibold">{exp.feature}</span>
                                                                <span className={`font-bold ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                                                                    {isPositive ? '+' : ''}{exp.contribution.toFixed(1)}%
                                                                </span>
                                                            </div>
                                                            {exp.reason && (
                                                                <p className="text-brand-600 text-xs">{exp.reason}</p>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            {qResult.feedback.qualitative_feedback && qResult.feedback.qualitative_feedback.length > 0 && (
                                                <div className="mt-5 p-4 bg-brand-50 border border-brand-100 rounded-xl shadow-sm">
                                                    <h5 className="font-bold text-brand-900 text-sm mb-2">Detailed Constructive Feedback</h5>
                                                    <ul className="list-disc list-inside space-y-2 text-brand-700 text-sm">
                                                        {qResult.feedback.qualitative_feedback.map((fb, idx) => (
                                                            <li key={idx} className="leading-relaxed">
                                                                {fb.split(':').map((part, i) => i === 0 ? <strong className="text-brand-800" key={i}>{part}:</strong> : <span key={i}>{part}</span>)}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <button onClick={onBack} className="mb-4 text-brand-500 hover:text-brand-700 font-medium">← Cancel Exam</button>
            <div className="flex justify-between items-start mb-8">
                <h1 className="text-4xl font-extrabold text-brand-900 tracking-tight">{exam.title}</h1>
                <div className="text-right bg-brand-100 px-4 py-2 rounded-xl text-brand-800 border border-brand-200 shadow-sm">
                    <div className="text-xs uppercase font-bold text-brand-500 tracking-wider">Total Marks</div>
                    <div className="text-xl font-black">{exam.total_marks || 0} <span className="text-sm font-medium text-brand-500 ml-1">(Pass: {exam.passing_marks || 40}{exam.is_passing_percentage ? '%' : ''})</span></div>
                </div>
            </div>

            <div className="space-y-8">
                {exam.questions.map((q, index) => (
                    <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-brand-100">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-brand-800 leading-relaxed pr-8">
                                <span className="text-brand-400 mr-2">Q{index + 1}.</span>
                                {q.text}
                            </h3>
                            <span className="bg-brand-50 text-brand-600 px-3 py-1 border border-brand-100 font-bold text-sm rounded-full whitespace-nowrap shadow-sm">
                                {q.max_score || 5} Marks
                            </span>
                        </div>
                        <textarea
                            className="w-full border p-3 rounded focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition"
                            rows="5"
                            placeholder="Type your answer here..."
                            value={answers[q.id] || ''}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                        ></textarea>
                        <div className="flex justify-between items-center text-xs text-brand-400 mt-2 px-1">
                            <div className="font-semibold flex items-center gap-1.5 min-h-[20px]">
                                {q.rubric?.enabledFeatures?.length && (
                                    <>
                                        <span className="w-1.5 h-1.5 rounded-full bg-brand-300"></span>
                                        Expected: ~{q.rubric?.lengthConstraints?.expectedWords || q.expected_words || 100} words
                                    </>
                                )}
                            </div>
                            <div className="font-bold bg-brand-50 px-3 py-1 rounded-full border border-brand-100 shadow-sm text-brand-500">
                                {answers[q.id]?.split(/\s+/).filter(w => w.length > 0).length || 0} words
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 text-center">
                <button
                    onClick={submitExam}
                    className="bg-brand-900 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-brand-700 shadow-lg transform active:scale-95 transition"
                >
                    Submit Exam
                </button>
            </div>
        </div>
    );
};

export default ExamTaker;
