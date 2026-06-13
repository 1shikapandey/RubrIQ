import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import ExamTaker from './ExamTaker';
import { LogOut, BookOpen, Clock, ChevronRight, FileCheck, Sparkles, User, X } from 'lucide-react';

const StudentDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [exams, setExams] = useState([]);
    const [activeExamId, setActiveExamId] = useState(null);

    useEffect(() => {
        const fetchExams = async () => {
            try {
                const res = await axios.get('/api/student/exams', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setExams(res.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchExams();
    }, [user.token]);

    const [showProfileModal, setShowProfileModal] = useState(false);

    const studentProfile = {
        name: "Vanshika Pandey",
        year: "SY",
        branch: "Computer Science & Engineering (CSE-IoT CSBT)",
        division: "B",
        rollNo: "68",
        prn: "12415272",
        academicYear: "2025-2026"
    };

    if (activeExamId) {
        return <ExamTaker examId={activeExamId} onBack={() => setActiveExamId(null)} />;
    }

    return (
        <div className="min-h-screen bg-brand-50 font-sans selection:bg-brand-100 flex flex-col">
            {/* Navbar */}
            <nav className="bg-white border-b border-brand-200/60 sticky top-0 z-30 shadow-sm">
                <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-brand-900 rounded-xl flex items-center justify-center shadow-lg shadow-brand-900/20">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-brand-800 tracking-tight">RubrIQ <span className="text-brand-400 font-medium text-sm ml-1">Student</span></h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={logout} className="flex items-center gap-2 text-brand-500 hover:text-brand-900 transition font-medium text-sm bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-full">
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                        <div
                            onClick={() => setShowProfileModal(true)}
                            className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center border border-brand-200 shadow-sm cursor-pointer hover:bg-brand-200 transition-colors"
                        >
                            <User className="w-5 h-5 text-brand-600" />
                        </div>
                    </div>
                </div>
            </nav>

            {/* Profile Modal */}
            {showProfileModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto overflow-hidden animate-in zoom-in-95 duration-200 mb-72">
                        <div className="p-4 border-b border-brand-100 flex justify-between items-center bg-brand-50/50 sticky top-0 z-10">
                            <h3 className="text-xl font-bold text-brand-800">Student Profile</h3>
                            <button
                                onClick={() => setShowProfileModal(false)}
                                className="text-brand-400 hover:text-brand-600 p-1 rounded-full hover:bg-brand-100 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div className="flex items-center gap-4 mb-2">
                                <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center border-2 border-brand-200">
                                    <User className="w-8 h-8 text-brand-600" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-brand-900">{studentProfile.name}</h4>
                                    <p className="text-brand-500 text-sm">B.Tech Student</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                    <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">Year</p>
                                    <p className="font-semibold text-brand-700">{studentProfile.year}</p>
                                </div>
                                <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                    <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">Division</p>
                                    <p className="font-semibold text-brand-700">{studentProfile.division}</p>
                                </div>
                                <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                    <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">Roll No</p>
                                    <p className="font-semibold text-brand-700">{studentProfile.rollNo}</p>
                                </div>
                                <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                    <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">PRN</p>
                                    <p className="font-semibold text-brand-700">{studentProfile.prn}</p>
                                </div>
                            </div>

                            <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">Branch</p>
                                <p className="font-semibold text-brand-700">{studentProfile.branch}</p>
                            </div>

                            <div className="p-3 bg-brand-50 rounded-xl border border-brand-100/50">
                                <p className="text-brand-400 text-[10px] font-semibold uppercase tracking-wider mb-0.5">Academic Year</p>
                                <p className="font-semibold text-brand-700">{studentProfile.academicYear}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-grow p-6 md:p-10">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-10 text-center md:text-left">
                        <h2 className="text-3xl font-extrabold text-brand-800 mb-2 tracking-tight">Available Exams</h2>
                        <p className="text-brand-500 max-w-2xl">Select an exam below to start your assessment. Good luck!</p>
                    </div>

                    <div className="bg-white rounded-3xl shadow-xl shadow-brand-200/50 border border-brand-100 overflow-hidden min-h-[400px]">
                        {exams.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-96 p-8 text-center">
                                <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mb-6">
                                    <FileCheck className="w-10 h-10 text-brand-300" />
                                </div>
                                <h3 className="text-xl font-bold text-brand-700 mb-2">No Exams Available</h3>
                                <p className="text-brand-500">Check back later for new assessments.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-brand-100 max-h-[600px] overflow-y-auto custom-scrollbar">
                                {exams.map(exam => (
                                    <div key={exam.id} className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 hover:bg-brand-50/80 transition-colors group">
                                        <div className="flex items-start gap-5 w-full md:w-auto">
                                            <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                                <BookOpen className="w-6 h-6 text-brand-900" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-brand-800 group-hover:text-brand-900 transition-colors">{exam.title}</h3>
                                                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-brand-500">
                                                    <span className="flex items-center gap-1.5"><FileCheck className="w-4 h-4" /> {exam.question_count} Questions</span>
                                                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> ~{exam.question_count * 5} Mins</span>
                                                    <span className="flex items-center gap-1.5 font-bold text-brand-700 ml-2">Total Marks: {exam.total_marks || 0}</span>
                                                    <span className="flex items-center gap-1.5 font-bold text-red-600">Pass: {exam.passing_marks || 40}{exam.is_passing_percentage ? '%' : ' Marks'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setActiveExamId(exam.id)}
                                            className="w-full md:w-auto bg-brand-900 text-white px-6 py-3 rounded-xl hover:bg-brand-700 transition-all font-bold shadow-lg shadow-brand-900/10 hover:shadow-brand-500/30 flex items-center justify-center gap-2 transform active:scale-95"
                                        >
                                            Take Exam <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mt-12 text-center text-brand-400 text-sm">
                        Need help? Contact your instructor or support.
                    </div>
                </div>
            </main>
        </div>
    );
};

export default StudentDashboard;
