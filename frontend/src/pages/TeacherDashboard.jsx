import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import GradingConfigPanel from '../components/GradingConfigPanel';
import { LogOut, Plus, List, BookOpen, ChevronRight, Save, X, Eye, Sparkles, LayoutDashboard, Settings, Pencil, Search, Trash2, Edit2, Users } from 'lucide-react';

const TeacherDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [exams, setExams] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [newExamTitle, setNewExamTitle] = useState('');
    const [newTotalMarks, setNewTotalMarks] = useState(100);
    const [newPassingMarks, setNewPassingMarks] = useState(40);
    const [newIsPassingPercentage, setNewIsPassingPercentage] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [questionText, setQuestionText] = useState('');
    const [modelAnswer, setModelAnswer] = useState('');

    const [examQuestions, setExamQuestions] = useState([]);
    const [gradingConfig, setGradingConfig] = useState({});

    // UI States
    const [showAddForm, setShowAddForm] = useState(false);
    const [showCreateExamModal, setShowCreateExamModal] = useState(false);
    const [showRenameModal, setShowRenameModal] = useState(false);
    const [examToManage, setExamToManage] = useState(null); // For rename/delete

    const [editingQuestion, setEditingQuestion] = useState(null);
    const [viewingSubmissions, setViewingSubmissions] = useState(null); // Question ID being viewed
    const [visibleModelAnswers, setVisibleModelAnswers] = useState({}); // { [questionId]: boolean }
    const [submissions, setSubmissions] = useState([]);

    const [editingSubmission, setEditingSubmission] = useState(null); // { submissionId, questionId, score }

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const res = await axios.get('/api/teacher/exams', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setExams(res.data);
        } catch (error) {
            console.error('Error fetching exams:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                logout();
            }
        }
    };

    const createExam = async () => {
        if (!newExamTitle.trim()) return;

        // Basic frontend validation
        if (newIsPassingPercentage && Number(newPassingMarks) > 100) return alert('Passing percentage cannot exceed 100.');
        if (!newIsPassingPercentage && Number(newPassingMarks) > Number(newTotalMarks)) return alert('Passing marks cannot exceed total marks.');

        try {
            await axios.post('/api/teacher/exams', {
                title: newExamTitle,
                total_marks: newTotalMarks,
                passing_marks: newPassingMarks,
                is_passing_percentage: newIsPassingPercentage
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setNewExamTitle('');
            setNewTotalMarks(100);
            setNewPassingMarks(40);
            setNewIsPassingPercentage(false);
            setShowCreateExamModal(false);
            // Clear current selection so user sees list update, or select the new one
            setSelectedExam(null);
            setExamQuestions([]);
            fetchExams();
        } catch (error) {
            console.error(error);
        }
    };

    const deleteExam = async (examId, e) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure? This will delete all questions in this exam.')) return;

        try {
            await axios.delete(`/api/teacher/exams/${examId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            if (selectedExam?.id === examId) setSelectedExam(null);
            fetchExams();
        } catch (error) {
            console.error(error);
        }
    };

    const renameExam = async () => {
        if (!newExamTitle.trim() || !examToManage) return;

        if (newIsPassingPercentage && Number(newPassingMarks) > 100) return alert('Passing percentage cannot exceed 100.');
        if (!newIsPassingPercentage && Number(newPassingMarks) > Number(newTotalMarks)) return alert('Passing marks cannot exceed total marks.');

        try {
            await axios.put(`/api/teacher/exams/${examToManage.id}`, {
                title: newExamTitle,
                total_marks: newTotalMarks,
                passing_marks: newPassingMarks,
                is_passing_percentage: newIsPassingPercentage
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setNewExamTitle('');
            setNewTotalMarks(100);
            setNewPassingMarks(40);
            setNewIsPassingPercentage(false);
            setExamToManage(null);
            setShowRenameModal(false);
            fetchExams();
        } catch (error) {
            console.error(error);
        }
    };

    const openRenameModal = (exam, e) => {
        e.stopPropagation();
        setExamToManage(exam);
        setNewExamTitle(exam.title);
        setNewTotalMarks(exam.total_marks || 100);
        setNewPassingMarks(exam.passing_marks || 40);
        setNewIsPassingPercentage(exam.is_passing_percentage || false);
        setShowRenameModal(true);
    };

    const filteredExams = exams.filter(e => e.title.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => {
        if (selectedExam) {
            setExamQuestions([]); // Clear questions from previous exam
            fetchExamQuestions(selectedExam.id);
            setShowAddForm(false);
        } else {
            setExamQuestions([]);
        }
    }, [selectedExam]);

    const fetchExamQuestions = async (examId) => {
        try {
            const res = await axios.get(`/api/teacher/exams/${examId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setExamQuestions(res.data.questions);
        } catch (error) {
            console.error(error);
        }
    };

    const addQuestion = async () => {
        if (!selectedExam) return;
        try {
            await axios.post('/api/teacher/questions', {
                exam_id: selectedExam.id,
                question_text: questionText,
                model_answer: modelAnswer,
                grading_config: gradingConfig // Send full complex object
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Question added with detailed grading config!');
            setQuestionText('');
            setModelAnswer('');
            // Reset config to default or empty for next question
            setGradingConfig({});
            setShowAddForm(false);
            fetchExamQuestions(selectedExam.id); // Refresh list
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                alert('Your session has expired. Please log in again.');
                logout();
            } else {
                alert('Failed to save question strategy. Please check your inputs or try again.');
            }
        }
    };

    const toggleModelAnswer = (questionId) => {
        setVisibleModelAnswers(prev => ({
            ...prev,
            [questionId]: !prev[questionId]
        }));
    };

    const startEditing = (question) => {
        setEditingQuestion({ ...question, grading_config: { max_score: 5, ...question.grading_config } });
    };

    const saveEdit = async () => {
        if (!editingQuestion) return;
        try {
            await axios.put(`/api/teacher/questions/${editingQuestion.id}`, {
                question_text: editingQuestion.text,
                model_answer: editingQuestion.model_answer,
                grading_config: editingQuestion.grading_config
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Question updated!');
            setEditingQuestion(null);
            fetchExamQuestions(selectedExam.id);
        } catch (error) {
            console.error(error);
            alert('Failed to update question');
        }
    };

    const deleteQuestion = async (questionId) => {
        if (!confirm('Are you sure you want to delete this question? This action cannot be undone.')) return;

        try {
            await axios.delete(`/api/teacher/questions/${questionId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Question deleted');
            fetchExamQuestions(selectedExam.id);
        } catch (error) {
            console.error(error);
            alert('Failed to delete question');
        }
    };

    const fetchSubmissions = async (examId) => {
        try {
            const res = await axios.get(`/api/teacher/exams/${examId}/submissions`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSubmissions(res.data);
        } catch (error) {
            console.error('Error fetching submissions:', error);
            alert('Failed to fetch submissions');
        }
    };

    const openSubmissions = (questionId) => {
        if (!selectedExam) return;
        setViewingSubmissions(questionId);
        fetchSubmissions(selectedExam.id);
    };

    const startEditingScore = (submissionId, questionId, currentScore) => {
        setEditingSubmission({ submissionId, questionId, score: currentScore || 0 });
    };

    const saveSubmissionScore = async () => {
        if (!editingSubmission) return;
        try {
            await axios.put(`/api/teacher/submissions/${editingSubmission.submissionId}/questions/${editingSubmission.questionId}`, {
                score: editingSubmission.score
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setEditingSubmission(null);
            fetchSubmissions(selectedExam.id);
            // alert('Score updated!');
        } catch (error) {
            console.error(error);
            alert('Failed to update score');
        }
    };

    const deleteSubmissionAnswer = async (submissionId, questionId) => {
        if (!confirm('Are you sure you want to delete this specific answer? The total score will be recalculated.')) return;
        try {
            await axios.delete(`/api/teacher/submissions/${submissionId}/questions/${questionId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchSubmissions(selectedExam.id);
            // alert('Answer deleted');
        } catch (error) {
            console.error(error);
            alert('Failed to delete answer');
        }
    };

    return (
        <div className="flex h-screen bg-brand-50 font-sans">
            {/* Sidebar / Exam List */}
            <div className="w-80 bg-white border-r border-brand-200 flex flex-col z-20">
                <div className="p-6 border-b border-brand-100 flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-50 border border-brand-200 rounded-lg flex items-center justify-center shadow-sm">
                        <LayoutDashboard className="w-6 h-6 text-brand-900" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-brand-900 tracking-tight">
                            RubrIQ
                        </h1>
                        <p className="text-[10px] text-brand-500 font-bold uppercase tracking-widest">Teacher Panel</p>
                    </div>
                </div>

                <div className="p-4 flex-grow overflow-y-auto">
                    <div className="mb-4">
                        <div className="relative group flex gap-2">
                            <div className="relative flex-grow">
                                <Search className="absolute left-3 top-3 w-4 h-4 text-brand-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-brand-50 border border-brand-200 p-2.5 pl-10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition-all font-medium placeholder-brand-400"
                                    placeholder="Search exams..."
                                />
                            </div>
                            <button
                                onClick={() => { setNewExamTitle(''); setNewPassingMarks(40); setShowCreateExamModal(true); }}
                                className="bg-brand-900 text-white p-2.5 rounded-xl hover:bg-brand-700 transition shadow-sm flex-shrink-0"
                                title="Create New Exam"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <h2 className="text-xs font-bold text-brand-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-2">
                        <LayoutDashboard className="w-3 h-3" /> Your Exams
                    </h2>
                    <ul className="space-y-2">
                        {filteredExams.map(exam => (
                            <li key={exam.id}
                                className={`group p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between border ${selectedExam?.id === exam.id ? 'bg-brand-50 border-brand-200 text-brand-700' : 'border-transparent text-brand-600 hover:bg-brand-50 hover:text-brand-900'}`}
                                onClick={() => setSelectedExam(exam)}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className={`p-2 rounded-lg ${selectedExam?.id === exam.id ? 'bg-brand-100 text-brand-600' : 'bg-brand-50 text-brand-400 group-hover:bg-white group-hover:text-brand-600'} transition-all flex-shrink-0`}>
                                        <BookOpen className="w-4 h-4" />
                                    </div>
                                    <span className="font-semibold text-sm truncate">{exam.title}</span>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => openRenameModal(exam, e)}
                                        className="p-1.5 hover:bg-white rounded-md text-brand-400 hover:text-brand-600 transition"
                                    >
                                        <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={(e) => deleteExam(exam.id, e)}
                                        className="p-1.5 hover:bg-white rounded-md text-brand-400 hover:text-brand-900 transition"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="p-4 border-t border-brand-100">
                    <button onClick={logout} className="flex items-center gap-3 text-brand-500 hover:text-brand-900 transition w-full p-3 rounded-xl hover:bg-brand-50 text-sm font-semibold group">
                        <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-grow overflow-y-auto bg-brand-50 p-8 md:p-12">
                <div className="max-w-5xl mx-auto">
                    {selectedExam ? (
                        <>
                            <div className="flex justify-between items-end mb-10 pb-6 border-b border-brand-200">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="bg-brand-100 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Active Exam</span>
                                        <span className="text-brand-400 text-sm font-medium">ID: #{selectedExam.id}</span>
                                        <span className="text-brand-600 text-sm font-bold ml-4">Total Marks: {selectedExam.total_marks || 0}</span>
                                        <span className="text-red-600 text-sm font-bold ml-2">Passing: {selectedExam.passing_marks || 0}{selectedExam.is_passing_percentage ? '%' : ' Marks'}</span>
                                    </div>
                                    <h2 className="text-4xl font-extrabold text-brand-900 tracking-tight">{selectedExam.title}</h2>
                                    <p className="text-brand-500 mt-2 font-medium">Manage questions, grading logic, and view submissions.</p>
                                </div>
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg hover:-translate-y-0.5 bg-white text-black border border-brand-200 hover:bg-brand-50 shadow-brand-200/40"
                                >
                                    <Plus className="w-4 h-4" /> Add Question
                                </button>
                            </div>

                            {/* Add Question Modal */}
                            {showAddForm && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-900/40 backdrop-blur-sm">
                                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                                        <div className="flex justify-between items-center mb-8">
                                            <h3 className="font-bold text-2xl text-brand-900 flex items-center gap-3">
                                                <div className="bg-brand-50 p-2.5 rounded-xl text-brand-600 border border-brand-100"><Plus className="w-6 h-6" /></div>
                                                New Question Configuration
                                            </h3>
                                            <button
                                                onClick={() => setShowAddForm(false)}
                                                className="p-2 hover:bg-brand-50 rounded-full text-brand-400 hover:text-brand-600 transition-colors"
                                            >
                                                <X className="w-6 h-6" />
                                            </button>
                                        </div>

                                        <div className="space-y-8">
                                            <div className="flex gap-8 flex-col md:flex-row">
                                                <div className="w-full md:w-32 shrink-0">
                                                    <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Max Marks</label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            className="w-full border-2 border-brand-100 p-3 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-bold text-brand-900 text-center text-lg"
                                                            value={gradingConfig.max_score === undefined ? 5 : gradingConfig.max_score}
                                                            onChange={(e) => setGradingConfig({ ...gradingConfig, max_score: e.target.value === '' ? '' : parseInt(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex-grow">
                                                    <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Question Text</label>
                                                    <textarea
                                                        className="w-full border-2 border-brand-100 p-4 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-medium text-brand-700 resize-none"
                                                        rows="3"
                                                        value={questionText}
                                                        onChange={(e) => setQuestionText(e.target.value)}
                                                        placeholder="e.g. Explain the concept of Neural Networks..."
                                                    ></textarea>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Model Answer</label>
                                                <div className="relative">
                                                    <textarea
                                                        className="w-full border-2 border-brand-100 p-4 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-medium text-brand-700 leading-relaxed"
                                                        rows="5"
                                                        value={modelAnswer}
                                                        onChange={(e) => setModelAnswer(e.target.value)}
                                                        placeholder="Enter the ideal answer here. This will be used as the ground truth for AI evaluation..."
                                                    ></textarea>
                                                </div>
                                            </div>

                                            {/* Grading Configuration Panel */}
                                            <div className="border border-brand-100 bg-brand-50/50 p-6 rounded-2xl">
                                                <div className="flex items-center gap-2 mb-6">
                                                    <Settings className="w-5 h-5 text-brand-400" />
                                                    <h3 className="font-bold text-brand-800">Advanced Grading Logic</h3>
                                                </div>
                                                <GradingConfigPanel config={gradingConfig} setConfig={setGradingConfig} />
                                            </div>

                                            <div className="flex justify-end pt-4 border-t border-brand-100 gap-4">
                                                <button
                                                    onClick={() => setShowAddForm(false)}
                                                    className="px-6 py-3 rounded-xl font-bold text-brand-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button onClick={addQuestion} className="bg-brand-900 text-white py-3 px-8 rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-900/20 transition-all flex items-center gap-2">
                                                    <Save className="w-5 h-5" /> Save Question Strategy
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Existing Questions List */}
                            <div>
                                <h3 className="font-bold text-lg mb-6 text-brand-900 flex items-center gap-2">
                                    <List className="w-5 h-5 text-brand-600" />
                                    Exam Questions <span className="bg-brand-100 text-brand-500 px-2 py-0.5 rounded-full text-xs ml-2">{examQuestions.length}</span>
                                </h3>

                                {examQuestions.length === 0 ? (
                                    <div className="bg-white rounded-2xl border-2 border-dashed border-brand-200 p-16 text-center">
                                        <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <BookOpen className="w-10 h-10 text-brand-300" />
                                        </div>
                                        <p className="text-brand-900 font-semibold text-lg">No questions added yet.</p>
                                        <p className="text-brand-500 mt-2 max-w-xs mx-auto">Start building your exam by clicking the "Add Question" button above.</p>
                                    </div>
                                ) : (
                                    <ul className="grid gap-5">
                                        {examQuestions.map((q, idx) => (
                                            <li key={q.id} className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm hover:shadow-lg hover:shadow-brand-200/40 transition-all group relative">
                                                {editingQuestion?.id === q.id ? (
                                                    <div className="space-y-4">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="font-bold text-brand-900">Editing Question</span>
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="number"
                                                                    value={editingQuestion.grading_config?.max_score === undefined ? 5 : editingQuestion.grading_config.max_score}
                                                                    onChange={(e) => setEditingQuestion({
                                                                        ...editingQuestion,
                                                                        grading_config: { ...editingQuestion.grading_config, max_score: e.target.value === '' ? '' : parseInt(e.target.value) || 0 }
                                                                    })}
                                                                    className="w-16 border rounded p-1 text-center font-bold"
                                                                />
                                                                <span className="text-xs font-bold text-brand-500">Points</span>
                                                            </div>
                                                        </div>
                                                        <textarea
                                                            value={editingQuestion.text}
                                                            onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                                                            className="w-full border p-3 rounded-lg text-brand-700 font-medium bg-brand-50 focus:bg-white transition-colors"
                                                            rows="3"
                                                        />
                                                        <textarea
                                                            value={editingQuestion.model_answer}
                                                            onChange={(e) => setEditingQuestion({ ...editingQuestion, model_answer: e.target.value })}
                                                            className="w-full border p-3 rounded-lg text-brand-600 text-sm bg-brand-50 focus:bg-white transition-colors"
                                                            rows="4"
                                                            placeholder="Model Answer"
                                                        />

                                                        <div className="border border-brand-100 bg-brand-50/50 p-4 rounded-xl mt-4">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Settings className="w-4 h-4 text-brand-400" />
                                                                <h4 className="font-bold text-brand-800 text-sm">Advanced Grading Logic</h4>
                                                            </div>
                                                            <GradingConfigPanel
                                                                config={editingQuestion.grading_config}
                                                                setConfig={(newConfig) => setEditingQuestion({ ...editingQuestion, grading_config: newConfig })}
                                                            />
                                                        </div>

                                                        <div className="flex justify-end gap-2 mt-4">
                                                            <button
                                                                onClick={() => setEditingQuestion(null)}
                                                                className="px-4 py-2 text-sm text-brand-500 hover:bg-brand-50 rounded-lg"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={saveEdit}
                                                                className="px-4 py-2 text-sm bg-brand-900 text-white rounded-lg hover:bg-brand-700 font-medium"
                                                            >
                                                                Save Changes
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="flex gap-3 items-start w-full">
                                                                <span className="font-extrabold text-brand-400 bg-brand-50 px-3 py-1 rounded-lg text-sm border border-brand-100 flex-shrink-0 mt-1">Q{idx + 1}</span>
                                                                <p className="font-medium text-brand-700 text-lg leading-relaxed pt-0.5 pr-12">{q.text}</p>
                                                            </div>
                                                            <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                                                                <span className="text-xs font-bold bg-brand-50 text-brand-700 px-3 py-1 rounded-full border border-brand-100 whitespace-nowrap">
                                                                    {q.grading_config?.max_score || 5} Points
                                                                </span>
                                                                <button
                                                                    onClick={() => startEditing(q)}
                                                                    className="text-brand-300 hover:text-brand-600 p-1 rounded-full hover:bg-brand-50 transition-colors"
                                                                    title="Edit Question"
                                                                >
                                                                    <Pencil className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => deleteQuestion(q.id)}
                                                                    className="text-brand-300 hover:text-red-600 p-1 rounded-full hover:bg-brand-50 transition-colors"
                                                                    title="Delete Question"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-4 mt-4">
                                                            <button
                                                                onClick={() => toggleModelAnswer(q.id)}
                                                                className={`cursor-pointer text-sm font-bold flex items-center gap-2 select-none transition-colors w-fit px-4 py-2 rounded-full ${visibleModelAnswers[q.id] ? 'bg-brand-900 text-white' : 'text-brand-600 hover:text-brand-700 bg-brand-50/50 hover:bg-brand-50'}`}
                                                            >
                                                                {visibleModelAnswers[q.id] ? <Eye className="w-4 h-4 text-brand-300" /> : <Eye className="w-4 h-4" />}
                                                                View Model Answer
                                                            </button>

                                                            <button
                                                                onClick={() => {
                                                                    console.log('Opening submissions for question:', q.id);
                                                                    openSubmissions(q.id);
                                                                }}
                                                                className="cursor-pointer text-sm font-bold text-brand-600 flex items-center gap-2 hover:text-brand-900 bg-brand-50/50 px-4 py-2 rounded-full hover:bg-brand-50 transition-colors"
                                                            >
                                                                <Users className="w-4 h-4" /> View Submissions
                                                            </button>
                                                        </div>

                                                        {visibleModelAnswers[q.id] && (
                                                            <div className="mt-4 p-6 bg-brand-50 rounded-2xl border border-brand-200 text-brand-700 text-sm leading-relaxed shadow-inner animate-in fade-in slide-in-from-top-2 duration-200 whitespace-pre-wrap">
                                                                <h4 className="text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Model Answer</h4>
                                                                {q.model_answer}
                                                            </div>
                                                        )}

                                                        {/* Submissions Modal */}
                                                        {viewingSubmissions === q.id && (
                                                            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-900/40 backdrop-blur-sm">
                                                                <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-4xl max-h-[80vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                                                                    <div className="flex justify-between items-center mb-4 border-b border-brand-100 pb-4">
                                                                        <h3 className="text-lg font-bold text-brand-900">Student Submissions</h3>
                                                                        <button
                                                                            onClick={() => { setViewingSubmissions(null); setEditingSubmission(null); }}
                                                                            className="p-2 hover:bg-brand-50 rounded-full text-brand-400 hover:text-brand-600 transition-colors"
                                                                        >
                                                                            <X className="w-5 h-5" />
                                                                        </button>
                                                                    </div>

                                                                    <div className="overflow-x-auto">
                                                                        <table className="w-full text-sm text-left text-brand-700">
                                                                            <thead className="text-xs text-brand-500 uppercase bg-brand-50 border-b border-brand-100">
                                                                                <tr>
                                                                                    <th className="px-6 py-3 font-bold rounded-tl-lg">Roll No / Student</th>
                                                                                    <th className="px-6 py-3 font-bold w-1/3">Response</th>
                                                                                    <th className="px-6 py-3 font-bold text-center">Score</th>
                                                                                    <th className="px-6 py-3 font-bold text-center rounded-tr-lg">Actions</th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {(() => {
                                                                                    const questionSubmissions = submissions.filter(s => s.answers && s.answers[String(q.id)]);

                                                                                    if (questionSubmissions.length === 0) {
                                                                                        return (
                                                                                            <tr>
                                                                                                <td colSpan="4" className="px-6 py-8 text-center text-brand-400">
                                                                                                    No submissions for this question yet.
                                                                                                </td>
                                                                                            </tr>
                                                                                        );
                                                                                    }

                                                                                    return questionSubmissions.map(sub => {
                                                                                        const questionFeedback = sub.feedback && sub.feedback[String(q.id)];
                                                                                        const questionScore = questionFeedback ? questionFeedback.score : null;
                                                                                        const isEditing = editingSubmission?.submissionId === sub.submission_id && editingSubmission?.questionId === q.id;

                                                                                        return (
                                                                                            <tr key={sub.submission_id} className="bg-white border-b border-brand-50 hover:bg-brand-50/50 transition-colors">
                                                                                                <td className="px-6 py-4 font-semibold text-brand-900 whitespace-nowrap align-top">
                                                                                                    <div className="flex flex-col">
                                                                                                        <span className="text-brand-500 text-[10px] uppercase tracking-wider font-bold mb-0.5">#{sub.roll_no || 'N/A'}</span>
                                                                                                        <span>{sub.student_name}</span>
                                                                                                    </div>
                                                                                                </td>
                                                                                                <td className="px-6 py-4 align-top">
                                                                                                    <p className="whitespace-pre-wrap leading-relaxed text-brand-700">
                                                                                                        {sub.answers[String(q.id)]}
                                                                                                    </p>
                                                                                                </td>
                                                                                                <td className="px-6 py-4 text-center align-top">
                                                                                                    {isEditing ? (
                                                                                                        <div className="flex items-center gap-2 justify-center">
                                                                                                            <input
                                                                                                                type="number"
                                                                                                                className="w-16 p-1 border rounded text-center font-bold"
                                                                                                                value={editingSubmission.score}
                                                                                                                onChange={(e) => setEditingSubmission({ ...editingSubmission, score: e.target.value })}
                                                                                                                autoFocus
                                                                                                            />
                                                                                                            <button onClick={saveSubmissionScore} className="p-1 text-green-600 hover:bg-green-50 rounded"><Save className="w-4 h-4" /></button>
                                                                                                            <button onClick={() => setEditingSubmission(null)} className="p-1 text-red-500 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                                                                                                        </div>
                                                                                                    ) : (
                                                                                                        questionScore !== null ? (
                                                                                                            <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${questionScore >= (q.grading_config?.max_score || 5) * 0.8 ? 'bg-green-100 text-green-700 border-green-200' : questionScore >= (q.grading_config?.max_score || 5) * 0.5 ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                                                                                                {questionScore} / {q.grading_config?.max_score || 5}
                                                                                                            </span>
                                                                                                        ) : (
                                                                                                            <span className="text-brand-400 text-xs italic">Pending</span>
                                                                                                        )
                                                                                                    )}
                                                                                                </td>
                                                                                                <td className="px-6 py-4 text-center align-top">
                                                                                                    <div className="flex items-center justify-center gap-2">
                                                                                                        <button
                                                                                                            onClick={() => startEditingScore(sub.submission_id, q.id, questionScore)}
                                                                                                            className="p-1.5 text-brand-400 hover:text-brand-700 hover:bg-brand-100 rounded-lg transition-colors"
                                                                                                            title="Edit Score"
                                                                                                            disabled={isEditing}
                                                                                                        >
                                                                                                            <Pencil className="w-4 h-4" />
                                                                                                        </button>
                                                                                                        <button
                                                                                                            onClick={() => deleteSubmissionAnswer(sub.submission_id, q.id)}
                                                                                                            className="p-1.5 text-brand-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                                                            title="Delete Answer"
                                                                                                        >
                                                                                                            <Trash2 className="w-4 h-4" />
                                                                                                        </button>
                                                                                                    </div>
                                                                                                </td>
                                                                                            </tr>
                                                                                        );
                                                                                    });
                                                                                })()}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-[70vh] text-center">
                            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-xl shadow-gray-200/50 border border-gray-100">
                                <LayoutDashboard className="w-12 h-12 text-gray-300" />
                            </div>
                            <h3 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">Welcome to RubrIQ Dashboard</h3>
                            <p className="text-gray-500 max-w-md text-lg leading-relaxed">Select an exam from the sidebar to start managing your evaluation strategies.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create/Rename Modal */}
            {(showCreateExamModal || showRenameModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-900/40 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
                        <h3 className="text-lg font-bold text-brand-900 mb-4">
                            {showRenameModal ? 'Rename Exam' : 'Create New Exam'}
                        </h3>
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Exam Title</label>
                                <input
                                    type="text"
                                    value={newExamTitle}
                                    onChange={(e) => setNewExamTitle(e.target.value)}
                                    className="w-full border-2 border-brand-100 p-3 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-medium"
                                    placeholder="e.g. Midterm 1"
                                    autoFocus
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Total Marks</label>
                                    <input
                                        type="number"
                                        value={newTotalMarks}
                                        onChange={(e) => setNewTotalMarks(e.target.value)}
                                        className="w-full border-2 border-brand-100 p-3 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-medium"
                                        placeholder="100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-brand-400 uppercase tracking-wider mb-2">Passing Marks</label>
                                    <input
                                        type="number"
                                        value={newPassingMarks}
                                        onChange={(e) => setNewPassingMarks(e.target.value)}
                                        className="w-full border-2 border-brand-100 p-3 rounded-xl bg-brand-50 focus:bg-white focus:ring-2 focus:ring-brand-600 focus:border-transparent outline-none transition font-medium"
                                        placeholder="40"
                                    />
                                </div>
                            </div>
                            <label className="flex items-center gap-2 mt-2">
                                <input
                                    type="checkbox"
                                    checked={newIsPassingPercentage}
                                    onChange={(e) => setNewIsPassingPercentage(e.target.checked)}
                                    className="rounded border-brand-300 text-brand-600 focus:ring-brand-500 w-4 h-4 cursor-pointer"
                                />
                                <span className="text-sm font-bold text-brand-700 cursor-pointer">Set passing marks as a percentage</span>
                            </label>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => { setShowCreateExamModal(false); setShowRenameModal(false); }}
                                className="px-4 py-2 text-brand-500 hover:bg-brand-50 rounded-lg text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={showRenameModal ? renameExam : createExam}
                                className="px-4 py-2 bg-brand-900 text-white rounded-lg hover:bg-brand-700 text-sm font-bold"
                            >
                                {showRenameModal ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
