const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

// 👇 Import separated upload middlewares
const { imageUpload, audioUpload } = require("../config/multer");

const { aiRateLimiter } = require("../middleware/rateLimiter");

const {
  saveEmotion,
  saveVoiceEmotion,
  saveManualEmotion,
  saveTextEmotion,
  getEmotionHistory,
  getRiskScore
} = require("../controllers/emotionController");


// =================================
// FACE EMOTION ROUTE
// =================================
router.post(
  "/save",
  protect,
  aiRateLimiter,
  imageUpload.single("image"),   // image key
  saveEmotion
);


// =================================
// VOICE EMOTION ROUTE
// =================================
router.post(
  "/voice",
  protect,
  aiRateLimiter,
  audioUpload.single("file"),    // file key
  saveVoiceEmotion
);

// =================================
// MANUAL CHECK-IN ROUTE
// =================================
router.post("/manual", protect, saveManualEmotion);

// =================================
// TEXT JOURNAL ROUTE
// =================================
router.post("/text", protect, aiRateLimiter, saveTextEmotion);


// =================================
// HISTORY + RISK
// =================================
router.get("/history", protect, getEmotionHistory);
router.get("/risk", protect, getRiskScore);


module.exports = router;
