import React, { useEffect, useState } from 'react';
import { Phone, Heart, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CrisisOverlay = ({ isOpen, onClose }) => {
    const [seconds, setSeconds] = useState(0);

    // Calming breath timer
    useEffect(() => {
        if (!isOpen) return;
        const interval = setInterval(() => setSeconds(s => (s + 1) % 8), 1000);
        return () => clearInterval(interval);
    }, [isOpen]);

    const breathText = seconds < 4 ? "Breathe In..." : "Breathe Out...";
    const breathScale = seconds < 4 ? 1.2 : 1.0;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-3xl flex flex-col items-center justify-center p-6 text-center"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="w-full max-w-sm"
                    >
                        {/* Friendly Shield Icon */}
                        <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-400/30">
                            <ShieldAlert className="w-10 h-10 text-blue-400" />
                        </div>

                        <h2 className="text-3xl font-bold text-white mb-2">You are not alone.</h2>
                        <p className="text-blue-100/80 mb-8 text-lg">
                            We detected some heavy emotions. Let's take a moment together.
                        </p>

                        {/* Call Button - The most important action */}
                        <a
                            href="tel:988"
                            className="w-full py-4 bg-blue-500 hover:bg-blue-600 active:scale-95 transition-all rounded-2xl flex items-center justify-center gap-3 text-white font-bold text-lg shadow-xl shadow-blue-500/20 mb-4"
                        >
                            <Phone className="w-6 h-6" />
                            Call 988 (Lifeline)
                        </a>

                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-white/10 hover:bg-white/15 active:scale-95 transition-all rounded-2xl flex items-center justify-center gap-3 text-white font-medium mb-8"
                        >
                            <Heart className="w-5 h-5 text-pink-400" />
                            I'm okay, just venting
                        </button>

                        {/* Grounding Exercise */}
                        <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                            <p className="text-white/60 text-xs uppercase tracking-wider mb-4">Grounding Exercise</p>
                            <motion.div
                                animate={{ scale: breathScale }}
                                transition={{ duration: 4, ease: "easeInOut" }}
                                className="w-24 h-24 rounded-full bg-blue-400/20 border-2 border-blue-400/50 mx-auto flex items-center justify-center mb-2"
                            >
                                <span className="text-2xl">🌬️</span>
                            </motion.div>
                            <p className="text-blue-200 font-medium">{breathText}</p>
                        </div>

                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CrisisOverlay;
