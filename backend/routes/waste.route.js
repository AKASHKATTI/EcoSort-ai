// routes/wasteRoutes.js
const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload.middleware");
const { protect } = require("../middlewares/auth.middleware");
const {
  analyzeWaste,
  getAllWasteItems,
  getWasteItemById,
  deleteWasteItem,
} = require("../controllers/waste.controller");

router.post("/analyze", protect, upload.single("image"), analyzeWaste);
router.get("/", protect, getAllWasteItems);
router.get("/:id", protect, getWasteItemById);
router.delete("/:id", protect, deleteWasteItem);

module.exports = router;