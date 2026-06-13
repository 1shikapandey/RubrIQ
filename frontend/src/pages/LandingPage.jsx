import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const LandingPage = () => {
    const [phase, setPhase] = useState('intro'); // intro, redirect
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => setPhase('redirect'), 3500); // Wait for intro to finish
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen bg-brand-50 text-brand-900 font-sans overflow-hidden relative selection:bg-brand-500/30">
            {/* Ambient Background - Subtle Light Gradient */}
            <div className="fixed inset-0 z-0 opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-200/30 rounded-full blur-[128px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-brand-100/40 rounded-full blur-[128px]"></div>
            </div>

            <AnimatePresence
                mode="wait"
                onExitComplete={() => {
                    navigate('/login');
                }}
            >
                {phase === 'intro' && (
                    <motion.div
                        key="intro"
                        exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="fixed inset-0 flex items-center justify-center z-50 bg-brand-50"
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="relative"
                        >
                            <h1 className="text-7xl md:text-9xl font-extrabold tracking-tighter text-brand-900 drop-shadow-sm">
                                RubrIQ
                            </h1>
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
                                className="h-1 bg-brand-900 mt-4 rounded-full"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LandingPage;
