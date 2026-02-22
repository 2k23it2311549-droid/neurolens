import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Brain, AlertTriangle, Activity, RefreshCw, Shield, Clock, Flag, Phone, MessageSquare, Send, TrendingUp } from 'lucide-react';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';
import Layout from '../components/layout/Layout';
import { emotionAPI, userAPI, recommendationAPI } from '../services/api';

const RISK_COLORS = {
    Low: 'text-green-400 bg-green-500/10 border-green-500/20',
    Moderate: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    High: 'text-red-400 bg-red-500/10 border-red-500/20',
};

const TREND_COLORS = {
    Improving: 'text-green-400',
    Stable: 'text-blue-400',
    Mixed: 'text-yellow-400',
    Worsening: 'text-red-400',
};

const EMOTION_EMOJI = {
    happy: '😊', neutral: '😐', sad: '😢', angry: '😠', fear: '😨', surprise: '😲',
};

const RiskDistributionChart = ({ data }) => {
    const chartData = [
        { name: 'Low', value: data.filter(p => p.risk === 'Low').length, color: '#4ade80' },
        { name: 'Moderate', value: data.filter(p => p.risk === 'Moderate').length, color: '#facc15' },
        { name: 'High', value: data.filter(p => p.risk === 'High').length, color: '#f87171' },
    ].filter(d => d.value > 0);

    return (
        <div className="h-48 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1a142e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
        className="bg-surface/40 border border-white/5 rounded-2xl p-4">
        <Icon className={`w-5 h-5 mb-2 ${color}`} />
        <p className={`text-xl font-bold ${color}`}>{value}</p>
        <p className="text-secondary text-xs mt-0.5">{label}</p>
    </motion.div>
);

const PatientRow = ({ patient, index, onSendSuggestion }) => {
    const riskClass = RISK_COLORS[patient.risk] || RISK_COLORS['Low'];
    const trendColor = TREND_COLORS[patient.trend] || 'text-white';
    const [isExpanded, setIsExpanded] = useState(false);
    const [suggestion, setSuggestion] = useState('');
    const [sending, setSending] = useState(false);
    const [sentStatus, setSentStatus] = useState(null); // 'success' | 'error' | null

    const handleSend = async () => {
        if (!suggestion.trim()) return;
        setSending(true);
        setSentStatus(null);
        try {
            await onSendSuggestion(patient.id, suggestion);
            setSentStatus('success');
            setTimeout(() => {
                setIsExpanded(false);
                setSuggestion('');
                setSentStatus(null);
            }, 2000);
        } catch {
            setSentStatus('error');
        } finally {
            setSending(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}
            className={`flex flex-col gap-3 p-3.5 rounded-2xl border transition-colors
                ${patient.flagged ? 'bg-red-500/5 border-red-500/15 hover:bg-red-500/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>

            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-lg shrink-0">
                    {EMOTION_EMOJI[patient.lastEmotion] || '🧠'}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-white font-mono">{patient.id}</p>
                        {patient.flagged && <Flag className="w-3 h-3 text-red-400" />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                        <Clock className="w-3 h-3 text-secondary" />
                        <span className="text-xs text-secondary">{patient.lastSeen}</span>
                        <span className="text-white/20">·</span>
                        <span className={`text-xs font-medium ${trendColor}`}>{patient.trend}</span>
                    </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg border ${riskClass}`}>
                    {patient.risk}
                </span>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="ml-2 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-white/10"
                    title="Send Suggestion"
                >
                    <MessageSquare className="w-4 h-4 text-primary" />
                </button>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-2 border-t border-white/5 pt-3"
                    >
                        <div className="flex flex-col gap-4">
                            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-secondary uppercase tracking-wider mb-2 flex items-center gap-1">
                                    <TrendingUp className="w-3 h-3" /> Potential Distress Trend
                                </p>
                                <div className="h-24 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            { name: 'T-4', val: 40 },
                                            { name: 'T-3', val: 30 },
                                            { name: 'T-2', val: 45 },
                                            { name: 'T-1', val: 60 },
                                            { name: 'Now', val: 80 },
                                        ]}>
                                            <defs>
                                                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={patient.risk === 'High' ? '#f87171' : '#a855f7'} stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor={patient.risk === 'High' ? '#f87171' : '#a855f7'} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <Area type="monotone" dataKey="val" stroke={patient.risk === 'High' ? '#f87171' : '#a855f7'} fillOpacity={1} fill="url(#colorVal)" strokeWidth={2} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div>
                                <textarea
                                    value={suggestion}
                                    onChange={(e) => setSuggestion(e.target.value)}
                                    placeholder="Type a wellness suggestion or gentle habit nudge..."
                                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-primary/50 resize-none h-20"
                                />
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[10px] text-secondary">Messages appear on patient's dashboard.</span>
                                    <button
                                        onClick={handleSend}
                                        disabled={sending || !suggestion.trim()}
                                        className="px-4 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                                    >
                                        {sending ? 'Sending...' : <><Send className="w-3 h-3" /> Send</>}
                                    </button>
                                </div>
                            </div>
                        </div>
                        {sentStatus === 'success' && <p className="text-xs text-green-400 mt-2">Suggestion sent successfully!</p>}
                        {sentStatus === 'error' && <p className="text-xs text-red-400 mt-2">Failed to send. Try again.</p>}
                    </motion.div>
                )}
            </AnimatePresence>

        </motion.div>
    );
};

