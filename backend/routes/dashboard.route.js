// routes/dashboard.routes.js
const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/auth.middleware");
const {
  getDashboard,
  getDashboardHistory,
  getDashboardStats,
  getDashboardCarbon,
  getDashboardAchievements,
} = require("../controllers/dashboard.controller");

router.get("/", protect, getDashboard);
router.get("/history", protect, getDashboardHistory);
router.get("/stats", protect, getDashboardStats);
router.get("/carbon", protect, getDashboardCarbon);
router.get("/achievements", protect, getDashboardAchievements);

module.exports = router;