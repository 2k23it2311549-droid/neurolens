import React from 'react';
import { motion } from 'framer-motion';

const MoodResultCard = ({ mood = "Neutral", confidence = 92 }) => {
    return (
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute bottom-4 left-4 right-4 bg-surface/80 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-lg flex justify-between items-center"
        >
            <div>
                <h3 className="text-secondary text-xs uppercase tracking-wider font-semibold mb-1">
                    Current State
                </h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-white">Mood:</span>
                    <span className="text-2xl font-bold text-white">{mood}</span>
                </div>

                {/* Progress Bar for Visual Flair */}
                <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.5, ease: "circOut" }}
                        className="h-full bg-gradient-to-r from-primary to-secondary"
                    />
                </div>
            </div>

            <div className="text-right">
                <h3 className="text-secondary text-xs uppercase tracking-wider font-semibold mb-1">
                    Confidence
                </h3>
                <span className="text-2xl font-bold text-primary">{confidence}%</span>
            </div>
        </motion.div>
    );
};

export default MoodResultCard;
