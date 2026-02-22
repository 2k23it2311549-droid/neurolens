const Recommendation = require("../models/Recommendation");
const User = require("../models/User");

// @desc    Send a new recommendation to a patient
// @route   POST /api/recommendation
// @access  Private (Psychologist/Neurologist/Admin)
exports.sendRecommendation = async (req, res) => {
    try {
        const { patientId, message, type } = req.body;
        const doctorId = req.user.id; // from auth middleware

        if (!patientId || !message) {
            return res.status(400).json({ message: "Patient ID and message are required" });
        }

        // Verify patient exists and is a regular user
        const patient = await User.findById(patientId);
        if (!patient || patient.role !== "user") {
            return res.status(404).json({ message: "Valid patient not found" });
        }

        const recommendation = await Recommendation.create({
            patientId,
            doctorId,
            message,
            type: type || "habit",
        });

        res.status(201).json({
            success: true,
            message: "Suggestion sent successfully",
            data: recommendation
        });

    } catch (error) {
        console.error("Error sending recommendation:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// @desc    Get logged-in patient's recommendations
// @route   GET /api/recommendation/mine
// @access  Private (User)
exports.getMyRecommendations = async (req, res) => {
    try {
        const patientId = req.user.id;

        const recommendations = await Recommendation.find({ patientId })
            .populate("doctorId", "name email") // Get doctor's basic info
            .sort({ createdAt: -1 }) // newest first
            .lean();

        res.json({
            success: true,
            count: recommendations.length,
            data: recommendations
        });

    } catch (error) {
        console.error("Error fetching recommendations:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
