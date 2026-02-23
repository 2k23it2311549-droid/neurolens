import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ScanFace, Mic, History, Phone, Type } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/layout/Layout';
import CrisisOverlay from '../components/detection/CrisisOverlay';
import MoodCheckin from '../components/widgets/MoodCheckin';
import CrisisResources from '../components/widgets/CrisisResources';
import ThinkingModal from '../components/widgets/ThinkingModal';
import BreathingExercise from '../components/widgets/BreathingExercise';
import MicroJournal from '../components/widgets/MicroJournal';
import SpotifyMoodPlayer from '../components/widgets/SpotifyMoodPlayer';
import ConsentGate from '../components/widgets/ConsentGate';
import { emotionAPI } from '../services/api';
import { RECOMMENDATIONS } from '../data/recommendations';

// Modular Components
import FaceScanner from '../components/detection/FaceScanner';
import VoiceScanner from '../components/detection/VoiceScanner';
import JournalScanner from '../components/detection/JournalScanner';

const MOOD_COLORS = {
    happy: 'text-yellow-400', neutral: 'text-blue-400', sad: 'text-blue-300',
    angry: 'text-red-400', fear: 'text-orange-400', disgust: 'text-green-400', surprise: 'text-purple-400',
};
const MOOD_BG = {
    happy: 'bg-yellow-500/15 border-yellow-500/30',
    neutral: 'bg-blue-500/15 border-blue-500/30',
    sad: 'bg-blue-800/15 border-blue-800/30',
    angry: 'bg-red-500/15 border-red-500/30',
    fear: 'bg-orange-500/15 border-orange-500/30',
    disgust: 'bg-green-700/15 border-green-700/30',
    surprise: 'bg-purple-500/15 border-purple-500/30',
};
const MOOD_EMOJI = {
    happy: '😊', neutral: '😐', sad: '😢', angry: '😠', fear: '😨', disgust: '🤢', surprise: '😲',
};
const NEGATIVE_MOODS = new Set(['sad', 'angry', 'fear', 'disgust']);

