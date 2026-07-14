// controllers/wasteController.js
const WasteItem = require("../models/wasteItem.model");
const { analyzeWasteImage } = require("../services/ai.service");
const streamUploadToCloudinary = require("../utils/streamUpload");

const normalizeWasteData = (data) => {
  return {
    name: data?.name || "Unknown Item",
    aliases: Array.isArray(data?.aliases) ? data.aliases : [],
    material: data?.material || "Unknown",
    category: data?.category || "General Waste",
    confidence:
      typeof data?.confidence === "number"
        ? Math.min(100, Math.max(0, data.confidence))
        : 0,
    bin: data?.bin || "General Waste Bin",
    recyclable: Boolean(data?.recyclable),
    compostable: Boolean(data?.compostable),
    reusable: Boolean(data?.reusable),
    hazardous: Boolean(data?.hazardous),
    description: data?.description || "",
    preparation: Array.isArray(data?.preparation) ? data.preparation : [],
    recyclingProcess: Array.isArray(data?.recyclingProcess)
      ? data.recyclingProcess
      : [],
    disposalInstructions: Array.isArray(data?.disposalInstructions)
      ? data.disposalInstructions
      : [],
    ecoFriendlyAlternatives: Array.isArray(data?.ecoFriendlyAlternatives)
      ? data.ecoFriendlyAlternatives
      : [],
    healthHazards: Array.isArray(data?.healthHazards)
      ? data.healthHazards
      : [],
    environmentalImpact: data?.environmentalImpact || "",
    carbonSaving: data?.carbonSaving || "",
    decompositionTime: data?.decompositionTime || "",
    facts: Array.isArray(data?.facts) ? data.facts : [],
  };
};

const analyzeWaste = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image file is required",
      });
    }

    const uploadedImage = await streamUploadToCloudinary(
      req.file.buffer,
      "waste-analysis"
    );

    const geminiData = await analyzeWasteImage({
      imageUrl: uploadedImage.secure_url,
      mimeType: req.file.mimetype,
    });

    const normalized = normalizeWasteData(geminiData);

    const wasteItem = await WasteItem.create({
      user: req.user._id,
      imageUrl: uploadedImage.secure_url,
      ...normalized,
    });

    return res.status(201).json({
      success: true,
      message: "Waste analyzed and saved successfully",
      data: wasteItem,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to analyze waste image",
    });
  }
};

const getAllWasteItems = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const items = await WasteItem.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getWasteItemById = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const item = await WasteItem.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Waste item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteWasteItem = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const item = await WasteItem.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Waste item not found",
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Waste item deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  analyzeWaste,
  getAllWasteItems,
  getWasteItemById,
  deleteWasteItem,
};