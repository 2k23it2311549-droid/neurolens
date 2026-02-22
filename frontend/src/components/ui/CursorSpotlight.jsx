import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

const CursorSpotlight = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // Smooth spring animation for the cursor follower
    const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
    const x = useSpring(0, springConfig);
    const y = useSpring(0, springConfig);

    useEffect(() => {
        const handleMouseMove = (e) => {
            x.set(e.clientX - 250); // Center the 500px glow
            y.set(e.clientY - 250);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [x, y]);

    return (
        <motion.div
            className="fixed top-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none z-0 hidden lg:block mix-blend-screen"
            style={{
                x,
                y,
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(99, 102, 241, 0.05) 40%, rgba(0, 0, 0, 0) 70%)',
            }}
        />
    );
};

export default CursorSpotlight;
