import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Calendar, Brain, Activity, Mic, RefreshCw, ChevronDown, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { reportAPI } from '../services/api';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedIds, setExpandedIds] = useState(new Set());

const DEMO_REPORTS = [
    {
        _id: "demo-1",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        faceEmotion: "happy",
        voiceEmotion: "calm",
        journalSummary: "Had a great team meeting today. Finished the project proposal and felt really productive.",
        markdown: `### Wellness Overview
Your multimodal data indicates a very positive and balanced emotional state today.

**Key Observations**:
* **Facial Expression**: Consistently showed signs of underlying happiness and engagement.
* **Vocal Tone**: Maintained a steady, calm cadence with positive inflections.
* **Linguistic Analysis**: Your journal entries reflect a sense of accomplishment and forward momentum.

**Recommendations**:
1. **Capitalize on this energy**: Tackle a complex task you've been putting off.
2. **Share the positivity**: Connect with a friend or colleague.
3. **Reflect**: Take a brief moment to write down what specifically made today successful, so you can replicate it in the future.`
    },
    {
        _id: "demo-2",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        faceEmotion: "tired",
        voiceEmotion: "neutral",
        journalSummary: "Long day of coding. Feeling a bit burnt out and struggling to focus on the last few tasks.",
        markdown: `### Wellness Overview
Your analysis suggests slight fatigue and a need for cognitive rest.

**Key Observations**:
* **Facial Expression**: Showed signs of tiredness, with less micro-expressive movement.
* **Vocal Tone**: Relatively flat, lacking the usual dynamism.
* **Linguistic Analysis**: Words used indicate cognitive load and mild burnout.

**Recommendations**:
1. **Prioritize Rest**: Unplug from screens at least an hour before bed tonight.
2. **Hydration check**: Ensure you've had enough water today, as dehydration exacerbates fatigue.
3. **Micro-breaks**: Tomorrow, try the Pomodoro technique to ensure you're stepping away from the desk regularly.`
    }
];

    const fetchReports = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await reportAPI.getReports();
            if (response.data && response.data.success) {
                const fetchedReports = response.data.data;
                // Append demo reports so there are always examples
                setReports([...fetchedReports, ...DEMO_REPORTS]);
            } else {
                setError("Failed to fetch reports.");
                setReports(DEMO_REPORTS);
            }
        } catch (err) {
            console.error("Fetch reports error:", err);
            setError("Could not retrieve your saved reports. Showing demo reports instead.");
            setReports(DEMO_REPORTS);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const toggleExpand = (id) => {
        setExpandedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto min-h-screen">
            <header className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
                        <FileText className="w-8 h-8 text-primary" />
                        Saved Synthesis Reports
                    </h1>
                    <p className="text-white/60 mt-2">
                        Your historical AI-generated wellness analyses.
                    </p>
                </div>
                <button
                    onClick={fetchReports}
                    className="flex items-center gap-2 px-4 py-2 bg-surface/50 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </header>

            {loading && reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-white/50">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                    <p>Loading historical reports...</p>
                </div>
            ) : error ? (
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center text-red-400">
                    <p>{error}</p>
                    <button onClick={fetchReports} className="mt-4 px-4 py-2 bg-red-500/20 rounded-lg hover:bg-red-500/30">
                        Try Again
                    </button>
                </div>
            ) : reports.length === 0 ? (
                <div className="bg-surface/30 border border-white/5 rounded-3xl p-12 text-center flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-surface border border-white/10 flex items-center justify-center mb-6">
                        <Brain className="w-10 h-10 text-white/30" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">No Reports Saved Yet</h2>
                    <p className="text-white/50 max-w-md mx-auto">
                        Head over to the Dashboard and click "Synthesize Report" on your recent multimodal data to save your first wellness snapshot here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {reports.map((report, index) => {
                        const isExpanded = expandedIds.has(report._id);
                        return (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                key={report._id}
                                className="bg-surface/80 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden hover:border-primary/50 transition-colors duration-300"
                            >
                                <div
                                    onClick={() => toggleExpand(report._id)}
                                    className="p-6 sm:p-8 cursor-pointer flex flex-col lg:flex-row gap-6 lg:items-center justify-between group"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 text-sm text-primary font-medium mb-3">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(report.createdAt)}
                                        </div>
                                        <h2 className="text-xl font-bold text-white mb-4">
                                            Multimodal Wellness Snapshot
                                        </h2>

                                        <div className="flex flex-wrap gap-3">
                                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm">
                                                <Activity className="w-4 h-4 text-secondary" />
                                                <span className="text-white/70">Face:</span>
                                                <span className="text-white font-medium capitalize">{report.faceEmotion || 'neutral'}</span>
                                            </div>
                                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm">
                                                <Mic className="w-4 h-4 text-[#ff4b4b]" />
                                                <span className="text-white/70">Voice:</span>
                                                <span className="text-white font-medium capitalize">{report.voiceEmotion || 'neutral'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 text-white/50 group-hover:text-primary transition-colors">
                                        <span className="text-sm font-medium hidden sm:block">
                                            {isExpanded ? 'Hide Report' : 'Read Full Report'}
                                        </span>
                                        <div className={`p-2 rounded-full bg-white/5 group-hover:bg-primary/20 transition-colors`}>
                                            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                                        </div>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden border-t border-white/5"
                                        >
                                            <div className="p-6 sm:p-8 bg-black/20">
                                                {report.journalSummary && report.journalSummary !== 'No recent notes.' && (
                                                    <div className="mb-6 p-4 bg-white/5 border-l-4 border-secondary rounded-r-lg">
                                                        <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Attached Context</h4>
                                                        <p className="text-white/80 text-sm italic">{report.journalSummary}</p>
                                                    </div>
                                                )}
                                                <div className="prose prose-invert prose-p:text-white/80 prose-headings:text-white prose-li:text-white/80 max-w-none">
                                                    <ReactMarkdown>{report.markdown}</ReactMarkdown>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Reports;
