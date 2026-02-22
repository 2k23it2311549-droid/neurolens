import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const BreathingExercise = () => {
    // 4-4-4-4 Box Breathing
    // Phases: Inhale (4s) -> Hold (4s) -> Exhale (4s) -> Hold (4s)
    const [phase, setPhase] = useState('Inhale');
    const [count, setCount] = useState(4);

    useEffect(() => {
        const cycle = [
            { text: 'Inhale', time: 4 },
            { text: 'Hold', time: 4 },
            { text: 'Exhale', time: 4 },
            { text: 'Hold', time: 4 },
        ];

        let currentPhaseIndex = 0;
        let timeLeft = 4;

        const interval = setInterval(() => {
            timeLeft -= 1;
            setCount(timeLeft);

            if (timeLeft <= 0) {
                currentPhaseIndex = (currentPhaseIndex + 1) % cycle.length;
                setPhase(cycle[currentPhaseIndex].text);
                timeLeft = cycle[currentPhaseIndex].time;
                setCount(timeLeft);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const getScale = () => {
        if (phase === 'Inhale') return 1.5;
        if (phase === 'Exhale') return 1.0;
        return phase === 'Hold' && count > 2 ? 1.5 : 1.0; // Simplify hold visual
    };

    return (
        <div className="flex flex-col items-center justify-center py-8">
            <motion.div
                animate={{
                    scale: phase === 'Inhale' ? [1, 1.5] : phase === 'Exhale' ? [1.5, 1] : undefined,
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                className="w-48 h-48 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 border border-white/10 flex items-center justify-center relative"
            >
                <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping opacity-20" />
                <div className="text-center">
                    <p className="text-2xl font-bold text-white mb-1">{phase}</p>
                    <p className="text-4xl font-light text-primary">{count}</p>
                </div>
            </motion.div>
            <p className="text-secondary text-sm mt-8 text-center max-w-xs">
                Center your thoughts. Follow the rhythm of the circle.
            </p>
        </div>
    );
};

export default BreathingExercise;
