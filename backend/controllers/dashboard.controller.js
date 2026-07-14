// controllers/dashboard.controller.js
const mongoose = require("mongoose");
const WasteItem = require("../models/wasteItem.model");
const User = require("../models/user.model");

const getDashboard = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const [user, statsAgg, recentHistory, categoryChart] = await Promise.all([
      User.findById(req.user._id).select("name points level badges"),
      WasteItem.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            totalScans: { $sum: 1 },
            recyclableItems: {
              $sum: { $cond: ["$recyclable", 1, 0] }
            },
            totalCarbonSavedKg: {
              $sum: { $ifNull: ["$carbonSavedKg", 0] }
            },
            totalPointsEarned: {
              $sum: { $ifNull: ["$pointsEarned", 0] }
            }
          }
        }
      ]),
      WasteItem.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name category imageUrl createdAt"),
      WasteItem.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: "$category",
            value: { $sum: 1 }
          }
        },
        { $sort: { value: -1 } }
      ])
    ]);

    const stats = statsAgg[0] || {
      totalScans: 0,
      recyclableItems: 0,
      totalCarbonSavedKg: 0,
      totalPointsEarned: 0,
    };

    return res.status(200).json({
      success: true,
      data: {
        welcomeMessage: `Welcome ${user?.name || "User"} 👋`,
        summary: {
          totalScans: stats.totalScans,
          carbonSaved: Number(stats.totalCarbonSavedKg.toFixed(2)),
          recyclableItems: stats.recyclableItems,
          points: user?.points || stats.totalPointsEarned || 0,
          level: user?.level || 1,
        },
        wasteCategoryChart: categoryChart.map((item) => ({
          name: item._id || "Unknown",
          value: item.value,
        })),
        recentScanHistory: recentHistory,
        badges: user?.badges || [],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardHistory = async (req, res) => {
  try {
    const history = await WasteItem.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select(
        "name category material bin recyclable compostable reusable hazardous imageUrl createdAt"
      );

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const stats = await WasteItem.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalScans: { $sum: 1 },
          recyclableItems: { $sum: { $cond: ["$recyclable", 1, 0] } },
          compostableItems: { $sum: { $cond: ["$compostable", 1, 0] } },
          reusableItems: { $sum: { $cond: ["$reusable", 1, 0] } },
          hazardousItems: { $sum: { $cond: ["$hazardous", 1, 0] } },
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: stats[0] || {
        totalScans: 0,
        recyclableItems: 0,
        compostableItems: 0,
        reusableItems: 0,
        hazardousItems: 0,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardCarbon = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const [totalCarbon, categoryCarbon] = await Promise.all([
      WasteItem.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            totalCarbonSavedKg: {
              $sum: { $ifNull: ["$carbonSavedKg", 0] }
            }
          }
        }
      ]),
      WasteItem.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: "$category",
            carbonSavedKg: {
              $sum: { $ifNull: ["$carbonSavedKg", 0] }
            }
          }
        },
        { $sort: { carbonSavedKg: -1 } }
      ])
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalCarbonSavedKg: totalCarbon[0]?.totalCarbonSavedKg || 0,
        byCategory: categoryCarbon.map((item) => ({
          category: item._id || "Unknown",
          carbonSavedKg: item.carbonSavedKg,
        })),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardAchievements = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("name points level badges");

    return res.status(200).json({
      success: true,
      data: {
        name: user?.name || "",
        points: user?.points || 0,
        level: user?.level || 1,
        badges: user?.badges || [],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteHistoryItem = async (req, res) => {
  try {
    const item = await WasteItem.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "History item not found",
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      success: true,
      message: "History item deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getDashboardHistory,
  getDashboardStats,
  getDashboardCarbon,
  getDashboardAchievements,
  deleteHistoryItem,
};