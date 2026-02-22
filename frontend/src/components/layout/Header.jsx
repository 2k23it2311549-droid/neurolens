import React, { useEffect, useState } from 'react';
import { BrainCircuit, ShieldCheck, AlertTriangle, Activity } from 'lucide-react';
import { emotionAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const NEGATIVE = new Set(['sad', 'angry', 'fear', 'disgust']);

const Header = () => {
    const { user } = useAuth();
    const isClinician = user?.role === 'psychologist' || user?.role === 'neurologist';
    const [riskLevel, setRiskLevel] = useState(null); // null = loading

    useEffect(() => {
        if (isClinician) return; // Clinicians don't have a personal risk level to fetch
        emotionAPI.getRisk()
            .then(res => setRiskLevel(res.data?.riskLevel || 'Low'))
            .catch(() => setRiskLevel('Low'));
    }, [isClinician]);

    const badge = riskLevel === 'High'
        ? { icon: AlertTriangle, label: 'High Distress', cls: 'bg-red-500/15 border-red-500/30 text-red-400', pulse: true }
        : riskLevel === 'Moderate'
            ? { icon: Activity, label: 'Monitor Mode', cls: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400', pulse: false }
            : { icon: ShieldCheck, label: 'Stable', cls: 'bg-success/10 border-success/20 text-success', pulse: false };

    return (
        <header className="flex items-center justify-between px-6 py-4 mt-2 mx-4 bg-glass backdrop-blur-xl border border-glass-border rounded-2xl absolute top-0 left-0 right-0 z-50 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] h-16 pointer-events-auto">
            {/* Logo */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-xl flex items-center justify-center border border-white/20 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-105 transition-transform duration-300">
                    <BrainCircuit className="w-6 h-6 text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
                </div>
                <h1 className="text-xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-white bg-[length:200%_auto] animate-gradient-x">NeuroLens</h1>
            </div>

            {/* Status Badge */}
            {isClinician ? (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-md bg-blue-500/15 border-blue-500/30 text-blue-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[11px] font-semibold tracking-wide uppercase">Clinical Mode</span>
                </div>
            ) : riskLevel === null ? (
                <div className="w-24 h-7 bg-white/5 rounded-full animate-pulse" />
            ) : (
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-md ${badge.cls}`}>
                    {badge.pulse && (
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-400" />
                        </span>
                    )}
                    <badge.icon className={`w-3.5 h-3.5 ${badge.cls.split(' ').pop()}`} />
                    <span className="text-[11px] font-semibold tracking-wide uppercase">
                        {badge.label}
                    </span>
                </div>
            )}
        </header>
    );
};

export default Header;
