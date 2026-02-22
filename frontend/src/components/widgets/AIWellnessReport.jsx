import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Loader2, ChevronDown, Activity, Save, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { aiAPI, reportAPI } from '../../services/api';

const AIWellnessReport = ({ recentLogs }) => {
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState(null);
    const [reportContext, setReportContext] = useState(null); // To store inputs for saving
    const [error, setError] = useState(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    const generateReport = async () => {
        setLoading(true);
        setError(null);
        setReport(null);
        setIsExpanded(true);

        try {
            // Find most recent face, voice, and text emotions from MongoDB logs
            const faceLogs = recentLogs.filter(log => log.source === 'face');
            const voiceLogs = recentLogs.filter(log => log.source === 'voice');
            const textLogs = recentLogs.filter(log => log.source === 'text');

            const faceEmotion = faceLogs.length > 0 ? faceLogs[0].emotion : 'neutral';
            const faceSeverity = faceLogs.length > 0 ? faceLogs[0].clinical_severity : 'none';
            const faceMicro = faceLogs.length > 0 ? faceLogs[0].micro_expressions : [];

            const voiceEmotion = voiceLogs.length > 0 ? voiceLogs[0].emotion : 'neutral';

            let chatSummary = 'No recent notes.';
            let textDistortions = [];
            let textRisk = false;

            if (textLogs.length > 0) {
                chatSummary = `Recent journal entry: "${textLogs[0].note}"`;
                textDistortions = textLogs[0].cognitive_distortions || [];
                textRisk = textLogs[0].risk_flag || false;
            }

            const response = await aiAPI.generateReport({
                face_emotion: faceEmotion,
                voice_emotion: voiceEmotion,
                recent_chat_summary: chatSummary,
                face_severity: faceSeverity,
                face_micro_expressions: faceMicro,
                text_cognitive_distortions: textDistortions,
                text_risk_flag: textRisk
            });

            if (response.data && response.data.success) {
                setReport(response.data.report);
                setReportContext({ faceEmotion, voiceEmotion, chatSummary });
                setSaveSuccess(false); // Reset save state for new reports
            } else {
                setError(response.data?.error || "Failed to generate AI report.");
            }
        } catch (err) {
            console.error("Report generation error:", err);
            setError("Could not connect to the NeuroLens AI engine. Please ensure the python service is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveReport = async () => {
        if (!report || !reportContext || isSaving || saveSuccess) return;

        setIsSaving(true);
        try {
            await reportAPI.saveReport({
                faceEmotion: reportContext.faceEmotion,
                voiceEmotion: reportContext.voiceEmotion,
                journalSummary: reportContext.chatSummary,
                markdown: report
            });
            setSaveSuccess(true);
        } catch (err) {
            console.error("Failed to save report:", err);
            // Optionally set a separate save error state, but failing silently is okay for now or we can use the same error state
            setError("Failed to save report to database.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 relative group w-full"
        >
            {/* Animated glowing border background */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 via-accent/30 to-primary/50 rounded-[2rem] blur-xl opacity-20 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-gradient-x" />

            <div className="relative glass-panel p-2 rounded-[2rem] overflow-hidden">
                <button
                    onClick={() => report ? setIsExpanded(!isExpanded) : generateReport()}
                    className="w-full text-left p-6 sm:px-8 sm:py-6 flex items-center justify-between hover:bg-white/5 transition-colors rounded-[1.5rem]"
                >
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 flex items-center justify-center shadow-[inset_0_0_15px_rgba(168,85,247,0.3)] relative overflow-hidden">
                            <Sparkles className="w-7 h-7 text-primary drop-shadow-[0_0_8px_rgba(168,85,247,0.8)] relative z-10" />
                            {loading && (
                                <div className="absolute inset-0 bg-primary/20 animate-pulse" />
                            )}
                        </div>
                        <div>
                            <h3 className="text-xl font-extrabold text-white flex items-center gap-3 tracking-wide">
                                Deep Synthesis Report
                                <span className="bg-primary/20 text-primary text-[10px] uppercase leading-none font-bold px-2.5 py-1.5 rounded-full border border-primary/30 translate-y-[-1px] shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                                    Gemini 2.5
                                </span>
                            </h3>
                            <p className="text-white/60 text-sm mt-1 sm:block font-medium">
                                AI-powered analysis of your recent multimodal wellness patterns.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {!report && !loading && (
                            <div className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 rounded-full border border-primary/30 group-hover:bg-primary/20 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all">
                                <span className="text-primary font-bold text-sm hidden sm:block">
                                    Generate Now
                                </span>
                                <ChevronDown className="w-4 h-4 text-primary animate-bounce mt-1" />
                            </div>
                        )}
                        {(report || loading) && (
                            <div className={`p-3 rounded-full transition-all ${isExpanded || loading ? 'bg-white/10' : 'bg-primary/20 group-hover:bg-primary/40 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.4)]'}`}>
                                {loading ? (
                                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                                ) : (
                                    <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-white' : 'text-primary'}`} />
                                )}
                            </div>
                        )}
                    </div>
                </button>

                {/* Expanding Content Area */}
                <AnimatePresence>
                    {isExpanded && (loading || report || error) && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="px-6 pb-6 pt-2 border-t border-white/5 mt-2">
                                {loading && (
                                    <div className="py-12 flex flex-col items-center justify-center text-center">
                                        <div className="relative w-16 h-16 mb-4">
                                            <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                                            <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin" />
                                            <Brain className="absolute inset-0 m-auto w-6 h-6 text-primary animate-pulse" />
                                        </div>
                                        <h4 className="text-white font-bold text-lg mb-1">Synthesizing Bio-Markers...</h4>
                                        <p className="text-white/50 text-sm max-w-sm">
                                            Gemini is cross-referencing your recent facial expressions, vocal tones, and cognitive logs to generate a holistic wellness insight.
                                        </p>
                                    </div>
                                )}

                                {error && !loading && (
                                    <div className="py-8 text-center bg-red-500/10 rounded-2xl border border-red-500/20">
                                        <Activity className="w-8 h-8 text-red-400 mx-auto mb-2" />
                                        <p className="text-red-400 font-medium">{error}</p>
                                        <button
                                            onClick={generateReport}
                                            className="mt-4 px-4 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-bold"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {report && !loading && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex flex-col gap-4"
                                    >
                                        <div className="p-6 sm:p-10 text-white/90 bg-black/20 rounded-2xl border border-white/5 custom-scrollbar max-h-[500px] overflow-y-auto">
                                            <div className="prose prose-invert max-w-none prose-headings:text-glow-primary prose-headings:font-bold prose-headings:tracking-tight prose-a:text-accent hover:prose-a:text-accent/80 prose-strong:text-white prose-ul:list-disc prose-ol:list-decimal prose-li:my-1 text-sm sm:text-base leading-relaxed">
                                                <ReactMarkdown>{report}</ReactMarkdown>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="mt-8 flex justify-end">
                                            <button
                                                onClick={handleSaveReport}
                                                disabled={isSaving || saveSuccess}
                                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${saveSuccess
                                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                    : isSaving
                                                        ? 'bg-white/5 text-white/50 cursor-not-allowed border border-white/10'
                                                        : 'glass-button'
                                                    }`}
                                            >   {isSaving ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : saveSuccess ? (
                                                <CheckCircle className="w-4 h-4" />
                                            ) : (
                                                <Save className="w-4 h-4" />
                                            )}
                                                {isSaving ? 'Saving...' : saveSuccess ? 'Saved to Reports' : 'Save Report'}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default AIWellnessReport;
