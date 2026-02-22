import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace } from 'lucide-react';
import ScanningOverlay from './ScanningOverlay';

const FaceScanner = ({ onScanComplete, isScanning, error, mood, confidence, moodEmoji, moodBg, moodColor, source }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [cameraReady, setCameraReady] = useState(false);

    useEffect(() => {
        let stream;
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
            .then(s => {
                stream = s;
                if (videoRef.current) {
                    videoRef.current.srcObject = s;
                    setCameraReady(true);
                }
            })
            .catch(() => console.error('Camera access denied.'));

        return () => stream?.getTracks().forEach(t => t.stop());
    }, []);

    const captureFrame = useCallback(async () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return null;

        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        return new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.85));
    }, []);

    const handleScan = async () => {
        const blob = await captureFrame();
        if (blob) {
            onScanComplete(blob);
        }
    };

    return (
        <>
            <div className="relative w-full mb-6 rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(168,85,247,0.15)] transition-all duration-500 h-[320px] lg:h-[650px] group bg-black">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1] opacity-90 group-hover:opacity-100 transition-opacity" />
                <canvas ref={canvasRef} className="hidden" />

                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40 pointer-events-none" />
                <div className="absolute inset-0 pointer-events-none border-[1px] border-white/5 rounded-[2rem] m-2" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-primary/20 rounded-full opacity-30 pointer-events-none shadow-[inset_0_0_30px_rgba(168,85,247,0.3)]" />

                {isScanning && <ScanningOverlay />}

                <AnimatePresence>
                    {mood && !isScanning && source === 'face' && (
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                            className={`absolute bottom-4 left-4 right-4 ${moodBg} glass-panel p-4 rounded-2xl flex flex-col backdrop-blur-3xl border-primary/30 shadow-[0_10px_40px_rgba(0,0,0,0.5)]`}>
                            <div className="flex justify-between items-center mb-1">
                                <div>
                                    <p className="text-secondary text-[10px] uppercase tracking-wider mb-1">Observed Pattern</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">{moodEmoji}</span>
                                        <span className={`text-xl font-bold capitalize ${moodColor}`}>{mood}</span>
                                    </div>
                                </div>
                                <span className={`text-2xl font-bold ${moodColor}`}>{confidence}%</span>
                            </div>
                            <p className="text-[10px] text-white/50 italic mt-1 leading-tight">
                                *This analysis is based on recent data and may lean towards certain expressions. It is not a medical diagnosis.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {!mood && !isScanning && (
                    <div className="absolute bottom-3 left-3 right-3 bg-surface/80 backdrop-blur-xl p-3 rounded-2xl border border-white/10 text-center">
                        <p className="text-secondary text-xs">Press <span className="text-primary font-bold">Scan Now</span> to analyze patterns</p>
                    </div>
                )}
            </div>

            {error && <p className="text-red-400 text-sm text-center mb-3">{error}</p>}

            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                    boxShadow: ["0px 0px 0px rgba(168, 85, 247, 0)", "0px 0px 20px rgba(168, 85, 247, 0.5)", "0px 0px 0px rgba(168, 85, 247, 0)"],
                }}
                transition={{
                    boxShadow: {
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }
                }}
                onClick={handleScan}
                disabled={isScanning || !cameraReady}
                className="w-full mb-4 py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-3 glass-button bg-gradient-to-r from-primary/80 to-secondary/80 disabled:opacity-50 relative overflow-hidden"
            >
                <div className="absolute inset-0 rounded-2xl border border-white/20" />
                {isScanning ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</>
                    : <><ScanFace className="w-5 h-5" />Scan Now</>}
            </motion.button>
        </>
    );
};

export default FaceScanner;
