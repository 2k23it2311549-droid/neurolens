import React from 'react';
import { motion } from 'framer-motion';

const ScanningOverlay = () => {
    return (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Central Target Circle */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="w-48 h-48 border border-dashed border-primary/50 rounded-full"
            />

            {/* Pulse Effect */}
            <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute w-40 h-40 bg-primary/10 rounded-full blur-xl"
            />

            {/* Scanning Line */}
            <motion.div
                initial={{ top: "10%" }}
                animate={{ top: "90%" }}
                transition={{ duration: 2.5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(139,92,246,0.8)] opacity-70"
            />

            {/* Corner Brackets */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary/60 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary/60 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary/60 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary/60 rounded-br-lg" />
        </div>
    );
};

export default ScanningOverlay;
