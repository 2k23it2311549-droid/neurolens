import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { emotionAPI } from '../../services/api';

const MOOD_VALS = { happy: 90, surprise: 70, neutral: 50, fear: 30, disgust: 20, sad: 15, angry: 10 };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const val = payload[0]?.value || 0;
    const mood = val >= 70 ? '😊 Positive' : val >= 40 ? '😐 Neutral' : '😢 Distress';
    const color = val >= 70 ? '#34d399' : val >= 40 ? '#a78bfa' : '#f87171';
    return (
        <div className="bg-[#1a1625] border border-white/10 rounded-xl px-3 py-2 shadow-xl text-xs">
            <p className="text-secondary mb-1">{label}</p>
            <p style={{ color }} className="font-bold">{mood}</p>
            <p className="text-white/40 mt-0.5">Score: {val}</p>
        </div>
    );
};

const TrendChart = () => {
    const [data, setData] = useState([]);
    const [trend, setTrend] = useState('stable');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        emotionAPI.getHistory()
            .then(res => {
                const logs = res.data?.data || [];
                // Map each log to a day score
                const dayScores = {};
                const dayCounts = {};
                logs.slice(0, 30).forEach(l => {
                    const day = DAYS[new Date(l.createdAt).getDay()];
                    const val = MOOD_VALS[l.emotion?.toLowerCase()] || 50;
                    dayScores[day] = (dayScores[day] || 0) + val;
                    dayCounts[day] = (dayCounts[day] || 0) + 1;
                });
                // Build ordered 7-day chart (last 7 days in order)
                const today = new Date().getDay();
                const ordered = Array.from({ length: 7 }, (_, i) => {
                    const dayIdx = (today - 6 + i + 7) % 7;
                    const label = DAYS[dayIdx];
                    const avg = dayCounts[label] ? Math.round(dayScores[label] / dayCounts[label]) : null;
                    return { name: label, score: avg };
                });
                // Fill gaps with neutral (50)
                const filled = ordered.map(d => ({ ...d, score: d.score ?? 50 }));
                setData(filled);

                // Trend: compare first half vs second half
                const first = filled.slice(0, 3).reduce((s, d) => s + d.score, 0) / 3;
                const second = filled.slice(4).reduce((s, d) => s + d.score, 0) / 3;
                setTrend(second > first + 5 ? 'improving' : second < first - 5 ? 'declining' : 'stable');
            })
            .catch(() => {
                // Fallback demo data
                setData(DAYS.map(name => ({ name, score: Math.floor(Math.random() * 80) + 10 })));
                setTrend('stable');
            })
            .finally(() => setLoading(false));
    }, []);

    const TrendIcon = trend === 'improving' ? TrendingUp : trend === 'declining' ? TrendingDown : Minus;
    const trendColor = trend === 'improving' ? 'text-green-400' : trend === 'declining' ? 'text-red-400' : 'text-blue-400';
    const trendLabel = trend === 'improving' ? 'Improving' : trend === 'declining' ? 'Declining' : 'Stable';

    return (
        <div className="bg-surface/30 border border-white/5 rounded-2xl p-4 w-full relative">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-white font-bold text-sm">Wellness Trend</h3>
                    <p className="text-secondary text-[11px] mt-0.5">7-day emotional score</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${trendColor} mt-0.5`}>
                    <TrendIcon className="w-4 h-4" />
                    {trendLabel}
                </div>
            </div>

            {loading ? (
                <div className="h-36 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={140}>
                    <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                        <defs>
                            <linearGradient id="wellnessGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5} />
                                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        {/* Distress threshold line */}
                        <ReferenceLine y={35} stroke="#f87171" strokeDasharray="3 3" strokeOpacity={0.4} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 10 }} dy={8} />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.08)', strokeWidth: 2 }} />
                        <Area type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={2.5}
                            fillOpacity={1} fill="url(#wellnessGrad)" dot={{ r: 3, fill: '#8B5CF6', strokeWidth: 0 }}
                            activeDot={{ r: 5, fill: '#a78bfa', strokeWidth: 0 }} />
                    </AreaChart>
                </ResponsiveContainer>
            )}
            <div className="flex items-center gap-1.5 mt-2">
                <span className="w-6 border-t border-dashed border-red-400/50" />
                <p className="text-[10px] text-white/25">Below dashed line = distress zone</p>
            </div>
        </div>
    );
};

export default TrendChart;
