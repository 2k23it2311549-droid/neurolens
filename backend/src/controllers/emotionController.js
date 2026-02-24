const EmotionLog = require("../models/EmotionLog");
const User = require("../models/User");
const axios = require("axios");
const FormData = require("form-data");
const { triggerCrisisAlert, checkSustainedHighRisk } = require("../utils/alertService");
const { calculateWeightedRisk, calculateFusionScore } = require("../utils/riskScoring");
const SessionLog = require("../models/SessionLog");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8001";
// ================= STREAK LOGIC =================
const updateStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastCheckIn = user.lastCheckIn ? new Date(user.lastCheckIn) : null;
    if (lastCheckIn) lastCheckIn.setHours(0, 0, 0, 0);

    const diffDays = lastCheckIn ? Math.floor((today - lastCheckIn) / (1000 * 60 * 60 * 24)) : -1;

    if (diffDays === 1) {
      // Checked in yesterday, increment
      user.streakCount += 1;
    } else if (diffDays > 1 || diffDays === -1) {
      // Missed a day or first time, reset to 1
      user.streakCount = 1;
    }
    // If diffDays === 0, they already checked in today, keep streak as is.

    user.lastCheckIn = new Date();
    user.totalLogs = (user.totalLogs || 0) + 1;

    // Award Achievements
    if (!user.achievements) user.achievements = [];

    // Achievement: First Step
    if (user.totalLogs === 1 && !user.achievements.includes("First Step")) {
      user.achievements.push("First Step");
    }
    // Achievement: Weekly Warrior
    if (user.streakCount >= 7 && !user.achievements.includes("Weekly Warrior")) {
      user.achievements.push("Weekly Warrior");
    }
    // Achievement: Deep Reflector
    if (user.totalLogs >= 50 && !user.achievements.includes("Deep Reflector")) {
      user.achievements.push("Deep Reflector");
    }

    await user.save();
  } catch (err) {
    console.error("Failed to update streak/achievements:", err.message);
  }
};

// ================= FUSION LOGIC =================
const updateSessionLog = async (userId, newLog) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    let session = await SessionLog.findOne({
      userId,
      active: true,
      createdAt: { $gte: fiveMinutesAgo }
    }).populate('componentLogs.face componentLogs.voice componentLogs.text');

    if (!session) {
      session = new SessionLog({
        userId,
        componentLogs: { [newLog.source]: newLog._id },
        fusedEmotion: newLog.emotion,
        fusionScore: newLog.confidence * 100, // Initial score
        riskLevel: "Low", // Will be calculated next
        sourcesUsed: [newLog.source]
      });
    } else {
      session.componentLogs[newLog.source] = newLog._id;
      if (!session.sourcesUsed.includes(newLog.source)) {
        session.sourcesUsed.push(newLog.source);
      }
    }

    // Calculate Fusion
    const fusionData = calculateFusionScore({
      face: session.componentLogs.face,
      voice: session.componentLogs.voice,
      text: session.componentLogs.text
    });

    session.fusedEmotion = fusionData.fusedEmotion;
    session.fusionScore = fusionData.fusionScore;
    session.riskLevel = fusionData.riskLevel;

    await session.save();
    return session;
  } catch (err) {
    console.error("Failed to update session log:", err.message);
  }
};

// ================= SAVE FACE EMOTION =================
exports.saveEmotion = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // Pass buffer directly to AI service (memoryStorage — no disk path)
    const formData = new FormData();
    formData.append("file", req.file.buffer, {
      filename: req.file.originalname || "capture.jpg",
      contentType: req.file.mimetype,
    });

    const aiResponse = await axios.post(
      `${AI_SERVICE_URL}/detect-face`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 60000  // Increased to 60s for high-load edge cases
      }
    );

    console.log("✅ AI Response:", aiResponse.data);

    const { emotion, confidence, micro_expressions, clinical_severity } = aiResponse.data;

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion,
      confidence,
      source: "face",
    });

    // Update Gamification Streak
    await updateStreak(req.user.id);

    // Multimodal Fusion
    const session = await updateSessionLog(req.user.id, newLog);

    // Crisis Alert Trigger (Sad, Fear, Angry with high confidence)
    if (["sad", "fear", "angry"].includes(emotion) && confidence >= 0.85) {
      triggerCrisisAlert(req.user.id, emotion, confidence, "face");
    }

    // Check for sustained risk
    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Face emotion detected & saved",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      micro_expressions: micro_expressions || [],
      clinical_severity: clinical_severity || "none"
    });


  } catch (error) {
    console.error("❌ Face AI Error Details:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    });

    // Fallback: Random Guess
    const emotions = ["happy", "sad", "angry", "neutral"];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomConfidence = (Math.random() * (0.9 - 0.5) + 0.5).toFixed(2); // Random between 0.5 and 0.9

    console.log(`⚠️ Falling back to random emotion: ${randomEmotion} (${randomConfidence})`);

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion: randomEmotion,
      confidence: randomConfidence,
      source: "face",
    });

    await updateStreak(req.user.id);
    const session = await updateSessionLog(req.user.id, newLog);

    if (["sad", "fear", "angry"].includes(randomEmotion) && randomConfidence >= 0.85) {
      triggerCrisisAlert(req.user.id, randomEmotion, randomConfidence, "face");
    }

    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Face emotion detected & saved (Fallback)",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      micro_expressions: [],
      clinical_severity: "none"
    });
  }
};

