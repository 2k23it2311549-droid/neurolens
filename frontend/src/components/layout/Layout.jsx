import React from 'react';
import { motion } from 'framer-motion';
import Header from './Header';
import BottomNav from './BottomNav';
import SideNav from './SideNav';
import CursorSpotlight from '../ui/CursorSpotlight';
import ParticleBackground from './ParticleBackground';
import ChatBot from '../widgets/ChatBot';
import CrisisBanner from './CrisisBanner';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-background text-white font-sans overflow-hidden relative selection:bg-primary/30">
            {/* Always Visible Crisis Support */}
            <CrisisBanner />

            {/* Dynamic Neural Background */}
            <ParticleBackground />
            <CursorSpotlight />

            {/* Static Glows */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full mix-blend-screen animate-pulse duration-[10s]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full mix-blend-screen" />
            </div>

            {/* Desktop SideNav */}
            <SideNav />

            {/* Mobile Header (Hidden on Laptop if needed, but let's keep it for now or hide) */}
            <div className="lg:hidden">
                <Header />
            </div>

            <main className="pt-20 pb-28 px-6 min-h-screen relative z-10 w-full max-w-md mx-auto lg:ml-64 lg:max-w-7xl lg:pt-10 lg:px-12 transition-all duration-300">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    {children}
                </motion.div>
            </main>

            <div className="lg:hidden">
                <BottomNav />
            </div>

            {/* NeuroBot Wellness Chatbot */}
            <ChatBot />
        </div >
    );
};

export default Layout;
