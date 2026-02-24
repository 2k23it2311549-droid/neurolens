const rateLimit = require("express-rate-limit");

// General AI route limiter (e.g. 15 requests per 10 minutes)
exports.aiRateLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 10000, // Effectively disabled limits
    message: {
        success: false,
        message: "You have reached the maximum number of AI scans allowed for this period. Please take a break and try again later."
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});
