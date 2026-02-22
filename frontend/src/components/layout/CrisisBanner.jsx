import React, { useState } from 'react';
import { Phone, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CrisisBanner = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <div className="fixed top-0 left-0 w-full z-[100] bg-red-600/90 text-white px-4 py-1.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold shadow-[0_4px_20px_rgba(220,38,38,0.3)] backdrop-blur-md">
                <AlertTriangle className="w-4 h-4 text-red-200" />
                <span>Need Immediate Help?</span>
                <button
                    onClick={() => setIsOpen(true)}
                    className="ml-2 underline hover:text-red-200 transition-colors underline-offset-2"
                >
                    View Emergency Resources
                </button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-surface border border-red-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative"
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-3 text-red-400 mb-4">
                                <div className="p-3 rounded-2xl bg-red-500/20 border border-red-500/30">
                                    <Phone className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-extrabold text-white">Emergency Contacts</h3>
                            </div>

                            <p className="text-white/60 text-sm mb-6 leading-relaxed">
                                NeuroLens is not a medical device and cannot predict crisis. If you are experiencing a mental health emergency, please reach out to human professionals immediately.
                            </p>

                            <div className="space-y-3">
                                <a href="tel:988" className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all hover:scale-[1.02] group">
                                    <span className="font-bold text-white group-hover:text-red-400">Suicide & Crisis Lifeline</span>
                                    <span className="font-mono font-bold text-red-400 bg-red-500/10 px-3 py-1 rounded-lg">988</span>
                                </a>
                                <a href="tel:911" className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all hover:scale-[1.02] group">
                                    <span className="font-bold text-white">Emergency Services</span>
                                    <span className="font-mono font-bold text-white/70 bg-white/10 px-3 py-1 rounded-lg">911</span>
                                </a>
                                <a href="sms:741741" className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all hover:scale-[1.02] group">
                                    <span className="font-bold text-white">Crisis Text Line</span>
                                    <span className="font-mono font-bold text-white/70 bg-white/10 px-3 py-1 rounded-lg text-xs">Text HOME to 741741</span>
                                </a>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default CrisisBanner;
