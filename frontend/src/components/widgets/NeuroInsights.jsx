import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';
import { emotionAPI } from '../../services/api';

const NEGATIVE = new Set(['sad', 'angry', 'fear', 'disgust']);
const POSITIVE = new Set(['happy', 'surprise']);

const generateInsights = (logs, riskLevel) => {
    if (!logs || logs.length === 0) return [
        { text: 'Start your first scan to see personalized insights here.', highlight: 'first scan' },
    ];

    const negCount = logs.filter(l => NEGATIVE.has(l.emotion?.toLowerCase())).length;
    const posCount = logs.filter(l => POSITIVE.has(l.emotion?.toLowerCase())).length;
    const total = logs.length;
    const negPct = Math.round((negCount / total) * 100);
    const posPct = Math.round((posCount / total) * 100);

    // Dominant emotion
    const counts = {};
    logs.forEach(l => { counts[l.emotion] = (counts[l.emotion] || 0) + 1; });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';

    // Day-of-week with most negative
    const dayNeg = Array(7).fill(0);
    const dayCounts = Array(7).fill(0);
    logs.forEach(l => {
        const d = new Date(l.createdAt).getDay();
        dayCounts[d]++;
        if (NEGATIVE.has(l.emotion?.toLowerCase())) dayNeg[d]++;
    });
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const worstDay = dayNeg.indexOf(Math.max(...dayNeg));

    const insights = [];

    if (riskLevel === 'High' || negPct >= 50) {
        insights.push({
            text: `${negPct}% of recent scans indicate distress. Persistent patterns like this may benefit from professional support.`,
            highlight: `${negPct}% of recent scans`
        });
    } else if (riskLevel === 'Moderate' || negPct >= 25) {
        insights.push({
            text: `Some distress signals detected across recent data. ${dayNames[worstDay]} tends to show more emotional strain.`,
            highlight: dayNames[worstDay]
        });
    } else {
        insights.push({
            text: `Your dominant emotional pattern is ${dominant}. Overall, your emotional baseline looks relatively stable.`,
            highlight: dominant
        });
    }

    if (posPct > 40) {
        insights.push({
            text: `${posPct}% of scans are positive. Maintaining regular check-ins helps track what's working well.`,
            highlight: `${posPct}% of scans are positive`
        });
    } else {
        insights.push({
            text: `Consider a short walk or talking to someone you trust. Small actions may be associated with mood stabilisation over time.`,
            highlight: 'small actions may be associated'
        });
    }

    return insights.slice(0, 2);
};

const InsightCard = ({ text, highlight, delay }) => {
    const parts = text.split(highlight);
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
            className="bg-surface/30 border border-white/5 p-4 rounded-2xl mb-2 last:mb-0">
            <p className="text-sm text-gray-300 leading-relaxed italic">
                "{parts.map((part, i, arr) => (
                    <React.Fragment key={i}>
                        {part}
                        {i < arr.length - 1 && <span className="text-primary font-semibold not-italic">{highlight}</span>}
                    </React.Fragment>
                ))}"
            </p>
            <p className="text-[10px] text-white/20 mt-2">Based on your recorded patterns — not a clinical assessment.</p>
        </motion.div>
    );
};

const NeuroInsights = () => {
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([emotionAPI.getHistory(), emotionAPI.getRisk()])
            .then(([histRes, riskRes]) => {
                const logs = histRes.data?.data || [];
                const riskLevel = riskRes.data?.riskLevel || 'Low';
                setInsights(generateInsights(logs, riskLevel));
            })
            .catch(() => {
                setInsights([{ text: 'Start scanning to generate personalized insights.', highlight: 'scanning' }]);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="mt-4 mb-5">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <Brain className="w-4 h-4 text-primary" />
                AI Pattern Insights
            </h3>
            {loading ? (
                <div className="h-20 bg-surface/20 border border-white/5 rounded-2xl animate-pulse" />
            ) : (
                insights.map((ins, i) => (
                    <InsightCard key={i} text={ins.text} highlight={ins.highlight} delay={i * 0.1} />
                ))
            )}
        </div>
    );
};

export default NeuroInsights;
