import React, { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, Brain, Smile, TrendingDown, RefreshCw, Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import Layout from '../components/layout/Layout';
import StatsCard from '../components/widgets/StatsCard';
import TrendChart from '../components/widgets/TrendChart';
import NeuroInsights from '../components/widgets/NeuroInsights';
import RecentDetections from '../components/widgets/RecentDetections';
import RiskBanner from '../components/widgets/RiskBanner';
import CrisisResources from '../components/widgets/CrisisResources';
import SpotifyMoodPlayer from '../components/widgets/SpotifyMoodPlayer';
import AIWellnessReport from '../components/widgets/AIWellnessReport';

import { emotionAPI, recommendationAPI, authAPI } from '../services/api';
import { DAILY_TIPS } from '../data/recommendations';

const NEGATIVE = new Set(['sad', 'angry', 'fear', 'disgust']);

// Helper component for displaying recommendations
const SuggestionCard = ({ rec }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden group mb-4"
    >
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-secondary to-primary" />
        <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Brain className="w-4 h-4 text-primary" />
                </div>
                <div>
                    <span className="text-sm font-bold text-white block">
                        Support Note
                    </span>
                    <span className="text-[10px] text-white/50">{new Date(rec.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
            <span className="text-[10px] uppercase font-bold text-secondary bg-secondary/10 px-2 py-1 rounded-md">
                {rec.type === 'habit' ? 'Habit Nudge' : 'Clinical Note'}
            </span>
        </div>
        <p className="text-white/90 text-sm leading-relaxed mt-3 pl-1">
            "{rec.message}"
        </p>
    </motion.div>
);

const Dashboard = () => {
    const [metrics, setMetrics] = useState({
        distressScore: 0,
        peakEmotion: '-',
        riskLevel: '-',
        totalLogs: 0,
        streakCount: 0,
    });
    const [isHighRisk, setIsHighRisk] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [error, setError] = useState('');

    const fetchData = useCallback(async (isManual = false) => {
        isManual ? setRefreshing(true) : setLoading(true);
        setError('');
        try {
            const [historyRes, riskRes, recsRes, meRes] = await Promise.all([
                emotionAPI.getHistory(),
                emotionAPI.getRisk(),
                recommendationAPI.getMyRecommendations().catch(() => ({ data: { data: [] } })),
                authAPI.getMe().catch(() => ({ data: { streakCount: 0 } }))
            ]);

            const logs = historyRes.data?.data || [];
            const riskLevel = riskRes.data?.riskLevel || 'Low';
            const recs = recsRes.data?.data || [];
            const streakCount = meRes.data?.streakCount || 0;

            const last10 = logs.slice(0, 10);
            const negCount = last10.filter(l => NEGATIVE.has(l.emotion?.toLowerCase())).length;
            const distressScore = last10.length > 0 ? Math.round((negCount / last10.length) * 100) : 0;

            const counts = {};
            logs.forEach(l => { counts[l.emotion] = (counts[l.emotion] || 0) + 1; });
            const peak = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

            setMetrics({
                distressScore,
                peakEmotion: peak,
                riskLevel,
                totalLogs: logs.length,
                recommendations: recs,
                rawLogs: logs, // Pass the actual raw clinical data!
                streakCount
            });
            setIsHighRisk(riskLevel === 'High' || riskLevel === 'Moderate');
            setLastUpdated(new Date());
        } catch (err) {
            setError('Could not load data. Check your connection.');
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Initial load
    useEffect(() => { fetchData(); }, [fetchData]);

    // Listen for scan-saved events from Detection page
    useEffect(() => {
        const handler = () => fetchData(true);
        window.addEventListener('scan-saved', handler);
        return () => window.removeEventListener('scan-saved', handler);
    }, [fetchData]);

    // Auto-refresh every 60 seconds
    useEffect(() => {
        const interval = setInterval(() => fetchData(true), 60000);
        return () => clearInterval(interval);
    }, [fetchData]);

    const distressColor = metrics.distressScore >= 60 ? 'text-red-400' : metrics.distressScore >= 30 ? 'text-yellow-400' : 'text-success';

    return (
        <Layout>
            <RiskBanner />

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8 w-full">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-primary/80 to-accent text-glow-primary mb-2">
                        Welcome Back
                    </h1>
                    <p className="text-white/60 text-sm">Review your multisensory wellness patterns.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {metrics.streakCount > 0 && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="glass-card px-4 py-2 flex items-center gap-2 flex-1 md:flex-none justify-center"
                        >
                            <Flame className="w-5 h-5 text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.8)]" />
                            <div>
                                <span className="text-white font-bold block leading-none">{metrics.streakCount} Day Streak!</span>
                                <span className="text-[10px] text-orange-200/80 uppercase tracking-widest font-semibold">Keep it up</span>
                            </div>
                        </motion.div>
                    )}

                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                        className="glass-button p-3 rounded-2xl bg-white/5 border border-primary/20 hover:bg-white/10 transition-colors h-[42px] w-[42px] flex items-center justify-center"
                    >
                        <RefreshCw className={`w-4 h-4 text-accent drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] ${refreshing ? 'animate-spin' : ''}`} />
                    </motion.button>
                </div>
            </div>

            {/* Error banner */}
            {
                error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mb-4 text-center">
                        {error}
                    </div>
                )
            }

            {/* No data yet */}
            {
                !loading && metrics.totalLogs === 0 && !error && (
                    <div className="glass-panel rounded-3xl p-8 mb-6 text-center shadow-[0_0_30px_rgba(168,85,247,0.15)]">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4 border border-white/10">
                            <Brain className="w-8 h-8 text-primary drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                        </div>
                        <p className="text-white font-bold text-lg text-glow-primary">No scans yet</p>
                        <p className="text-white/60 text-sm mt-2">Go to the Detection portal and run your first multisensory scan.</p>
                    </div>
                )
            }

            {/* AI MULTIMODAL SYNTHESIS REPORT */}
            <AIWellnessReport recentLogs={metrics.totalLogs > 0 ? metrics.rawLogs : []} />

            {/* DAILY TIP WIDGET */}
            <div className="glass-card from-accent/5 to-primary/5 p-5 mb-6 flex items-center gap-4 border-l-4 border-l-accent relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-[40px] -mr-16 -mt-16 group-hover:bg-accent/20 transition-all duration-700" />
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                    <Smile className="w-6 h-6 text-accent drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]" />
                </div>
                <div className="relative z-10">
                    <h3 className="text-xs font-extrabold text-accent uppercase tracking-[0.2em] mb-1">Daily Mindful Tip</h3>
                    <p className="text-[15px] text-white/90 font-medium">"{DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)]}"</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
                <StatsCard
                    label="Peak Emotion"
                    value={loading ? '...' : metrics.peakEmotion}
                    subtext="Most frequent"
                    icon={Smile}
                    color="text-secondary"
                    className="glass-card"
                />
                <StatsCard
                    label="Risk Level"
                    value={loading ? '...' : metrics.riskLevel}
                    subtext="Last 10 records"
                    icon={AlertTriangle}
                    color={metrics.riskLevel === 'High' ? 'text-red-400' : metrics.riskLevel === 'Moderate' ? 'text-yellow-400' : 'text-success'}
                    className="glass-card"
                />
                <StatsCard
                    label="Distress Signal"
                    value={loading ? '...' : `${metrics.distressScore}%`}
                    subtext="Negative logs / total"
                    icon={TrendingDown}
                    color={distressColor}
                    className="glass-card"
                />
                <StatsCard
                    label="Total Logs"
                    value={loading ? '...' : metrics.totalLogs}
                    subtext="All scans recorded"
                    icon={Brain}
                    color="text-primary drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]"
                    className="glass-card border-primary/20"
                />
            </div>

            {/* Last updated */}
            {
                lastUpdated && (
                    <p className="text-white/20 text-[10px] text-right -mt-3 mb-4">
                        Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                )
            }

            {/* Trend Chart */}
            <div className="mb-5">
                <TrendChart refreshTrigger={lastUpdated} />
            </div>

            {/* Doctor's Recommendations */}
            {
                metrics.recommendations && metrics.recommendations.length > 0 && (
                    <div className="mb-5">
                        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                            <Smile className="w-5 h-5 text-secondary" /> Clinical Support
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {metrics.recommendations.slice(0, 4).map((rec) => (
                                <SuggestionCard key={rec._id} rec={rec} />
                            ))}
                        </div>
                    </div>
                )
            }

            {/* Spotify Music Recommendation based on peak mood */}
            {
                metrics.peakEmotion && metrics.peakEmotion !== '-' && (
                    <SpotifyMoodPlayer emotion={metrics.peakEmotion} />
                )
            }

            {/* Crisis Resources (shown when Moderate or High risk) */}
            {isHighRisk && <CrisisResources />}

            {/* Insights & History */}
            <NeuroInsights />
            <RecentDetections />

            <p className="text-[10px] text-white/30 text-center pb-4 px-4 leading-relaxed font-mono border-t border-white/5 pt-6 mt-8">
                NeuroLens is not a medical device and does not provide diagnosis. If you are in crisis, contact emergency services immediately.
            </p>
        </Layout >
    );
};

export default Dashboard;
