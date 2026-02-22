import React, { useState, useEffect } from 'react';
import { ShieldCheck, HeartPulse, FileText, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ConsentGate = ({ onAccept }) => {
    const [accepted, setAccepted] = useState(false);

    const [checks, setChecks] = useState({
        privacy: false,
        age: false,
        medical: false
    });

    useEffect(() => {
        const hasConsented = localStorage.getItem('neurolens_clinical_consent');
        if (hasConsented) {
            setAccepted(true);
            onAccept && onAccept();
        }
    }, [onAccept]);

    const handleAcceptAll = () => {
        if (checks.privacy && checks.age && checks.medical) {
            localStorage.setItem('neurolens_clinical_consent', 'true');
            setAccepted(true);
            onAccept && onAccept();
        }
    };

    if (accepted) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-background/95 backdrop-blur-xl">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-surface border border-primary/30 rounded-3xl p-6 sm:p-10 max-w-xl w-full shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden"
            >
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary" />

                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 border border-primary/30">
                    <ShieldCheck className="w-8 h-8 text-primary" />
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 tracking-tight">
                    Welcome to NeuroLens
                </h2>

                <p className="text-white/60 mb-8 leading-relaxed">
                    Prior to initializing the multimodal Bio-Scan engines, please review our clinical safety and privacy guidelines.
                </p>

                <div className="space-y-4 mb-8">
                    {/* Checkbox 1 */}
                    <label className="flex items-start gap-4 cursor-pointer group">
                        <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${checks.privacy ? 'bg-primary border-primary' : 'border-white/20 group-hover:border-primary/50 bg-white/5'}`}>
                            {checks.privacy && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <p className="text-sm text-white/80 group-hover:text-white transition-colors">
                            I accept the Privacy Notice. I understand that video and audio are processed ephemerally and not permanently stored without my explicit consent.
                        </p>
                        <input type="checkbox" className="hidden" checked={checks.privacy} onChange={(e) => setChecks(c => ({ ...c, privacy: e.target.checked }))} />
                    </label>

                    {/* Checkbox 2 */}
                    <label className="flex items-start gap-4 cursor-pointer group">
                        <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${checks.age ? 'bg-primary border-primary' : 'border-white/20 group-hover:border-primary/50 bg-white/5'}`}>
                            {checks.age && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <p className="text-sm text-white/80 group-hover:text-white transition-colors">
                            I am 18 years of age or older, or I have explicit guardian consent to use this wellness tool.
                        </p>
                        <input type="checkbox" className="hidden" checked={checks.age} onChange={(e) => setChecks(c => ({ ...c, age: e.target.checked }))} />
                    </label>

                    {/* Checkbox 3 */}
                    <label className="flex items-start gap-4 cursor-pointer group">
                        <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${checks.medical ? 'bg-primary border-primary' : 'border-white/20 group-hover:border-primary/50 bg-white/5'}`}>
                            {checks.medical && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <p className="text-sm text-white/80 group-hover:text-white transition-colors font-semibold text-red-200">
                            I understand that NeuroLens AI is NOT a diagnosis, is NOT a medical device, and does NOT replace licensed therapists or medical professionals.
                        </p>
                        <input type="checkbox" className="hidden" checked={checks.medical} onChange={(e) => setChecks(c => ({ ...c, medical: e.target.checked }))} />
                    </label>
                </div>

                <button
                    onClick={handleAcceptAll}
                    disabled={!checks.privacy || !checks.age || !checks.medical}
                    className="w-full py-4 rounded-xl font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-primary to-secondary hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] text-white"
                >
                    I Understand and Agree
                </button>
            </motion.div>
        </div>
    );
};

export default ConsentGate;
