import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertTriangle, Zap, X, Phone } from 'lucide-react';
import { emotionAPI } from '../../services/api';

const RISK_CONFIG = {
    Low: {
        bg: 'bg-green-500/10 border-green-500/30',
        icon: Shield,
        iconColor: 'text-green-400',
        label: 'Emotional Patterns Look Stable',
        sub: 'Based on recent data, your emotional patterns appear balanced. Keep maintaining your wellness routines.',
        pulse: false,
        showHelpline: false,
    },
    Moderate: {
        bg: 'bg-yellow-500/10 border-yellow-500/30',
        icon: Zap,
        iconColor: 'text-yellow-400',
        label: 'Some Distress Patterns Detected',
        sub: 'Recent data shows some mixed emotional signals. Consider taking breaks and talking to someone you trust.',
        pulse: false,
        showHelpline: true,
        helplineNote: 'Talking to a counsellor may help',
    },
    High: {
        bg: 'bg-red-500/10 border-red-500/30',
        icon: AlertTriangle,
        iconColor: 'text-red-400',
        label: 'Persistent Distress Signals Detected',
        sub: 'Your emotional data shows recurring negative patterns over recent days. Please consider reaching out to a trained counsellor.',
        pulse: true,
        showHelpline: true,
        helplineNote: 'Free, confidential support available 24/7',
    },
};

const RiskBanner = () => {
    const [risk, setRisk] = useState(null);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        emotionAPI.getRisk()
            .then(res => setRisk(res.data?.riskLevel || 'Low'))
            .catch(() => setRisk('Low'));
    }, []);

    if (!risk || (risk === 'Low' && dismissed)) return null;
    if (dismissed) return null;

    const config = RISK_CONFIG[risk] || RISK_CONFIG['Low'];
    const Icon = config.icon;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mb-5 rounded-2xl border overflow-hidden ${config.bg}`}
            >
                <div className="flex items-start gap-3 p-4">
                    <div className={config.pulse ? 'animate-pulse' : ''}>
                        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${config.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`font-bold text-sm ${config.iconColor}`}>{config.label}</p>
                        <p className="text-white/50 text-xs mt-0.5 leading-relaxed">{config.sub}</p>
                        <p className="text-white/25 text-[10px] mt-1 italic">
                            Based on recent emotional records — not a clinical assessment.
                        </p>
                    </div>
                    {risk === 'Low' && (
                        <button onClick={() => setDismissed(true)} className="shrink-0 p-1 hover:bg-white/10 rounded-lg transition-colors">
                            <X className="w-3.5 h-3.5 text-white/30" />
                        </button>
                    )}
                </div>

                {/* Helpline CTA for Moderate / High */}
                {config.showHelpline && (
                    <div className={`border-t ${config.bg} px-4 py-3 flex items-center justify-between`}>
                        <p className="text-white/50 text-xs">{config.helplineNote}</p>
                        <a
                            href="tel:9152987821"
                            className={`flex items-center gap-1.5 ${config.iconColor} font-bold text-xs px-3 py-1.5 rounded-xl border ${config.bg} hover:opacity-80 transition-opacity`}
                        >
                            <Phone className="w-3.5 h-3.5" />
                            iCall: 9152987821
                        </a>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
};

export default RiskBanner;
