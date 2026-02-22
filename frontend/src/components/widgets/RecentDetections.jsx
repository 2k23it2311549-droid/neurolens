import React, { useEffect, useState, useCallback } from 'react';
import { History, Smile, Frown, Meh, Zap, AlertTriangle, ScanFace, Mic } from 'lucide-react';
import { motion } from 'framer-motion';
import { emotionAPI } from '../../services/api';

const MOOD_ICON = { happy: Smile, sad: Frown, neutral: Meh, angry: AlertTriangle, fear: AlertTriangle, surprise: Zap, disgust: Frown };
const MOOD_COLOR = {
    happy: 'bg-yellow-500 text-yellow-400',
    neutral: 'bg-blue-500 text-blue-400',
    sad: 'bg-blue-800 text-blue-300',
    angry: 'bg-red-500 text-red-400',
    fear: 'bg-orange-500 text-orange-400',
    disgust: 'bg-green-700 text-green-400',
    surprise: 'bg-purple-500 text-purple-400',
};

const DetectionItem = ({ emotion, confidence, time, source, index }) => {
    const moodKey = emotion?.toLowerCase() || 'neutral';
    const colorPair = MOOD_COLOR[moodKey] || 'bg-secondary text-secondary';
    const [barColor, textColor] = colorPair.split(' ');
    const Icon = MOOD_ICON[moodKey] || Meh;
    const pct = Math.min(100, Math.round(confidence));

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/8 transition-colors group"
        >
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`w-1.5 h-10 rounded-full shrink-0 ${barColor}`} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-bold capitalize ${textColor}`}>{moodKey}</h4>
                        {source === 'voice' && <Mic className="w-3 h-3 text-secondary/50" />}
                        {source === 'face' && <ScanFace className="w-3 h-3 text-secondary/50" />}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[10px] text-secondary shrink-0">{time}</p>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 ml-2 shrink-0">
                <span className={`text-xs font-bold ${textColor}`}>{pct}%</span>
                <Icon className={`w-4 h-4 ${textColor}`} />
            </div>
        </motion.div>
    );
};

const RecentDetections = () => {
    const [allItems, setAllItems] = useState([]);
    const [visibleCount, setVisibleCount] = useState(8);
    const [loading, setLoading] = useState(true);

    const fetchHistory = useCallback(async () => {
        try {
            const res = await emotionAPI.getHistory();
            const data = res.data?.data || [];
            setAllItems(data);
        } catch {
            setAllItems([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHistory();
        window.addEventListener('scan-saved', fetchHistory);
        return () => window.removeEventListener('scan-saved', fetchHistory);
    }, [fetchHistory]);

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + 8);
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return 'Just now';
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleDateString();
    };

    const visibleItems = allItems.slice(0, visibleCount);

    return (
        <div className="mt-8">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-secondary" />
                Recent Detections
                {allItems.length > 0 && <span className="text-xs text-secondary font-normal ml-auto">{visibleItems.length} of {allItems.length}</span>}
            </h3>

            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            ) : allItems.length === 0 ? (
                <div className="text-center py-8 bg-white/5 rounded-2xl border border-white/5">
                    <Meh className="w-10 h-10 text-secondary/30 mx-auto mb-2" />
                    <p className="text-secondary text-sm">No scans yet</p>
                    <p className="text-secondary/50 text-xs mt-1">Run a scan on the Detection page</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {visibleItems.map((item, i) => {
                        const rawConf = item.confidence || 0;
                        const confPct = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);

                        return (
                            <DetectionItem
                                key={item._id || i}
                                emotion={item.emotion}
                                confidence={confPct}
                                time={formatTime(item.createdAt)}
                                source={item.source}
                                index={i}
                            />
                        );
                    })}

                    {visibleCount < allItems.length && (
                        <button
                            onClick={handleLoadMore}
                            className="w-full py-3 mt-4 text-xs font-semibold text-secondary hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/5"
                        >
                            Load More History
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default RecentDetections;
