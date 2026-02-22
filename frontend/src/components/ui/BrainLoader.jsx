import React from 'react';
import { Brain } from 'lucide-react';
import { motion } from 'framer-motion';

const BrainLoader = ({ size = "large", text = "Thinking...", className = "" }) => {
    const isSmall = size === "small";

    return (
        <div className={`flex ${isSmall ? 'flex-row gap-3' : 'flex-col'} items-center justify-center ${className}`}>
            <div className="relative">
                <Brain className={`text-primary ${isSmall ? 'w-5 h-5' : 'w-12 h-12'} relative z-10`} />

                {/* Pulsing Aura */}
                <motion.div
                    animate={{ scale: [1, 1.8, 1], opacity: [0.2, 0, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-primary rounded-full blur-lg"
                />
            </div>

            {text && (
                <motion.p
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className={`${isSmall ? 'text-sm font-bold' : 'text-sm font-medium mt-4'} text-white tracking-wide`}
                >
                    {text}
                </motion.p>
            )}
        </div>
    );
};

export default BrainLoader;
