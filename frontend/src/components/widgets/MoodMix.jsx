import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { emotionAPI } from '../../services/api';

const EMOTION_MAP = {
    happy: { label: 'Happy', color: '#facc15' },
    surprise: { label: 'Surprise', color: '#a78bfa' },
    neutral: { label: 'Neutral', color: '#60a5fa' },
    fear: { label: 'Fear', color: '#fb923c' },
    sad: { label: 'Sad', color: '#818cf8' },
    disgust: { label: 'Disgust', color: '#34d399' },
    angry: { label: 'Angry', color: '#f87171' },
};
const NEGATIVE = new Set(['sad', 'angry', 'fear', 'disgust']);

const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const { name, value } = payload[0];
    return (
        <div className="bg-[#1a1625] border border-white/10 rounded-xl px-3 py-1.5 text-xs shadow-xl">
            <p className="text-white font-semibold capitalize">{name}</p>
            <p className="text-secondary">{value}%</p>
        </div>
    );
};

const MoodMix = () => {
    const [data, setData] = useState([]);
    const [stability, setStability] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        emotionAPI.getHistory()
            .then(res => {
                const logs = res.data?.data || [];
                if (logs.length === 0) { setLoading(false); return; }

                // Count last 20 logs
                const counts = {};
                const recent = logs.slice(0, 20);
                recent.forEach(l => {
                    const k = l.emotion?.toLowerCase();
                    if (EMOTION_MAP[k]) counts[k] = (counts[k] || 0) + 1;
                });

                const total = Object.values(counts).reduce((a, b) => a + b, 0);
                const chartData = Object.entries(counts).map(([key, val]) => ({
                    name: EMOTION_MAP[key].label,
                    value: Math.round((val / total) * 100),
                    color: EMOTION_MAP[key].color,
                })).sort((a, b) => b.value - a.value);

                setData(chartData);

                // Stability = proportion of non-negative
                const negCount = recent.filter(l => NEGATIVE.has(l.emotion?.toLowerCase())).length;
                setStability(Math.round(((recent.length - negCount) / recent.length) * 100));
            })
            .catch(() => {
                // Demo fallback
                setData([
                    { name: 'Neutral', value: 42, color: '#60a5fa' },
                    { name: 'Happy', value: 30, color: '#facc15' },
                    { name: 'Sad', value: 18, color: '#818cf8' },
                    { name: 'Angry', value: 10, color: '#f87171' },
                ]);
                setStability(72);
            })
            .finally(() => setLoading(false));
    }, []);

    const stabilityColor = stability === null ? 'text-white' : stability >= 70 ? 'text-green-400' : stability >= 45 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div className="bg-surface/30 border border-white/5 rounded-2xl p-4 relative">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-bold text-sm">Emotion Breakdown</h3>
                <span className="text-xs text-secondary">Last 20 scans</span>
            </div>

            {loading ? (
                <div className="h-48 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            ) : data.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-secondary text-sm">
                    No scans yet — start scanning
                </div>
            ) : (
                <>
                    <div className="h-44 w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={data} cx="50%" cy="50%" innerRadius={52} outerRadius={72}
                                    paddingAngle={3} dataKey="value" stroke="none">
                                    {data.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Center */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className={`text-2xl font-bold ${stabilityColor}`}>{stability}%</span>
                            <span className="text-[10px] text-secondary uppercase tracking-widest">Stability</span>
                        </div>
                    </div>

                    <div className="mt-2 space-y-1.5">
                        {data.slice(0, 4).map(item => (
                            <div key={item.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                    <span className="text-gray-300">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                                    </div>
                                    <span className="font-bold text-white w-8 text-right">{item.value}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default MoodMix;