const NeurologistDashboard = () => {
    const [myRisk, setMyRisk] = useState(null);
    const [myLogs, setMyLogs] = useState(0);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshed, setRefreshed] = useState(false);

    const fetchData = async () => {
        try {
            const [riskRes, histRes, patientsRes] = await Promise.all([
                emotionAPI.getRisk().catch(() => ({ data: { riskLevel: 'Low' } })),
                emotionAPI.getHistory().catch(() => ({ data: { data: [] } })),
                userAPI.getPatients().catch(() => ({ data: { data: [] } }))
            ]);
            setMyRisk(riskRes.data?.riskLevel || 'Low');
            setMyLogs(histRes.data?.data?.length || 0);
            setPatients(patientsRes.data?.data || []);
        } catch {
            setMyRisk('Low');
            setMyLogs(0);
            setPatients([]);
        }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleRefresh = async () => { setRefreshed(true); await fetchData(); setTimeout(() => setRefreshed(false), 1000); };

    const handleSendSuggestion = async (patientId, message) => {
        await recommendationAPI.send({ patientId, message, type: 'habit' });
    };

    const highRisk = patients.filter(p => p.risk === 'High').length;
    const flagged = patients.filter(p => p.flagged);
    const sorted = [...patients].sort((a, b) => {
        const o = { High: 0, Moderate: 1, Low: 2 };
        return o[a.risk] - o[b.risk];
    });

    if (loading) return (
        <Layout>
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        </Layout>
    );

    return (
        <Layout>
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h2 className="text-secondary text-xs font-bold tracking-widest uppercase mb-1">Clinical View</h2>
                    <h1 className="text-2xl font-bold">Patient Monitor</h1>
                </div>
                <motion.button whileTap={{ scale: 0.9 }} onClick={handleRefresh}
                    className="w-10 h-10 bg-surface/40 border border-white/5 rounded-xl flex items-center justify-center hover:bg-white/10">
                    <RefreshCw className={`w-4 h-4 text-secondary ${refreshed ? 'animate-spin' : ''}`} />
                </motion.button>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-2 bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-3 mb-5">
                <Shield className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                <p className="text-yellow-300/60 text-[11px] leading-relaxed">
                    Emotional patterns shown here are AI-generated indicators only. This tool supplements — not replaces — clinical professional judgment. All patient IDs are anonymized.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
                <StatCard icon={Users} label="Monitored" value={patients.length} color="text-primary" delay={0} />
                <StatCard icon={AlertTriangle} label="Flagged / High Risk" value={flagged.length} color="text-red-400" delay={0.05} />
                <StatCard icon={Activity} label="Moderate Risk" value={patients.filter(p => p.risk === 'Moderate').length} color="text-yellow-400" delay={0.1} />
                <StatCard icon={Brain} label="Your Logs" value={myLogs} color="text-success" delay={0.15} />
            </div>

            {/* Risk Distribution Chart */}
            <div className="bg-surface/40 border border-white/5 rounded-2xl p-4 mb-5 flex flex-col items-center">
                <div className="flex items-center gap-4 w-full">
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-white mb-1">Risk Population</h4>
                        <p className="text-[10px] text-secondary uppercase tracking-widest">Active Monitored Base</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#4ade80]" /><span className="text-[10px] text-white/50">Low</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#facc15]" /><span className="text-[10px] text-white/50">Med</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#f87171]" /><span className="text-[10px] text-white/50">High</span></div>
                    </div>
                </div>
                <RiskDistributionChart data={patients} />
            </div>

            {/* Flagged Patients — needs immediate attention */}
            {flagged.length > 0 && (
                <div className="mb-5">
                    <h3 className="text-red-400 font-bold text-sm mb-2 flex items-center gap-2">
                        <Flag className="w-4 h-4" /> Flagged for Follow-up
                    </h3>
                    <div className="space-y-2">
                        {flagged.map((p, i) => <PatientRow key={p.id} patient={p} index={i} onSendSuggestion={handleSendSuggestion} />)}
                    </div>
                    {/* Emergency contact reminder */}
                    <div className="mt-3 bg-red-500/5 border border-red-500/15 rounded-2xl p-3 flex items-center gap-3">
                        <Phone className="w-4 h-4 text-red-400 shrink-0" />
                        <p className="text-red-300/70 text-[11px]">
                            For immediate crisis: contact emergency services (112) or refer patient to iCall: 9152987821
                        </p>
                    </div>
                </div>
            )}

            {/* All Patients */}
            <div>
                <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" /> All Patients
                </h3>
                <div className="space-y-2">
                    {sorted.map((p, i) => <PatientRow key={p.id} patient={p} index={i} onSendSuggestion={handleSendSuggestion} />)}
                </div>
            </div>

            {/* Risk logic note */}
            <div className="mt-5 bg-surface/40 border border-white/5 rounded-2xl p-4">
                <h4 className="font-bold text-sm text-white mb-2 flex items-center gap-2">
                    <Brain className="w-4 h-4 text-secondary" /> Distress Calculation
                </h4>
                {[['< 25% negative (last 10)', 'Low', 'text-green-400'], ['25–49% negative', 'Moderate', 'text-yellow-400'], ['≥ 50% negative', 'High', 'text-red-400']]
                    .map(([label, risk, color]) => (
                        <div key={risk} className="flex justify-between text-xs py-1 border-b border-white/5 last:border-0">
                            <span className="text-secondary">{label}</span>
                            <span className={`font-bold ${color}`}>{risk} Risk</span>
                        </div>
                    ))}
                <p className="text-white/20 text-[10px] mt-2">Negative emotions = sad, angry, fear, disgust. Based on most recent 10 scans.</p>
            </div>
        </Layout>
    );
};

export default NeurologistDashboard;
