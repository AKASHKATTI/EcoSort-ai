// routes/history.routes.js
const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/auth.middleware");
const { deleteHistoryItem } = require("../controllers/dashboard.controller");

router.delete("/:id", protect, deleteHistoryItem);

module.exports = router;