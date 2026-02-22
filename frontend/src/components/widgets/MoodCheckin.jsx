import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, PenLine } from 'lucide-react';

const MOODS = [
    { emoji: '😄', label: 'Great', value: 5, color: 'border-yellow-400 bg-yellow-400/20' },
    { emoji: '😊', label: 'Good', value: 4, color: 'border-green-400 bg-green-400/20' },
    { emoji: '😐', label: 'Okay', value: 3, color: 'border-blue-400 bg-blue-400/20' },
    { emoji: '😟', label: 'Low', value: 2, color: 'border-orange-400 bg-orange-400/20' },
    { emoji: '😢', label: 'Very low', value: 1, color: 'border-red-400 bg-red-400/20' },
];

const MoodCheckin = ({ onSubmit }) => {
    const [selected, setSelected] = useState(null);
    const [note, setNote] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (!selected) return;
        const entry = { moodValue: selected.value, moodLabel: selected.label, note, timestamp: new Date().toISOString() };
        if (onSubmit) onSubmit(entry);
        // Save locally
        const existing = JSON.parse(localStorage.getItem('moodCheckins') || '[]');
        existing.unshift(entry);
        localStorage.setItem('moodCheckins', JSON.stringify(existing.slice(0, 30)));
        setSubmitted(true);
        setTimeout(() => { setSubmitted(false); setSelected(null); setNote(''); }, 2500);
    };

    return (
        <div className="bg-surface/40 border border-white/5 rounded-2xl p-4 mb-5">
            <div className="flex items-center gap-2 mb-4">
                <PenLine className="w-4 h-4 text-secondary" />
                <h3 className="text-sm font-bold text-white">How are you feeling?</h3>
                <span className="text-[10px] text-white/30 ml-auto">Daily check-in</span>
            </div>

            <AnimatePresence mode="wait">
                {submitted ? (
                    <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                        className="text-center py-4"
                    >
                        <span className="text-3xl">✅</span>
                        <p className="text-green-400 font-semibold text-sm mt-2">Check-in saved</p>
                        <p className="text-white/40 text-xs mt-1">Thank you for sharing how you feel</p>
                    </motion.div>
                ) : (
                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {/* Emoji Scale */}
                        <div className="flex justify-between gap-2 mb-4">
                            {MOODS.map(m => (
                                <button
                                    key={m.value}
                                    onClick={() => setSelected(m)}
                                    className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl border transition-all
                                        ${selected?.value === m.value
                                            ? `${m.color} scale-110 shadow-lg`
                                            : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                                >
                                    <span className="text-xl">{m.emoji}</span>
                                    <span className="text-[9px] text-white/50">{m.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Optional note */}
                        <AnimatePresence>
                            {selected && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <textarea
                                        value={note}
                                        onChange={e => setNote(e.target.value)}
                                        placeholder="Any thoughts to share? (optional — only you can see this)"
                                        maxLength={200}
                                        rows={2}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white/80 text-sm placeholder:text-white/25 resize-none focus:outline-none focus:border-primary/50 transition-colors mb-3"
                                    />
                                    <button
                                        onClick={handleSubmit}
                                        className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity active:scale-[0.98]"
                                    >
                                        <Send className="w-4 h-4" /> Save Check-in
                                    </button>
                                    <p className="text-white/20 text-[10px] text-center mt-2">
                                        Your responses are stored privately on this device.
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MoodCheckin;
