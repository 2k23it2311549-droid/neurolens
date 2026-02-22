require('dotenv').config();
const mongoose = require('mongoose');

const User = require('./src/models/User');
const EmotionLog = require('./src/models/EmotionLog');
const Report = require('./src/models/Report');
const Recommendation = require('./src/models/Recommendation');

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log("Connected to MongoDB");

        const usersCount = await User.countDocuments();
        const emotionLogsCount = await EmotionLog.countDocuments();
        const reportsCount = await Report.countDocuments();
        const recsCount = await Recommendation.countDocuments();

        console.log(`--- Database Summary ---`);
        console.log(`Users: ${usersCount}`);
        console.log(`Emotion Logs: ${emotionLogsCount}`);
        console.log(`Reports: ${reportsCount}`);
        console.log(`Recommendations: ${recsCount}`);

        if (usersCount > 0) {
            const sampleUser = await User.findOne().lean();
            console.log("\nSample User:", sampleUser);
        }

        if (emotionLogsCount > 0) {
            const sampleLog = await EmotionLog.findOne().lean();
            console.log("\nSample Emotion Log:", sampleLog);
        }

        if (reportsCount > 0) {
            const sampleReport = await Report.findOne().lean();
            console.log("\nSample Report:", sampleReport);
        }

    } catch (err) {
        console.error("DB checking error:", err);
    } finally {
        mongoose.connection.close();
    }
}

checkDB();
