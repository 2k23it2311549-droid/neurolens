import React, { useState } from 'react';
import { Send } from 'lucide-react';

const MicroJournal = ({ prompt = "What is one thing you are grateful for right now?" }) => {
    const [entry, setEntry] = useState('');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        if (!entry.trim()) return;
        // In a real app, save to DB. Here, just local state feedback.
        setSaved(true);
        setTimeout(() => setEntry(''), 2000); // Clear after a bit
    };

    if (saved) {
        return (
            <div className="py-12 text-center">
                <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 text-2xl">
                    ✨
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Thought Captured</h3>
                <p className="text-secondary text-sm">Validating your feelings is the first step to wellness.</p>
                <button
                    onClick={() => setSaved(false)}
                    className="mt-6 text-primary text-sm font-semibold hover:underline"
                >
                    Write another
                </button>
            </div>
        );
    }

    return (
        <div>
            <p className="text-lg text-white font-medium mb-4">{prompt}</p>
            <textarea
                autoFocus
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                placeholder="I am feeling..."
                className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 resize-none mb-4"
            />
            <button
                onClick={handleSave}
                disabled={!entry.trim()}
                className="w-full py-3 bg-primary rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Send className="w-4 h-4" /> Save Thought
            </button>
        </div>
    );
};

export default MicroJournal;
