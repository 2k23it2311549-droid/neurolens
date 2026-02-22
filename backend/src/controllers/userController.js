const User = require("../models/User");
const EmotionLog = require("../models/EmotionLog");
const { calculateWeightedRisk } = require("../utils/riskScoring");

// Get all patients (users) and their aggregated emotional data
exports.getPatients = async (req, res) => {
    try {
        // 1. Fetch all standard users (patients)
        const patients = await User.find({ role: "user" }).select("-password");

        // 2. Fetch all their logs
        const patientIds = patients.map((p) => p._id);
        const logs = await EmotionLog.find({ userId: { $in: patientIds } })
            .sort({ createdAt: -1 })
            .lean(); // sort newest first

        // 3. Aggregate data per patient
        const aggregatedData = patients.map((patient) => {
            // Get only this patient's logs
            const patientLogs = logs.filter((l) => l.userId.toString() === patient._id.toString());

            let riskLevel = "Low";
            let trend = "Stable";
            let lastEmotion = "neutral";
            let flagged = false;
            let lastSeen = "Never";

            if (patientLogs.length > 0) {
                lastEmotion = patientLogs[0].emotion;

                // Calculate last seen relative time (simple format)
                const diffHours = Math.round((new Date() - new Date(patientLogs[0].createdAt)) / (1000 * 60 * 60));
                if (diffHours === 0) lastSeen = "Just now";
                else if (diffHours < 24) lastSeen = `${diffHours}h ago`;
                else lastSeen = `${Math.floor(diffHours / 24)}d ago`;

                // Calculate risk based on last 10 logs using the new weighted algorithm
                const recentLogs = patientLogs.slice(0, 10);
                const riskResults = calculateWeightedRisk(recentLogs);

                riskLevel = riskResults.riskLevel;
                trend = riskResults.trend;
                flagged = riskResults.riskLevel === "High";
            }

            return {
                id: patient._id, // Using real ObjectId now, but we'll truncate it in UI later
                name: patient.name,
                email: patient.email,
                lastEmotion,
                risk: riskLevel,
                lastSeen,
                logs: patientLogs.length,
                flagged,
                trend
            };
        });

        res.json({
            success: true,
            count: aggregatedData.length,
            data: aggregatedData
        });

    } catch (error) {
        console.error("Error fetching patients:", error);
        res.status(500).json({ success: false, message: "Server Error", error: error.message });
    }
};
