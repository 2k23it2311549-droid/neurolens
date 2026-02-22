import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import ScanningOverlay from './ScanningOverlay';
import BrainLoader from '../ui/BrainLoader';

const JournalScanner = ({ onScanComplete, isScanning, error, mood, confidence, moodEmoji, moodBg, moodColor, source }) => {
    const [journalText, setJournalText] = useState('');

    const handleSubmit = () => {
        if (journalText.trim()) {
            onScanComplete(journalText);
        }
    };

    return (
        <>
            <div className="relative w-full mb-6 rounded-[2rem] border border-white/10 overflow-hidden glass-panel p-6 group flex flex-col h-[300px] shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 pointer-events-none" />
                <textarea
                    value={journalText}
                    onChange={(e) => setJournalText(e.target.value)}
                    placeholder="Type your cognitive flow... How are you interpreting your environment today?"
                    className="w-full flex-1 bg-transparent text-white/90 placeholder:text-white/20 resize-none outline-none text-base leading-relaxed z-10 custom-scrollbar font-medium"
                    disabled={isScanning}
                />

                {isScanning && <ScanningOverlay />}

                <AnimatePresence>
                    {mood && !isScanning && source === 'text' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className={`absolute bottom-3 left-3 right-3 ${moodBg} glass-panel p-3 rounded-2xl border flex flex-col z-20`}>
                            <div className="flex justify-between items-center mb-1">
                                <div>
                                    <p className="text-secondary text-[10px] uppercase tracking-wider mb-1">Sentiment Analysis</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{moodEmoji}</span>
                                        <span className={`text-lg font-bold capitalize ${moodColor}`}>{mood}</span>
                                    </div>
                                </div>
                                <span className={`text-xl font-bold ${moodColor}`}>{confidence}%</span>
                            </div>
                            <p className="text-[10px] text-white/50 italic mt-1 leading-tight text-left">
                                *This analysis interprets semantics and emotional vocabulary. It is not a medical diagnosis.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {error && <p className="text-red-400 text-sm text-center mb-3">{error}</p>}

            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                disabled={isScanning || !journalText.trim()}
                className={`w-full mb-6 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-3 disabled:opacity-50 transition-all glass-button`}
            >
                {isScanning ? <BrainLoader size="small" text="Parsing Semantics..." />
                    : <><Send className="w-5 h-5 -ml-1 mr-1 text-primary drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" />Execute Semantic Scan</>}
            </motion.button>
        </>
    );
};

export default JournalScanner;
