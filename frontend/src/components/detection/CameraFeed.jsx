import React, { useRef, useEffect, useState } from 'react';
import { emotionAPI } from '../../services/api';

const CameraFeed = ({ onEmotionDetected }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isScanning, setIsScanning] = useState(true);

    useEffect(() => {
        const startVideo = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "user" },
                    audio: false
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing webcam:", err);
            }
        };

        startVideo();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = videoRef.current.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            }
        };
    }, []);

    // Frame Capture Loop
    useEffect(() => {
        const interval = setInterval(async () => {
            if (videoRef.current && canvasRef.current && isScanning) {
                const video = videoRef.current;
                const canvas = canvasRef.current;
                const context = canvas.getContext('2d');

                // Match canvas size to video
                if (video.videoWidth && video.videoHeight) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;

                    // Draw current frame
                    context.drawImage(video, 0, 0, canvas.width, canvas.height);

                    // Convert to Blob
                    canvas.toBlob(async (blob) => {
                        if (blob) {
                            const formData = new FormData();
                            formData.append('image', blob, 'capture.jpg');

                            try {
                                // Send to Backend
                                const response = await emotionAPI.saveFace(formData);
                                const { emotion, confidence } = response.data.data;

                                // Pass data up to parent
                                if (onEmotionDetected) {
                                    onEmotionDetected(emotion, confidence);
                                }
                            } catch (error) {
                                // Silent fail for frame errors to avoid console spam
                                // console.error("Detection error:", error); 
                            }
                        }
                    }, 'image/jpeg');
                }
            }
        }, 3000); // Scan every 3 seconds

        return () => clearInterval(interval);
    }, [isScanning, onEmotionDetected]);

    return (
        <div className="relative w-full h-[400px] mb-6 rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-primary/10">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/20 pointer-events-none" />
        </div>
    );
};

export default CameraFeed;
