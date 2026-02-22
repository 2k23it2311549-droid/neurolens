import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Flame, Brain, AlertTriangle, PenLine, Heart, HeartHandshake, Leaf, Wind } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { emotionAPI } from '../services/api';

const MOOD_VALS = { happy: 5, surprise: 4, neutral: 3, fear: 2, sad: 1, disgust: 1, angry: 1 };
const NEGATIVE = new Set(['sad', 'angry', 'fear', 'disgust']);
const MOOD_EMOJI = { happy: '😊', neutral: '😐', sad: '😢', angry: '😠', fear: '😨', disgust: '🤢', surprise: '😲' };
const MOOD_COLOR = {
    happy: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
    neutral: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    sad: 'text-blue-300 border-blue-800/30 bg-blue-800/10',
    angry: 'text-red-400 border-red-500/30 bg-red-500/10',
    fear: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    disgust: 'text-green-400 border-green-700/30 bg-green-700/10',
    surprise: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
};

const CHECKIN_EMOJI = { 5: '😄', 4: '😊', 3: '😐', 2: '😟', 1: '😢' };
const CHECKIN_LABEL = { 5: 'Great', 4: 'Good', 3: 'Okay', 2: 'Low', 1: 'Very Low' };
const CHECKIN_COLOR = { 5: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', 4: 'text-green-400 bg-green-500/10 border-green-500/20', 3: 'text-blue-400 bg-blue-500/10 border-blue-500/20', 2: 'text-orange-400 bg-orange-500/10 border-orange-500/20', 1: 'text-red-400 bg-red-500/10 border-red-500/20' };

// Dynamic nudges based on distress level
const getNudges = (distressPct) => {
    if (distressPct >= 60) return [
        { icon: Wind, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', title: '4-7-8 Breathing', body: 'Inhale for 4 counts, hold for 7, exhale for 8. Repeat 3 times. This technique may help calm your nervous system when feeling overwhelmed.' },
        { icon: Heart, color: 'text-red-400 bg-red-500/10 border-red-500/20', title: 'Reach Out Today', body: 'Based on recent patterns, consider reaching out to someone you trust — a friend, family member or counsellor. You don\'t have to navigate this alone.' },
        { icon: HeartHandshake, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', title: 'Professional Support', body: 'iCall offers free, confidential counselling. Consistent distress patterns may benefit from professional guidance. Call: 9152987821' },
    ];
    if (distressPct >= 30) return [
        { icon: Leaf, color: 'text-green-400 bg-green-500/10 border-green-500/20', title: 'Mindful Moment', body: 'Take 3 slow, deep breaths right now. Notice 5 things you can see around you. This may help ground you in the present moment.' },
        { icon: Wind, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', title: 'Move Your Body', body: 'A 10-minute walk, especially outdoors, is often associated with mood improvements. Even gentle movement can help.' },
        { icon: Heart, color: 'text-red-400 bg-red-500/10 border-red-500/20', title: 'Talk to Someone', body: 'Mixed emotional patterns may be a signal to check in with a friend or family member. Social connection matters.' },
    ];
    return [
        { icon: Leaf, color: 'text-green-400 bg-green-500/10 border-green-500/20', title: 'Maintain Your Routine', body: 'Your patterns look stable. Keep consistent sleep, hydration, and movement habits to support your emotional baseline.' },
        { icon: Wind, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', title: 'Mindful Breathing', body: 'A brief daily breathing exercise can strengthen emotional regulation over time, even when you\'re feeling fine.' },
        { icon: Brain, color: 'text-primary bg-primary/10 border-primary/20', title: 'Keep Tracking', body: 'Consistent emotion tracking over weeks builds more accurate patterns. Regular check-ins improve the quality of your insights.' },
    ];
};

const DayBar = ({ day, value, total, isNegative }) => {
    const pct = total > 0 ? Math.round((value / total) * 100) : 0;
    return (
        <div className="flex flex-col items-center gap-1 flex-1">
            <div className="w-full bg-white/5 rounded-full h-20 relative flex items-end overflow-hidden">
                <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{ delay: 0.2, duration: 0.8, ease: 'circOut' }}
                    className={`w-full rounded-full ${isNegative ? 'bg-gradient-to-t from-red-500 to-orange-400' : 'bg-gradient-to-t from-primary to-secondary'}`}
                />
            </div>
            <span className="text-[10px] text-secondary">{day}</span>
        </div>
    );
};

const NudgeCard = ({ nudge, delay }) => {
    const { icon: Icon, color, title, body } = nudge;
    const [txt, bg, border] = color.split(' ');
    return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
            className={`border rounded-2xl p-4 ${bg} ${border}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-white/10`}>
                <Icon className={`w-4 h-4 ${txt}`} />
            </div>
            <h3 className="font-bold text-white text-sm mb-1">{title}</h3>
            <p className="text-secondary text-xs leading-relaxed">{body}</p>
            <p className="text-[10px] text-white/25 mt-2 italic">*Wellness suggestions — not medical advice.</p>
        </motion.div>
    );
};

const TABS = [{ key: 'scan', label: 'AI Scans' }, { key: 'checkin', label: 'Check-ins' }, { key: 'nudges', label: 'Nudges' }];

const Insights = () => {
    const [tab, setTab] = useState('scan');
    const [logs, setLogs] = useState([]);
    const [checkins, setCheckins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [streak, setStreak] = useState(0);
    const [weekData, setWeekData] = useState([]);
    const [topMood, setTopMood] = useState('neutral');
    const [distressPct, setDistressPct] = useState(0);

    useEffect(() => {
        // Load check-ins from localStorage
        const stored = JSON.parse(localStorage.getItem('moodCheckins') || '[]');
        setCheckins(stored);

        const fetchData = async () => {
            try {
                const res = await emotionAPI.getHistory();
                const data = res.data?.data || [];
                setLogs(data);
                processData(data);
            } catch {
                const demo = Array.from({ length: 7 }, (_, i) => ({
                    emotion: ['happy', 'neutral', 'sad', 'fear', 'neutral', 'angry', 'neutral'][i],
                    confidence: 0.7 + Math.random() * 0.2,
                    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
                }));
                setLogs(demo); processData(demo);
            } finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const processData = (data) => {
        setStreak(Math.min(data.length, 7));
        const counts = {};
        data.forEach(d => { counts[d.emotion] = (counts[d.emotion] || 0) + 1; });
        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';
        setTopMood(top);

        const last10 = data.slice(0, 10);
        const neg = last10.filter(l => NEGATIVE.has(l.emotion?.toLowerCase())).length;
        const dp = last10.length > 0 ? Math.round((neg / last10.length) * 100) : 0;
        setDistressPct(dp);

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayData = Array(7).fill(0).map(() => ({ val: 0, isNeg: false, count: 0 }));
        data.slice(0, 30).forEach(d => {
            const dow = new Date(d.createdAt).getDay();
            dayData[dow].val += MOOD_VALS[d.emotion] || 3;
            dayData[dow].count++;
            if (NEGATIVE.has(d.emotion)) dayData[dow].isNeg = true;
        });
        const maxVal = Math.max(...dayData.map(d => d.val), 1);
        setWeekData(days.map((label, i) => ({ label, value: dayData[i].val, total: maxVal, isNegative: dayData[i].isNeg })));
    };

    const distressColor = distressPct >= 60 ? 'text-red-400' : distressPct >= 30 ? 'text-yellow-400' : 'text-green-400';
    const nudges = getNudges(distressPct);

    if (loading) return (
        <Layout><div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div></Layout>
    );

    return (
        <Layout>
            {/* Header */}
            <div className="mb-5">
                <h2 className="text-secondary text-xs font-bold tracking-widest uppercase mb-1">Your Patterns</h2>
                <h1 className="text-3xl font-bold">Insights</h1>
                <p className="text-sm text-white/40 mt-1">Based on your emotional records</p>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                    { label: 'Streak', value: `${streak}d`, icon: Flame, color: 'text-orange-400' },
                    { label: 'Distress', value: `${distressPct}%`, icon: AlertTriangle, color: distressColor },
                    { label: 'Top Mood', value: `${MOOD_EMOJI[topMood] || '🧠'} ${topMood}`, icon: Brain, color: 'text-primary' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <motion.div key={label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface/40 border border-white/5 rounded-2xl p-3 text-center">
                        <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
                        <p className={`font-bold text-xs capitalize truncate ${color}`}>{value}</p>
                        <p className="text-secondary text-[10px]">{label}</p>
                    </motion.div>
                ))}
            </div>

            {/* 7-Day Bar */}
            <div className="bg-surface/40 border border-white/5 rounded-2xl p-4 mb-5">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-primary" /> 7-Day Mood Trend
                    </h3>
                    <div className="flex items-center gap-3 text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary inline-block" /> Positive</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" /> Distress</span>
                    </div>
                </div>
                <div className="flex gap-2 items-end h-24">
                    {weekData.map(d => (
                        <DayBar key={d.label} day={d.label} value={d.value} total={d.total} isNegative={d.isNegative} />
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex bg-surface/40 rounded-2xl p-1 mb-4 border border-white/5">
                {TABS.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all
                            ${tab === t.key ? 'bg-primary text-white' : 'text-secondary hover:text-white'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                {/* AI Scans */}
                {tab === 'scan' && (
                    <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {logs.length === 0 ? (
                            <div className="text-center py-10 text-secondary text-sm">No AI scans yet. Use Detection to start.</div>
                        ) : (
                            <div className="space-y-2">
                                {logs.slice(0, 15).map((log, i) => {
                                    const key = log.emotion?.toLowerCase();
                                    const cls = MOOD_COLOR[key] || 'text-white border-white/10 bg-white/5';
                                    return (
                                        <div key={i} className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${cls}`}>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{MOOD_EMOJI[key] || '🧠'}</span>
                                                <span className="capitalize font-semibold text-sm">{log.emotion}</span>
                                                {NEGATIVE.has(key) && <span className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded-md">distress</span>}
                                            </div>
                                            <span className="text-xs opacity-60">
                                                {Math.round((log.confidence || 0.75) * 100)}% · {new Date(log.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* Check-ins */}
                {tab === 'checkin' && (
                    <motion.div key="checkin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {checkins.length === 0 ? (
                            <div className="text-center py-10">
                                <PenLine className="w-8 h-8 text-secondary mx-auto mb-3" />
                                <p className="text-secondary text-sm">No check-ins yet.</p>
                                <p className="text-white/30 text-xs mt-1">Tap the + button to add your first.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {checkins.slice(0, 20).map((c, i) => {
                                    const cls = CHECKIN_COLOR[c.moodValue] || 'text-white bg-white/5 border-white/10';
                                    const ts = new Date(c.timestamp);
                                    const rel = ts.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' · ' + ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                    return (
                                        <div key={i} className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${cls}`}>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{CHECKIN_EMOJI[c.moodValue]}</span>
                                                <div>
                                                    <p className="font-semibold text-sm">{CHECKIN_LABEL[c.moodValue]}</p>
                                                    {c.note && <p className="text-xs opacity-60 truncate max-w-[140px]">{c.note}</p>}
                                                </div>
                                            </div>
                                            <span className="text-[11px] opacity-50 text-right">{rel}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* Nudges */}
                {tab === 'nudges' && (
                    <motion.div key="nudges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <p className="text-white/30 text-[11px] mb-4 px-1">
                            {distressPct >= 60 ? '⚠️ Based on high distress patterns — reach out if you need support.'
                                : distressPct >= 30 ? '🟡 Moderate distress detected — these suggestions may help stabilize your patterns.'
                                    : '✅ Your patterns look stable. These nudges help maintain your wellness.'}
                        </p>
                        <div className="space-y-3">
                            {nudges.map((n, i) => <NudgeCard key={n.title} nudge={n} delay={i * 0.1} />)}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default Insights;
