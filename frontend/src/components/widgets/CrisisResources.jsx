import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Heart, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const HELPLINES = [
    {
        name: 'iCall',
        number: '9152987821',
        desc: 'Psychosocial helpline by TISS Mumbai',
        hours: 'Mon–Sat, 8am–10pm',
        color: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
        textColor: 'text-blue-300',
    },
    {
        name: 'AASRA',
        number: '9820466627',
        desc: 'Suicide prevention & emotional support',
        hours: '24/7',
        color: 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
        textColor: 'text-purple-300',
    },
    {
        name: 'Vandrevala Foundation',
        number: '1860-2662-345',
        desc: 'Free mental health helpline (India)',
        hours: '24/7 · Free call',
        color: 'from-green-500/20 to-green-600/10 border-green-500/30',
        textColor: 'text-green-300',
    },
    {
        name: 'Snehi',
        number: '044-24640050',
        desc: 'Emotional support & crisis intervention',
        hours: '24/7',
        color: 'from-orange-500/20 to-orange-600/10 border-orange-500/30',
        textColor: 'text-orange-300',
    },
];

const HelplineCard = ({ item, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.07 }}
        className={`bg-gradient-to-br ${item.color} border rounded-2xl p-4`}
    >
        <div className="flex items-center justify-between mb-2">
            <div>
                <p className={`font-bold text-sm ${item.textColor}`}>{item.name}</p>
                <p className="text-white/40 text-[11px]">{item.desc}</p>
            </div>
            <span className="text-[10px] text-white/30 text-right">{item.hours}</span>
        </div>
        <a
            href={`tel:${item.number.replace(/-/g, '')}`}
            className={`flex items-center gap-2 ${item.textColor} font-bold text-base hover:opacity-80 active:opacity-60 transition-opacity`}
        >
            <Phone className="w-4 h-4" />
            {item.number}
        </a>
    </motion.div>
);

const CrisisResources = ({ alwaysExpanded = false }) => {
    const [expanded, setExpanded] = useState(alwaysExpanded);

    return (
        <div className="mb-5">
            {/* Expand Header */}
            <button
                onClick={() => setExpanded(e => !e)}
                className="w-full flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-2xl hover:bg-red-500/15 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-500/20 rounded-xl flex items-center justify-center">
                        <Heart className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="text-left">
                        <p className="text-red-300 font-bold text-sm">Crisis Support Resources</p>
                        <p className="text-white/40 text-[11px]">Free 24/7 helplines — You are not alone</p>
                    </div>
                </div>
                {expanded
                    ? <ChevronUp className="w-4 h-4 text-red-400" />
                    : <ChevronDown className="w-4 h-4 text-red-400" />}
            </button>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="pt-3 space-y-3">
                            <p className="text-white/30 text-[11px] px-1 pb-1">
                                If you or someone you know is in distress, please reach out. These are free, confidential services.
                            </p>
                            {HELPLINES.map((h, i) => <HelplineCard key={h.name} item={h} index={i} />)}
                            <div className="flex items-center gap-2 justify-center pt-1 pb-2">
                                <a
                                    href="https://icallhelpline.org"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-white/30 text-[11px] hover:text-white/60 transition-colors"
                                >
                                    More resources <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                            <p className="text-white/20 text-[10px] text-center italic px-2">
                                NeuroLens is not a medical device. If you are in immediate danger, please call emergency services (112).
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CrisisResources;
