import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, LayoutDashboard } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await login(username, password);
        if (success) {
            const role = localStorage.getItem('role');
            navigate(role === 'teacher' ? '/teacher' : '/student');
        } else {
            alert('Login failed');
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-brand-50 overflow-hidden relative selection:bg-brand-200">
            {/* Ambient Background - Light Mode Mesh */}
            <div className="fixed inset-0 z-0 opacity-40">
                <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-brand-200/40 rounded-full blur-[128px] animate-blob"></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-brand-300/40 rounded-full blur-[128px] animate-blob animation-delay-2000"></div>
                <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-brand-100/50 rounded-full blur-[96px] animate-blob animation-delay-4000"></div>
            </div>

            <div className="relative z-10 bg-white/70 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-2xl shadow-brand-200/50 w-full max-w-md border border-white/50 animate-slide-up">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-5">
                        <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center shadow-sm border border-brand-200 transform rotate-3">
                            <LayoutDashboard className="w-6 h-6 text-brand-900" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-extrabold text-brand-900 mb-2 tracking-tight">Welcome Back</h1>
                    <p className="text-brand-500 font-medium">Sign in to RubrIQ to continue</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="block text-brand-700 text-sm font-semibold ml-1">Username</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-brand-400 group-focus-within:text-brand-900 transition-colors" />
                            </div>
                            <input
                                className="w-full pl-11 pr-4 py-3.5 bg-brand-50 border border-brand-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-900 text-brand-900 placeholder-brand-400 transition-all font-medium"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="block text-brand-700 text-sm font-semibold ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-brand-400 group-focus-within:text-brand-900 transition-colors" />
                            </div>
                            <input
                                className="w-full pl-11 pr-4 py-3.5 bg-brand-50 border border-brand-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-900 text-brand-900 placeholder-brand-400 transition-all font-medium"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        className="w-full flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-800 text-white font-bold py-3.5 px-4 rounded-xl focus:outline-none focus:ring-4 focus:ring-brand-200 transition-all shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                        type="submit"
                    >
                        Sign In <ArrowRight className="w-5 h-5" />
                    </button>

                    <div className="text-center pt-2">
                        <a href="#" className="text-sm font-medium text-brand-400 hover:text-brand-800 transition-colors">
                            Forgot your password?
                        </a>
                    </div>
                </form>
            </div>


        </div>
    );
};

export default Login;