const Detection = () => {
    const [tab, setTab] = useState('face');
    const [isScanning, setIsScanning] = useState(false);
    const [mood, setMood] = useState(null);
    const [confidence, setConfidence] = useState(null);
    const [source, setSource] = useState(null);
    const [error, setError] = useState('');
    const [showCrisis, setShowCrisis] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null); // null | 'saving' | 'saved' | {error: string}
    const [activeWidget, setActiveWidget] = useState(null);
    const [crisisRedAlert, setCrisisRedAlert] = useState(false);
    const [transcript, setTranscript] = useState('');

    // Show crisis resources if negative mood detected
    useEffect(() => {
        if (mood && NEGATIVE_MOODS.has(mood)) {
            setShowCrisis(true);
        }
    }, [mood]);

    const handleDetectionResult = (result, type, inputData = '') => {
        // Normalize emotion data coming from different endpoints
        // Endpoints return emotion inside data.data.emotion for all cases
        const emotion = (result?.data?.data?.emotion) ?? null;
        if (emotion || (result?.data?.emotion)) {
            if (result?.crisis) setCrisisRedAlert(true);

            const em = (emotion ?? result?.data?.emotion).toLowerCase();
            const validEmotions = ['happy', 'neutral', 'sad', 'angry', 'fear', 'disgust', 'surprise'];
            setMood(validEmotions.includes(em) ? em : 'neutral');

            // Confidence may be nested inside data or at top level depending on endpoint
            const confVal = (result?.data?.data?.confidence) ?? (result?.data?.confidence) ?? 0.5;
            setConfidence(confVal <= 1 ? Math.round(confVal * 100) : confVal);

            setSource(type);
            const transcriptVal = (result?.data?.transcript) ?? (result?.transcript) ?? inputData;
            if (type === 'voice' || type === 'text') setTranscript(transcriptVal);

            setSaveStatus('saved');
            window.dispatchEvent(new CustomEvent('scan-saved'));
        }
    };

    const handleFaceScan = async (blob) => {
        setIsScanning(true); setError(''); setMood(null); setShowCrisis(false); setSaveStatus('saving');
        try {
            const fd = new FormData();
            fd.append('image', blob, 'capture.jpg');
            const response = await emotionAPI.saveFace(fd);
            handleDetectionResult(response.data, 'face');
        } catch (err) {
            console.error("Face scan error:", err);
            setError(err.response?.data?.message || "Detection failed. Is the AI service running?");
            setSaveStatus({ error: 'Failed' });
        } finally {
            setIsScanning(false);
        }
    };

    const handleVoiceScan = async (blob) => {
        setIsScanning(true); setError(''); setMood(null); setShowCrisis(false); setSaveStatus('saving');
        try {
            const fd = new FormData();
            const filename = blob._filename || 'recording.webm';
            fd.append('file', blob, filename);
            const response = await emotionAPI.saveVoice(fd);
            handleDetectionResult(response.data, 'voice');
        } catch (err) {
            console.error("Voice scan error:", err);
            setError(err.response?.data?.message || "Voice detection failed.");
            setSaveStatus({ error: 'Failed' });
        } finally {
            setIsScanning(false);
        }
    };

    const handleTextScan = async (text) => {
        setIsScanning(true); setError(''); setMood(null); setShowCrisis(false); setSaveStatus('saving');
        try {
            const response = await emotionAPI.saveText({ text });
            handleDetectionResult(response.data, 'text', text);
        } catch (err) {
            console.error("Text scan error:", err);
            setError(err.response?.data?.message || "Journal analysis failed.");
            setSaveStatus({ error: 'Failed' });
        } finally {
            setIsScanning(false);
        }
    };

    const handleManualCheckin = async (entry) => {
        try {
            await emotionAPI.saveManual({ emotion: entry.moodLabel.toLowerCase(), note: entry.note });
        } catch (error) {
            console.error("Failed to save manual checkin:", error);
        }
    };

    const moodKey = mood?.toLowerCase();
    const moodColor = MOOD_COLORS[moodKey] || 'text-secondary';
    const moodBg = MOOD_BG[moodKey] || 'bg-white/10 border-white/20';
    const moodEmoji = MOOD_EMOJI[moodKey] || '🧠';
    const isNegative = moodKey && NEGATIVE_MOODS.has(moodKey);

    const sharedProps = {
        isScanning, error, mood, confidence, moodEmoji, moodBg, moodColor, source, transcript
    };

    return (
        <Layout>
            <ConsentGate />
            {/* Mode Tabs */}
            <div className="flex bg-[#0e081c]/80 backdrop-blur-md rounded-2xl p-1.5 mb-6 border border-white/10 shadow-[inner_0_0_20px_rgba(0,0,0,0.5)]">
                {[
                    { key: 'face', icon: ScanFace, label: 'Face' },
                    { key: 'voice', icon: Mic, label: 'Voice' },
                    { key: 'text', icon: Type, label: 'Journal' }
                ].map(({ key, icon: Icon, label }) => (
                    <button key={key} onClick={() => { setTab(key); setMood(null); setError(''); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-300
                            ${tab === key
                                ? 'bg-gradient-to-r from-primary/80 to-accent/80 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] border border-white/20'
                                : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
                        <Icon className={`w-4 h-4 ${tab === key ? 'drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : ''}`} />
                        <span className={tab === key ? 'tracking-wide' : ''}>{label}</span>
                    </button>
                ))}
            </div>

            {/* TAB CONTENT */}
            {tab === 'face' && <FaceScanner onScanComplete={handleFaceScan} {...sharedProps} />}
            {tab === 'voice' && <VoiceScanner onScanComplete={handleVoiceScan} {...sharedProps} />}
            {tab === 'text' && <JournalScanner onScanComplete={handleTextScan} {...sharedProps} />}

            {/* RECOMMENDATION CARD */}
            <AnimatePresence>
                {mood && !isScanning && RECOMMENDATIONS[mood] && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className={`mb-4 p-4 rounded-2xl border ${RECOMMENDATIONS[mood].bgColor} ${RECOMMENDATIONS[mood].borderColor} flex items-start gap-4 relative overflow-hidden group`}>
                        <div className="absolute top-0 -left-[100%] w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
                        <div className={`p-3 rounded-full bg-white/10 ${RECOMMENDATIONS[mood].color}`}>
                            {React.createElement(RECOMMENDATIONS[mood].icon, { size: 24 })}
                        </div>
                        <div className="flex-1">
                            <h3 className={`font-bold text-sm mb-1 ${RECOMMENDATIONS[mood].color}`}>{RECOMMENDATIONS[mood].title}</h3>
                            <p className="text-white/80 text-xs mb-2">{RECOMMENDATIONS[mood].text}</p>
                            <button
                                onClick={() => RECOMMENDATIONS[mood].type && setActiveWidget(RECOMMENDATIONS[mood].type)}
                                className="text-xs font-bold underline decoration-white/30 underline-offset-4 hover:text-white transition-colors"
                            >
                                {RECOMMENDATIONS[mood].action}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <ThinkingModal isOpen={!!activeWidget} onClose={() => setActiveWidget(null)} title={activeWidget === 'breathing' ? 'Breathe with me' : 'Reflect & Grow'}>
                {activeWidget === 'breathing' && <BreathingExercise />}
                {activeWidget === 'journal' && <MicroJournal />}
            </ThinkingModal>

            {/* Save Status Banner */}
            <AnimatePresence>
                {saveStatus && (
                    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className={`rounded-xl px-4 py-2.5 mb-3 flex items-center gap-2 text-sm font-medium border
                            ${saveStatus === 'saving' ? 'bg-primary/10 border-primary/20 text-primary' :
                                saveStatus === 'saved' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                                    'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                        {saveStatus === 'saving' && <div className="w-3.5 h-3.5 border-2 border-primary/40 border-t-primary rounded-full animate-spin shrink-0" />}
                        {saveStatus === 'saved' && <span>✓</span>}
                        {saveStatus?.error && <span>⚠</span>}
                        <span className="text-xs">
                            {saveStatus === 'saving' ? 'Processing analysis...' :
                                saveStatus === 'saved' ? 'Analysis complete ✓' :
                                    `Analysis failed: ${saveStatus.error}`}
                        </span>
                        {(saveStatus === 'saved' || saveStatus?.error) && (
                            <button onClick={() => setSaveStatus(null)} className="ml-auto text-white/30 hover:text-white/60 text-xs">✕</button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Negative mood alert */}
            <AnimatePresence>
                {isNegative && mood && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 mb-4 flex items-center gap-3">
                        <span className="text-2xl">💛</span>
                        <div className="flex-1">
                            <p className="text-yellow-300 font-semibold text-sm">It's okay to not feel okay</p>
                            <p className="text-white/40 text-xs mt-0.5">Talking to someone may help. See resources below.</p>
                        </div>
                        <a href="tel:9152987821" className="shrink-0 text-yellow-400 flex items-center gap-1 text-xs font-bold hover:opacity-80">
                            <Phone className="w-4 h-4" />
                        </a>
                    </motion.div>
                )}
            </AnimatePresence>

            <MoodCheckin onSubmit={handleManualCheckin} />
            {mood && <SpotifyMoodPlayer emotion={mood} />}
            <CrisisResources alwaysExpanded={showCrisis} />
            <CrisisOverlay isOpen={crisisRedAlert} onClose={() => setCrisisRedAlert(false)} />

            <div className="flex gap-3 mb-6">
                <Link to="/dashboard" className="flex-1 bg-surface/30 border border-white/5 p-4 rounded-xl flex items-center gap-3 hover:bg-white/5 active:scale-95 transition-all">
                    <div className="p-2 bg-white/5 rounded-lg"><History className="w-5 h-5 text-secondary" /></div>
                    <span className="text-sm font-medium text-white/90">History</span>
                </Link>
            </div>

            <p className="text-[10px] text-white/30 text-center pb-4 px-4 leading-relaxed font-mono border-t border-white/5 pt-6 mt-4">
                NeuroLens is not a medical device and does not provide diagnosis. If you are in crisis, contact emergency services immediately.
            </p>
        </Layout>
    );
};

export default Detection;
