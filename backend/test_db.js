const mongoose = require('mongoose');

// Try standard connection first with IPv4 family option
const uri = "mongodb+srv://admin:admin123@cluster0.mongodb.net/neurolens?retryWrites=true&w=majority";

console.log("Testing connection to:", uri);

mongoose.connect(uri, { family: 4 })
    .then(() => {
        console.log("✅ SUCCESS: Connected to MongoDB!");
        process.exit(0);
    })
    .catch((err) => {
        console.error("❌ FAILED: Could not connect.", err);
        process.exit(1);
    });
