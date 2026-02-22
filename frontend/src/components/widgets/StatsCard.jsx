import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ label, value, subtext, icon: Icon, color, className = "" }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className={`p-4 sm:p-5 flex flex-col justify-between h-full relative overflow-hidden group ${className}`}
        >
            {/* Ambient Background Glow */}
            <div className={`absolute top-0 right-0 w-24 h-24 ${color.replace('text-', 'bg-')}/10 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700`} />

            <div className="flex justify-between items-start mb-3 relative z-10">
                <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 shadow-inner backdrop-blur-md`}>
                    <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${color}`} />
                </div>
            </div>
            <div className="relative z-10">
                <h3 className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-1">{label}</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-xl sm:text-2xl font-bold text-white tracking-tight">{value}</span>
                </div>
                {subtext && <p className="text-[10px] sm:text-xs text-white/40 mt-1">{subtext}</p>}
            </div>
        </motion.div>
    );
};

export default StatsCard;
