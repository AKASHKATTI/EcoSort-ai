// models/WasteItem.js
const mongoose = require("mongoose");

const wasteItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    imageUrl: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    aliases: {
      type: [String],
      default: [],
    },

    material: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "",
      index: true,
    },

    confidence: {
      type: Number,
      default: 0,
    },

    bin: {
      type: String,
      default: "",
    },

    recyclable: {
      type: Boolean,
      default: false,
    },

    compostable: {
      type: Boolean,
      default: false,
    },

    reusable: {
      type: Boolean,
      default: false,
    },

    hazardous: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      default: "",
    },

    preparation: {
      type: [String],
      default: [],
    },

    recyclingProcess: {
      type: [String],
      default: [],
    },

    disposalInstructions: {
      type: [String],
      default: [],
    },

    ecoFriendlyAlternatives: {
      type: [String],
      default: [],
    },

    healthHazards: {
      type: [String],
      default: [],
    },

    environmentalImpact: {
      type: String,
      default: "",
    },

    carbonSaving: {
      type: String,
      default: "",
    },

    decompositionTime: {
      type: String,
      default: "",
    },

    facts: {
      type: [String],
      default: [],
    },

    carbonSavedKg: {
      type: Number,
      default: 0,
    },

    pointsEarned: {
      type: Number,
      default: 0,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("WasteItem", wasteItemSchema);