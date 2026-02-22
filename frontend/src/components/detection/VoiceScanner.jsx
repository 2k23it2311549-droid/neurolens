import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, StopCircle } from 'lucide-react';
import BrainLoader from '../ui/BrainLoader';

function useVoiceRecorder() {
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const mimeTypeRef = useRef('audio/webm');

    const start = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const preferredMime = [
            'audio/ogg;codecs=opus',
            'audio/ogg',
            'audio/webm;codecs=opus',
            'audio/webm',
        ].find(m => MediaRecorder.isTypeSupported(m)) || '';

        mimeTypeRef.current = preferredMime || 'audio/webm';
        const recorder = new MediaRecorder(stream, preferredMime ? { mimeType: preferredMime } : {});
        chunksRef.current = [];
        recorder.ondataavailable = e => chunksRef.current.push(e.data);
        recorder.start();
        mediaRecorderRef.current = recorder;
    };

    const stop = () => new Promise(resolve => {
        const r = mediaRecorderRef.current;
        if (!r) { resolve(null); return; }
        r.onstop = () => {
            const mimeType = mimeTypeRef.current;
            const ext = mimeType.includes('ogg') ? 'ogg' : 'webm';
            const blob = new Blob(chunksRef.current, { type: mimeType });
            blob._filename = `recording.${ext}`;
            r.stream.getTracks().forEach(t => t.stop());
            resolve(blob);
        };
        r.stop();
    });
    return { start, stop };
}

const VoiceScanner = ({ onScanComplete, isScanning, error, mood, confidence, moodEmoji, moodBg, moodColor, source, transcript }) => {
    const { start: startRecording, stop: stopRecording } = useVoiceRecorder();
    const [isRecording, setIsRecording] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    const timerRef = useRef(null);

    const handleVoiceStart = async () => {
        try {
            await startRecording();
            setIsRecording(true);
            setRecordSeconds(0);
            timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
        } catch (err) {
            console.error('Microphone access denied.', err);
        }
    };

    const handleVoiceStop = async () => {
        clearInterval(timerRef.current);
        setIsRecording(false);
        const blob = await stopRecording();
        if (blob) {
            onScanComplete(blob);
        }
    };

    return (
        <>
            <div className="relative w-full mb-6 rounded-[2rem] border border-white/10 overflow-hidden flex flex-col items-center justify-center glass-panel shadow-[0_0_30px_rgba(6,182,212,0.15)]" style={{ height: '300px' }}>
                <div className={`absolute inset-0 bg-gradient-to-tr from-accent/5 to-primary/5 transition-opacity duration-1000 ${isRecording ? 'opacity-100' : 'opacity-30'}`} />

                <div className="relative">
                    {isRecording && (
                        <>
                            <div className="absolute inset-0 border-2 border-accent rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-30" />
                            <div className="absolute inset-[-10px] border border-primary rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] opacity-20" />
                        </>
                    )}

                    <div className={`w-32 h-32 rounded-full flex items-center justify-center border-[3px] transition-all duration-300 relative z-10 backdrop-blur-xl ${isRecording ? 'border-accent bg-accent/20 shadow-[0_0_30px_rgba(6,182,212,0.5)]' : 'border-white/10 bg-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)]'}`}>
                        {isRecording ? <MicOff className="w-12 h-12 text-accent drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" /> : <Mic className="w-12 h-12 text-white/50" />}
                    </div>
                </div>

                {isRecording && <p className="text-accent font-extrabold mt-6 tabular-nums text-2xl tracking-widest text-glow-accent">{recordSeconds}s</p>}
                {!isRecording && !isScanning && !mood && <p className="text-white/40 text-sm mt-6 font-medium tracking-wide">Tap to begin vocal scan</p>}
                {isScanning && <p className="text-accent text-sm mt-6 animate-pulse font-bold tracking-widest">ANALYZING PATTERNS...</p>}

                <AnimatePresence>
                    {mood && !isScanning && source === 'voice' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className={`absolute bottom-3 left-3 right-3 ${moodBg} glass-panel p-3 rounded-2xl border flex flex-col`}>
                            <div className="flex justify-between items-center mb-1">
                                <div>
                                    <p className="text-secondary text-[10px] uppercase tracking-wider mb-1">Detected Vocal Tone</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{moodEmoji}</span>
                                        <span className={`text-lg font-bold capitalize ${moodColor}`}>{mood}</span>
                                    </div>
                                </div>
                                <span className={`text-xl font-bold ${moodColor}`}>{confidence}%</span>
                            </div>
                            {transcript && (
                                <div className="mt-2 mb-1 p-2 bg-black/20 rounded-xl border border-white/5">
                                    <p className="text-white/80 text-xs text-left italic">"{transcript}"</p>
                                </div>
                            )}
                            <p className="text-[10px] text-white/50 italic mt-1 leading-tight text-left">
                                *This analysis measures vocal tone and energy. It is not a medical diagnosis.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {error && <p className="text-red-400 text-sm text-center mb-3">{error}</p>}

            <motion.button whileTap={{ scale: 0.95 }} onClick={isRecording ? handleVoiceStop : handleVoiceStart} disabled={isScanning}
                className={`w-full mb-6 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all ${isRecording ? 'bg-red-500/80 hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)] border border-red-400/50' : 'glass-button'}`}>
                {isScanning ? <BrainLoader size="small" text="Synthesizing..." />
                    : isRecording ? <><StopCircle className="w-5 h-5 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" />Stop & Analyze</>
                        : <><Mic className="w-5 h-5 drop-shadow-[0_0_5px_rgba(168,85,247,0.8)] text-primary" />Start Vocal Scan</>}
            </motion.button>
        </>
    );
};

export default VoiceScanner;
