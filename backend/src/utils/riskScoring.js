/**
 * Calculate the weighted risk of emotional logs based on time-decay.
 * Recent logs carry more weight than older logs.
 * 
 * @param {Array} logs - Array of EmotionLog documents
 * @returns {Object} - { riskLevel: string, negativePercent: number, trend: string }
 */
exports.calculateWeightedRisk = (logs) => {
    if (!logs || logs.length === 0) {
        return { riskLevel: "Low", negativePercent: 0, trend: "Stable" };
    }

    const NEGATIVE_EMOTIONS = new Set(["sad", "angry", "fear", "disgust"]);
    const now = new Date();

    let totalWeight = 0;
    let weightedNegativeCount = 0;

    logs.forEach(log => {
        const logDate = new Date(log.createdAt);
        const diffHours = (now - logDate) / (1000 * 60 * 60);

        let weight = 0.4; // Default for > 48h
        if (diffHours < 24) {
            weight = 1.0;
        } else if (diffHours < 48) {
            weight = 0.7;
        }

        totalWeight += weight;
        if (NEGATIVE_EMOTIONS.has(log.emotion?.toLowerCase())) {
            weightedNegativeCount += weight;
        }
    });

    const negPct = totalWeight > 0 ? (weightedNegativeCount / totalWeight) : 0;
    const roundedPct = Math.round(negPct * 100);

    let riskLevel = "Low";
    let trend = "Improving";

    if (negPct >= 0.5) {
        riskLevel = "High";
        trend = "Worsening";
    } else if (negPct >= 0.25) {
        riskLevel = "Moderate";
        trend = "Mixed";
    }

    // Determine trend more specifically by comparing first half vs second half of logs if available
    if (logs.length >= 4) {
        const mid = Math.ceil(logs.length / 2);
        const recentLogs = logs.slice(0, mid);
        const olderLogs = logs.slice(mid);

        const recentNeg = recentLogs.filter(l => NEGATIVE_EMOTIONS.has(l.emotion?.toLowerCase())).length / recentLogs.length;
        const olderNeg = olderLogs.filter(l => NEGATIVE_EMOTIONS.has(l.emotion?.toLowerCase())).length / olderLogs.length;

        if (recentNeg > olderNeg + 0.1) trend = "Worsening";
        else if (recentNeg < olderNeg - 0.1) trend = "Improving";
        else trend = "Stable";
    }

    return {
        riskLevel,
        negativePercent: roundedPct,
        trend,
        negativeCount: logs.filter(l => NEGATIVE_EMOTIONS.has(l.emotion?.toLowerCase())).length,
        total: logs.length
    };
};

/**
 * Fuse multiple emotion logs into a single weighted crisis score.
 * 
 * @param {Object} logs - { face: log, voice: log, text: log }
 * @returns {Object} - { fusedEmotion: string, fusionScore: number, riskLevel: string }
 */
exports.calculateFusionScore = (logs) => {
    const weights = { face: 0.35, voice: 0.30, text: 0.35 };
    const NEGATIVE_EMOTIONS = new Set(["sad", "angry", "fear", "disgust"]);

    let weightedSum = 0;
    let totalWeight = 0;
    const emotions = [];

    for (const source in logs) {
        const log = logs[source];
        if (log) {
            const weight = weights[source] || 0.33;
            totalWeight += weight;

            // If it's a negative emotion, it adds to the fusion score proportional to confidence
            if (NEGATIVE_EMOTIONS.has(log.emotion?.toLowerCase())) {
                weightedSum += (log.confidence || 0.5) * weight;
            }
            emotions.push({ source, emotion: log.emotion });
        }
    }

    const fusionScore = totalWeight > 0 ? (weightedSum / totalWeight) : 0;

    let riskLevel = "Low";
    if (fusionScore >= 0.6) riskLevel = "High";
    else if (fusionScore >= 0.3) riskLevel = "Moderate";

    // Deterministic "Primary" emotion (highest confidence negative, or highest confidence neutral/positive)
    const sortedLogs = Object.values(logs).filter(l => l).sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
    const fusedEmotion = sortedLogs.length > 0 ? sortedLogs[0].emotion : "neutral";

    return {
        fusedEmotion,
        fusionScore: Math.round(fusionScore * 100),
        riskLevel,
        sourcesUsed: Object.keys(logs).filter(k => logs[k] !== null)
    };
};
