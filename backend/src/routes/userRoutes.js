const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { getPatients } = require("../controllers/userController");

router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Protected route accessed ✅",
    user: req.user,
  });
});

// Get current user details (including streakCount)
router.get("/me", protect, async (req, res) => {
  try {
    const user = await require("../models/User").findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching user" });
  }
});

// Admin/Clinical routes
router.get(
  "/patients",
  protect,
  authorize("psychologist", "neurologist", "admin"),
  getPatients
);

module.exports = router;
