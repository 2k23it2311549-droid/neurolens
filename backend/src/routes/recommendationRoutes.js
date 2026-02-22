const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
    sendRecommendation,
    getMyRecommendations
} = require("../controllers/recommendationController");

// User route to fetch their own recommendations
router.get("/mine", protect, getMyRecommendations);

// Clinician route to send a new recommendation
router.post(
    "/",
    protect,
    authorize("psychologist", "neurologist", "admin"),
    sendRecommendation
);

module.exports = router;
