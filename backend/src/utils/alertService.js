const User = require("../models/User");
const EmotionLog = require("../models/EmotionLog");

/**
 * Check if a user has sustained high risk patterns.
 * If 3 out of the last 5 logs are "High" or show severe distress,
 * it flags the user for therapist attention.
 * 
 * @param {string} userId - The user ID to check
 */
exports.checkSustainedHighRisk = async (userId) => {
    try {
        const logs = await EmotionLog.find({ userId })
            .sort({ createdAt: -1 })
            .limit(5);

        if (logs.length < 3) return;

        const NEGATIVE_EMOTIONS = new Set(["sad", "angry", "fear", "disgust"]);
        const highDistressLogs = logs.filter(log => {
            // High distress if negative emotion with > 70% confidence
            return NEGATIVE_EMOTIONS.has(log.emotion?.toLowerCase()) && log.confidence >= 0.7;
        });

        // If 3 or more logs in the last 5 show high distress
        if (highDistressLogs.length >= 3) {
            await User.findByIdAndUpdate(userId, {
                needsAttention: true,
                lastFlaggedAt: new Date()
            });
            console.log(`🚨 ALERT: User ${userId} flagged for sustained high distress.`);
        } else {
            // Optionally clear the flag if they are doing better
            // But usually we want a therapist to clear it manually
            // For now, let's keep it simple.
        }
    } catch (err) {
        console.error("Alert Service Error:", err.message);
    }
};

/**
 * Manual trigger for an immediate crisis alert (already exists in project architecture but we'll adapt it)
 */
exports.triggerCrisisAlert = (userId, emotion, confidence, source, context = "") => {
    console.log(`🔥 CRISIS TRIGGER: User ${userId} | ${emotion} (${confidence}%) via ${source} | Context: ${context}`);
    // This would typically send an SMS/Email to emergency contacts
};
