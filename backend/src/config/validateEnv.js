const REQUIRED_VARS = [
    "MONGODB_URI",
    "JWT_SECRET",
    "AI_SERVICE_URL"
];

const validateEnv = () => {
    const missing = REQUIRED_VARS.filter(v => !process.env[v]);

    if (missing.length > 0) {
        console.error("❌ CRITICAL ERROR: Missing required environment variables:");
        missing.forEach(v => console.error(`   - ${v}`));
        console.error("\nPlease check your .env file or environment configuration.");
        process.exit(1);
    }

    console.log("✅ Environment configuration validated.");
};

module.exports = validateEnv;