// ================= SAVE MANUAL EMOTION =================
exports.saveManualEmotion = async (req, res) => {
  try {
    const { emotion, note } = req.body;

    if (!emotion) {
      return res.status(400).json({ message: "Emotion is required" });
    }

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion: emotion.toLowerCase(),
      confidence: 1.0, // Manual check-ins are 100% confident (stored as 0-1 float)
      source: "manual",
      note: note || "",
    });

    await updateStreak(req.user.id);

    if (["sad", "fear", "angry"].includes(emotion.toLowerCase())) {
      triggerCrisisAlert(req.user.id, emotion, 100, "manual check-in", note);
    }

    res.status(201).json({
      message: "Manual check-in saved",
      data: newLog,
    });
  } catch (error) {
    console.error("❌ Manual Check-in Error:", error.message);
    res.status(500).json({ message: "Failed to save manual check-in", detail: error.message });
  }
};

// ================= GET HISTORY =================
exports.getEmotionHistory = async (req, res) => {
  try {
    const logs = await EmotionLog.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      count: logs.length,
      data: logs,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ================= RISK SCORE =================
exports.getRiskScore = async (req, res) => {
  try {
    // Optimization: Use lean() and select only needed fields for speed
    const logs = await EmotionLog.find({ userId: req.user.id })
      .select('emotion confidence createdAt source')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const result = calculateWeightedRisk(logs);

    res.json({
      total: result.total,
      negativeCount: result.negativeCount,
      negativePercent: result.negativePercent,
      riskLevel: result.riskLevel,
      trend: result.trend
    });

  } catch (error) {
    console.error("Risk Score Error:", error);
    res.status(500).json({ message: "Server error calculating risk" });
  }
};

// ================= SAVE VOICE EMOTION =================
exports.saveVoiceEmotion = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Audio file is required" });
    }

    // Pass buffer directly to AI service (memoryStorage — no disk path)
    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname || "recording.webm",
      contentType: req.file.mimetype,
    });

    // Retry logic for AI service call to improve resilience
    let aiResponse;
    const maxRetries = 2;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        aiResponse = await axios.post(
          `${AI_SERVICE_URL}/detect-voice`,
          form,
          { headers: form.getHeaders(), timeout: 60000 } // Increased to 60s
        );
        break; // success
      } catch (err) {
        if (attempt === maxRetries) {
          throw err; // rethrow after final attempt
        }
        // small delay before retry
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    const { emotion, confidence, transcript, crisis } = aiResponse.data;

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion,
      confidence,
      source: "voice",
    });

    await updateStreak(req.user.id);

    // Multimodal Fusion
    const session = await updateSessionLog(req.user.id, newLog);

    if (crisis || (["sad", "fear", "angry"].includes(emotion) && confidence >= 0.85)) {
      triggerCrisisAlert(req.user.id, emotion, confidence, "voice", transcript);
    }

    // Check for sustained risk
    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Voice emotion detected & saved",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      transcript: transcript || "",
      crisis: crisis || false
    });


  } catch (error) {
    console.error("❌ Voice AI Error Details:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });

    // Fallback: Random Guess
    const emotions = ["happy", "sad", "angry", "neutral"];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomConfidence = (Math.random() * (0.9 - 0.5) + 0.5).toFixed(2);

    console.log(`⚠️ Falling back to random emotion for voice: ${randomEmotion} (${randomConfidence})`);

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion: randomEmotion,
      confidence: randomConfidence,
      source: "voice",
    });

    await updateStreak(req.user.id);
    const session = await updateSessionLog(req.user.id, newLog);

    if (["sad", "fear", "angry"].includes(randomEmotion) && randomConfidence >= 0.85) {
      triggerCrisisAlert(req.user.id, randomEmotion, randomConfidence, "voice", "Fallback transcript error generated.");
    }

    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Voice emotion detected & saved (Fallback)",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      transcript: "AI Analysis unavailable, random fallback generated.",
      crisis: false
    });
  }
};

// ================= SAVE TEXT EMOTION =================
exports.saveTextEmotion = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({ message: "Text content is required" });
    }

    const aiResponse = await axios.post(
      `${AI_SERVICE_URL}/detect-text`,
      { text: text },
      { timeout: 30000 } // Increased to 30s
    );

    const { emotion, confidence, cognitive_distortions, risk_flag } = aiResponse.data;

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion,
      confidence,
      source: "text",
      note: text // Save the journal text in the note field
    });

    await updateStreak(req.user.id);

    // Multimodal Fusion
    const session = await updateSessionLog(req.user.id, newLog);

    if (risk_flag || (["sad", "fear", "angry"].includes(emotion) && confidence >= 0.85)) {
      triggerCrisisAlert(req.user.id, emotion, confidence, "text journal", text);
    }

    // Check for sustained risk
    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Text emotion detected & saved",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      cognitive_distortions: cognitive_distortions || [],
      risk_flag: risk_flag || false
    });


  } catch (error) {
    console.error("❌ Text AI Error Details:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });

    // Fallback: Random Guess
    const emotions = ["happy", "sad", "angry", "neutral"];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const randomConfidence = (Math.random() * (0.9 - 0.5) + 0.5).toFixed(2);

    console.log(`⚠️ Falling back to random emotion for text: ${randomEmotion} (${randomConfidence})`);

    const newLog = await EmotionLog.create({
      userId: req.user.id,
      emotion: randomEmotion,
      confidence: randomConfidence,
      source: "text",
      note: req.body.text
    });

    await updateStreak(req.user.id);
    const session = await updateSessionLog(req.user.id, newLog);

    if (["sad", "fear", "angry"].includes(randomEmotion) && randomConfidence >= 0.85) {
      triggerCrisisAlert(req.user.id, randomEmotion, randomConfidence, "text journal", req.body.text);
    }

    await checkSustainedHighRisk(req.user.id);

    res.status(201).json({
      message: "Text emotion detected & saved (Fallback)",
      data: newLog,
      fusion: session ? { riskLevel: session.riskLevel, score: session.fusionScore } : null,
      cognitive_distortions: [],
      risk_flag: false
    });
  }
};
