import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ScanFace, LayoutGrid, Zap, Settings, Plus, X, Send, Users } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const MOODS = [
    { emoji: '😄', label: 'Great', value: 5 },
    { emoji: '😊', label: 'Good', value: 4 },
    { emoji: '😐', label: 'Okay', value: 3 },
    { emoji: '😟', label: 'Low', value: 2 },
    { emoji: '😢', label: 'Bad', value: 1 },
];

const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            twMerge(clsx(
                "flex flex-col items-center gap-1 transition-all duration-300",
                isActive ? "text-primary scale-110" : "text-gray-400 hover:text-white"
            ))
        }
    >
        <Icon className="w-6 h-6" />
        <span className="text-[10px] font-medium">{label}</span>
    </NavLink>
);

// Quick Mood Check-in Sheet (shown on + press)
const QuickCheckin = ({ onClose }) => {
    const [selected, setSelected] = useState(null);
    const [submitted, setSubmitted] = useState(false);

    const handleSave = () => {
        if (!selected) return;
        const entry = { moodValue: selected.value, moodLabel: selected.label, timestamp: new Date().toISOString() };
        const existing = JSON.parse(localStorage.getItem('moodCheckins') || '[]');
        existing.unshift(entry);
        localStorage.setItem('moodCheckins', JSON.stringify(existing.slice(0, 30)));
        setSubmitted(true);
        setTimeout(onClose, 1500);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end justify-center"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Sheet */}
            <motion.div
                initial={{ y: 200, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 200, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={e => e.stopPropagation()}
                className="relative w-full max-w-md bg-[#12111a] border-t border-white/10 rounded-t-3xl px-5 pt-4 pb-10 z-10"
            >
                {/* Handle */}
                <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-white font-bold text-lg">Quick Check-in</h2>
                    <button onClick={onClose} className="w-8 h-8 bg-white/5 rounded-xl flex items-center justify-center hover:bg-white/10">
                        <X className="w-4 h-4 text-secondary" />
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {submitted ? (
                        <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-6">
                            <span className="text-4xl">✅</span>
                            <p className="text-green-400 font-semibold mt-3">Check-in Saved!</p>
                            <p className="text-white/30 text-sm mt-1">Thank you for checking in.</p>
                        </motion.div>
                    ) : (
                        <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <p className="text-secondary text-sm mb-4 text-center">How are you feeling right now?</p>

                            {/* Emoji Grid */}
                            <div className="flex justify-between gap-2 mb-6">
                                {MOODS.map(m => (
                                    <button key={m.value} onClick={() => setSelected(m)}
                                        className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-2xl border transition-all
                                            ${selected?.value === m.value
                                                ? 'border-primary bg-primary/20 scale-110 shadow-lg shadow-primary/20'
                                                : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                                        <span className="text-2xl">{m.emoji}</span>
                                        <span className="text-[9px] text-white/40">{m.label}</span>
                                    </button>
                                ))}
                            </div>

                            <button onClick={handleSave} disabled={!selected}
                                className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/30 disabled:opacity-40 transition-opacity">
                                <Send className="w-4 h-4" /> Save Check-in
                            </button>

                            <p className="text-white/20 text-[10px] text-center mt-3">
                                Stored privately on your device only.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
};

const BottomNav = () => {
    const { user } = useAuth();
    const isClinician = user?.role === 'psychologist' || user?.role === 'neurologist';
    const [showCheckin, setShowCheckin] = useState(false);

    return (
        <>
            <nav className="fixed bottom-0 left-0 right-0 bg-surface/80 backdrop-blur-xl border-t border-white/5 px-6 py-4 pb-6 z-50">
                <div className="flex items-center justify-around max-w-md mx-auto relative">

                    {isClinician ? (
                        <>
                            <NavItem to="/neurologist" icon={Users} label="Patients" />
                            <NavItem to="/settings" icon={Settings} label="Settings" />
                        </>
                    ) : (
                        <>
                            <NavItem to="/" icon={ScanFace} label="Detection" />
                            <NavItem to="/dashboard" icon={LayoutGrid} label="Dashboard" />

                            {/* Quick Check-in FAB */}
                            <div className="relative -top-5">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    whileHover={{ scale: 1.1 }}
                                    onClick={() => setShowCheckin(true)}
                                    className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center shadow-lg shadow-primary/40"
                                >
                                    <Plus className="w-7 h-7 text-white" />
                                </motion.button>
                                <p className="text-[8px] text-primary/70 text-center mt-0.5 font-medium">Check-in</p>
                            </div>

                            <NavItem to="/insights" icon={Zap} label="Insights" />
                            <NavItem to="/settings" icon={Settings} label="Settings" />
                        </>
                    )}
                </div>
            </nav>

            {/* Quick Check-in Modal */}
            <AnimatePresence>
                {showCheckin && <QuickCheckin onClose={() => setShowCheckin(false)} />}
            </AnimatePresence>
        </>
    );
};

export default BottomNav;
