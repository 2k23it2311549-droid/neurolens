/**
 * NeuroLens Backend - Developed by Mohit Yadav
 */
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const authRoutes = require("./src/routes/authRoutes");
const userRoutes = require("./src/routes/userRoutes");
const emotionRoutes = require("./src/routes/emotionRoutes");
const chatRoutes = require("./src/routes/chatRoutes");
const recommendationRoutes = require("./src/routes/recommendationRoutes");
const reportRoutes = require("./src/routes/reportRoutes");
const path = require("path");
const fs = require("fs");
const validateEnv = require("./src/config/validateEnv");
const cleanupOldFiles = require("./src/utils/cleanup");


dotenv.config();

const app = express();


app.use(cors());
app.use(express.json());
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/emotion", emotionRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/recommendation", recommendationRoutes);
app.use("/api/reports", reportRoutes);


// Test Route
app.get("/", (req, res) => {
  res.json({ message: "NeuroLens Backend Running 🚀" });
});

// Static folder for uploads
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use("/uploads", express.static(uploadsDir));

// MongoDB Connection
const startServer = async () => {
  try {
    // 1. Validate Environment
    validateEnv();

    // 2. Automated Cleanup
    cleanupOldFiles(uploadsDir, 24);

    let mongoUri = process.env.MONGODB_URI;

    // Try connecting to provided URI first
    try {
      await mongoose.connect(mongoUri);
      console.log("MongoDB Connected ✅");
    } catch (err) {
      console.log("Failed to connect to primary MongoDB URI.", err.message);
      console.log("Attempting to start In-Memory MongoDB...");

      // Fallback to In-Memory DB
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();

      await mongoose.connect(mongoUri);
      console.log("In-Memory MongoDB Connected 🧠✅");
    }

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server v2.0 running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Fatal Server Error:", error);
  }
};

startServer();
